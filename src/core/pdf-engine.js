/* =========================================================
   EkoPuncak — Integrated PDF Reader & Pure-JS Binary PDF 1.4 Engine
   - Anti-Broken Link & 100% White-Label (tanpa Google Drive / Docs / Sheets)
   - Menyediakan 3 jenis dokumen PDF resmi per bab:
     1. Modul Lengkap Bab (.pdf)
     2. Cheat Sheet Rumus & Kurva (.pdf)
     3. Lembar Kerja Latihan Mandiri + Kunci (.pdf)
   - Fitur:
     * In-App PDF Reader Modal multi-halaman ("Baca PDF di Layar") + "+15 XP"
     * Generator Binary PDF 1.4 asli (valid %PDF-1.4, header/watermark EkoPuncak,
       typography rapi, pagination & unduh langsung sebagai .pdf bahkan offline)
     * Integrasi opsional Supabase Storage bucket `course_pdfs` bila admin mengunggah file kustom
   ========================================================= */
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;

  const GRADE_ACCENT = {
    10: { hex: '#0EA5E9', rgb: [0.055, 0.647, 0.914], dark: '#0284C7', label: 'Kelas 10 · Fase E' },
    11: { hex: '#6366F1', rgb: [0.388, 0.400, 0.945], dark: '#4F46E5', label: 'Kelas 11 · Fase F1' },
    12: { hex: '#10B981', rgb: [0.063, 0.725, 0.506], dark: '#059669', label: 'Kelas 12 · Fase F2' },
  };

  function stripHtml(html) {
    return String(html || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/?(b|strong|i|em|code|span|p|div)[^>]*>/gi, '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&nbsp;/g, ' ')
      .replace(/\\text\{([^}]+)\}/g, '$1')
      .replace(/\\sum/g, 'Sigma')
      .replace(/\\times/g, 'x')
      .replace(/\\div/g, '/')
      .replace(/\\le/g, '<=')
      .replace(/\\ge/g, '>=')
      .replace(/\\cdot/g, '*')
      .replace(/\$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* Konversi karakter Unicode non-WinAnsi agar rapi pada PDF Helvetica Type1 */
  function toPdfAscii(str) {
    return String(str || '')
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'")
      .replace(/[—–]/g, '-')
      .replace(/−/g, '-')
      .replace(/×/g, 'x')
      .replace(/÷/g, '/')
      .replace(/→/g, '->')
      .replace(/←/g, '<-')
      .replace(/⇄/g, '<->')
      .replace(/≤/g, '<=')
      .replace(/≥/g, '>=')
      .replace(/≠/g, '!=')
      .replace(/•|·/g, '-')
      .replace(/…/g, '...')
      .replace(/₀/g, '0')
      .replace(/₁/g, '1')
      .replace(/₂/g, '2')
      .replace(/ₙ/g, 'n')
      .replace(/Σ/g, 'Sigma')
      .replace(/Rp\s*/g, 'Rp')
      .replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
  }

  function pdfEscape(str) {
    return toPdfAscii(str)
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }

  function wrapLines(text, maxChars) {
    const words = toPdfAscii(text).split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = '';
    words.forEach((w) => {
      if (!cur) {
        cur = w;
      } else if ((cur.length + 1 + w.length) <= maxChars) {
        cur += ' ' + w;
      } else {
        lines.push(cur);
        cur = w;
      }
    });
    if (cur) lines.push(cur);
    return lines.length ? lines : [''];
  }

  function getRelatedHotsForChapter(ch) {
    const out = [];
    if (Array.isArray(ch.quiz)) {
      ch.quiz.forEach((q) => out.push({ q: q.q, opts: q.opts || [], a: q.a || 0, exp: q.exp || '' }));
    }
    try {
      const mBank = EK.data && EK.data.mountainBank;
      const trails = (EK.data && EK.data.trails) || [];
      trails.forEach((tr) => {
        (tr.nodes || []).forEach((n, idx) => {
          if (n.chapter === ch.id && mBank && mBank[tr.id] && mBank[tr.id][idx] && mBank[tr.id][idx][0]) {
            const first = mBank[tr.id][idx][0];
            if (!out.some((x) => x.q === first.q)) out.unshift(first);
          }
        });
      });
    } catch (e) {}
    return out.slice(0, 5);
  }

  /**
   * Susun struktur multi-halaman untuk In-App PDF Reader & Binary PDF Generator.
   * Setiap halaman memiliki `heading`, `subtitle`, dan `blocks` (heading, paragraph, bullet, formula, case, question, answer).
   */
  function buildDocument(chapter, docType) {
    const ch = typeof chapter === 'string'
      ? (EK.data.chapters || []).find((c) => c.id === chapter)
      : chapter;
    if (!ch) return null;

    const type = ['modul', 'cheatsheet', 'lks'].includes(docType) ? docType : 'modul';
    const pdfMeta = (ch.pdfs || []).find((p) => p.type === type) || {
      id: `${ch.id}-${type}`,
      title: `${type.toUpperCase()} — ${ch.title}`,
      fileName: `EkoPuncak-Kls${ch.kelas}-Bab${ch.no}-${type}.pdf`,
      badge: type === 'modul' ? 'Modul Lengkap Bab' : type === 'cheatsheet' ? 'Cheat Sheet Rumus & Kurva' : 'Lembar Kerja Latihan Mandiri',
    };
    const grade = Number(ch.kelas || ch.grade_level) || 10;
    const accent = GRADE_ACCENT[grade] || GRADE_ACCENT[10];
    const pages = [];

    if (type === 'modul') {
      const secList = Array.isArray(ch.sections) ? ch.sections : [];
      pages.push({
        pageNo: 1,
        sectionTag: 'MODUL LENGKAP EKONOMI SMA · HALAMAN 1',
        heading: ch.title,
        subtitle: ch.subtitle || '',
        blocks: [
          { kind: 'meta', items: [`Tingkat: ${accent.label}`, `Estimasi Baca: ${ch.minutes || 15} menit`, `Sub-Topik: ${(ch.subtopics || ch.tags || []).length} pokok bahasan`, 'Penerbit: EkoPuncak Kurikulum Digital'] },
          { kind: 'subheading', text: 'Peta Cakupan Sub-Materi Bab Ini' },
          ...(ch.subtopics || ch.tags || []).map((st) => ({ kind: 'bullet', text: st })),
          ...(secList[0] ? [
            { kind: 'subheading', text: `1. ${secList[0].h}` },
            { kind: 'paragraph', text: stripHtml(secList[0].p), html: secList[0].p },
          ] : []),
        ],
      });

      const restSecs = secList.slice(1);
      pages.push({
        pageNo: 2,
        sectionTag: 'PEMBAHASAN MENDALAM & KONSEP INTI · HALAMAN 2',
        heading: `Pendalaman Materi ${ch.title}`,
        subtitle: 'Uraian sistematis berbasis Kurikulum Merdeka & standar HOTS SMA.',
        blocks: [
          ...restSecs.flatMap((s, idx) => [
            { kind: 'subheading', text: `${idx + 2}. ${s.h}` },
            { kind: 'paragraph', text: stripHtml(s.p), html: s.p },
          ]),
          { kind: 'subheading', text: 'Rangkuman Poin Kunci Wajib Kuasai' },
          ...(ch.keyPoints || []).map((kp) => ({ kind: 'bullet', text: kp })),
        ],
      });

      const formBlocks = (ch.formulas && ch.formulas.length)
        ? ch.formulas.map((f) => ({ kind: 'formula', name: f.name, formula: f.f, note: f.note || '' }))
        : [{ kind: 'formula', name: 'Kerangka Analisis Konsep', formula: 'Identifikasi Fenomena -> Kaitkan Teori Ekonomi -> Analisis Dampak & Solusi', note: 'Gunakan pendekatan logika sebab-akibat pada soal non-hitungan.' }];

      pages.push({
        pageNo: 3,
        sectionTag: 'RUMUS PENTING & STUDI KASUS TERAPAN · HALAMAN 3',
        heading: 'Rumus Inti & Bedah Studi Kasus',
        subtitle: 'Penerapan konsep pada angka, kurva, dan skenario ekonomi nyata.',
        blocks: [
          { kind: 'subheading', text: 'Daftar Rumus & Prinsip Operasional' },
          ...formBlocks,
          ...(ch.example ? [
            { kind: 'subheading', text: 'Studi Kasus Ekonomi & Penyelesaian Step-by-Step' },
            { kind: 'case', text: ch.example.q },
            ...(ch.example.steps || []).map((st, idx) => ({ kind: 'bullet', text: `Langkah ${idx + 1}: ${st}` })),
            { kind: 'answer', text: `Hasil Akhir: ${ch.example.a}` },
          ] : []),
        ],
      });

      const vidNotes = (ch.videos || []).map((v) => `${v.categoryLabel}: ${v.title} (${v.duration})`);
      pages.push({
        pageNo: 4,
        sectionTag: 'CHECKLIST PENGUASAAN & PENGAYAAN · HALAMAN 4',
        heading: 'Checklist Siap Ujian & Daftar Video Pendamping',
        subtitle: 'Pastikan seluruh target penguasaan bab terpenuhi sebelum naik ke Pos berikutnya.',
        blocks: [
          { kind: 'subheading', text: 'Checklist Penguasaan Kompetensi Bab' },
          ...(ch.keyPoints || []).map((kp, i) => ({ kind: 'bullet', text: `[ ] Target ${i + 1}: ${kp}` })),
          { kind: 'subheading', text: 'Rekomendasi Video Pendamping di Aplikasi EkoPuncak' },
          ...(vidNotes.length ? vidNotes : ['Tonton seluruh video konsep, simulasi, dan soal HOTS pada halaman Belajar & Materi.']).map((vn) => ({ kind: 'bullet', text: vn })),
          { kind: 'answer', text: 'Tips EkoPuncak: Setelah selesai membaca modul ini, klik "Selesai Dibaca (+15 XP)" lalu uji pemahamanmu di Bank Soal HOTS!' },
        ],
      });
    } else if (type === 'cheatsheet') {
      const formBlocks = (ch.formulas && ch.formulas.length)
        ? ch.formulas.map((f) => ({ kind: 'formula', name: f.name, formula: f.f, note: f.note || '' }))
        : [{ kind: 'formula', name: 'Peta Kata Kunci Cepat', formula: (ch.tags || []).join('  |  '), note: 'Hafalkan kata kunci pembeda tiap sub-materi di atas.' }];

      pages.push({
        pageNo: 1,
        sectionTag: 'CHEAT SHEET SUPER-RINGKAS · HALAMAN 1',
        heading: `Cheat Sheet: ${ch.title}`,
        subtitle: 'Ringkasan kilat rumus inti, kata kunci pembeda, dan konsep wajib hafal dalam 3 menit.',
        blocks: [
          { kind: 'meta', items: [`Tingkat: ${accent.label}`, 'Format: Ringkasan Kilat 2 Halaman', 'Cocok untuk: Review H-1 Ulangan / PTS / PAS / UTBK'] },
          { kind: 'subheading', text: 'Rumus Inti & Kaidah Cepat' },
          ...formBlocks,
          { kind: 'subheading', text: 'Poin Emas Wajib Ingat' },
          ...(ch.keyPoints || []).map((kp) => ({ kind: 'bullet', text: kp })),
        ],
      });

      pages.push({
        pageNo: 2,
        sectionTag: 'TRIK ANTI-JEBAKAN & CONTOH KILAT · HALAMAN 2',
        heading: 'Pola Jebakan Ujian & Contoh Cepat',
        subtitle: 'Hindari kesalahan paling sering dilakukan siswa saat mengerjakan soal HOTS.',
        blocks: [
          { kind: 'subheading', text: 'Intisari Sub-Bab dalam 1 Kalimat' },
          ...(ch.sections || []).map((s) => ({ kind: 'bullet', text: `${s.h}: ${stripHtml(s.p).slice(0, 175)}${stripHtml(s.p).length > 175 ? '...' : ''}` })),
          ...(ch.example ? [
            { kind: 'subheading', text: 'Contoh Kilat Ujian' },
            { kind: 'case', text: ch.example.q },
            { kind: 'answer', text: `Kunci Cepat: ${ch.example.a}` },
          ] : []),
        ],
      });
    } else {
      /* LKS: Lembar Kerja Latihan Mandiri + Kunci Jawaban di halaman terakhir */
      const questions = getRelatedHotsForChapter(ch);
      const keys = ['A', 'B', 'C', 'D', 'E'];
      const half = Math.ceil(questions.length / 2);
      const qPart1 = questions.slice(0, half);
      const qPart2 = questions.slice(half);

      pages.push({
        pageNo: 1,
        sectionTag: 'LEMBAR KERJA LATIHAN MANDIRI (LKS) · HALAMAN 1',
        heading: `LKS HOTS: ${ch.title}`,
        subtitle: 'Kerjakan soal analisis berikut secara mandiri terlebih dahulu sebelum memeriksa halaman Kunci Jawaban.',
        blocks: [
          { kind: 'meta', items: [`Tingkat: ${accent.label}`, `Jumlah Soal: ${questions.length} Soal Pilihan Ganda HOTS (A–E)`, 'Waktu Disarankan: 15 Menit'] },
          ...qPart1.map((item, idx) => ({
            kind: 'question',
            number: idx + 1,
            text: item.q,
            opts: (item.opts || []).map((o, oi) => `${keys[oi]}. ${o}`),
          })),
        ],
      });

      pages.push({
        pageNo: 2,
        sectionTag: 'LEMBAR KERJA LATIHAN MANDIRI (LANJUTAN) · HALAMAN 2',
        heading: `Lanjutan Latihan Soal — ${ch.title}`,
        subtitle: 'Gunakan rumus dan logika ekonomi dari Modul & Cheat Sheet untuk menyelesaikan soal berikut.',
        blocks: [
          ...qPart2.map((item, idx) => ({
            kind: 'question',
            number: half + idx + 1,
            text: item.q,
            opts: (item.opts || []).map((o, oi) => `${keys[oi]}. ${o}`),
          })),
          ...(ch.example ? [
            { kind: 'subheading', text: 'Tantangan Uraian Mandiri (Esai Analisis)' },
            { kind: 'case', text: `Uraikan langkah penyelesaian lengkap dari kasus berikut: ${ch.example.q}` },
          ] : []),
        ],
      });

      pages.push({
        pageNo: 3,
        sectionTag: 'KUNCI JAWABAN & PEMBAHASAN LENGKAP · HALAMAN 3',
        heading: `Kunci Jawaban & Pembahasan — ${ch.title}`,
        subtitle: 'Cocokkan jawabanmu dan pelajari alasan di balik setiap pilihan jawaban yang benar.',
        blocks: [
          ...questions.map((item, idx) => ({
            kind: 'answer',
            text: `No. ${idx + 1} -> Kunci ${keys[item.a || 0]} (${(item.opts || [])[item.a || 0] || ''}) | Pembahasan: ${item.exp || 'Sesuai konsep inti bab.'}`,
          })),
          ...(ch.example ? [
            { kind: 'subheading', text: 'Pedoman Jawaban Esai Analisis' },
            ...(ch.example.steps || []).map((st, idx) => ({ kind: 'bullet', text: `Tahap ${idx + 1}: ${st}` })),
            { kind: 'answer', text: `Kesimpulan Akhir: ${ch.example.a}` },
          ] : []),
        ],
      });
    }

    return {
      id: pdfMeta.id,
      chapterId: ch.id,
      type,
      grade,
      accent,
      title: pdfMeta.title,
      badge: pdfMeta.badge,
      fileName: pdfMeta.fileName,
      pages,
    };
  }

  /**
   * Pure-JS Binary PDF 1.4 Generator (tanpa dependensi eksternal / 100% offline-ready).
   * Menghasilkan Uint8Array berformat valid `%PDF-1.4` dengan layout A4 (595 x 842 pt),
   * header banner EkoPuncak, watermark halus, kotak rumus, pagination & xref yang sah.
   */
  function generatePdfBytes(chapter, docType) {
    const doc = buildDocument(chapter, docType);
    if (!doc) return new Uint8Array(0);

    const W = 595;
    const H = 842;
    const M = 46;
    const [r, g, b] = doc.accent.rgb;

    const pageStreams = [];

    doc.pages.forEach((pg, pIdx) => {
      const cmds = [];
      /* Header Banner */
      cmds.push(`q ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg 0 ${H - 86} ${W} 86 re f Q`);
      cmds.push(`BT /F2 11 Tf 1 1 1 rg ${M} ${H - 30} Td (${pdfEscape('EKOPUNCAK · PERPUSTAKAAN MODUL EKONOMI SMA')}) Tj ET`);
      cmds.push(`BT /F1 9 Tf 0.90 0.96 1 rg ${M} ${H - 46} Td (${pdfEscape(`${doc.accent.label.toUpperCase()}  |  ${pg.sectionTag}`)}) Tj ET`);
      cmds.push(`BT /F2 15 Tf 1 1 1 rg ${M} ${H - 68} Td (${pdfEscape(pg.heading.slice(0, 68))}) Tj ET`);

      /* Faint diagonal-style horizontal watermark text in footer region */
      cmds.push(`q 0.94 0.96 0.98 rg ${M} 54 ${W - M * 2} 1 re f Q`);
      cmds.push(`BT /F1 8 Tf 0.45 0.50 0.58 rg ${M} 36 Td (${pdfEscape(`Dokumen Resmi EkoPuncak — ${doc.fileName}`)}) Tj ET`);
      cmds.push(`BT /F2 8 Tf 0.35 0.40 0.48 rg ${W - 120} 36 Td (${pdfEscape(`Halaman ${pIdx + 1} dari ${doc.pages.length}`)}) Tj ET`);

      let y = H - 112;
      const minY = 74;

      const drawTextLines = (lines, font, size, x, colorCmd, lineH) => {
        lines.forEach((ln) => {
          if (y < minY) return;
          cmds.push(`BT ${font} ${size} Tf ${colorCmd} ${x} ${y} Td (${pdfEscape(ln)}) Tj ET`);
          y -= lineH;
        });
      };

      if (pg.subtitle) {
        drawTextLines(wrapLines(pg.subtitle, 82), '/F1', 10, M, '0.35 0.42 0.51 rg', 14);
        y -= 8;
      }

      pg.blocks.forEach((blk) => {
        if (y < minY + 14) return;
        if (blk.kind === 'meta') {
          const line = (blk.items || []).join('   |   ');
          const wrapped = wrapLines(line, 84);
          const boxH = wrapped.length * 13 + 14;
          cmds.push(`q 0.95 0.97 0.99 rg ${M} ${y - boxH + 10} ${W - M * 2} ${boxH} re f Q`);
          y -= 2;
          drawTextLines(wrapped, '/F2', 9, M + 8, '0.18 0.25 0.36 rg', 13);
          y -= 10;
        } else if (blk.kind === 'subheading') {
          y -= 6;
          drawTextLines(wrapLines(blk.text, 66), '/F2', 12, M, `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`, 16);
          cmds.push(`q ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg ${M} ${y + 8} 60 2 re f Q`);
          y -= 4;
        } else if (blk.kind === 'paragraph') {
          drawTextLines(wrapLines(blk.text, 84), '/F1', 10, M, '0.12 0.16 0.24 rg', 14);
          y -= 6;
        } else if (blk.kind === 'bullet') {
          drawTextLines(wrapLines(`- ${blk.text}`, 80), '/F1', 10, M + 8, '0.15 0.20 0.28 rg', 14);
          y -= 3;
        } else if (blk.kind === 'formula') {
          const flines = wrapLines(blk.formula, 72);
          const nlines = blk.note ? wrapLines(`Catatan: ${blk.note}`, 78) : [];
          const boxH = 18 + flines.length * 14 + nlines.length * 12 + 12;
          if (y - boxH > minY) {
            cmds.push(`q 0.93 0.95 1.00 rg ${M} ${y - boxH + 10} ${W - M * 2} ${boxH} re f Q`);
            cmds.push(`q ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg ${M} ${y - boxH + 10} 4 ${boxH} re f Q`);
          }
          y -= 2;
          drawTextLines(wrapLines(blk.name.toUpperCase(), 76), '/F2', 8.5, M + 12, '0.30 0.32 0.65 rg', 12);
          drawTextLines(flines, '/F2', 10.5, M + 12, '0.07 0.10 0.18 rg', 14);
          if (nlines.length) drawTextLines(nlines, '/F1', 9, M + 12, '0.35 0.42 0.51 rg', 12);
          y -= 10;
        } else if (blk.kind === 'case') {
          const clines = wrapLines(blk.text, 78);
          const boxH = clines.length * 14 + 14;
          if (y - boxH > minY) {
            cmds.push(`q 0.99 0.97 0.90 rg ${M} ${y - boxH + 10} ${W - M * 2} ${boxH} re f Q`);
          }
          y -= 2;
          drawTextLines(clines, '/F1', 10, M + 10, '0.24 0.18 0.05 rg', 14);
          y -= 8;
        } else if (blk.kind === 'question') {
          drawTextLines(wrapLines(`${blk.number}. ${blk.text}`, 82), '/F2', 10, M, '0.10 0.14 0.22 rg', 14);
          (blk.opts || []).forEach((opt) => {
            drawTextLines(wrapLines(opt, 78), '/F1', 9.5, M + 14, '0.20 0.26 0.34 rg', 13);
          });
          y -= 6;
        } else if (blk.kind === 'answer') {
          const alines = wrapLines(blk.text, 78);
          const boxH = alines.length * 13 + 12;
          if (y - boxH > minY) {
            cmds.push(`q 0.92 0.99 0.95 rg ${M} ${y - boxH + 10} ${W - M * 2} ${boxH} re f Q`);
          }
          y -= 2;
          drawTextLines(alines, '/F2', 9.5, M + 10, '0.04 0.38 0.26 rg', 13);
          y -= 8;
        }
      });

      pageStreams.push(cmds.join('\n'));
    });

    /* Rakit objek PDF 1.4 (Catalog, Pages, Fonts, Page + Stream per halaman) */
    const objects = [];
    const addObj = (body) => {
      objects.push(body);
      return objects.length;
    };

    const catalogId = addObj(''); // placeholder 1
    const pagesId = addObj('');   // placeholder 2
    const fontRegId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

    const pageIds = [];
    pageStreams.forEach((streamText) => {
      const contentId = addObj(`<< /Length ${streamText.length} >>\nstream\n${streamText}\nendstream`);
      const pageId = addObj(
        `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${fontRegId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
      );
      pageIds.push(pageId);
    });

    objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    objects.forEach((obj, idx) => {
      offsets.push(pdf.length);
      pdf += `${idx + 1} 0 obj\n${obj}\nendobj\n`;
    });

    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (let i = 1; i <= objects.length; i++) {
      pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

    const bytes = new Uint8Array(pdf.length);
    for (let i = 0; i < pdf.length; i++) {
      bytes[i] = pdf.charCodeAt(i) & 0xff;
    }
    return bytes;
  }

  function generatePdfBlob(chapter, docType) {
    const bytes = generatePdfBytes(chapter, docType);
    if (typeof Blob !== 'undefined') {
      return new Blob([bytes], { type: 'application/pdf' });
    }
    return bytes;
  }

  async function downloadPdf(chapterId, docType) {
    const ch = typeof chapterId === 'string'
      ? (EK.data.chapters || []).find((c) => c.id === chapterId)
      : chapterId;
    if (!ch) return false;
    const doc = buildDocument(ch, docType);
    if (!doc) return false;

    /* Cek opsional Supabase Storage `course_pdfs` bila tersedia file kustom */
    try {
      const storageUrl = EK.db && EK.db.challenges && typeof EK.db.challenges.getStoragePdfUrl === 'function'
        ? EK.db.challenges.getStoragePdfUrl(ch.id, doc.type)
        : null;
      if (storageUrl && typeof fetch === 'function') {
        const probe = await fetch(storageUrl, { method: 'HEAD' });
        if (probe && probe.ok) {
          const a = document.createElement('a');
          a.href = storageUrl;
          a.download = doc.fileName;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          document.body.appendChild(a);
          a.click();
          a.remove();
          EK.u && EK.u.toast && EK.u.toast(`Mengunduh ${doc.fileName}`, { type: 'success', icon: 'file-down' });
          return true;
        }
      }
    } catch (e) {}

    const blob = generatePdfBlob(ch, doc.type);
    try {
      if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = doc.fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 2500);
      }
      EK.u && EK.u.toast && EK.u.toast(`File PDF berhasil diunduh!`, {
        type: 'success',
        icon: 'file-down',
        sub: doc.fileName,
      });
      return true;
    } catch (e) {
      EK.u && EK.u.toast && EK.u.toast('Gagal menyiapkan unduhan PDF di browser ini.', { type: 'error' });
      return false;
    }
  }

  function renderBlockHtml(blk, esc) {
    if (blk.kind === 'meta') {
      return `
        <div class="pdf-meta-bar">
          ${(blk.items || []).map((it) => `<span>${esc(it)}</span>`).join('')}
        </div>`;
    }
    if (blk.kind === 'subheading') {
      return `<h4 class="pdf-subhead">${esc(blk.text)}</h4>`;
    }
    if (blk.kind === 'paragraph') {
      return `<p class="pdf-para">${blk.html || esc(blk.text)}</p>`;
    }
    if (blk.kind === 'bullet') {
      return `<div class="pdf-bullet"><span class="pdf-dot"></span><span>${esc(blk.text)}</span></div>`;
    }
    if (blk.kind === 'formula') {
      return `
        <div class="pdf-formula-box">
          <div class="pdf-formula-name">${esc(blk.name)}</div>
          <code class="pdf-formula-code">${esc(blk.formula)}</code>
          ${blk.note ? `<div class="pdf-formula-note">${esc(blk.note)}</div>` : ''}
        </div>`;
    }
    if (blk.kind === 'case') {
      return `<div class="pdf-case-box"><strong>Studi Kasus:</strong> ${esc(blk.text)}</div>`;
    }
    if (blk.kind === 'question') {
      return `
        <div class="pdf-q-box">
          <div class="pdf-q-stem"><strong>${blk.number}.</strong> ${esc(blk.text)}</div>
          <div class="pdf-q-opts">
            ${(blk.opts || []).map((o) => `<div>${esc(o)}</div>`).join('')}
          </div>
        </div>`;
    }
    if (blk.kind === 'answer') {
      return `<div class="pdf-ans-box">${esc(blk.text)}</div>`;
    }
    return '';
  }

  function openReader(chapterId, docType, opts = {}) {
    const u = EK.u;
    const store = EK.store;
    const ch = typeof chapterId === 'string'
      ? (EK.data.chapters || []).find((c) => c.id === chapterId)
      : chapterId;
    if (!ch || !u || !u.modal) return null;

    const doc = buildDocument(ch, docType);
    if (!doc) return null;

    let pageIdx = 0;
    let zoom = 100;

    const m = u.modal({
      size: 'lg',
      dismissible: true,
      wrapClass: 'modal-wrap-fullscreen modal-wrap-pdf',
      modalClass: 'modal-pdf-reader',
      html: `<div class="pdf-reader-shell ${u.gradeClass ? u.gradeClass(doc.grade) : ''}" data-pdf-reader-root></div>`,
    });

    const host = u.$('[data-pdf-reader-root]', m.el);

    const paint = () => {
      const pg = doc.pages[pageIdx] || doc.pages[0];
      const isRead = store && store.isPdfRead ? store.isPdfRead(doc.id) : false;

      host.innerHTML = `
        <div class="modal-head tb-reader-head" style="background:var(--bg-soft)">
          <div class="tb-reader-head-row1">
            <div class="ic-box sm solid tb-reader-desk-ic" style="background:${doc.accent.hex}"><i data-lucide="file-text"></i></div>
            <div class="tb-reader-title-col">
              <div class="tb-reader-desk-badges">
                <span class="badge badge-solid">${u.esc(doc.badge)}</span>
                <span class="badge t-indigo">${u.esc(doc.accent.label)}</span>
                ${isRead ? '<span class="badge t-green">✓ Selesai Dibaca</span>' : '<span class="badge t-gold">+15 XP</span>'}
              </div>
              <h3 class="h-card c-ink tb-reader-title" title="${u.esc(doc.title)}">${u.esc(doc.title)}</h3>
            </div>
            <button type="button" data-close class="icon-btn tb-reader-close-btn" aria-label="Tutup pembaca PDF"><i data-lucide="x"></i></button>
          </div>
          <div class="tb-reader-head-row2">
            <div class="tb-reader-meta-line">
              <span>Kelas ${doc.grade} · Hal. ${pageIdx + 1}/${doc.pages.length} · ${u.esc(doc.badge)}</span>
              ${isRead ? '<span class="tb-meta-pill is-read">✓ Dibaca</span>' : '<span class="tb-meta-pill is-xp">+15 XP</span>'}
            </div>
            <div class="tb-reader-head-actions">
              <button type="button" data-pdf-download class="btn btn-tint btn-sm tb-reader-act-btn">
                <i data-lucide="download"></i><span>Unduh PDF</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Toolbar Halaman & Zoom -->
        <div class="pdf-reader-toolbar px-6 py-3 flex items-center justify-between flex-wrap gap-2" style="background:#F8FAFC;border-bottom:2px solid var(--line);flex-shrink:0">
          <div class="flex items-center gap-2 flex-wrap">
            <button type="button" data-pdf-prev class="btn btn-white btn-sm" ${pageIdx === 0 ? 'disabled' : ''}>
              <i data-lucide="chevron-left"></i><span>Seb.</span>
            </button>
            ${doc.pages.map((_, idx) => `
              <button type="button" data-pdf-page="${idx}" class="btn ${idx === pageIdx ? 'btn-tint' : 'btn-white'} btn-sm">
                Hal ${idx + 1}
              </button>`).join('')}
            <button type="button" data-pdf-next class="btn btn-white btn-sm" ${pageIdx >= doc.pages.length - 1 ? 'disabled' : ''}>
              <span>Ber.</span><i data-lucide="chevron-right"></i>
            </button>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" data-pdf-zoom="90" class="btn ${zoom === 90 ? 'btn-tint' : 'btn-white'} btn-sm">90%</button>
            <button type="button" data-pdf-zoom="100" class="btn ${zoom === 100 ? 'btn-tint' : 'btn-white'} btn-sm">100%</button>
            <button type="button" data-pdf-zoom="112" class="btn ${zoom === 112 ? 'btn-tint' : 'btn-white'} btn-sm">112%</button>
          </div>
        </div>

        <!-- Kanvas Kertas A4 Pembaca PDF Dalam Aplikasi -->
        <div class="modal-body pdf-stage pdf-reader-stage">
          <div class="pdf-sheet" style="font-size:${zoom}%">
            <div class="pdf-sheet-head" style="background:linear-gradient(135deg,${doc.accent.hex},${doc.accent.dark})">
              <div class="pdf-sheet-kicker">EKOPUNCAK DIGITAL MODULE · ${u.esc(pg.sectionTag)}</div>
              <h2 class="pdf-sheet-title">${u.esc(pg.heading)}</h2>
              ${pg.subtitle ? `<p class="pdf-sheet-sub">${u.esc(pg.subtitle)}</p>` : ''}
            </div>
            <div class="pdf-sheet-body">
              ${pg.blocks.map((b) => renderBlockHtml(b, u.esc)).join('')}
            </div>
            <div class="pdf-sheet-foot">
              <span>© EkoPuncak — Modul Ekonomi SMA (${u.esc(doc.fileName)})</span>
              <span>Halaman ${pageIdx + 1} / ${doc.pages.length}</span>
            </div>
          </div>
        </div>

        <!-- Footer Aksi Selesai Dibaca (+15 XP) -->
        <div class="modal-foot tb-reader-foot justify-between flex-wrap gap-2">
          <div class="t-xs fw-7 c-muted tb-reader-foot-note">
            Halaman <b>${pageIdx + 1}</b> dari <b>${doc.pages.length}</b> · Dapat diunduh sebagai file <code>.pdf</code> resmi untuk belajar offline.
          </div>
          <div class="tb-reader-foot-actions">
            <button type="button" data-pdf-mark-read class="btn ${isRead ? 'btn-white' : 'btn-primary'} btn-sm tb-foot-read-btn">
              <i data-lucide="circle-check"></i>
              <span>${isRead ? '✓ Sudah Dibaca (+15 XP)' : 'Tandai Selesai Dibaca'}</span>
            </button>
            <button type="button" data-pdf-download class="btn btn-white btn-sm tb-foot-dl-btn">
              <i data-lucide="file-down"></i><span>Unduh PDF</span>
            </button>
          </div>
        </div>`;

      u.icons(host);

      u.$('[data-pdf-prev]', host)?.addEventListener('click', () => {
        if (pageIdx > 0) { pageIdx--; paint(); }
      });
      u.$('[data-pdf-next]', host)?.addEventListener('click', () => {
        if (pageIdx < doc.pages.length - 1) { pageIdx++; paint(); }
      });
      u.$$('[data-pdf-page]', host).forEach((b) => {
        b.addEventListener('click', () => { pageIdx = Number(b.dataset.pdfPage) || 0; paint(); });
      });
      u.$$('[data-pdf-zoom]', host).forEach((b) => {
        b.addEventListener('click', () => { zoom = Number(b.dataset.pdfZoom) || 100; paint(); });
      });
      u.$$('[data-pdf-download]', host).forEach((b) => {
        b.addEventListener('click', () => downloadPdf(ch, doc.type));
      });
      u.$('[data-pdf-mark-read]', host)?.addEventListener('click', (ev) => {
        if (store && typeof store.markPdfRead === 'function') {
          const added = store.markPdfRead(doc.id, ch.id, ev.currentTarget);
          if (!added) {
            u.toast('PDF ini sudah ditandai selesai dibaca!', { type: 'info' });
          } else if (typeof opts.onRead === 'function') {
            opts.onRead(doc.id);
          }
          paint();
        }
      });
    };

    paint();
    return m;
  }

  function resolveTextbookItem(textbookOrId) {
    if (!textbookOrId) return null;
    if (typeof textbookOrId === 'object' && textbookOrId.fileName) return textbookOrId;
    const lib = EK.data && EK.data.textbookLibrary;
    return lib && typeof lib.getById === 'function' ? lib.getById(textbookOrId) : null;
  }

  async function resolveTextbookUrl(item) {
    if (!item) return '';
    const local = item.localPath || `public/assets/textbooks/${item.fileName}`;
    const fallback = item.storageUrl || local;
    try {
      const proto = typeof window !== 'undefined' && window.location ? window.location.protocol : '';
      if ((proto === 'http:' || proto === 'https:') && typeof fetch === 'function') {
        const res = await fetch(local, { method: 'HEAD' });
        if (res && res.ok) return local;
        if (fallback && fallback !== local) {
          const fbRes = await fetch(fallback, { method: 'HEAD' }).catch(() => null);
          if (fbRes && fbRes.ok) return fallback;
        }
      }
    } catch (e) {}
    return local;
  }

  async function downloadTextbookPdf(textbookOrId) {
    const item = resolveTextbookItem(textbookOrId);
    if (!item) return false;
    const url = await resolveTextbookUrl(item);
    try {
      const a = document.createElement('a');
      a.href = url;
      a.download = item.fileName || `${item.id}.pdf`;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
      EK.u && EK.u.toast && EK.u.toast('Mengunduh PDF Buku Paket resmi…', {
        type: 'success',
        icon: 'file-down',
        sub: `${item.fileName} (${item.sizeLabel || ''})`,
      });
      return true;
    } catch (e) {
      EK.u && EK.u.toast && EK.u.toast('Gagal memulai unduhan PDF.', { type: 'error' });
      return false;
    }
  }

  function openTextbookReader(textbookOrId, opts = {}) {
    const u = EK.u;
    const store = EK.store;
    const item = resolveTextbookItem(textbookOrId);
    if (!item || !u || !u.modal) return null;

    const grade = Number(item.grade) || 11;
    const accent = GRADE_ACCENT[grade] || GRADE_ACCENT[11];
    let activeUrl = item.localPath || `public/assets/textbooks/${item.fileName}`;

    const m = u.modal({
      size: 'xl',
      dismissible: true,
      wrapClass: 'modal-wrap-fullscreen modal-wrap-pdf',
      modalClass: 'modal-textbook-reader modal-pdf-reader',
      html: `<div class="tb-reader-shell ${u.gradeClass ? u.gradeClass(grade) : ''}" data-tb-reader-root></div>`,
    });

    if (m && m.el) m.el.classList.add('modal-textbook-reader', 'modal-pdf-reader');
    const host = u.$('[data-tb-reader-root]', m.el);

    let showFallbackCard = false;
    try {
      const ua = typeof navigator !== 'undefined' ? String(navigator.userAgent || '') : '';
      const isMobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
      if (isMobileUa && typeof navigator !== 'undefined' && navigator.pdfViewerEnabled === false) {
        showFallbackCard = true;
      }
    } catch (e) {}

    const paint = () => {
      const isRead = store && store.isPdfRead ? store.isPdfRead(item.id) : false;
      const viewerSrc = `${activeUrl}#view=FitH`;
      const compactMetaParts = [
        `Kelas ${grade}`,
        item.bookPageRange ? item.bookPageRange : `${item.pageCount} hlm`,
        item.sizeLabel || '',
      ].filter(Boolean);

      host.innerHTML = `
        <div class="modal-head tb-reader-head" style="background:var(--bg-soft)">
          <!-- Baris 1 (Mobile) / Kiri (Desktop): Judul ringkas + Tombol Tutup X terkunci di pojok kanan atas -->
          <div class="tb-reader-head-row1">
            <div class="ic-box sm solid tb-reader-desk-ic" style="background:${accent.hex}"><i data-lucide="book-open"></i></div>
            <div class="tb-reader-title-col">
              <div class="tb-reader-desk-badges">
                <span class="badge badge-solid">${u.esc(item.badge || 'Buku Paket')}</span>
                <span class="badge t-indigo">${u.esc(accent.label)}</span>
                <span class="badge badge-outline">${u.esc(item.bookPageRange || '')} · ${item.pageCount} hlm · ${u.esc(item.sizeLabel || '')}</span>
                ${isRead ? '<span class="badge t-green"><i data-lucide="circle-check" class="ic-xs"></i> Sudah Dibaca</span>' : '<span class="badge t-gold">+15 XP</span>'}
              </div>
              <h3 class="h-card c-ink tb-reader-title" title="${u.esc(item.title)}">${u.esc(item.title)}</h3>
            </div>
            <button type="button" data-close class="icon-btn tb-reader-close-btn" aria-label="Tutup pembaca PDF"><i data-lucide="x"></i></button>
          </div>

          <!-- Baris 2 (Mobile) / Kanan (Desktop): Metadata singkat + 2 tombol aksi kompak sejajar -->
          <div class="tb-reader-head-row2">
            <div class="tb-reader-meta-line">
              <span>${u.esc(compactMetaParts.join(' · '))}</span>
              ${isRead ? '<span class="tb-meta-pill is-read">✓ Dibaca</span>' : '<span class="tb-meta-pill is-xp">+15 XP</span>'}
            </div>
            <div class="tb-reader-head-actions">
              <a href="${u.esc(activeUrl)}" target="_blank" rel="noopener noreferrer" data-tb-newtab class="btn btn-white btn-sm tb-reader-act-btn">
                <i data-lucide="external-link"></i><span>Buka di Tab Baru</span>
              </a>
              <button type="button" data-tb-download class="btn btn-tint btn-sm tb-reader-act-btn">
                <i data-lucide="download"></i><span>Unduh PDF</span>
              </button>
            </div>
          </div>
        </div>

        <div class="tb-reader-stage">
          <iframe
            data-tb-iframe
            class="tb-reader-iframe ${showFallbackCard ? 'is-hidden' : ''}"
            src="${u.esc(viewerSrc)}"
            title="${u.esc(item.title)}"
          ></iframe>
          <div class="tb-reader-fallback-panel ${showFallbackCard ? '' : 'is-hidden'}" data-tb-fallback-panel>
            <div class="tb-reader-fallback-card">
              <div class="ic-box lg solid" style="background:${accent.hex};margin:0 auto 12px"><i data-lucide="file-text"></i></div>
              <h4 class="h-card c-ink">${u.esc(item.title)}</h4>
              <p class="t-xs fw-6 c-muted mt-1">${u.esc(compactMetaParts.join(' · '))} · Browser mobile ini membutuhkan viewer PDF bawaan perangkat untuk menampilkan dokumen secara penuh.</p>
              <div class="tb-reader-fallback-cta">
                <a href="${u.esc(activeUrl)}" target="_blank" rel="noopener noreferrer" data-tb-open-browser class="btn btn-primary w-full">
                  <i data-lucide="external-link"></i><span>Buka PDF di Viewer Browser</span>
                </a>
                <button type="button" data-tb-download class="btn btn-white w-full">
                  <i data-lucide="download"></i><span>Unduh PDF (${u.esc(item.sizeLabel || 'PDF')})</span>
                </button>
                <button type="button" data-tb-retry-iframe class="btn btn-ghost btn-sm w-full">
                  <span>Coba Pratinjau di Layar Ini</span>
                </button>
              </div>
            </div>
          </div>
          <div class="tb-reader-fallback-bar">
            <span class="t-xs fw-7 c-muted tb-fallback-bar-meta">Kemendikbudristek Kurikulum Merdeka · ${u.esc(item.bookPageRange || '')} (${item.pageCount} halaman · ${u.esc(item.sizeLabel || '')})</span>
            <a href="${u.esc(activeUrl)}" target="_blank" rel="noopener noreferrer" data-tb-open-browser class="t-xs fw-8 c-tint">Tidak tampil di browser ini? Buka PDF di Viewer Browser →</a>
          </div>
        </div>

        <div class="modal-foot tb-reader-foot justify-between flex-wrap gap-2">
          <div class="t-xs fw-7 c-muted tb-reader-foot-note">
            ${u.esc(item.subtitle || 'Buku Paket Ekonomi Resmi Kemendikbudristek Kurikulum Merdeka.')}
          </div>
          <div class="tb-reader-foot-actions">
            <button type="button" data-tb-mark-read class="btn ${isRead ? 'btn-white' : 'btn-primary'} btn-sm tb-foot-read-btn">
              <i data-lucide="circle-check"></i>
              <span class="tb-foot-lbl-desk">${isRead ? 'Sudah Dibaca (+15 XP Diterima)' : 'Tandai Selesai Dibaca (+15 XP)'}</span>
              <span class="tb-foot-lbl-mob" aria-hidden="true">${isRead ? 'Sudah Dibaca ✓' : 'Tandai Selesai Dibaca'}</span>
            </button>
            <button type="button" data-tb-download class="btn btn-white btn-sm tb-foot-dl-btn">
              <i data-lucide="file-down"></i>
              <span class="tb-foot-lbl-desk">Unduh PDF (${u.esc(item.sizeLabel || '')})</span>
              <span class="tb-foot-lbl-mob" aria-hidden="true">Unduh PDF</span>
            </button>
          </div>
        </div>`;

      u.icons(host);

      const iframeEl = u.$('[data-tb-iframe]', host);
      if (iframeEl) {
        iframeEl.addEventListener('error', () => {
          showFallbackCard = true;
          paint();
        });
      }
      u.$('[data-tb-retry-iframe]', host)?.addEventListener('click', () => {
        showFallbackCard = false;
        paint();
      });
      u.$$('[data-tb-download]', host).forEach((b) => {
        b.addEventListener('click', () => downloadTextbookPdf(item));
      });
      u.$('[data-tb-mark-read]', host)?.addEventListener('click', (ev) => {
        if (store && typeof store.markPdfRead === 'function') {
          const added = store.markPdfRead(item.id, item.primaryChapterId || null, ev.currentTarget);
          if (!added) {
            u.toast('PDF Buku Paket ini sudah ditandai selesai dibaca!', { type: 'info' });
          } else if (typeof opts.onRead === 'function') {
            opts.onRead(item.id);
          }
          paint();
        }
      });
    };

    paint();

    /* Verifikasi asinkron jika localPath perlu fallback ke URL CDN/Storage */
    resolveTextbookUrl(item).then((resolved) => {
      if (resolved && resolved !== activeUrl) {
        activeUrl = resolved;
        const iframe = u.$('[data-tb-iframe]', host);
        if (iframe) iframe.src = `${activeUrl}#view=FitH`;
        u.$$('[data-tb-newtab], [data-tb-open-browser]', host).forEach((a) => { a.href = activeUrl; });
      }
    }).catch(() => {});

    return m;
  }

  EK.pdf = {
    buildDocument,
    generatePdfBytes,
    generatePdfBlob,
    downloadPdf,
    openReader,
    downloadTextbookPdf,
    openTextbookReader,
  };
})();
