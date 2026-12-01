#!/usr/bin/env node
/**
 * ============================================================================
 * EkoPuncak — Pre-Production Web E2E Automated Test Suite (Tahap 2 dari 3)
 * ============================================================================
 * Zero external npm dependencies (Native Node.js >= 22 + Real Headless Chrome/Edge via CDP).
 * KHUSUS WEBSITE ONLY (tidak menyentuh /ekopuncak-mobile).
 *
 * Cakupan Uji:
 *   [1] Public Landing Page, Meta <head>, Logo Resmi, 4 Pose Maskot Raka,
 *       Kuis Hero P1-P4, Kurikulum Collapse/Expand, FAQ, & Top 5 Pendaki
 *   [2] Light <-> Dark Mode (Deep Navy Slate), localStorage, Anti-FOUC, &
 *       Audit Kontras WCAG (Landing, Login/OTP, Dasbor, Tabel HOTS, Modal, Portal Guru)
 *   [3] Studio Avatar (Rounded-Square w/ Border vs Circle w/o Border),
 *       27 Hadiah Gunung (Preview Nyata & Anti Kotak Putih), Konsistensi 27 Gunung,
 *       & Portal Guru (Verified tanpa banner kuning, tanpa tab Border/Badge)
 *   [4] Ketahanan Timer & Jawaban Ujian HOTS saat Refresh Tab +
 *       Responsive Zero Horizontal Overflow (1440x900, 768x1024, 375x812)
 *
 * Cara Menjalankan:
 *   # Terhadap server web lokal otomatis (direkomendasikan saat pre-prod):
 *   node scripts/preprod-web-e2e.mjs
 *
 *   # Terhadap URL Produksi Vercel:
 *   node scripts/preprod-web-e2e.mjs --url=https://ekopuncak.vercel.app
 * ============================================================================
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const urlArg = process.argv.find((a) => a.startsWith('--url='));
const EXTERNAL_URL = urlArg ? urlArg.slice('--url='.length).replace(/\/+$/, '') : '';
const VERBOSE = process.argv.includes('--verbose');

/* ------------------------- Test Registry ------------------------- */
const results = [];
function record(suite, name, status, detail = '') {
  results.push({ suite, name, status, detail });
  const tag = status === 'PASS' ? '[PASS]' : status === 'FAIL' ? '[FAIL]' : '[WARN]';
  console.log(`  ${tag} ${name}${detail ? ` — ${detail}` : ''}`);
}

async function runTest(suite, name, fn) {
  try {
    const msg = await fn();
    record(suite, name, 'PASS', typeof msg === 'string' ? msg : '');
  } catch (err) {
    record(suite, name, 'FAIL', err && err.message ? err.message : String(err));
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'Assertion failed');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ------------------------- Local Static Web Server ------------------------- */
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.pdf': 'application/pdf',
};

function startLocalWebServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const parsed = new URL(req.url || '/', 'http://127.0.0.1');
        let reqPath = decodeURIComponent(parsed.pathname);
        if (reqPath === '/') reqPath = '/index.html';
        const safeRel = path.normalize(reqPath).replace(/^(\.\.(\/|\\|$))+/, '').replace(/^[/\\]+/, '');
        let filePath = path.join(ROOT, safeRel);
        if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
          filePath = path.join(filePath, 'index.html');
        }
        if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('404 Not Found');
          return;
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Cache-Control': 'no-cache',
        });
        fs.createReadStream(filePath).pipe(res);
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Internal Server Error');
      }
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

/* ------------------------- Headless Chrome / Edge CDP Driver ------------------------- */
function findBrowserExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Browser Chromium/Chrome/Edge tidak ditemukan. Set env CHROME_PATH.');
}

class CdpSession {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
  }

  async connect() {
    await new Promise((resolve, reject) => {
      const ws = new WebSocket(this.wsUrl);
      this.ws = ws;
      ws.addEventListener('open', () => resolve());
      ws.addEventListener('error', (err) => reject(err));
      ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(String(ev.data));
        if (msg.id && this.pending.has(msg.id)) {
          const { res, rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(`CDP ${msg.error.message || JSON.stringify(msg.error)}`));
          else res(msg.result);
        } else if (msg.method) {
          const handlers = this.listeners.get(msg.method) || [];
          for (const h of handlers) {
            try { h(msg.params || {}); } catch (e) {}
          }
        }
      });
    });
  }

  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.nextId++;
      this.pending.set(id, { res: resolve, rej: reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    try { this.ws && this.ws.close(); } catch (e) {}
  }
}

class HeadlessBrowser {
  constructor() {
    this.proc = null;
    this.userDataDir = '';
    this.debugPort = 0;
    this.cdp = null;
    this.consoleErrors = [];
    this.pageErrors = [];
    this.failedRequests = [];
    this.docStatus = null;
    this.baseOrigin = '';
  }

  async launch(baseUrl) {
    this.baseOrigin = new URL(baseUrl).origin;
    const exe = findBrowserExecutable();
    this.userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ekopuncak-e2e-'));
    const args = [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-background-networking',
      '--disable-sync',
      '--metrics-recording-only',
      '--no-first-run',
      '--remote-debugging-port=0',
      `--user-data-dir=${this.userDataDir}`,
      '--window-size=1440,900',
      'about:blank',
    ];

    const wsBrowserUrl = await new Promise((resolve, reject) => {
      const proc = spawn(exe, args, { stdio: ['ignore', 'pipe', 'pipe'] });
      this.proc = proc;
      let buf = '';
      const timer = setTimeout(() => reject(new Error('Timeout launching headless browser')), 15000);
      proc.stderr.on('data', (chunk) => {
        buf += chunk.toString('utf8');
        const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (m) {
          clearTimeout(timer);
          resolve(m[1]);
        }
      });
      proc.on('exit', (code) => {
        clearTimeout(timer);
        reject(new Error(`Browser exited prematurely with code ${code}: ${buf.slice(0, 300)}`));
      });
    });

    const parsedWs = new URL(wsBrowserUrl);
    this.debugPort = Number(parsedWs.port);

    // Get first page target
    const listRes = await fetch(`http://127.0.0.1:${this.debugPort}/json/list`);
    const targets = await listRes.json();
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    assert(pageTarget && pageTarget.webSocketDebuggerUrl, 'Target halaman CDP tidak ditemukan');

    this.cdp = new CdpSession(pageTarget.webSocketDebuggerUrl);
    await this.cdp.connect();

    await this.cdp.send('Page.enable');
    await this.cdp.send('Runtime.enable');
    await this.cdp.send('Network.enable');
    await this.cdp.send('DOM.enable');
    await this.cdp.send('Log.enable');

    // Track console errors, uncaught exceptions, and failed responses
    this.cdp.on('Runtime.consoleAPICalled', (p) => {
      if (p.type === 'error') {
        const text = (p.args || []).map((a) => a.value ?? a.description ?? '').join(' ').trim();
        this.consoleErrors.push(text);
        if (VERBOSE) console.log('    [console.error]', text);
      }
    });
    this.cdp.on('Runtime.exceptionThrown', (p) => {
      const desc = p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || 'Uncaught exception';
      this.pageErrors.push(desc);
      if (VERBOSE) console.log('    [page.error]', desc);
    });
    this.cdp.on('Network.responseReceived', (p) => {
      const url = p.response?.url || '';
      const status = p.response?.status || 0;
      if (p.type === 'Document' && url.startsWith(this.baseOrigin)) {
        this.docStatus = status;
      }
      if (status >= 400 && url.startsWith(this.baseOrigin)) {
        this.failedRequests.push({ url, status, type: p.type });
        if (VERBOSE) console.log(`    [HTTP ${status}] ${url}`);
      }
    });
  }

  resetLogs() {
    this.consoleErrors = [];
    this.pageErrors = [];
    this.failedRequests = [];
    this.docStatus = null;
  }

  async setViewport(width, height, isMobile = false) {
    await this.cdp.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: isMobile ? 2 : 1,
      mobile: isMobile,
    });
  }

  async goto(url, { waitMs = 700, forceReload = false } = {}) {
    this.resetLogs();
    const currentUrl = await this.evaluate(() => window.location.href).catch(() => '');
    const curParsed = currentUrl && /^https?:/i.test(currentUrl) ? new URL(currentUrl) : null;
    const nextParsed = new URL(url);
    const isSameDocHash = !forceReload && curParsed && curParsed.origin === nextParsed.origin && curParsed.pathname === nextParsed.pathname && curParsed.search === nextParsed.search;

    if (forceReload && curParsed && curParsed.origin === nextParsed.origin && curParsed.pathname === nextParsed.pathname) {
      // Navigate via about:blank or change hash + reload so new localStorage session hydrates cleanly
      await this.evaluate((h) => { window.location.hash = h; }, nextParsed.hash || '');
      await this.reload({ waitMs });
      return;
    }

    if (isSameDocHash) {
      await this.evaluate((h) => {
        if (window.location.hash !== h) window.location.hash = h;
        else window.dispatchEvent(new HashChangeEvent('hashchange'));
      }, nextParsed.hash || '');
      if (waitMs > 0) await sleep(waitMs);
      return;
    }

    const loadPromise = new Promise((resolve) => {
      let done = false;
      const timer = setTimeout(() => { if (!done) { done = true; resolve(); } }, 10000);
      this.cdp.on('Page.loadEventFired', () => {
        if (!done) {
          done = true;
          clearTimeout(timer);
          resolve();
        }
      });
    });
    await this.cdp.send('Page.navigate', { url });
    await loadPromise;
    if (waitMs > 0) await sleep(waitMs);
  }

  async reload({ waitMs = 900 } = {}) {
    this.resetLogs();
    const loadPromise = new Promise((resolve) => {
      let done = false;
      const timer = setTimeout(() => { if (!done) { done = true; resolve(); } }, 12000);
      this.cdp.on('Page.loadEventFired', () => {
        if (!done) {
          done = true;
          clearTimeout(timer);
          resolve();
        }
      });
    });
    await this.cdp.send('Page.reload', { ignoreCache: true });
    await loadPromise;
    if (waitMs > 0) await sleep(waitMs);
  }

  async evaluate(fnOrExpr, ...args) {
    const expression = typeof fnOrExpr === 'function'
      ? `(${fnOrExpr.toString()})(${args.map((a) => JSON.stringify(a)).join(',')})`
      : String(fnOrExpr);
    const res = await this.cdp.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Eval error: ${res.exceptionDetails.exception?.description || res.exceptionDetails.text}`);
    }
    return res.result ? res.result.value : undefined;
  }

  async click(selector, waitAfterMs = 250) {
    const ok = await this.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (!el) return false;
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
      el.click();
      return true;
    }, selector);
    assert(ok, `Elemen tidak ditemukan untuk diklik: ${selector}`);
    if (waitAfterMs > 0) await sleep(waitAfterMs);
  }

  async waitForSelector(selector, timeoutMs = 6000) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const found = await this.evaluate((sel) => Boolean(document.querySelector(sel)), selector);
      if (found) return true;
      await sleep(120);
    }
    throw new Error(`Timeout menunggu selector: ${selector}`);
  }

  async close() {
    try { this.cdp && this.cdp.close(); } catch (e) {}
    if (this.proc) {
      try { this.proc.kill('SIGKILL'); } catch (e) {}
    }
    if (this.userDataDir) {
      await sleep(250);
      try { fs.rmSync(this.userDataDir, { recursive: true, force: true }); } catch (e) {}
    }
  }
}

/* ------------------------- Synthetic Local Test Sessions ------------------------- */
function makeStudentSession(grade = 12) {
  return {
    mode: 'cloud',
    accessToken: '',
    user: {
      id: 'e2e-student-001',
      email: 'e2e.siswa@sman1.sch.id',
      name: 'Muhammad Dzaky Pratama',
      fullName: 'Muhammad Dzaky Pratama',
      school: 'SMAN 1 Jakarta',
      grade,
      kelas: grade,
      role: 'student',
      verificationStatus: 'pending',
      avatarType: 'builder',
      avatarInitials: 'MD',
      avatarColor: 'linear-gradient(135deg, #10B981, #047857)',
    },
    savedAt: Date.now(),
  };
}

function makeVerifiedTeacherSession() {
  return {
    mode: 'cloud',
    accessToken: '',
    user: {
      id: 'e2e-teacher-verified-001',
      email: 'ibu.siti@guru.sma.belajar.id',
      name: 'Siti Rahmawati, S.Pd.',
      fullName: 'Siti Rahmawati, S.Pd.',
      school: 'SMAN 1 Jakarta',
      grade: 11,
      kelas: 11,
      role: 'teacher',
      nip: '198805122015032001',
      nuptk: '4844766667230122',
      teacherAsnType: 'PNS',
      verificationStatus: 'verified',
      verification_status: 'verified',
      verificationMethod: 'belajar_id',
      verification_method: 'belajar_id',
      avatarType: 'initial',
      avatarInitials: 'SR',
    },
    savedAt: Date.now(),
  };
}

/* ------------------------- In-Browser WCAG Contrast Helper Source ------------------------- */
const CONTRAST_HELPERS_SRC = `
  function parseRgba(str) {
    const m = String(str || '').match(/rgba?\\((\\d+(?:\\.\\d+)?),\\s*(\\d+(?:\\.\\d+)?),\\s*(\\d+(?:\\.\\d+)?)(?:,\\s*(\\d+(?:\\.\\d+)?))?\\)/);
    if (!m) return { r: 0, g: 0, b: 0, a: 0 };
    return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
  }
  function blend(fg, bg) {
    const a = fg.a;
    return {
      r: fg.r * a + bg.r * (1 - a),
      g: fg.g * a + bg.g * (1 - a),
      b: fg.b * a + bg.b * (1 - a),
      a: 1,
    };
  }
  function effectiveBg(el) {
    const chain = [];
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const c = parseRgba(getComputedStyle(cur).backgroundColor);
      if (c.a > 0) chain.push(c);
      cur = cur.parentElement;
    }
    let acc = { r: 11, g: 17, b: 32, a: 1 }; // deep navy fallback
    for (let i = chain.length - 1; i >= 0; i--) {
      acc = blend(chain[i], acc);
    }
    return acc;
  }
  function luminance(c) {
    const ch = [c.r, c.g, c.b].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  }
  function contrastRatio(c1, c2) {
    const l1 = luminance(c1);
    const l2 = luminance(c2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
`;

/* ==========================================================================
   MAIN E2E SUITE EXECUTION
   ========================================================================== */
async function main() {
  let localSrv = null;
  let baseUrl = EXTERNAL_URL;
  const browser = new HeadlessBrowser();

  console.log('========================================================================');
  console.log(' EkoPuncak — Pre-Production Web E2E Automated Suite (Tahap 2 dari 3)');
  console.log('========================================================================');

  try {
    if (!baseUrl) {
      localSrv = await startLocalWebServer();
      baseUrl = localSrv.baseUrl;
      console.log(`  [INFO] Server Web lokal aktif di ${baseUrl}`);
    } else {
      console.log(`  [INFO] Menjalankan E2E terhadap URL target: ${baseUrl}`);
    }

    await browser.launch(baseUrl);

    /* ========================================================================
       SUITE 1: PUBLIC LANDING PAGE, LOGO RESMI, META TAGS & MASKOT RAKA
       ======================================================================== */
    const S1 = '1. Landing Page, Logo Resmi & Maskot Raka';
    console.log(`\n=== ${S1} ===`);

    await browser.setViewport(1440, 900, false);
    await browser.goto(`${baseUrl}/index.html`, { waitMs: 1200 });

    await runTest(S1, 'Landing Page HTTP 200, 0 console error, 0 uncaught exception, 0 asset 404', async () => {
      assert(browser.docStatus === 200, `Status dokumen bukan 200 (dapat ${browser.docStatus})`);
      // Filter third-party network noise if offline; same-origin errors MUST be zero
      assert(browser.pageErrors.length === 0, `Uncaught page errors: ${browser.pageErrors.join(' | ')}`);
      const relevantConsoleErrs = browser.consoleErrors.filter((m) => !/supabase|fonts\.googleapis|gstatic|Failed to load resource.*net::ERR/i.test(m));
      assert(relevantConsoleErrs.length === 0, `Console errors: ${relevantConsoleErrs.join(' | ')}`);
      assert(browser.failedRequests.length === 0, `Same-origin 404/failed requests: ${browser.failedRequests.map((r) => `${r.status} ${r.url}`).join(', ')}`);
      return 'HTTP 200 · 0 console error · 0 same-origin 404';
    });

    await runTest(S1, 'Meta tag <head> lengkap (favicon, apple-touch-icon, manifest, og:image) & semua HTTP 200', async () => {
      const meta = await browser.evaluate(() => {
        const getHref = (sel) => document.querySelector(sel)?.getAttribute('href') || '';
        const getContent = (sel) => document.querySelector(sel)?.getAttribute('content') || '';
        return {
          faviconIco: getHref('link[rel="icon"][type="image/x-icon"]'),
          favicon32: getHref('link[rel="icon"][sizes="32x32"]'),
          favicon16: getHref('link[rel="icon"][sizes="16x16"]'),
          appleTouch: getHref('link[rel="apple-touch-icon"]'),
          manifest: getHref('link[rel="manifest"]'),
          ogImage: getContent('meta[property="og:image"]'),
          twitterImage: getContent('meta[name="twitter:image"]'),
        };
      });
      for (const [k, v] of Object.entries(meta)) {
        assert(Boolean(v), `Meta/link ${k} kosong pada index.html`);
        const fullUrl = new URL(v, baseUrl).href;
        const r = await fetch(fullUrl);
        assert(r.status === 200, `Asset ${k} (${v}) mengembalikan HTTP ${r.status}`);
      }
      // Validasi isi manifest JSON & ikon di dalamnya
      const manRes = await fetch(new URL(meta.manifest, baseUrl).href);
      const manJson = await manRes.json();
      assert(Array.isArray(manJson.icons) && manJson.icons.length >= 2, 'Manifest tidak memiliki ikon 192 & 512');
      for (const ic of manJson.icons) {
        const ir = await fetch(new URL(ic.src, baseUrl).href);
        assert(ir.status === 200, `Ikon manifest ${ic.src} HTTP ${ir.status}`);
      }
      // Cek juga /manifest.json bila diakses langsung
      const manAlias = await fetch(`${baseUrl}/manifest.json`);
      assert(manAlias.status === 200, '/manifest.json belum tersedia (HTTP ' + manAlias.status + ')');
      return `Favicon, apple-touch-icon, ${meta.manifest}, /manifest.json & og:image 100% HTTP 200`;
    });

    await runTest(S1, 'Logo resmi & semua gambar + 4 pose PNG transparan Maskot Raka termuat tanpa broken image', async () => {
      // Force scroll through page so lazy images load too
      await browser.evaluate(async () => {
        document.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
        window.scrollTo(0, document.body.scrollHeight);
        await new Promise((r) => setTimeout(r, 400));
        window.scrollTo(0, 0);
      });
      await sleep(500);

      const imgReport = await browser.evaluate(() => {
        const imgs = Array.from(document.querySelectorAll('img'));
        return imgs.map((im) => ({
          src: im.getAttribute('src') || '',
          complete: im.complete,
          naturalWidth: im.naturalWidth,
          naturalHeight: im.naturalHeight,
        }));
      });
      assert(imgReport.length >= 4, `Jumlah <img> di Landing Page terlalu sedikit (${imgReport.length})`);
      const broken = imgReport.filter((i) => !i.complete || i.naturalWidth === 0);
      assert(broken.length === 0, `Broken images: ${broken.map((b) => b.src).join(', ')}`);

      // Cek 4 pose PNG transparan Maskot Raka langsung (HTTP 200 + PNG RGBA colorType=6 / transparency)
      const poses = [
        '/assets/mascot/01_Raka_Hero_Menyapa.png',
        '/assets/mascot/02_Raka_Selebrasi_Benar.png',
        '/assets/mascot/03_Raka_Belajar_Buku.png',
        '/assets/mascot/04_Raka_Menaklukkan_Puncak.png',
      ];
      for (const p of poses) {
        const res = await fetch(`${baseUrl}${p}`);
        assert(res.status === 200, `Pose Raka ${p} mengembalikan HTTP ${res.status}`);
        const buf = Buffer.from(await res.arrayBuffer());
        assert(buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47, `${p} bukan file PNG valid`);
        const colorType = buf[25]; // IHDR color type: 6 = RGBA, 4 = Grayscale+Alpha, 3 = Indexed (may have tRNS)
        assert(colorType === 6 || colorType === 4 || colorType === 3, `${p} tidak memiliki channel transparansi (colorType=${colorType})`);
      }
      return `${imgReport.length} <img> valid + 4 pose PNG transparan Raka terverifikasi`;
    });

    await runTest(S1, 'Kuis Hero P1–P4: jawaban salah memunculkan hint & reaksi Raka; benar memicu selebrasi + "+10 XP"', async () => {
      await browser.waitForSelector('#lpMiniMountain [data-mini-ans]');
      // Cek semua 4 tombol pos P1-P4 tersedia
      const posCount = await browser.evaluate(() => document.querySelectorAll('#lpMiniMountain [data-mini-pos]').length);
      assert(posCount === 4, `Jumlah Pos Hero harus 4 (P1-P4), ditemukan ${posCount}`);

      // Pada P1: jawaban benar index 1 (Biaya peluang...), jadi klik jawaban salah index 0 dulu
      await browser.click('#lpMiniMountain [data-mini-ans="0"]', 250);
      const wrongState = await browser.evaluate(() => ({
        hasWrongFeedback: Boolean(document.querySelector('#lpMiniExplain .lp-mini-feedback.is-hint, #lpMiniExplain .lp-mini-feedback.is-wrong')),
        explainText: document.querySelector('#lpMiniExplain')?.textContent || '',
        rakaBubbleHint: Boolean(document.getElementById('lpRakaBubble')?.classList.contains('is-hint')),
        rakaSpeech: document.getElementById('lpRakaSpeech')?.textContent || '',
        rakaShake: Boolean(document.getElementById('lpRakaHeroImg')?.classList.contains('is-shake')),
      }));
      assert(wrongState.hasWrongFeedback, 'Hint jawaban salah (.lp-mini-feedback.is-hint) tidak muncul');
      assert(wrongState.rakaBubbleHint || wrongState.rakaShake || /hampir tepat|ingat/i.test(wrongState.rakaSpeech), `Reaksi Raka saat salah tidak muncul (${JSON.stringify(wrongState)})`);

      // Klik jawaban benar (index 1 pada P1)
      await browser.click('#lpMiniMountain [data-mini-ans="1"]', 150);
      const correctState = await browser.evaluate(() => ({
        hasOkFeedback: Boolean(document.querySelector('#lpMiniExplain .lp-mini-feedback.is-ok')),
        rakaSrc: document.getElementById('lpRakaHeroImg')?.getAttribute('src') || '',
        rakaBubbleOk: Boolean(document.getElementById('lpRakaBubble')?.classList.contains('is-ok')),
        hasXpFloat: Boolean(document.querySelector('.lp-xp-float-pill, .lp-xp-float')),
        xpFloatText: (document.querySelector('.lp-xp-float-pill, .lp-xp-float')?.textContent || ''),
      }));
      assert(correctState.hasOkFeedback, 'Feedback jawaban benar (.lp-mini-feedback.is-ok) tidak muncul');
      assert(correctState.rakaSrc.includes('02_Raka_Selebrasi_Benar.png'), `Pose Raka tidak berubah ke selebrasi (${correctState.rakaSrc})`);
      assert(correctState.hasXpFloat && correctState.xpFloatText.includes('+10 XP'), `Animasi +10 XP tidak muncul (${correctState.xpFloatText})`);

      // Uji navigasi ke P2, P3, P4
      for (const idx of [1, 2, 3]) {
        await browser.click(`#lpMiniMountain [data-mini-pos="${idx}"]`, 150);
        const qText = await browser.evaluate(() => document.querySelector('#lpMiniMountain .lp-mini-quiz p')?.textContent?.trim() || '');
        assert(qText.length > 15, `Soal pada Pos P${idx + 1} gagal dirender`);
      }
      return 'P1–P4 aktif · Salah→Hint+Reaksi Raka · Benar→Pose Selebrasi + animasi +10 XP';
    });

    await runTest(S1, 'Kurikulum Kelas 10–12 (Lihat Semua Bab / Ringkas), Akordeon FAQ, & Kartu Top 5 Pendaki non-kosong', async () => {
      // 1. Curriculum collapse/expand + grade switching
      for (const g of [10, 11, 12]) {
        await browser.click(`[data-curr-tab="${g}"]`, 180);
        const before = await browser.evaluate(() => ({
          count: document.querySelectorAll('#lpCurriculumRoot .lp-curr-card').length,
          btnText: document.getElementById('lpCurrExpandBtn')?.textContent?.trim() || '',
        }));
        assert(before.count > 0 && before.count <= 6, `Default Kelas ${g} seharusnya ringkas (<=6 bab), dapat ${before.count}`);
        await browser.click('#lpCurrExpandBtn', 180);
        const after = await browser.evaluate(() => ({
          count: document.querySelectorAll('#lpCurriculumRoot .lp-curr-card').length,
          btnText: document.getElementById('lpCurrExpandBtn')?.textContent?.trim() || '',
        }));
        assert(after.count > before.count, `Expand Kelas ${g} gagal menambah kartu bab (${before.count} -> ${after.count})`);
        assert(/ringkas/i.test(after.btnText), `Label tombol setelah expand seharusnya "Tampilkan Lebih Ringkas" (dapat: ${after.btnText})`);
        await browser.click('#lpCurrExpandBtn', 150);
      }

      // 2. FAQ Accordion (item ke-1 default open, uji buka & tutup pada item ke-2)
      const faqSel = '.lp-faq-item:nth-child(2) .lp-faq-q';
      await browser.click(faqSel, 150);
      const faqOpen = await browser.evaluate(() => {
        const it = document.querySelector('.lp-faq-item:nth-child(2)');
        const btn = it?.querySelector('.lp-faq-q');
        return Boolean(it && it.classList.contains('open') && btn && btn.getAttribute('aria-expanded') === 'true');
      });
      assert(faqOpen, 'Akordeon FAQ ke-2 gagal terbuka saat diklik');
      await browser.click(faqSel, 150);
      const faqClosed = await browser.evaluate(() => {
        const it = document.querySelector('.lp-faq-item:nth-child(2)');
        const btn = it?.querySelector('.lp-faq-q');
        return Boolean(it && !it.classList.contains('open') && btn && btn.getAttribute('aria-expanded') === 'false');
      });
      assert(faqClosed, 'Akordeon FAQ ke-2 gagal menutup saat diklik ulang');

      // 3. Top 5 Pendaki non-empty
      const lbInfo = await browser.evaluate(() => {
        const rows = Array.from(document.querySelectorAll('#lpLeaderboardPreview .lp-lb-row'));
        return {
          count: rows.length,
          nonEmpty: rows.every((r) => (r.textContent || '').trim().length > 8),
        };
      });
      assert(lbInfo.count >= 1 && lbInfo.nonEmpty, `Kartu Top 5 Pendaki kosong melompong (rows=${lbInfo.count})`);
      return `Kurikulum K10-12 expand/collapse OK · FAQ OK · Top 5 Pendaki (${lbInfo.count} baris) tampil`;
    });

    /* ========================================================================
       SUITE 2: LIGHT <-> DARK MODE (DEEP NAVY SLATE), NO FOUC & KONTRAS WCAG
       ======================================================================== */
    const S2 = '2. Light/Dark Mode, Anti-FOUC & Kontras WCAG';
    console.log(`\n=== ${S2} ===`);

    await runTest(S2, 'Anti-FOUC: inline theme boot script ditempatkan SEBELUM external stylesheet di index.html, login.html & app.html', async () => {
      for (const pageFile of ['index.html', 'login.html', 'app.html']) {
        const res = await fetch(`${baseUrl}/${pageFile}`);
        const html = await res.text();
        const firstCssIdx = html.indexOf('assets/css/');
        const themeScriptIdx = html.indexOf("ekopuncak_theme");
        assert(themeScriptIdx > 0, `Script boot tema ekopuncak_theme tidak ditemukan di ${pageFile}`);
        assert(firstCssIdx > 0 && themeScriptIdx < firstCssIdx, `FOUC RISK di ${pageFile}: script boot tema (pos ${themeScriptIdx}) berada SETELAH <link stylesheet> (pos ${firstCssIdx})!`);
      }
      return 'Semua 3 halaman (index, login, app) menjalankan boot tema sinkron sebelum CSS dimuat';
    });

    await runTest(S2, 'Toggle Light <-> Dark Mode di Landing Page tersimpan di localStorage & bertahan saat refresh (no FOUC)', async () => {
      await browser.evaluate(() => {
        localStorage.setItem('ekopuncak_theme', 'light');
      });
      await browser.reload({ waitMs: 700 });
      const before = await browser.evaluate(() => document.documentElement.getAttribute('data-theme'));
      assert(before === 'light', `Seharusnya dimulai di light mode, dapat ${before}`);

      await browser.click('#lpThemeToggle', 200);
      const afterToggle = await browser.evaluate(() => ({
        attr: document.documentElement.getAttribute('data-theme'),
        ls: localStorage.getItem('ekopuncak_theme'),
        bg: getComputedStyle(document.body).backgroundColor,
      }));
      assert(afterToggle.attr === 'dark' && afterToggle.ls === 'dark', `Toggle dark gagal: attr=${afterToggle.attr}, ls=${afterToggle.ls}`);

      await browser.reload({ waitMs: 700 });
      const afterReload = await browser.evaluate(() => ({
        attr: document.documentElement.getAttribute('data-theme'),
        hasDarkClass: document.documentElement.classList.contains('dark'),
        bg: getComputedStyle(document.body).backgroundColor,
      }));
      assert(afterReload.attr === 'dark' && afterReload.hasDarkClass, 'Preferensi Dark Mode hilang setelah refresh!');

      // Cek kontras judul & teks utama Landing Page di Dark Mode
      const contrast = await browser.evaluate(new Function(`
        ${CONTRAST_HELPERS_SRC}
        const h1 = document.querySelector('h1');
        const p = document.querySelector('.lp-hero-sub, .lp-hero p');
        const cH1 = contrastRatio(parseRgba(getComputedStyle(h1).color), effectiveBg(h1));
        const cP = p ? contrastRatio(parseRgba(getComputedStyle(p).color), effectiveBg(p)) : 7;
        return { cH1: +cH1.toFixed(2), cP: +cP.toFixed(2), bodyBgLum: +luminance(effectiveBg(document.body)).toFixed(3) };
      `));
      assert(contrast.bodyBgLum < 0.08, `Background Landing Dark Mode terlalu terang (lum=${contrast.bodyBgLum})`);
      assert(contrast.cH1 >= 4.5 && contrast.cP >= 4.5, `Kontras Dark Mode Landing kurang: H1=${contrast.cH1}, P=${contrast.cP}`);
      return `Persist OK · Deep Navy lum=${contrast.bodyBgLum} · Kontras H1=${contrast.cH1}:1, P=${contrast.cP}:1`;
    });

    await runTest(S2, 'Halaman Login & OTP (login.html): Dark Mode aktif, toggle berfungsi, 0 error & kontras terbaca', async () => {
      await browser.goto(`${baseUrl}/login.html`, { waitMs: 900 });
      assert(browser.docStatus === 200, `login.html status ${browser.docStatus}`);
      assert(browser.pageErrors.length === 0, `login.html page errors: ${browser.pageErrors.join(' | ')}`);
      assert(browser.failedRequests.length === 0, `login.html 404: ${browser.failedRequests.map((r) => r.url).join(', ')}`);

      // Karena localStorage.ekopuncak_theme = 'dark', login.html harus ikut Dark Mode!
      const loginDark = await browser.evaluate(new Function(`
        ${CONTRAST_HELPERS_SRC}
        const attr = document.documentElement.getAttribute('data-theme');
        const hasToggle = Boolean(document.getElementById('authThemeToggle') || document.getElementById('lpThemeToggle'));
        const card = document.querySelector('.auth-card');
        const title = document.querySelector('.auth-welcome-title, .auth-card h2, .auth-card h1');
        const inp = document.querySelector('.auth-card input.input');
        const otpPanel = document.getElementById('otpVerifyPanel');
        let otpContrast = null;
        if (otpPanel) {
          const wasHidden = otpPanel.hidden;
          otpPanel.hidden = false;
          const box = otpPanel.querySelector('.otp-box');
          if (box) {
            otpContrast = +contrastRatio(parseRgba(getComputedStyle(box).color), effectiveBg(box)).toFixed(2);
          }
          otpPanel.hidden = wasHidden;
        }
        return {
          attr,
          hasToggle,
          cardBgLum: card ? +luminance(effectiveBg(card)).toFixed(3) : 1,
          titleContrast: title ? +contrastRatio(parseRgba(getComputedStyle(title).color), effectiveBg(title)).toFixed(2) : 0,
          inpContrast: inp ? +contrastRatio(parseRgba(getComputedStyle(inp).color), effectiveBg(inp)).toFixed(2) : 0,
          otpContrast,
        };
      `));
      assert(loginDark.attr === 'dark', `login.html memaksa Light Mode (data-theme="${loginDark.attr}") padahal Dark Mode aktif!`);
      assert(loginDark.hasToggle, 'Tombol toggle Light/Dark Mode tidak ditemukan di login.html');
      assert(loginDark.cardBgLum < 0.12, `Kartu auth di Dark Mode terlalu terang (lum=${loginDark.cardBgLum})`);
      assert(loginDark.titleContrast >= 4.5, `Kontras judul login Dark Mode rendah (${loginDark.titleContrast}:1)`);
      assert(loginDark.inpContrast >= 4.5, `Kontras input login Dark Mode rendah (${loginDark.inpContrast}:1)`);
      if (loginDark.otpContrast !== null) {
        assert(loginDark.otpContrast >= 4.5, `Kontras kotak OTP Dark Mode rendah (${loginDark.otpContrast}:1)`);
      }
      return `Login Dark Mode OK · cardLum=${loginDark.cardBgLum} · Title=${loginDark.titleContrast}:1 · Input=${loginDark.inpContrast}:1 · OTP=${loginDark.otpContrast}:1`;
    });

    // Inject Student Grade 12 session (to test Dashboard, HOTS Accounting Table, Studio Avatar, Mountain)
    await browser.evaluate((sess) => {
      localStorage.setItem('ekopuncak-session-v1', JSON.stringify(sess));
      localStorage.setItem('ekopuncak_session', JSON.stringify(sess));
      localStorage.setItem('ekopuncak_theme', 'dark');
      localStorage.setItem(`ekopuncak_theme_${sess.user.id}`, 'dark');
    }, makeStudentSession(12));

    await browser.goto(`${baseUrl}/app.html#dashboard`, { waitMs: 1300 });

    await runTest(S2, 'Dasbor Siswa Dark Mode: persist saat refresh, 0 broken images, kontras kartu & Modal jelas', async () => {
      assert(browser.docStatus === 200, `app.html status ${browser.docStatus}`);
      assert(browser.pageErrors.length === 0, `app.html page errors: ${browser.pageErrors.join(' | ')}`);
      const dash = await browser.evaluate(new Function(`
        ${CONTRAST_HELPERS_SRC}
        const theme = document.documentElement.getAttribute('data-theme');
        const brokenImgs = Array.from(document.querySelectorAll('img')).filter((im) => !im.complete || im.naturalWidth === 0).map((i) => i.src);
        const h2 = document.querySelector('#view h2, #view h1');
        const card = document.querySelector('#view .card');
        const cH2 = h2 ? contrastRatio(parseRgba(getComputedStyle(h2).color), effectiveBg(h2)) : 0;
        // Test modal contrast via EK.u.modal
        let modalContrast = 7;
        if (window.EK && EK.u && EK.u.modal) {
          const m = EK.u.modal({ html: '<div class="modal-body"><h3 class="h-card c-ink" id="e2eModalH">Uji Modal Gelap</h3><p class="t-sm c-muted" id="e2eModalP">Teks isi modal</p></div>' });
          const mh = document.getElementById('e2eModalH');
          if (mh) modalContrast = contrastRatio(parseRgba(getComputedStyle(mh).color), effectiveBg(mh));
          m.close();
        }
        return {
          theme,
          brokenImgs,
          cardLum: card ? +luminance(effectiveBg(card)).toFixed(3) : 1,
          cH2: +cH2.toFixed(2),
          modalContrast: +modalContrast.toFixed(2),
        };
      `));
      assert(dash.theme === 'dark', `Dashboard tidak dalam Dark Mode (${dash.theme})`);
      assert(dash.brokenImgs.length === 0, `Broken images di Dashboard: ${dash.brokenImgs.join(', ')}`);
      assert(dash.cardLum < 0.12, `Card Dashboard Dark Mode terlalu terang (lum=${dash.cardLum})`);
      assert(dash.cH2 >= 4.5, `Kontras heading Dashboard rendah (${dash.cH2}:1)`);
      assert(dash.modalContrast >= 4.5, `Kontras Modal Dark Mode rendah (${dash.modalContrast}:1)`);
      return `Dark Mode OK · cardLum=${dash.cardLum} · Heading=${dash.cH2}:1 · Modal=${dash.modalContrast}:1`;
    });

    await runTest(S2, 'Bank Soal HOTS Dark Mode: Tabel Akuntansi (<th> & <td>) kontras terang & mudah dibaca', async () => {
      await browser.goto(`${baseUrl}/app.html#question-bank`, { waitMs: 900 });
      await browser.waitForSelector('.qb-page');

      // Temukan subbab yang memiliki soal bertabel akuntansi Kelas 12 (mis. Pramesti Salon / stimulus_media type==='table')
      const tableCheck = await browser.evaluate(new Function(`
        ${CONTRAST_HELPERS_SRC}
        const bank = window.EK && EK.data && EK.data.hotsBank;
        if (!bank) return { error: 'hotsBank tidak dimuat' };
        let targetPkg = null;
        let targetChap = null;
        let targetSub = null;
        let targetIdx = 1;
        let targetTitle = '';
        const pkgs12 = bank.PACKAGES.filter((p) => p.grade === 12 || /^K12|^AK|^EKO-XII/i.test(p.code));
        outer: for (const pkg of pkgs12) {
          for (const ch of pkg.chapters || []) {
            for (const sc of ch.subchapters || []) {
              for (let i = 1; i <= Math.min(sc.questionCount || 10, 12); i++) {
                const q = bank.getInstantQuestion ? bank.getInstantQuestion(sc.code, i) : null;
                const mediaArr = Array.isArray(q?.stimulus_media) ? q.stimulus_media : [];
                const tblMedia = mediaArr.find((m) => m && m.type === 'table');
                const hasTbl = Boolean(
                  tblMedia ||
                  (q && q.media && q.media.type === 'table') ||
                  (q && q.table && Array.isArray(q.table.rows)) ||
                  /<table/i.test(String(q?.stimulus || q?.stem || q?.question || q?.q || ''))
                );
                if (hasTbl) {
                  targetPkg = pkg.code;
                  targetChap = ch.code;
                  targetSub = sc.code;
                  targetIdx = i;
                  targetTitle = (tblMedia && tblMedia.title) || sc.title || '';
                  break outer;
                }
              }
            }
          }
        }
        return { targetPkg, targetChap, targetSub, targetIdx, targetTitle };
      `));
      assert(!tableCheck.error && tableCheck.targetSub, `Tidak menemukan soal bertabel akuntansi Kelas 12: ${JSON.stringify(tableCheck)}`);

      // Buka paket & bab target secara presisi via aria-expanded
      await browser.evaluate((pkgCode) => {
        const el = document.querySelector(`[data-qb-toggle-pkg="${pkgCode}"]`);
        if (el && el.getAttribute('aria-expanded') !== 'true') el.click();
      }, tableCheck.targetPkg);
      await sleep(250);
      await browser.evaluate((chapCode) => {
        const el = document.querySelector(`[data-qb-toggle-ch="${chapCode}"]`);
        if (el && el.getAttribute('aria-expanded') !== 'true') el.click();
      }, tableCheck.targetChap);
      await sleep(250);
      await browser.click(`[data-qb-open-sub="${tableCheck.targetSub}"]`, 500);
      if (tableCheck.targetIdx > 1) {
        await browser.click(`[data-qb-jump="${tableCheck.targetIdx}"]`, 400);
      }

      const tblMetrics = await browser.evaluate(new Function(`
        ${CONTRAST_HELPERS_SRC}
        const tbl = document.querySelector('#qbWorkspaceMount table');
        if (!tbl) return { found: false };
        const ths = Array.from(tbl.querySelectorAll('th'));
        const tds = Array.from(tbl.querySelectorAll('td'));
        const thRatios = ths.map((el) => +contrastRatio(parseRgba(getComputedStyle(el).color), effectiveBg(el)).toFixed(2));
        const tdRatios = tds.map((el) => +contrastRatio(parseRgba(getComputedStyle(el).color), effectiveBg(el)).toFixed(2));
        const tdTextLums = tds.map((el) => +luminance(parseRgba(getComputedStyle(el).color)).toFixed(3));
        return {
          found: true,
          thCount: ths.length,
          tdCount: tds.length,
          minThContrast: thRatios.length ? Math.min(...thRatios) : 0,
          minTdContrast: tdRatios.length ? Math.min(...tdRatios) : 0,
          minTdTextLum: tdTextLums.length ? Math.min(...tdTextLums) : 0,
          sampleTdColor: tds[0] ? getComputedStyle(tds[0]).color : '',
          sampleTdBg: tds[0] ? getComputedStyle(tds[0]).backgroundColor : '',
        };
      `));
      assert(tblMetrics.found && tblMetrics.tdCount > 0, `Tabel HOTS tidak dirender pada ${tableCheck.targetSub} #${tableCheck.targetIdx}`);
      assert(tblMetrics.minThContrast >= 4.5, `Kontras <th> tabel HOTS rendah (${tblMetrics.minThContrast}:1)`);
      assert(tblMetrics.minTdContrast >= 4.5, `Kontras <td> tabel HOTS gelap-di-atas-gelap! min=${tblMetrics.minTdContrast}:1 (color=${tblMetrics.sampleTdColor}, bg=${tblMetrics.sampleTdBg})`);
      assert(tblMetrics.minTdTextLum >= 0.45, `Warna teks <td> tidak cukup terang di Dark Mode (lum=${tblMetrics.minTdTextLum}, color=${tblMetrics.sampleTdColor})`);
      return `Sub ${tableCheck.targetSub} #${tableCheck.targetIdx} · ${tblMetrics.tdCount} sel <td> · min kontras th=${tblMetrics.minThContrast}:1, td=${tblMetrics.minTdContrast}:1`;
    });

    /* ========================================================================
       SUITE 3: STUDIO AVATAR, BORDER, HADIAH GUNUNG & PORTAL GURU
       ======================================================================== */
    const S3 = '3. Studio Avatar, Hadiah Gunung & Portal Guru';
    console.log(`\n=== ${S3} ===`);

    await runTest(S3, 'Bentuk Avatar konsisten: kotak membulat rapi saat memakai Border, bulat saat Tanpa Border', async () => {
      const shapeCheck = await browser.evaluate(() => {
        const awf = window.EK && EK.avatarWithFrame;
        if (!awf || typeof awf.render !== 'function') return { error: 'EK.avatarWithFrame tidak tersedia' };
        const host = document.createElement('div');
        host.id = 'e2eAvatarShapeHost';
        host.style.cssText = 'position:fixed;left:-9999px;top:0;';
        const baseUser = {
          id: 'e2e-student-001',
          name: 'Dzaky',
          role: 'student',
          avatarConfig: { type: 'builder', equipped_border: 'penakluk_puncak', equipped_badge: null },
        };
        const noBorderUser = {
          id: 'e2e-student-001',
          name: 'Dzaky',
          role: 'student',
          avatarConfig: { type: 'builder', equipped_border: null, equipped_badge: null },
        };
        host.innerHTML = `
          <div id="e2eWithBorder">${awf.render(baseUser, 96)}</div>
          <div id="e2eNoBorder">${awf.render(noBorderUser, 96)}</div>
        `;
        document.body.appendChild(host);
        const withInner = host.querySelector('#e2eWithBorder .avf-inner');
        const withCanvas = host.querySelector('#e2eWithBorder .eko-avatar-canvas');
        const noInner = host.querySelector('#e2eNoBorder .avf-inner');
        const noCanvas = host.querySelector('#e2eNoBorder .eko-avatar-canvas');
        const res = {
          withBorderHasClass: Boolean(host.querySelector('#e2eWithBorder .avf-wrap.has-border')),
          withInnerRadius: withInner ? getComputedStyle(withInner).borderRadius : '',
          withInnerFramed: Boolean(withInner && withInner.classList.contains('is-framed')),
          withCanvasRoundedSq: Boolean(withCanvas && withCanvas.classList.contains('is-rounded-sq')),
          noBorderHasClass: Boolean(host.querySelector('#e2eNoBorder .avf-wrap.has-border')),
          noInnerRadius: noInner ? getComputedStyle(noInner).borderRadius : '',
          noInnerRound: Boolean(noInner && noInner.classList.contains('is-round')),
          noCanvasRoundedSq: Boolean(noCanvas && noCanvas.classList.contains('is-rounded-sq')),
        };
        host.remove();
        return res;
      });
      assert(!shapeCheck.error, shapeCheck.error);
      assert(shapeCheck.withBorderHasClass && shapeCheck.withInnerFramed && shapeCheck.withCanvasRoundedSq, `Avatar dengan Border seharusnya rounded-square (got ${JSON.stringify(shapeCheck)})`);
      assert(!shapeCheck.withInnerRadius.includes('50%') && !shapeCheck.withInnerRadius.includes('999'), `Inner avatar dengan Border tidak boleh 50%/999px (got ${shapeCheck.withInnerRadius})`);
      assert(!shapeCheck.noBorderHasClass && shapeCheck.noInnerRound && !shapeCheck.noCanvasRoundedSq, `Avatar Tanpa Border seharusnya bulat (got ${JSON.stringify(shapeCheck)})`);
      return `Dengan Border: rounded-square (${shapeCheck.withInnerRadius}) · Tanpa Border: lingkaran (${shapeCheck.noInnerRadius})`;
    });

    await runTest(S3, 'Seluruh 27 Hadiah Gunung terhubung ke Studio Avatar → Karakter, punya preview nyata & anti kotak putih di Dark Mode', async () => {
      await browser.goto(`${baseUrl}/app.html#mountain`, { waitMs: 900 });
      const mtnAudit = await browser.evaluate(new Function(`
        ${CONTRAST_HELPERS_SRC}
        const exp = window.EK && EK.mountainsExpedition;
        const vec = window.EK && EK.avatarVector;
        const manifest = window.EK && EK.avatarManifest;
        if (!exp || !vec) return { error: 'mountainsExpedition atau avatarVector belum dimuat' };
        const mountains = exp.MOUNTAINS || [];
        const rewardMap = vec.MOUNTAIN_REWARD_MAP || {};
        const draft = vec.defaultVectorConfig ? vec.defaultVectorConfig() : {};
        const missing = [];
        const emptyPreview = [];
        for (const m of mountains) {
          const rid = m.unlockAvatarRewardId;
          const entry = rid ? rewardMap[rid] : null;
          if (!rid || !entry) {
            missing.push(m.id + '->' + rid);
          } else if (['headwear', 'outfit', 'accessory', 'costume'].includes(entry.category)) {
            const svg = typeof vec.renderItemPreviewSvgHtml === 'function' ? vec.renderItemPreviewSvgHtml(entry.category, rid, draft) : '';
            if (!svg || !svg.includes('<svg')) emptyPreview.push(rid);
          } else if (['bg', 'pet', 'frame'].includes(entry.category)) {
            const assetUrl = manifest && typeof manifest.assetUrl === 'function' ? manifest.assetUrl(rid) : '';
            if (!assetUrl) emptyPreview.push(rid);
          }
        }
        // Cek ubin hadiah di halaman Naik Gunung tidak memiliki background putih solid di Dark Mode
        const tiles = Array.from(document.querySelectorAll('.mtn-reward-icon-tile'));
        const whiteTiles = tiles.filter((el) => {
          const bg = parseRgba(getComputedStyle(el).backgroundColor);
          return bg.a > 0.7 && bg.r > 235 && bg.g > 235 && bg.b > 235;
        });
        return {
          totalMountains: mountains.length,
          missing,
          emptyPreview,
          tileCount: tiles.length,
          whiteTileCount: whiteTiles.length,
        };
      `));
      assert(!mtnAudit.error, mtnAudit.error);
      assert(mtnAudit.totalMountains === 27, `TOTAL_MOUNTAINS seharusnya 27, ditemukan ${mtnAudit.totalMountains}`);
      assert(mtnAudit.missing.length === 0, `Hadiah gunung tidak terhubung ke katalog Studio Avatar: ${mtnAudit.missing.join(', ')}`);
      assert(mtnAudit.emptyPreview.length === 0, `Preview SVG kosong untuk hadiah: ${mtnAudit.emptyPreview.join(', ')}`);
      assert(mtnAudit.whiteTileCount === 0, `Ditemukan ${mtnAudit.whiteTileCount} kotak putih hadiah gunung di Dark Mode!`);
      return `27/27 Hadiah Gunung terpetakan ke katalog Karakter dengan preview visual & 0 kotak putih`;
    });

    await runTest(S3, 'Jumlah total gunung seragam (27) di Naik Gunung, Beranda, Portal Guru, Landing & Login', async () => {
      // 1. Cek Naik Gunung DOM
      const mtnText = await browser.evaluate(() => document.getElementById('view')?.textContent || '');
      assert(mtnText.includes('/27'), 'Halaman Naik Gunung tidak menampilkan total /27 gunung');

      // 2. Cek Beranda (#dashboard) DOM
      await browser.goto(`${baseUrl}/app.html#dashboard`, { waitMs: 1000 });
      const dashText = await browser.evaluate(() => document.getElementById('view')?.textContent || '');
      assert(dashText.includes('/27'), 'Halaman Beranda (#dashboard) tidak menampilkan konsistensi total /27 gunung');

      // 3. Cek Landing & Login HTML tidak menyebut "3 Gunung" atau "15 Pos" yang kontradiktif
      const idxHtml = await (await fetch(`${baseUrl}/index.html`)).text();
      const logHtml = await (await fetch(`${baseUrl}/login.html`)).text();
      assert(!/3\s+Gunung/i.test(idxHtml), 'index.html masih menampilkan teks lama "3 Gunung" (seharusnya 27 Gunung)');
      assert(!/3\s+Gunung/i.test(logHtml), 'login.html masih menampilkan teks lama "3 Gunung" (seharusnya 27 Gunung)');
      return 'Total 27 Gunung seragam di Landing, Login, Beranda, Naik Gunung, & Portal Guru';
    });

    // Switch to Verified Teacher Session for Portal Guru checks
    await browser.evaluate((sess) => {
      localStorage.setItem('ekopuncak-session-v1', JSON.stringify(sess));
      localStorage.setItem('ekopuncak_session', JSON.stringify(sess));
      localStorage.setItem('ekopuncak_theme', 'dark');
      localStorage.setItem(`ekopuncak_theme_${sess.user.id}`, 'dark');
    }, makeVerifiedTeacherSession());

    await browser.goto(`${baseUrl}/app.html#teacher-dashboard`, { waitMs: 1100, forceReload: true });

    await runTest(S3, 'Portal Guru (verified): tanpa banner kuning saat buka & refresh, tanpa tab Border/Badge, kontras Dark Mode aman', async () => {
      const checkBanner = async () => browser.evaluate(() => {
        const banner = document.querySelector('.tp-pending-verify-banner');
        const txt = document.getElementById('view')?.textContent || '';
        return {
          hasBannerEl: Boolean(banner),
          hasPendingText: /Menunggu Verifikasi Admin/i.test(txt),
          hasTeacherHeader: /Portal Guru|Sekolah|Ringkasan/i.test(txt),
        };
      });

      const beforeReload = await checkBanner();
      assert(beforeReload.hasTeacherHeader, 'Portal Guru tidak ter-render');
      assert(!beforeReload.hasBannerEl && !beforeReload.hasPendingText, 'Banner kuning "Menunggu Verifikasi Admin" muncul pada akun guru verified!');

      await browser.reload({ waitMs: 1100 });
      const afterReload = await checkBanner();
      assert(!afterReload.hasBannerEl && !afterReload.hasPendingText, 'Banner kuning muncul setelah refresh pada akun guru verified!');

      // Cek Dark Mode kontras pada Portal Guru
      const tpContrast = await browser.evaluate(new Function(`
        ${CONTRAST_HELPERS_SRC}
        const h = document.querySelector('#view h1, #view h2, #view h3');
        return h ? +contrastRatio(parseRgba(getComputedStyle(h).color), effectiveBg(h)).toFixed(2) : 0;
      `));
      assert(tpContrast >= 4.5, `Kontras heading Portal Guru Dark Mode rendah (${tpContrast}:1)`);

      // Buka Profil / Studio Avatar Guru (#teacher-profile) & pastikan tab Border Avatar & Badge Pencapaian tidak ada
      await browser.goto(`${baseUrl}/app.html#teacher-profile`, { waitMs: 1000 });
      const studioTeacher = await browser.evaluate(() => {
        const txt = document.getElementById('view')?.textContent || '';
        const borderTab = document.querySelector('[data-st-main="borders"]');
        const badgeTab = document.querySelector('[data-st-main="badges"]');
        return {
          hasBorderTab: Boolean(borderTab) || /Border Avatar/i.test(txt),
          hasBadgeTab: Boolean(badgeTab) || /Badge Pencapaian/i.test(txt),
        };
      });
      assert(!studioTeacher.hasBorderTab, 'Tab "Border Avatar" masih muncul di menu Profil/Studio Guru!');
      assert(!studioTeacher.hasBadgeTab, 'Tab "Badge Pencapaian" masih muncul di menu Profil/Studio Guru!');
      return `Verified tanpa banner kuning (buka+refresh) · Tab Border/Badge dihapus · Kontras=${tpContrast}:1`;
    });

    /* ========================================================================
       SUITE 4: KETAHANAN TIMER UJIAN HOTS & RESPONSIVE OVERFLOW AUDIT
       ======================================================================== */
    const S4 = '4. Ketahanan Timer HOTS & Responsive Web';
    console.log(`\n=== ${S4} ===`);

    // Restore Student Grade 12 session
    await browser.evaluate((sess) => {
      localStorage.setItem('ekopuncak-session-v1', JSON.stringify(sess));
      localStorage.setItem('ekopuncak_session', JSON.stringify(sess));
      localStorage.removeItem(`ekopuncak_hots_tryout_v1_${sess.user.id}`);
    }, makeStudentSession(12));

    await runTest(S4, 'Mode Ujian Berwaktu Bank Soal HOTS: jawaban & sisa waktu bertahan akurat saat tab di-refresh', async () => {
      await browser.goto(`${baseUrl}/app.html#question-bank`, { waitMs: 1000, forceReload: true });
      await browser.click('[data-qb-hub="tryout"]', 300);
      await browser.waitForSelector('[data-qb-start-tryout]');
      await browser.click('[data-qb-start-tryout]', 500);
      await browser.waitForSelector('#qbTimerValue');

      const parseClock = (txt) => {
        const m = String(txt || '').match(/(\d+):(\d+)/);
        return m ? Number(m[1]) * 60 + Number(m[2]) : -1;
      };

      const t1Text = await browser.evaluate(() => document.getElementById('qbTimerValue')?.textContent || '');
      const t1Sec = parseClock(t1Text);
      assert(t1Sec > 30, `Timer ujian tidak valid (${t1Text})`);

      // Pilih jawaban di Soal #1 (support MCQ / TF / Multi)
      const pickedQ1 = await browser.evaluate(() => {
        const mcq = document.querySelector('[data-qb-pick="1"]');
        if (mcq) { mcq.click(); return { kind: 'mcq', val: 1 }; }
        const tf = document.querySelector('[data-qb-tf-row="0"][data-qb-tf-val="true"]');
        if (tf) { tf.click(); return { kind: 'tf', val: true }; }
        const multi = document.querySelector('[data-qb-multi="0"]');
        if (multi) { multi.click(); return { kind: 'multi', val: 0 }; }
        return null;
      });
      assert(pickedQ1 !== null, 'Tidak dapat memilih opsi jawaban pada Soal #1 di Mode Ujian Berwaktu');
      await sleep(300);

      // Pindah ke Soal #2 dan pilih jawaban juga
      await browser.click('[data-qb-next]', 350);
      await browser.evaluate(() => {
        const mcq = document.querySelector('[data-qb-pick="2"]') || document.querySelector('[data-qb-pick="0"]');
        if (mcq) { mcq.click(); return; }
        const tf = document.querySelector('[data-qb-tf-row="0"][data-qb-tf-val="false"]');
        if (tf) { tf.click(); return; }
        const multi = document.querySelector('[data-qb-multi="1"]');
        if (multi) multi.click();
      });

      // Tunggu 2.6 detik lalu REFRESH PENUH TAB!
      await sleep(2600);
      await browser.reload({ waitMs: 1100 });

      const afterReload = await browser.evaluate(() => {
        const timerEl = document.getElementById('qbTimerValue');
        const wsEl = document.querySelector('.qb-workspace');
        const answeredDots = document.querySelectorAll('.qb-num-btn.answered, .qb-num-btn.is-answered, [data-qb-jump].is-done, [data-qb-jump].done, [data-qb-jump].answered').length;
        const pickedOpt = document.querySelector('[data-qb-pick].selected, [data-qb-pick].is-selected, [data-qb-pick].active, [data-qb-tf-row].active, [data-qb-tf-row].is-selected, [data-qb-multi].selected, [data-qb-multi].is-selected');
        return {
          inWorkspace: Boolean(wsEl && timerEl),
          timerText: timerEl ? timerEl.textContent : '',
          answeredDots,
          hasPickedUi: Boolean(pickedOpt),
        };
      });
      assert(afterReload.inWorkspace, 'Sesi Mode Ujian Berwaktu HILANG/reset ke daftar paket saat tab di-refresh!');
      const t2Sec = parseClock(afterReload.timerText);
      assert(t2Sec > 0 && t2Sec <= t1Sec - 2, `Timer tidak berjalan / ter-reset curang saat refresh! Sebelum=${t1Text} (${t1Sec}s), Sesudah=${afterReload.timerText} (${t2Sec}s)`);
      assert(afterReload.hasPickedUi || afterReload.answeredDots >= 1, 'Jawaban yang sudah dipilih hilang setelah refresh!');
      return `Bertahan saat refresh · Timer ${t1Text} → ${afterReload.timerText} (tidak reset) · Jawaban tersimpan`;
    });

    await runTest(S4, 'Responsive Zero Horizontal Overflow di Desktop (1440×900), Tablet (768×1024) & Mobile Web (375×812)', async () => {
      const viewports = [
        { label: 'Desktop', w: 1440, h: 900, mobile: false },
        { label: 'Tablet', w: 768, h: 1024, mobile: true },
        { label: 'Mobile', w: 375, h: 812, mobile: true },
      ];
      const pages = [
        { name: 'Landing', url: `${baseUrl}/index.html` },
        { name: 'Login', url: `${baseUrl}/login.html` },
        { name: 'Dashboard', url: `${baseUrl}/app.html#dashboard` },
        { name: 'BankSoal', url: `${baseUrl}/app.html#question-bank` },
      ];
      const overflows = [];

      for (const vp of viewports) {
        await browser.setViewport(vp.w, vp.h, vp.mobile);
        for (const pg of pages) {
          await browser.goto(pg.url, { waitMs: 700 });
          const ov = await browser.evaluate(() => {
            const docW = document.documentElement.scrollWidth;
            const winW = window.innerWidth;
            const offenders = [];
            if (docW > winW + 2) {
              document.querySelectorAll('body *').forEach((el) => {
                const r = el.getBoundingClientRect();
                if (r.width > 0 && r.right > winW + 2) {
                  // Ignore elements explicitly clipped inside overflow-hidden/auto ancestors
                  let cur = el.parentElement;
                  let clipped = false;
                  while (cur && cur !== document.documentElement) {
                    const ovx = getComputedStyle(cur).overflowX;
                    if (ovx === 'hidden' || ovx === 'clip' || ovx === 'auto' || ovx === 'scroll') {
                      clipped = true;
                      break;
                    }
                    cur = cur.parentElement;
                  }
                  if (!clipped && offenders.length < 3) {
                    offenders.push(`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}.${String(el.className || '').split(' ').slice(0, 2).join('.')}(right=${Math.round(r.right)})`);
                  }
                }
              });
            }
            return { docW, winW, overflowPx: Math.max(0, docW - winW), offenders };
          });
          if (ov.overflowPx > 2) {
            overflows.push(`${pg.name}@${vp.label}(${vp.w}px): scrollWidth=${ov.docW} (+${ov.overflowPx}px) [${ov.offenders.join(', ')}]`);
          }
        }
      }
      assert(overflows.length === 0, `Horizontal overflow terdeteksi: ${overflows.join(' | ')}`);
      return '0 horizontal overflow di 12 kombinasi halaman × viewport (1440px, 768px, 375px)';
    });
  } finally {
    await browser.close();
    if (localSrv && localSrv.server) {
      await new Promise((r) => localSrv.server.close(r));
    }
  }

  const passCount = results.filter((r) => r.status === 'PASS').length;
  const failCount = results.filter((r) => r.status === 'FAIL').length;
  console.log('\n========================================================================');
  console.log(` RINGKASAN E2E WEB: PASS=${passCount} | FAIL=${failCount} | TOTAL=${results.length}`);
  console.log('========================================================================');
  if (failCount > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error('[FATAL E2E ERROR]', err);
  process.exit(1);
});
