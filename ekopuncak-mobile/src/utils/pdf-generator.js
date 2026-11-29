/* ==========================================================================
   EkoPuncak Mobile — Official Textbook PDF Launcher, Offline Downloader &
   In-App Cheat Sheet PDF Generator (Expo SDK 58)
   - Membuka potongan PDF Buku Paket Resmi Kemendikbudristek via `expo-web-browser`
     (Chrome Custom Tabs / SFSafariViewController) dari Supabase Storage bucket
     `textbooks` atau dev server lokal tanpa membundel PDF ke APK.
   - Mengunduh & menyimpan offline / membagikan PDF via `expo-file-system` (SDK 58
     `File` + `Paths.cache`) + `expo-sharing`.
   - Tetap menyediakan generator Cheat Sheet offline via `expo-print` + `expo-sharing`.
   ========================================================================== */
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as WebBrowser from 'expo-web-browser';
import { File, Paths } from 'expo-file-system';
import { Linking } from 'react-native';
import { SUPABASE_CONFIG } from '../config/supabase-mobile';
import { getMobileTextbookCandidateUrls } from '../data/textbook-library';

const GRADE_COLORS = {
  10: { main: '#0EA5E9', dark: '#0284C7', label: 'Kelas 10 · Fase E' },
  11: { main: '#6366F1', dark: '#4F46E5', label: 'Kelas 11 · Fase F1' },
  12: { main: '#10B981', dark: '#059669', label: 'Kelas 12 · Fase F2' },
};

const esc = (s) =>
  String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export function getStoragePdfUrl(chapterId, docType) {
  const bucket = SUPABASE_CONFIG.PDF_STORAGE_BUCKET || 'course_pdfs';
  if (!chapterId || !docType) return null;
  return `${SUPABASE_CONFIG.SUPABASE_URL}/storage/v1/object/public/${bucket}/${encodeURIComponent(chapterId)}-${encodeURIComponent(docType)}.pdf`;
}

export async function resolveAvailableTextbookUrl(item) {
  const candidates = getMobileTextbookCandidateUrls(item);
  if (!candidates.length) return null;
  for (const url of candidates) {
    try {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 4500) : null;
      const res = await fetch(url, {
        method: 'HEAD',
        signal: controller ? controller.signal : undefined,
      });
      if (timer) clearTimeout(timer);
      if (res && res.ok) return url;
    } catch (e) {
      /* lanjut ke kandidat berikutnya */
    }
  }
  return candidates[0];
}

/**
 * Buka PDF Buku Paket Resmi Kemendikbudristek via `expo-web-browser`
 * (fallback otomatis ke Linking.openURL bila dibutuhkan).
 */
export async function openTextbookPdfInBrowser(item) {
  if (!item) return { ok: false, error: 'Buku paket tidak ditemukan.' };
  const url = await resolveAvailableTextbookUrl(item);
  if (!url) return { ok: false, error: 'URL Buku Paket belum tersedia.' };

  try {
    if (WebBrowser && typeof WebBrowser.openBrowserAsync === 'function') {
      await WebBrowser.openBrowserAsync(url, {
        presentationStyle:
          WebBrowser.WebBrowserPresentationStyle &&
          WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
        showTitle: true,
        enableBarCollapsing: true,
      });
      return { ok: true, url, viewer: 'web-browser' };
    }
  } catch (e) {
    /* fallback ke Linking */
  }

  try {
    await Linking.openURL(url);
    return { ok: true, url, viewer: 'linking' };
  } catch (e) {
    return { ok: false, error: e?.message || 'Gagal membuka PDF buku paket.' };
  }
}

/**
 * Unduh potongan PDF Buku Paket Resmi ke penyimpanan cache lokal (expo-file-system SDK 58)
 * lalu buka dialog Bagikan / Simpan Offline (`expo-sharing`).
 */
export async function downloadAndShareTextbookPdf(item) {
  if (!item) return { ok: false, error: 'Dokumen buku paket tidak ditemukan.' };
  const url = await resolveAvailableTextbookUrl(item);
  if (!url) return { ok: false, error: 'Tautan unduhan buku paket belum tersedia.' };

  const safeName = String(item.fileName || `${item.id || 'textbook'}.pdf`).replace(/[^a-zA-Z0-9._-]/g, '_');

  try {
    const targetFile = new File(Paths.cache, safeName);
    const downloaded = await File.downloadFileAsync(url, targetFile, { idempotent: true });
    const fileUri = downloaded?.uri || targetFile.uri;

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/pdf',
        dialogTitle: item.title || safeName,
        UTI: 'com.adobe.pdf',
      });
    }
    return { ok: true, uri: fileUri, fileName: safeName, source: 'textbook' };
  } catch (e) {
    const msg = String(e?.message || '');
    if (/404|400|UnableToDownload/i.test(msg)) {
      return {
        ok: false,
        needsUpload: true,
        error:
          'File PDF buku paket belum diunggah ke server penyimpanan cloud. Jalankan skrip upload-textbooks-supabase.mjs atau buka versi Cheat Sheet offline.',
      };
    }
    return {
      ok: false,
      error: msg || 'Gagal mengunduh PDF buku paket. Pastikan koneksi internet aktif.',
    };
  }
}

export function buildPdfDocument(chapter, docType = 'cheatsheet') {
  if (!chapter) return null;
  const type = ['modul', 'cheatsheet', 'lks'].includes(docType) ? docType : 'cheatsheet';
  const grade = Number(chapter.kelas || chapter.grade_level) || 10;
  const palette = GRADE_COLORS[grade] || GRADE_COLORS[10];
  const pdfMeta = (chapter.pdfs || []).find((p) => p.type === type) || {
    id: `${chapter.id}-${type}`,
    title: `${type === 'cheatsheet' ? 'Cheat Sheet Rumus & Poin Inti' : type.toUpperCase()} — ${chapter.title}`,
    badge: type === 'cheatsheet' ? '⚡ Cheat Sheet Rumus & Poin Inti' : '📘 Modul Ringkas Bab',
    fileName: `EkoPuncak-Kls${grade}-Bab${chapter.no || 1}-${type}.pdf`,
  };

  const pages = [];
  if (type === 'modul') {
    pages.push({
      heading: chapter.title,
      tag: 'MODUL LENGKAP EKONOMI SMA · HAL 1',
      sections: [
        { title: 'Cakupan Sub-Materi', bullets: chapter.subtopics || [] },
        ...(chapter.sections || []).slice(0, 2).map((s) => ({ title: s.h, text: s.p })),
      ],
    });
    pages.push({
      heading: `Pendalaman, Rumus & Studi Kasus — ${chapter.title}`,
      tag: 'PEMBAHASAN & RUMUS · HAL 2',
      sections: [
        ...(chapter.sections || []).slice(2).map((s) => ({ title: s.h, text: s.p })),
        { title: 'Poin Kunci Wajib Ingat', bullets: chapter.keyPoints || [] },
        { title: 'Rumus Inti', formulas: chapter.formulas || [] },
        ...(chapter.example ? [{ title: 'Studi Kasus & Penyelesaian', text: chapter.example.q, bullets: chapter.example.steps, answer: `Hasil Akhir: ${chapter.example.a}` }] : []),
      ],
    });
  } else if (type === 'cheatsheet') {
    pages.push({
      heading: `Cheat Sheet: ${chapter.title}`,
      tag: 'RINGKASAN KILAT RUMUS & POIN INTI · 1–2 HAL',
      sections: [
        { title: 'Rumus Inti & Kaidah Cepat', formulas: (chapter.formulas && chapter.formulas.length) ? chapter.formulas : [{ name: 'Peta Kata Kunci', f: (chapter.subtopics || []).join(' | '), note: 'Pahami relasi antar-konsep.' }] },
        { title: 'Poin Emas Ujian', bullets: chapter.keyPoints || [] },
        ...(chapter.example ? [{ title: 'Contoh Kilat', text: chapter.example.q, answer: `Kunci Cepat: ${chapter.example.a}` }] : []),
      ],
    });
  } else {
    const keys = ['A', 'B', 'C', 'D', 'E'];
    const qs = chapter.quiz || [];
    pages.push({
      heading: `Lembar Kerja Latihan Mandiri — ${chapter.title}`,
      tag: 'SOAL LATIHAN HOTS · HAL 1',
      sections: qs.map((q, idx) => ({
        title: `Soal ${idx + 1}`,
        text: q.q,
        bullets: (q.opts || []).map((o, oi) => `${keys[oi]}. ${o}`),
      })),
    });
    pages.push({
      heading: `Kunci Jawaban & Pembahasan — ${chapter.title}`,
      tag: 'KUNCI JAWABAN & SOLUSI · HAL 2',
      sections: [
        ...qs.map((q, idx) => ({
          title: `Pembahasan Soal ${idx + 1}`,
          answer: `Kunci ${keys[q.a || 0]} (${(q.opts || [])[q.a || 0] || ''}) — ${q.exp || ''}`,
        })),
        ...(chapter.example ? [{ title: 'Pedoman Studi Kasus Mandiri', bullets: chapter.example.steps || [], answer: chapter.example.a }] : []),
      ],
    });
  }

  return {
    id: pdfMeta.id,
    chapterId: chapter.id,
    type,
    grade,
    palette,
    title: pdfMeta.title,
    badge: pdfMeta.badge,
    fileName: pdfMeta.fileName,
    pages,
  };
}

export function buildPdfHtml(chapter, docType = 'cheatsheet') {
  const doc = buildPdfDocument(chapter, docType);
  if (!doc) return '<html><body><p>Dokumen tidak ditemukan.</p></body></html>';

  const pagesHtml = doc.pages.map((pg, idx) => `
    <div class="page">
      <div class="banner" style="background:linear-gradient(135deg,${doc.palette.main},${doc.palette.dark})">
        <div class="kicker">EKOPUNCAK · ${esc(doc.palette.label.toUpperCase())} · ${esc(pg.tag)}</div>
        <h1>${esc(pg.heading)}</h1>
      </div>
      <div class="content">
        ${(pg.sections || []).map((sec) => `
          <div class="sec">
            <h2>${esc(sec.title)}</h2>
            ${sec.text ? `<p>${esc(sec.text)}</p>` : ''}
            ${sec.bullets && sec.bullets.length ? `<ul>${sec.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
            ${sec.formulas && sec.formulas.length ? sec.formulas.map((f) => `<div class="formula"><strong>${esc(f.name)}</strong><code>${esc(f.f)}</code>${f.note ? `<small>${esc(f.note)}</small>` : ''}</div>`).join('') : ''}
            ${sec.answer ? `<div class="ans">${esc(sec.answer)}</div>` : ''}
          </div>
        `).join('')}
      </div>
      <div class="foot">
        <span>Dokumen Resmi EkoPuncak (${esc(doc.fileName)})</span>
        <span>Halaman ${idx + 1} / ${doc.pages.length}</span>
      </div>
    </div>
  `).join('');

  return `<!DOCTYPE html>
  <html lang="id">
  <head>
    <meta charset="utf-8" />
    <style>
      body { font-family: -apple-system, Helvetica, Arial, sans-serif; color: #0F172A; margin: 0; padding: 0; }
      .page { page-break-after: always; padding: 0; }
      .page:last-child { page-break-after: auto; }
      .banner { color: #fff; padding: 20px 24px; }
      .kicker { font-size: 10px; font-weight: 800; letter-spacing: 0.8px; opacity: 0.92; }
      h1 { margin: 6px 0 0; font-size: 18px; line-height: 1.3; }
      .content { padding: 18px 24px; }
      .sec { margin-bottom: 14px; }
      h2 { font-size: 13px; color: #0F172A; border-bottom: 2px solid #E2E8F0; padding-bottom: 4px; margin: 0 0 6px; }
      p { font-size: 11.5px; line-height: 1.6; margin: 0 0 6px; color: #1E293B; }
      ul { margin: 4px 0 6px 18px; padding: 0; font-size: 11.5px; line-height: 1.55; }
      li { margin-bottom: 3px; }
      .formula { background: #EEF2FF; border-left: 4px solid #6366F1; padding: 9px 12px; border-radius: 6px; margin-bottom: 6px; }
      .formula strong { display: block; font-size: 10px; color: #4338CA; text-transform: uppercase; }
      .formula code { display: block; font-size: 12px; font-weight: 800; margin-top: 3px; }
      .formula small { display: block; font-size: 10px; color: #475569; margin-top: 2px; }
      .ans { background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 6px; padding: 8px 10px; font-size: 11px; font-weight: 700; color: #065F46; }
      .foot { padding: 10px 24px; border-top: 1px solid #E2E8F0; font-size: 9.5px; color: #64748B; display: flex; justify-content: space-between; }
    </style>
  </head>
  <body>${pagesHtml}</body>
  </html>`;
}

export async function downloadAndSharePdf(chapter, docType = 'cheatsheet') {
  const doc = buildPdfDocument(chapter, docType);
  if (!doc) return { ok: false, error: 'Dokumen tidak ditemukan' };

  try {
    const html = buildPdfHtml(chapter, doc.type);
    const { uri } = await Print.printToFileAsync({ html, base64: false });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: doc.title,
        UTI: 'com.adobe.pdf',
      });
    }
    return { ok: true, source: 'generated', uri, fileName: doc.fileName };
  } catch (e) {
    return { ok: false, error: e?.message || 'Gagal menghasilkan file PDF.' };
  }
}
