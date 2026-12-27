#!/usr/bin/env node
// Menyalin hasil build Soluna (soluna.html, assets/soluna/*, public/models/*.vrm,
// serta supabase-config.js) ke ekopuncak-mobile/assets/soluna-bundle/ agar siap
// dibundel ke Expo Prebuild / EAS Build Android & iOS dan dilayani oleh local HTTP server.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MOBILE_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(MOBILE_ROOT, '..');
const TARGET_ROOT = path.join(MOBILE_ROOT, 'assets', 'soluna-bundle');

const REQUIRED_VRM_MODELS = [
  'Luna_Uniform.vrm',
  'Luna_Dress.vrm',
  'Ren_Uniform.vrm',
  'Ren_Tuxedo.vrm',
];

const OPTIONAL_BRAND_FILES = [
  ['favicon.ico', 'favicon.ico'],
  ['assets/brand/favicon-32x32.png', 'assets/brand/favicon-32x32.png'],
  ['assets/brand/favicon-16x16.png', 'assets/brand/favicon-16x16.png'],
  ['assets/brand/apple-touch-icon.png', 'assets/brand/apple-touch-icon.png'],
];

const BLOCKED_NAMES = new Set([
  '.DS_Store',
  'Thumbs.db',
  '.env',
  '.env.local',
  'raw',
]);

const copiedManifestEntries = [];
let totalBytes = 0;
const hashCtx = crypto.createHash('sha256');

function copyFileRecorded(srcPath, relDestPath) {
  const normalizedRel = relDestPath.split(path.sep).join('/');
  const destPath = path.join(TARGET_ROOT, normalizedRel);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.copyFileSync(srcPath, destPath);
  const stat = fs.statSync(destPath);
  totalBytes += stat.size;

  // Untuk file kecil (< 2 MB) hash isi langsung; untuk model .vrm besar hash metadata + cuplikan header/tail
  if (stat.size <= 2 * 1024 * 1024) {
    hashCtx.update(normalizedRel);
    hashCtx.update(fs.readFileSync(destPath));
  } else {
    hashCtx.update(`${normalizedRel}:${stat.size}:${Math.floor(stat.mtimeMs)}`);
  }

  copiedManifestEntries.push({
    path: normalizedRel,
    size: stat.size,
  });
}

function copyDirRecursive(srcDir, relDestPrefix) {
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.name || BLOCKED_NAMES.has(entry.name) || /^\.env(?:\.|$)/i.test(entry.name)) {
      continue;
    }
    const srcPath = path.join(srcDir, entry.name);
    const nextRel = relDestPrefix ? `${relDestPrefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, nextRel);
    } else if (entry.isFile()) {
      copyFileRecorded(srcPath, nextRel);
    }
  }
}

function main() {
  const solunaHtmlSrc = path.join(REPO_ROOT, 'soluna.html');
  const solunaAssetsSrc = path.join(REPO_ROOT, 'assets', 'soluna');
  const modelsSrc = path.join(REPO_ROOT, 'public', 'models');
  const supabaseCfgSrc = path.join(REPO_ROOT, 'src', 'config', 'supabase-config.js');
  const monetizationSvcSrc = path.join(REPO_ROOT, 'src', 'core', 'monetization-service.js');

  if (!fs.existsSync(solunaHtmlSrc)) {
    throw new Error('File soluna.html tidak ditemukan di root EkoPuncak.');
  }
  if (!fs.existsSync(solunaAssetsSrc)) {
    throw new Error('Folder assets/soluna tidak ditemukan. Jalankan "npm run build" di root EkoPuncak terlebih dahulu.');
  }
  if (!fs.existsSync(modelsSrc)) {
    throw new Error('Folder public/models tidak ditemukan di root EkoPuncak.');
  }

  fs.rmSync(TARGET_ROOT, { recursive: true, force: true });
  fs.mkdirSync(TARGET_ROOT, { recursive: true });

  // 1. Entry HTML
  copyFileRecorded(solunaHtmlSrc, 'soluna.html');

  // 2. Hasil build Vite Soluna (soluna.js, soluna.css, chunks/*)
  copyDirRecursive(solunaAssetsSrc, 'assets/soluna');

  // 3. Keempat model 3D .vrm ke /models/*.vrm (sesuai CHARACTER_MODEL_FILES)
  const modelFiles = fs
    .readdirSync(modelsSrc, { withFileTypes: true })
    .filter((ent) => ent.isFile() && ent.name.toLowerCase().endsWith('.vrm'));
  for (const ent of modelFiles) {
    copyFileRecorded(path.join(modelsSrc, ent.name), `models/${ent.name}`);
  }

  // 4. Konfigurasi Supabase publik non-rahasia (anon key) & layanan monetisasi yang direferensikan soluna.html
  if (fs.existsSync(supabaseCfgSrc)) {
    copyFileRecorded(supabaseCfgSrc, 'src/config/supabase-config.js');
  }
  if (fs.existsSync(monetizationSvcSrc)) {
    copyFileRecorded(monetizationSvcSrc, 'src/core/monetization-service.js');
  }

  // 5. Ikon opsional agar tidak menimbulkan 404 pada WebView
  for (const [srcRel, destRel] of OPTIONAL_BRAND_FILES) {
    const abs = path.join(REPO_ROOT, srcRel);
    if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
      copyFileRecorded(abs, destRel);
    }
  }

  // Verifikasi kelengkapan file wajib Soluna
  const mandatoryRelPaths = [
    'soluna.html',
    'assets/soluna/soluna.js',
    'assets/soluna/soluna.css',
    ...REQUIRED_VRM_MODELS.map((m) => `models/${m}`),
  ];
  for (const rel of mandatoryRelPaths) {
    const full = path.join(TARGET_ROOT, rel);
    if (!fs.existsSync(full) || fs.statSync(full).size === 0) {
      throw new Error(`Aset Soluna wajib tidak lengkap setelah sinkronisasi: ${rel}`);
    }
  }

  // Pastikan tidak ada rahasia/server code yang ikut tersalin
  for (const forbidden of ['.env', '.env.local', 'api']) {
    if (fs.existsSync(path.join(TARGET_ROOT, forbidden))) {
      throw new Error(`Pelanggaran keamanan: ${forbidden} tidak boleh berada di soluna-bundle!`);
    }
  }

  const pkg = JSON.parse(fs.readFileSync(path.join(MOBILE_ROOT, 'package.json'), 'utf8'));
  const bundleHash = hashCtx.digest('hex').slice(0, 16);
  const manifest = {
    appVersion: pkg.version || '1.6.0',
    bundleHash,
    syncedAt: new Date().toISOString(),
    totalFiles: copiedManifestEntries.length,
    totalBytes,
    files: copiedManifestEntries.sort((a, b) => a.path.localeCompare(b.path)),
  };

  fs.writeFileSync(
    path.join(TARGET_ROOT, 'soluna-manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
    'utf8'
  );

  const mb = (totalBytes / (1024 * 1024)).toFixed(2);
  console.log(
    `[sync-soluna-mobile] Berhasil menyalin ${copiedManifestEntries.length} file (${mb} MB, hash=${bundleHash}) ke ekopuncak-mobile/assets/soluna-bundle/`
  );
  for (const item of manifest.files) {
    const sizeLabel =
      item.size >= 1024 * 1024
        ? `${(item.size / (1024 * 1024)).toFixed(2)} MB`
        : `${(item.size / 1024).toFixed(1)} KB`;
    console.log(`  - ${item.path} (${sizeLabel})`);
  }
}

main();
