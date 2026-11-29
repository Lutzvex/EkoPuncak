#!/usr/bin/env node
/**
 * EkoPuncak — Rank Emblem Asset Builder Wrapper (`scripts/build-rank-assets.mjs`)
 * Menjalankan pemrosesan edge flood-fill PNG transparan 512x512 via Python Pillow
 * dan menyalin ke `public/assets/ranks/` (Web) + `ekopuncak-mobile/assets/ranks/` (Mobile)
 * beserta manifest static require `ekopuncak-mobile/src/data/rank-assets.js`.
 */
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const pyScript = path.join(__dirname, 'build-rank-assets.py');

execFileSync('python', [pyScript], { stdio: 'inherit' });
