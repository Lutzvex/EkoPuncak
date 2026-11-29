#!/usr/bin/env node
/**
 * EkoPuncak — Automated Textbook PDF Slicer Wrapper
 * Menjalankan `scripts/build-textbooks-pdf.py` (pypdf) untuk memotong
 * 3 buku paket Kemendikbudristek di `assets/textbooks/raw/` menjadi 21 PDF
 * ringan per bab ke `public/assets/textbooks/`.
 *
 * Penggunaan:
 *   node scripts/build-textbooks-pdf.mjs
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pyScript = path.join(__dirname, 'build-textbooks-pdf.py');

const candidates = process.platform === 'win32' ? ['python', 'py'] : ['python3', 'python'];
let ran = false;

for (const cmd of candidates) {
  const res = spawnSync(cmd, [pyScript], { stdio: 'inherit' });
  if (res.error && res.error.code === 'ENOENT') continue;
  ran = true;
  process.exit(res.status ?? 0);
}

if (!ran) {
  console.error('Python 3 + pypdf diperlukan. Jalankan: pip install pypdf');
  process.exit(1);
}
