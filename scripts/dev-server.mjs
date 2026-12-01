#!/usr/bin/env node
/* ==========================================================================
   EkoPuncak — Lightweight Zero-Dependency Local Dev Server (Anti-Crash Windows)
   File: scripts/dev-server.mjs
   --------------------------------------------------------------------------
   Pengganti `npx vercel dev` yang sering crash UV_HANDLE_CLOSING di Windows:
   1. Otomatis memuat variabel lingkungan dari `.env.local` (dan `.env` opsional).
   2. Menyajikan file statis proyek di http://localhost:3000 (+ rewrite /app, /login).
   3. Menjalankan handler serverless `/api/ekotutor` & `/api/ekotutor-transcribe`
      secara lokal dengan adapter kompatibel Vercel (`res.status/json/send/setHeader`).
   4. Log singkat setiap request (status HTTP + provider/model, TANPA mencetak API key).
   ========================================================================== */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PORT = Math.max(1, Number(process.env.PORT) || 3000);
const MAX_API_BODY_BYTES = 4 * 1024 * 1024; // 4 MB

const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.cjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.webm': 'audio/webm',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
});

function loadEnvFile(filePath, override = false) {
  if (!fs.existsSync(filePath)) return 0;
  let loaded = 0;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim().replace(/^export\s+/, '');
    if (!key) continue;
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"') && val.length >= 2) ||
      (val.startsWith("'") && val.endsWith("'") && val.length >= 2)
    ) {
      val = val.slice(1, -1);
    }
    if (override || !process.env[key]) {
      process.env[key] = val;
      loaded += 1;
    }
  }
  return loaded;
}

const loadedDotEnv = loadEnvFile(path.join(ROOT_DIR, '.env'), false);
const loadedLocalEnv = loadEnvFile(path.join(ROOT_DIR, '.env.local'), true);

// Pastikan environment non-produksi agar localhost selalu diizinkan oleh CORS API lokal
if (!process.env.VERCEL_ENV) {
  process.env.VERCEL_ENV = 'development';
}

const require = createRequire(import.meta.url);
const API_ROUTES = {
  '/api/ekotutor': path.join(ROOT_DIR, 'api', 'ekotutor.js'),
  '/api/ekotutor-transcribe': path.join(ROOT_DIR, 'api', 'ekotutor-transcribe.js'),
};

function readBodyBuffer(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let aborted = false;

    req.on('data', (chunk) => {
      if (aborted) return;
      total += chunk.length;
      if (total > maxBytes) {
        aborted = true;
        const err = new Error('PAYLOAD_TOO_LARGE');
        err.statusCode = 413;
        reject(err);
        req.resume();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!aborted) resolve(Buffer.concat(chunks));
    });
    req.on('error', (err) => {
      if (!aborted) reject(err);
    });
  });
}

function createVercelCompatRes(rawRes, metaOut) {
  const res = rawRes;
  res.status = function status(code) {
    res.statusCode = Number(code) || 200;
    return res;
  };
  res.json = function json(obj) {
    if (obj && typeof obj === 'object') {
      if (obj.provider) metaOut.provider = String(obj.provider);
      if (obj.model) metaOut.model = String(obj.model);
      if (obj.error) metaOut.error = String(obj.error).slice(0, 120);
    }
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
    }
    if (!res.writableEnded) {
      res.end(JSON.stringify(obj));
    }
    return res;
  };
  res.send = function send(payload) {
    if (res.writableEnded) return res;
    if (payload === undefined || payload === null) {
      res.end();
      return res;
    }
    if (typeof payload === 'object' && !Buffer.isBuffer(payload)) {
      return res.json(payload);
    }
    if (!res.headersSent && !res.getHeader('Content-Type')) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    }
    res.end(payload);
    return res;
  };
  return res;
}

async function handleApiRoute(req, res, pathname) {
  const start = Date.now();
  const metaOut = { provider: '', model: '', error: '' };
  const compatRes = createVercelCompatRes(res, metaOut);
  const handlerPath = API_ROUTES[pathname];

  try {
    let rawBuf = Buffer.alloc(0);
    if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS') {
      rawBuf = await readBodyBuffer(req, MAX_API_BODY_BYTES);
    }

    const rawText = rawBuf.toString('utf8');
    const ctype = String(req.headers['content-type'] || '').toLowerCase();
    if (rawText) {
      if (ctype.includes('application/json') || rawText.trim().startsWith('{')) {
        try {
          req.body = JSON.parse(rawText);
        } catch (e) {
          req.body = rawText;
        }
      } else {
        req.body = rawText;
      }
    } else {
      req.body = {};
    }

    // Muat handler (hot-reload ringan bila sedang dev atau gunakan cache CJS standar)
    const handler = require(handlerPath);
    await handler(req, compatRes);
  } catch (err) {
    if (!compatRes.writableEnded) {
      const code = err && err.statusCode === 413 ? 413 : 500;
      compatRes.status(code).json({
        ok: false,
        error: code === 413 ? 'Ukuran payload melebihi batas 4 MB.' : 'Terjadi kesalahan internal pada API lokal.',
      });
    }
  } finally {
    const ms = Date.now() - start;
    const tag = [metaOut.provider, metaOut.model].filter(Boolean).join(' · ');
    const extra = tag ? ` (${tag})` : metaOut.error ? ` [${metaOut.error}]` : '';
    console.log(`[API] ${req.method} ${pathname} -> ${res.statusCode}${extra} ${ms}ms`);
  }
}

function resolveStaticFile(pathname) {
  let target = pathname;
  if (target === '/' || target === '') target = '/index.html';
  else if (target === '/app' || target === '/app/') target = '/app.html';
  else if (target === '/login' || target === '/login/' || target === '/register' || target === '/register/') {
    target = '/login.html';
  }

  let decoded = target;
  try {
    decoded = decodeURIComponent(target);
  } catch (e) {
    return null;
  }

  // Cegah path traversal keluar root proyek
  const absPath = path.resolve(ROOT_DIR, `.${decoded}`);
  if (!absPath.startsWith(ROOT_DIR)) return null;

  if (fs.existsSync(absPath) && fs.statSync(absPath).isFile()) {
    return absPath;
  }
  if (!path.extname(absPath)) {
    const htmlAlt = `${absPath}.html`;
    if (htmlAlt.startsWith(ROOT_DIR) && fs.existsSync(htmlAlt) && fs.statSync(htmlAlt).isFile()) {
      return htmlAlt;
    }
  }
  return null;
}

const server = http.createServer(async (req, res) => {
  try {
    const parsed = new URL(req.url || '/', `http://localhost:${PORT}`);
    const pathname = parsed.pathname.replace(/\/+$/, '') || '/';

    if (Object.prototype.hasOwnProperty.call(API_ROUTES, pathname)) {
      await handleApiRoute(req, res, pathname);
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.statusCode = 405;
      res.setHeader('Allow', 'GET, HEAD');
      res.end('Method Not Allowed');
      return;
    }

    const filePath = resolveStaticFile(pathname);
    if (!filePath) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.statusCode = 200;
    res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-cache');

    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    const stream = fs.createReadStream(filePath);
    stream.on('error', () => {
      if (!res.headersSent) res.statusCode = 500;
      if (!res.writableEnded) res.end('Internal Server Error');
    });
    stream.pipe(res);
  } catch (err) {
    if (!res.headersSent) res.statusCode = 500;
    if (!res.writableEnded) res.end('Server Error');
  }
});

server.listen(PORT, '127.0.0.1', () => {
  const groqReady = Boolean(String(process.env.GROQ_API_KEY || '').trim());
  const geminiReady = Boolean(String(process.env.GEMINI_API_KEY || '').trim());
  const sbAnonReady = Boolean(String(process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim());
  console.log('');
  console.log('==================================================================');
  console.log(` EkoPuncak Local Dev Server aktif di: http://localhost:${PORT}`);
  console.log(` App  : http://localhost:${PORT}/app`);
  console.log(` Login: http://localhost:${PORT}/login`);
  console.log(` Env  : .env (${loadedDotEnv}) + .env.local (${loadedLocalEnv}) | GROQ=${groqReady ? 'OK' : 'MISSING'} | GEMINI=${geminiReady ? 'OK' : 'OPT'} | SUPABASE_ANON=${sbAnonReady ? 'OK' : 'MISSING'}`);
  console.log('==================================================================');
  console.log('');
});

process.on('SIGINT', () => {
  console.log('\nMenutup EkoPuncak Local Dev Server...');
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 500).unref();
});
