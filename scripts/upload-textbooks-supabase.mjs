#!/usr/bin/env node
/**
 * EkoPuncak — Optional Uploader untuk Potongan PDF Buku Paket ke Supabase Storage
 * -------------------------------------------------------------------------------
 * Mengunggah seluruh file PDF hasil potongan di `public/assets/textbooks/`
 * ke bucket Supabase Storage `textbooks` (public read) agar aplikasi Mobile
 * React Native Expo dapat membaca PDF langsung dari cloud tanpa membebani ukuran APK.
 *
 * Prasyarat Environment Variables:
 *   SUPABASE_URL              (default: https://tpmlnvzildurclxxdqkj.supabase.co)
 *   SUPABASE_SERVICE_ROLE_KEY (wajib untuk membuat bucket & unggah objek publik)
 *
 * Penggunaan:
 *   SUPABASE_SERVICE_ROLE_KEY="..." node scripts/upload-textbooks-supabase.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'assets', 'textbooks');

const SUPABASE_URL = (process.env.SUPABASE_URL || 'https://tpmlnvzildurclxxdqkj.supabase.co').replace(/\/+$/, '');
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const BUCKET = process.env.TEXTBOOK_BUCKET || 'textbooks';

if (!SERVICE_KEY) {
  console.error('[ERROR] Set environment variable SUPABASE_SERVICE_ROLE_KEY terlebih dahulu.');
  console.error('Contoh PowerShell:');
  console.error('  $env:SUPABASE_SERVICE_ROLE_KEY="eyJ..."; node scripts/upload-textbooks-supabase.mjs');
  process.exit(1);
}

async function ensurePublicBucket() {
  const res = await fetch(`${SUPABASE_URL}/storage/v1/bucket`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${SERVICE_KEY}`,
      apikey: SERVICE_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      id: BUCKET,
      name: BUCKET,
      public: true,
      allowed_mime_types: ['application/pdf'],
      file_size_limit: 25 * 1024 * 1024,
    }),
  });
  if (res.ok) {
    console.log(`[BUCKET] Bucket publik "${BUCKET}" berhasil dibuat.`);
  } else if (res.status === 409) {
    console.log(`[BUCKET] Bucket "${BUCKET}" sudah tersedia.`);
  } else {
    const txt = await res.text().catch(() => '');
    console.warn(`[BUCKET] Info status ${res.status}: ${txt}`);
  }
}

async function uploadPdf(fileName, fullPath) {
  const buf = fs.readFileSync(fullPath);
  const endpoint = `${SUPABASE_URL}/storage/v1/object/${encodeURIComponent(BUCKET)}/${encodeURIComponent(fileName)}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${SERVICE_KEY}`,
      apikey: SERVICE_KEY,
      'Content-Type': 'application/pdf',
      'x-upsert': 'true',
      'cache-control': '31536000',
    },
    body: buf,
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`Upload gagal (${res.status}) untuk ${fileName}: ${txt}`);
  }
  return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${encodeURIComponent(fileName)}`;
}

async function main() {
  if (!fs.existsSync(OUT_DIR)) {
    console.error(`[ERROR] Folder ${OUT_DIR} belum ada. Jalankan dulu: node scripts/build-textbooks-pdf.mjs`);
    process.exit(1);
  }
  await ensurePublicBucket();
  const pdfFiles = fs.readdirSync(OUT_DIR).filter((f) => f.toLowerCase().endsWith('.pdf')).sort();
  console.log(`[UPLOAD] Mengunggah ${pdfFiles.length} file PDF ke bucket "${BUCKET}"...`);

  for (const fileName of pdfFiles) {
    const fullPath = path.join(OUT_DIR, fileName);
    const kb = Math.round(fs.statSync(fullPath).size / 1024);
    const pubUrl = await uploadPdf(fileName, fullPath);
    console.log(`  OK (${kb} KB): ${pubUrl}`);
  }
  console.log('[SELESAI] Semua potongan PDF Buku Paket siap diakses oleh Web & Mobile.');
}

main().catch((err) => {
  console.error('[FATAL]', err.message || err);
  process.exit(1);
});
