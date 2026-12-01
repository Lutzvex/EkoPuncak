/* ==========================================================================
   EkoPuncak Desktop — Web App Asset Synchronizer
   File: ekopuncak-desktop/scripts/sync-web.mjs
   --------------------------------------------------------------------------
   Membersihkan `ekopuncak-desktop/web-dist/` lalu menyalin aset aplikasi web
   inti (`app.html`, `login.html`, `privacy.html`, `src/`, `assets/`) serta
   ikon build dari root proyek.
   DILARANG menyalin `index.html`, `api/`, `ekopuncak-mobile/`, `.env*`, atau
   `downloads/`.
   ========================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DESKTOP_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(DESKTOP_ROOT, '..');
const WEB_DIST_DIR = path.join(DESKTOP_ROOT, 'web-dist');
const BUILD_DIR = path.join(DESKTOP_ROOT, 'build');

const ALLOWED_ROOT_FILES = ['app.html', 'login.html', 'privacy.html'];
const OPTIONAL_ROOT_FILES = ['favicon.ico'];
const ALLOWED_ROOT_DIRS = ['src', 'assets'];
const OPTIONAL_ROOT_DIRS = ['public'];

const BLOCKED_NAMES = new Set([
  'index.html',
  'api',
  'ekopuncak-mobile',
  'ekopuncak-desktop',
  'downloads',
  'node_modules',
  '.git',
  '.vercel',
  '.DS_Store',
  'Thumbs.db',
  '__pycache__',
]);

let copiedFiles = 0;
let copiedBytes = 0;

function isBlockedEntry(name) {
  if (!name) return true;
  if (BLOCKED_NAMES.has(name)) return true;
  if (/^\.env(?:\.|$)/i.test(name)) return true;
  return false;
}

function copyFileSafe(srcPath, destPath) {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.copyFileSync(srcPath, destPath);
  const stat = fs.statSync(destPath);
  copiedFiles += 1;
  copiedBytes += stat.size;
}

function copyDirRecursive(srcDir, destDir, opts = {}) {
  fs.mkdirSync(destDir, { recursive: true });
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    if (isBlockedEntry(entry.name)) continue;
    if (opts.skipRawDir && entry.isDirectory() && entry.name.toLowerCase() === 'raw') continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath, opts);
    } else if (entry.isFile()) {
      copyFileSafe(srcPath, destPath);
    }
  }
}

function main() {
  // 1. Bersihkan web-dist lama
  fs.rmSync(WEB_DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(WEB_DIST_DIR, { recursive: true });

  // 2. Salin file HTML inti & aset root opsional (tanpa index.html)
  for (const fileName of ALLOWED_ROOT_FILES) {
    const srcPath = path.join(REPO_ROOT, fileName);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`File wajib tidak ditemukan di root proyek: ${fileName}`);
    }
    copyFileSafe(srcPath, path.join(WEB_DIST_DIR, fileName));
  }
  for (const fileName of OPTIONAL_ROOT_FILES) {
    const srcPath = path.join(REPO_ROOT, fileName);
    if (fs.existsSync(srcPath) && fs.statSync(srcPath).isFile()) {
      copyFileSafe(srcPath, path.join(WEB_DIST_DIR, fileName));
    }
  }

  // 3. Salin folder src/, assets/, dan public/ (ikon Kasta Liga, media soal & PDF buku paket)
  for (const dirName of ALLOWED_ROOT_DIRS) {
    const srcDir = path.join(REPO_ROOT, dirName);
    if (!fs.existsSync(srcDir)) {
      throw new Error(`Folder wajib tidak ditemukan di root proyek: ${dirName}`);
    }
    copyDirRecursive(srcDir, path.join(WEB_DIST_DIR, dirName), {
      skipRawDir: dirName === 'assets',
    });
  }
  for (const dirName of OPTIONAL_ROOT_DIRS) {
    const srcDir = path.join(REPO_ROOT, dirName);
    if (fs.existsSync(srcDir) && fs.statSync(srcDir).isDirectory()) {
      copyDirRecursive(srcDir, path.join(WEB_DIST_DIR, dirName));
    }
  }

  // 4. Sinkronkan ikon 512x512 ke ekopuncak-desktop/build/icon.png
  const iconSrc = path.join(REPO_ROOT, 'assets', 'brand', 'logo-512.png');
  if (fs.existsSync(iconSrc)) {
    fs.mkdirSync(BUILD_DIR, { recursive: true });
    fs.copyFileSync(iconSrc, path.join(BUILD_DIR, 'icon.png'));
  }

  // 5. Verifikasi pagar keamanan pasca-salin
  const forbiddenCheck = ['index.html', '.env', '.env.local', 'api', 'downloads', 'ekopuncak-mobile'];
  for (const f of forbiddenCheck) {
    if (fs.existsSync(path.join(WEB_DIST_DIR, f))) {
      throw new Error(`Pelanggaran keamanan sync-web: ${f} tidak boleh ada di web-dist!`);
    }
  }

  const mb = (copiedBytes / (1024 * 1024)).toFixed(2);
  console.log(`[sync-web] Berhasil menyalin ${copiedFiles} file (${mb} MB) ke ekopuncak-desktop/web-dist/`);
}

main();
