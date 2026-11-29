/* ==========================================================================
   Module 4 — Interactive AI Tutor (`#tutor`) · EkoTutor AI (Grade-Locked 100%)
   - Layout 3 Kolom:
     1. Kolom Kiri (~240px): Sidebar "✏️ Percakapan baru" & "Semua Percakapan"
     2. Kolom Tengah: Ruang obrolan aktif EkoTutor AI terkunci ke kurikulum kelas aktif
     3. Kolom Kanan: Workbench Kalkulator Rumus Khusus Kelas Aktif & Generator Kuis AI
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.views = EK.views || {};

(function () {
  const EK = window.EK;
  const u = EK.u;
  const ui = EK.ui;
  const store = EK.store;

  const SESSIONS_STORAGE_KEY = 'ekopuncak_chat_sessions';
  const KEYS = ['A', 'B', 'C', 'D', 'E'];

  const QUICK_CHIPS_BY_GRADE = {
    10: [
      'Apa itu kelangkaan dan biaya peluang?',
      'Rumus elastisitas permintaan apa?',
      'Hitung keseimbangan pasar Qd=60-2P dan Qs=-12+4P setelah pajak t=3',
      'Hitung BEP dan laba usaha jika FC=4000000 P=50000 VC=30000 Q=250',
      'Bedanya tugas Bank Indonesia dan OJK apa?',
    ],
    11: [
      'Apa itu inflasi dan bagaimana cara menghitungnya?',
      'Cek hitungan Pendapatan Nasionalku: C=850 I=320 G=280 X=210 M=160',
      'Bedanya Kebijakan Moneter dan Kebijakan Fiskal',
      'Hitung PPh Pasal 21 untuk PKP=80 juta sesuai UU HPP',
      'Kapan pakai Kurs Beli dan kapan pakai Kurs Jual?',
    ],
    12: [
      'Cara cepat hafal Debit dan Kredit Jurnal Umum',
      'Cek Persamaan Dasar Akuntansi (H=U+M): Harta=150 juta, Utang=45 juta, Laba=25 juta, Prive=5 juta',
      'Cek hitungan HPP perusahaan dagang: Persediaan Awal 30 juta, Pembelian Bersih 85 juta, Persediaan Akhir 25 juta',
      'Hitung Laba Rugi dagang: Penjualan=220 juta, HPP=135 juta, Beban=45 juta',
      'Kasih 1 soal latihan HOTS Persamaan Dasar Akuntansi',
    ],
  };

  const CALC_OPTIONS_BY_GRADE = {
    10: [
      { id: 'ekuilibrium', label: 'Kelas 10 · Keseimbangan Pasar & Pajak (Qd = Qs)' },
      { id: 'elastis', label: 'Kelas 10 · Elastisitas Harga (P₁, P₂, Q₁, Q₂)' },
      { id: 'bep_laba', label: 'Kelas 10 · Titik Impas (BEP) & Laba Usaha' },
    ],
    11: [
      { id: 'pdb', label: 'Kelas 11 · Pendapatan Nasional / PDB (Y = C + I + G + X − M)' },
      { id: 'inflasi', label: 'Kelas 11 · Indeks Harga & Laju Inflasi (IHK)' },
      { id: 'kurs', label: 'Kelas 11 · Konversi Kurs Valas (Kurs Jual & Beli)' },
      { id: 'pajak', label: 'Kelas 11 · Pajak Penghasilan (PPh Pasal 21 · UU HPP)' },
    ],
    12: [
      { id: 'pda', label: 'Kelas 12 · Persamaan Dasar Akuntansi (H = U + M)' },
      { id: 'hpp', label: 'Kelas 12 · Harga Pokok Penjualan (HPP Dagang)' },
      { id: 'labarugi', label: 'Kelas 12 · Laporan Laba Rugi Perusahaan Dagang' },
    ],
  };

  function calcPPh21Juta(pkpJuta) {
    let sisa = Math.max(0, Number(pkpJuta) || 0);
    const brackets = [
      { cap: 60, rate: 0.05, label: '0–60 Juta (5%)' },
      { cap: 190, rate: 0.15, label: '60–250 Juta (15%)' },
      { cap: 250, rate: 0.25, label: '250–500 Juta (25%)' },
      { cap: 4500, rate: 0.30, label: '500 Juta–5 M (30%)' },
      { cap: Infinity, rate: 0.35, label: '> 5 Miliar (35%)' },
    ];
    let total = 0;
    const steps = [];
    for (const b of brackets) {
      if (sisa <= 0) break;
      const portion = Math.min(sisa, b.cap);
      const tax = portion * b.rate;
      total += tax;
      steps.push({ label: b.label, portion, ratePct: Math.round(b.rate * 100), tax });
      sisa -= portion;
    }
    return { total, steps };
  }

  const parseNums = (str) =>
    (String(str || '').match(/-?\d+(?:[.,]\d+)?/g) || []).map((x) =>
      parseFloat(x.replace(/\./g, '').replace(',', '.'))
    );

  const getNickName = (fullName) => {
    const parts = String(fullName || 'Teman').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'Teman';
    if (parts.length > 1 && /^(muhammad|muhamad|mohammad|moh\.?|m\.?|achmad|ahmad|siti|nur)$/i.test(parts[0])) {
      return parts[1];
    }
    return parts[0];
  };

  function formatChapterResponse(ch, vidMeta, mode = 'full') {
    const subtopics = (vidMeta && vidMeta.subtopics) || ch.subtopics || ch.tags || [];
    const qList = ch.quiz || [];
    const sampleQ = qList[0];

    if (mode === 'quiz' && qList.length) {
      if (EK.rag && EK.rag.memory && sampleQ) {
        EK.rag.memory.activePracticeQuestion = sampleQ;
      }
      return `Berikut latihan soal untuk **${ch.title}** (Kelas ${ch.kelas}):

${qList.map((qItem, idx) => `#### Soal #${idx + 1}
**${qItem.q}**
${qItem.opts.map((opt, oi) => `- **${KEYS[oi]}.** ${opt}`).join('\n')}

\`\`\`
Kunci Jawaban: ${KEYS[qItem.a]}. ${qItem.opts[qItem.a]}
Pembahasan: ${qItem.exp}
\`\`\``).join('\n\n')}`;
    }

    return `### ${ch.title} (Kelas ${ch.kelas})

${(ch.sections || []).map((s) => `- **${s.h}:** ${String(s.p || '').replace(/<[^>]+>/g, '')}`).join('\n')}

${ch.formulas && ch.formulas.length ? `\`\`\`\n${ch.formulas.map((f) => `${f.name}: ${f.f}`).join('\n')}\n\`\`\`` : ''}

${ch.example ? `#### Contoh Kasus Singkat:
**Soal:** ${ch.example.q}
${(ch.example.steps || []).map((s, i) => `${i + 1}. ${s}`).join('\n')}
- **Jawaban:** **${ch.example.a}**` : ''}

*(Kalau ada sub-materi dari **${subtopics.slice(0, 3).join(', ')}** yang mau dibahas lebih santai atau mau coba 1 soal latihan, bilang aja ya!)*`;
  }

  /**
   * Handler untuk bedah soal hitungan angka, akuntansi, atau penjelasan mendalam.
   */
  function buildDeepEconomicsReply(rawText, activeCtx) {
    const q = String(rawText || '').trim();
    const low = q.toLowerCase();
    const S = store.get();
    const firstName = getNickName(S.user && S.user.name);
    const ctx = activeCtx || (store.getTutorContext ? store.getTutorContext() : null);
    const activeCh =
      ((EK.data && EK.data.chapters) || []).find((c) => c.id === (ctx && ctx.id)) ||
      (EK.data && EK.data.chapters && EK.data.chapters[0]);
    const activeVid =
      (EK.data && EK.data.getVideoByChapterId && activeCh && EK.data.getVideoByChapterId(activeCh.id)) ||
      activeCh;

    /* 1. Permintaan kuis / latihan soal 5 opsi */
    if (low.includes('kuis') || low.includes('latihan soal') || low.includes('buat soal')) {
      const matchCh =
        (EK.data.chapters || []).find(
          (c) =>
            low.includes(c.title.toLowerCase()) ||
            (c.tags && c.tags.some((t) => low.includes(t.toLowerCase())))
        ) || activeCh;
      const mVid = (EK.data.getVideoByChapterId && EK.data.getVideoByChapterId(matchCh.id)) || matchCh;
      return formatChapterResponse(matchCh, mVid, 'quiz');
    }

    /* 2. Permintaan ringkasan bab aktif / video aktif */
    if (
      low.includes('bab aktif') ||
      low.includes('video aktif') ||
      low.includes('sedang ditonton') ||
      low.includes('ringkas materi video')
    ) {
      return formatChapterResponse(activeCh, activeVid, 'full');
    }

    /* 3. Hitungan Pendapatan Nasional (PDB: Y = C + I + G + X - M) */
    if (low.includes('pendapatan nasional') || /\bpdb\b|\bgdp\b|\bc\s*=\s*\d+/i.test(low)) {
      if (EK.rag && EK.rag.memory) EK.rag.memory.lastTopicKey = 'pdb';
      const mC = low.match(/c\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const mI = low.match(/i\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const mG = low.match(/g\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const mX = low.match(/x\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const mM = low.match(/m\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const C = mC ? +mC[1] : 850;
      const I = mI ? +mI[1] : 320;
      const G = mG ? +mG[1] : 280;
      const X = mX ? +mX[1] : 210;
      const M = mM ? +mM[1] : 160;
      const dom = C + I + G;
      const nx = X - M;
      const Y = dom + nx;

      return `Yuk kita bedah hitungan **Pendapatan Nasional (Metode Pengeluaran)**-nya:

\`\`\`
Rumus: Y = C + I + G + (X − M)
\`\`\`

1. **Konsumsi Rumah Tangga ($C$)** = Rp${u.num(C)} triliun
2. **Investasi Swasta ($I$)** = Rp${u.num(I)} triliun
3. **Pengeluaran Pemerintah ($G$)** = Rp${u.num(G)} triliun
4. **Ekspor Neto ($X - M$)** = Rp${u.num(X)} − Rp${u.num(M)} = **Rp${u.num(nx)} triliun**

| Komponen | Perhitungan | Nilai (Triliun Rp) |
| --- | --- | --- |
| Permintaan Domestik ($C + I + G$) | ${u.num(C)} + ${u.num(I)} + ${u.num(G)} | Rp${u.num(dom)} |
| Ekspor Neto ($X - M$) | ${u.num(X)} − ${u.num(M)} | Rp${u.num(nx)} |
| **Pendapatan Nasional ($Y$ / PDB)** | **Total** | **Rp${u.num(Y)} Triliun** |

Jadi total Pendapatan Nasional ($Y$) adalah **Rp${u.num(Y)} triliun**. Sudah pas banget hitunganmu! 👍`;
    }

    /* 4. Hitungan Elastisitas Harga Permintaan */
    if (low.includes('elastisitas') || (low.includes('p1') && low.includes('q1'))) {
      if (EK.rag && EK.rag.memory) EK.rag.memory.lastTopicKey = 'elastisitas';
      const mP1 = low.match(/p1\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const mP2 = low.match(/p2\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const mQ1 = low.match(/q1\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const mQ2 = low.match(/q2\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const nums = parseNums(q);
      const P1 = mP1 ? +mP1[1] : (nums[0] || 10000);
      const P2 = mP2 ? +mP2[1] : (nums[1] || 12000);
      const Q1 = mQ1 ? +mQ1[1] : (nums[2] || 100);
      const Q2 = mQ2 ? +mQ2[1] : (nums[3] || 70);
      const pctP = ((P2 - P1) / (P1 || 1)) * 100;
      const pctQ = ((Q2 - Q1) / (Q1 || 1)) * 100;
      const E = Math.abs(pctQ / (pctP || 1));
      const jenis = E > 1 ? 'Elastis (|Ed| > 1)' : E < 1 ? 'Inelastis (|Ed| < 1)' : 'Elastis Uniter (|Ed| = 1)';

      return `Mari kita hitung koefisien **Elastisitas Harga ($E_d$)**-nya langkah demi langkah:

\`\`\`
Ed = | %ΔQ ÷ %ΔP | = | ((Q₂ − Q₁) ÷ Q₁) ÷ ((P₂ − P₁) ÷ P₁) |
\`\`\`

1. **Persentase Perubahan Jumlah ($\\%\\Delta Q$):**
   \`((${u.num(Q2)} − ${u.num(Q1)}) ÷ ${u.num(Q1)}) × 100%\` = **${u.num(pctQ)}%**
2. **Persentase Perubahan Harga ($\\%\\Delta P$):**
   \`((${u.num(P2)} − ${u.num(P1)}) ÷ ${u.num(P1)}) × 100%\` = **${u.num(pctP)}%**
3. **Koefisien Elastisitas ($|E_d|$):**
   \`|${u.num(pctQ)}% ÷ ${u.num(pctP)}%| \` = **${u.num(E)}** → **${jenis}**

Artinya, permintaan barang ini bersifat **${jenis}**. ${E > 1 ? 'Karena konsumen sangat peka terhadap harga, menurunkan harga jual justru bisa meningkatkan total pendapatan (Total Revenue).' : 'Karena tergolong kebutuhan pokok (kurang peka harga), perubahan harga tidak terlalu mengguncang jumlah pembelian.'}`;
    }

    /* 5. Hitungan Keseimbangan Pasar (Qd = Qs & Pajak) */
    if (
      low.includes('keseimbangan pasar') ||
      low.includes('ekuilibrium') ||
      (low.includes('qd') && low.includes('qs')) ||
      (low.includes('kurva') && (low.includes('permintaan') || low.includes('penawaran')))
    ) {
      if (EK.rag && EK.rag.memory) EK.rag.memory.lastTopicKey = 'permintaan_penawaran';
      const mA = low.match(/a\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const mB = low.match(/b\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const mC = low.match(/c\s*=\s*(-?\d+(?:[.,]\d+)?)/i);
      const mD = low.match(/d\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const mT = low.match(/t\s*=\s*(\d+(?:[.,]\d+)?)/i);

      const eqQd = low.match(/qd\s*=\s*(\d+(?:[.,]\d+)?)\s*-\s*(\d+(?:[.,]\d+)?)\s*p/i);
      const eqQs = low.match(/qs\s*=\s*(-?\d+(?:[.,]\d+)?)\s*\+\s*(\d+(?:[.,]\d+)?)\s*p/i);

      const a = mA ? +mA[1] : (eqQd ? +eqQd[1] : 60);
      const b = mB ? +mB[1] : (eqQd ? +eqQd[2] : 2);
      const c = mC ? +mC[1] : (eqQs ? +eqQs[1] : -12);
      const d = mD ? +mD[1] : (eqQs ? +eqQs[2] : 4);
      const t = mT ? +mT[1] : 3;

      const p0 = (a - c) / ((b + d) || 1);
      const q0 = a - b * p0;
      const cTax = c - d * t;
      const pt = (a - cTax) / ((b + d) || 1);
      const qt = a - b * pt;

      return `Berikut langkah penyelesaian **Keseimbangan Pasar Sebelum & Sesudah Pajak**:

\`\`\`
Fungsi Permintaan : Qd = ${a} − ${b}P
Fungsi Penawaran  : Qs = ${c} + ${d}P
Pajak per Unit    : t = Rp${u.num(t)}   →   Qs' = ${c} + ${d}(P − ${t}) = ${cTax} + ${d}P
\`\`\`

1. **Sebelum Pajak ($Q_d = Q_s$):**
   - \`${a} − ${b}P = ${c} + ${d}P\` → \`${a - c} = ${b + d}P\` → **$P_0 = \\text{Rp}${u.num(p0)}$**
   - \`Q₀ = ${a} − ${b}(${u.num(p0)})\` → **$Q_0 = ${u.num(q0)}\\text{ unit}$**
2. **Sesudah Pajak ($Q_d = Q_s'$):**
   - \`${a} − ${b}P = ${cTax} + ${d}P\` → \`${a - cTax} = ${b + d}P\` → **$P_t = \\text{Rp}${u.num(pt)}$**
   - \`Qt = ${a} − ${b}(${u.num(pt)})\` → **$Q_t = ${u.num(qt)}\\text{ unit}$**

Setelah pajak, harga keseimbangan naik menjadi **Rp${u.num(pt)}** dan kuantitas turun menjadi **${u.num(qt)} unit** (beban pajak konsumen Rp${u.num(pt - p0)}/unit).`;
    }

    /* 6. Hitungan Konversi Kurs Valuta Asing */
    if (low.includes('kurs') || low.includes('valas') || low.includes('valuta asing') || low.includes('usd')) {
      if (EK.rag && EK.rag.memory) EK.rag.memory.lastTopicKey = 'kurs_valas';
      const mKj = low.match(/jual\s*=?\s*(?:rp)?(\d+(?:[.,]\d+)?)/i);
      const mKb = low.match(/beli\s*=?\s*(?:rp)?(\d+(?:[.,]\d+)?)/i);
      const mUsd = low.match(/usd\s*=?\s*(\d+(?:[.,]\d+)?)/i);
      const kj = mKj ? +mKj[1].replace(/\./g, '') : 16400;
      const kb = mKb ? +mKb[1].replace(/\./g, '') : 16200;
      const usd = mUsd ? +mUsd[1].replace(/\./g, '') : 250;
      const rpTerima = usd * kb;
      const rpButuhBeli = usd * kj;

      return `Dalam transaksi valas, kita selalu melihat dari **sudut pandang Bank**:

\`\`\`
- Menukar USD → Rupiah (Bank MEMBELI USD) → Pakai Kurs Beli (Rp${u.num(kb)})
- Membeli USD ← Rupiah (Bank MENJUAL USD) → Pakai Kurs Jual (Rp${u.num(kj)})
\`\`\`

- **Jika kamu menukar USD ${u.num(usd)} ke Rupiah:**
  \`USD ${u.num(usd)} × Rp${u.num(kb)}\` = **${u.rupiah(rpTerima)}**
- **Jika kamu ingin membeli USD ${u.num(usd)} dari Bank:**
  \`USD ${u.num(usd)} × Rp${u.num(kj)}\` = **${u.rupiah(rpButuhBeli)}**`;
    }

    /* 7. Hitungan Harga Pokok Penjualan (HPP Perusahaan Dagang) */
    if (low.includes('hpp') || low.includes('harga pokok penjualan') || low.includes('persediaan awal')) {
      if (EK.rag && EK.rag.memory) EK.rag.memory.lastTopicKey = 'hpp_dagang';
      const mPa = low.match(/awal\s*(?:rp)?(\d+(?:[.,]\d+)?)/i);
      const mPb = low.match(/bersih\s*(?:rp)?(\d+(?:[.,]\d+)?)/i);
      const mPk = low.match(/akhir\s*(?:rp)?(\d+(?:[.,]\d+)?)/i);
      const pa = mPa ? +mPa[1] : 30;
      const pb = mPb ? +mPb[1] : 85;
      const pk = mPk ? +mPk[1] : 25;
      const btud = pa + pb;
      const hpp = btud - pk;

      return `Berikut rincian perhitungan **Harga Pokok Penjualan (HPP)**-nya:

\`\`\`
BTUD = Persediaan Awal + Pembelian Bersih
HPP  = BTUD − Persediaan Akhir
\`\`\`

1. **Barang Tersedia untuk Dijual (BTUD):** \`Rp${u.num(pa)} juta + Rp${u.num(pb)} juta\` = **Rp${u.num(btud)} juta**
2. **Dikurangi Persediaan Akhir:** \`Rp${u.num(btud)} juta − Rp${u.num(pk)} juta\` = **Rp${u.num(hpp)} juta**

Jadi besar **HPP = Rp${u.num(hpp)} juta**.`;
    }

    /* 8. Persamaan Dasar Akuntansi (H = U + M) & Jurnal Umum */
    if (low.includes('persamaan dasar akuntansi') || low.includes('h=u+m') || (low.includes('harta') && low.includes('utang'))) {
      if (EK.rag && EK.rag.memory) EK.rag.memory.lastTopicKey = 'persamaan_akuntansi';
      const mH = low.match(/harta\s*=?\s*(?:rp)?(\d+(?:[.,]\d+)?)/i);
      const mU = low.match(/utang\s*=?\s*(?:rp)?(\d+(?:[.,]\d+)?)/i);
      const mLaba = low.match(/laba\s*=?\s*(?:rp)?(\d+(?:[.,]\d+)?)/i);
      const mPrive = low.match(/prive\s*=?\s*(?:rp)?(\d+(?:[.,]\d+)?)/i);
      const H = mH ? +mH[1] : 150;
      const U = mU ? +mU[1] : 45;
      const laba = mLaba ? +mLaba[1] : 25;
      const prive = mPrive ? +mPrive[1] : 5;
      const modalAwal = H - U;
      const modalAkhir = modalAwal + laba - prive;
      const hartaAkhir = U + modalAkhir;

      return `Mari kita cek dengan **Persamaan Dasar Akuntansi ($H = U + M$)**:

\`\`\`
Harta (Aset) = Utang (Liabilitas) + Modal (Ekuitas)
Modal Akhir  = Modal Awal + Laba Bersih − Prive
\`\`\`

1. **Modal Awal:** \`Rp${u.num(H)} juta − Rp${u.num(U)} juta\` = **Rp${u.num(modalAwal)} juta**
2. **Modal Akhir:** \`Rp${u.num(modalAwal)} juta + Rp${u.num(laba)} juta (Laba) − Rp${u.num(prive)} juta (Prive)\` = **Rp${u.num(modalAkhir)} juta**
3. **Total Harta Akhir ($U + M_{\\text{akhir}}$):** \`Rp${u.num(U)} juta + Rp${u.num(modalAkhir)} juta\` = **Rp${u.num(hartaAkhir)} juta (Seimbang)**`;
    }

    if (low.includes('jurnal umum') || low.includes('debit') || low.includes('kredit') || (low.includes('latihan') && low.includes('akuntansi'))) {
      if (EK.rag && EK.rag.memory) EK.rag.memory.lastTopicKey = 'jurnal_akuntansi';
      return `Untuk menyusun **Jurnal Umum**, pegang aturan saldo normal **H-B-Prive** vs **U-M-P**:
- **Harta, Beban, Prive** bertambah di **Debit (D)**, berkurang di **Kredit (K)**
- **Utang, Modal, Pendapatan** bertambah di **Kredit (K)**, berkurang di **Debit (D)**

| Tanggal | Akun / Keterangan | Debit (Rp) | Kredit (Rp) |
| --- | --- | --- | --- |
| 1 Nov | Kas | 40.000.000 | — |
| 1 Nov | Modal Pemilik | — | 40.000.000 |
| 5 Nov | Peralatan Desain | 15.000.000 | — |
| 5 Nov | Utang Usaha | — | 15.000.000 |
| 12 Nov | Kas | 8.500.000 | — |
| 12 Nov | Pendapatan Jasa | — | 8.500.000 |
| 25 Nov | Beban Listrik & Internet | 1.200.000 | — |
| 25 Nov | Kas | — | 1.200.000 |

\`\`\`
Total Debit = Rp64.700.000   |   Total Kredit = Rp64.700.000  (Seimbang)
\`\`\``;
    }

    /* 8b. Hitungan Titik Impas (BEP) & Laba Usaha (Kelas 10) */
    if (low.includes('bep') || low.includes('titik impas') || (low.includes('fc=') && low.includes('vc='))) {
      if (EK.rag && EK.rag.memory) EK.rag.memory.lastTopicKey = 'konsumen_produsen';
      const mFC = low.match(/fc\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const mP = low.match(/\bp\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const mVC = low.match(/vc\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const mQ = low.match(/\bq\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const fc = mFC ? +mFC[1] : 4000000;
      const p = mP ? +mP[1] : 50000;
      const vc = mVC ? +mVC[1] : 30000;
      const qUnit = mQ ? +mQ[1] : 250;
      const margin = Math.max(1, p - vc);
      const bepUnit = fc / margin;
      const bepRp = bepUnit * p;
      const tr = p * qUnit;
      const tc = fc + vc * qUnit;
      const laba = tr - tc;

      return `Mari kita bedah hitungan **Titik Impas (BEP) & Laba Usaha (Kelas 10)**:

\`\`\`
BEP (Unit)   = FC ÷ (P − VC)
BEP (Rupiah) = BEP (Unit) × P
Laba (π)     = TR − TC = (P × Q) − (FC + VC × Q)
\`\`\`

1. **Margin Kontribusi per Unit:** \`Rp${u.num(p)} − Rp${u.num(vc)}\` = **Rp${u.num(margin)}/unit**
2. **Titik Impas (BEP Unit):** \`Rp${u.num(fc)} ÷ Rp${u.num(margin)}\` = **${u.num(bepUnit)} unit** (atau **${u.rupiah(bepRp)}**)
3. **Pada produksi ${u.num(qUnit)} unit:**
   - Total Penerimaan ($TR$) = **${u.rupiah(tr)}**
   - Total Biaya ($TC$) = **${u.rupiah(tc)}**
   - **${laba >= 0 ? 'Laba Bersih' : 'Rugi Usaha'} ($\\pi$):** **${u.rupiah(laba)}**`;
    }

    /* 8c. Hitungan Laju Inflasi & IHK (Kelas 11) */
    if ((low.includes('ihk') || low.includes('laju inflasi')) && (low.includes('ihk1') || low.includes('ihk2') || /\d+/.test(low))) {
      if (EK.rag && EK.rag.memory) EK.rag.memory.lastTopicKey = 'inflasi';
      const m1 = low.match(/ihk1\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const m2 = low.match(/ihk2\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const nums = parseNums(q);
      const ihk1 = m1 ? +m1[1] : (nums[0] || 120);
      const ihk2 = m2 ? +m2[1] : (nums[1] || 126);
      const rate = ((ihk2 - ihk1) / (ihk1 || 1)) * 100;
      const absRate = Math.abs(rate);
      const kat = rate < 0 ? 'Deflasi' : absRate < 10 ? 'Inflasi Ringan (< 10%)' : absRate < 30 ? 'Inflasi Sedang (10–30%)' : absRate < 100 ? 'Inflasi Berat (30–100%)' : 'Hiperinflasi (> 100%)';

      return `Berikut langkah menghitung **Laju Inflasi dari Indeks Harga Konsumen (IHK)**:

\`\`\`
Laju Inflasi = ((IHK_t − IHK_{t-1}) ÷ IHK_{t-1}) × 100%
\`\`\`

1. **Selisih IHK:** \`${u.num(ihk2)} − ${u.num(ihk1)}\` = **${u.num(ihk2 - ihk1)}**
2. **Persentase Laju Inflasi:** \`(${u.num(ihk2 - ihk1)} ÷ ${u.num(ihk1)}) × 100%\` = **${u.num(rate)}%**
3. **Kategori:** **${kat}**`;
    }

    /* 8d. Hitungan Pajak Penghasilan PPh Pasal 21 UU HPP (Kelas 11) */
    if (low.includes('pph') || low.includes('pkp=') || (low.includes('pajak') && low.includes('pkp'))) {
      if (EK.rag && EK.rag.memory) EK.rag.memory.lastTopicKey = 'moneter_fiskal_pajak';
      const mPkp = low.match(/pkp\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const pkp = mPkp ? +mPkp[1] : 80;
      const calc = calcPPh21Juta(pkp);

      return `Berikut perhitungan **PPh Pasal 21 Progresif (UU HPP)** untuk **PKP = Rp${u.num(pkp)} juta/tahun**:

\`\`\`
Tarif Progresif UU HPP: 0–60 Jt (5%) · 60–250 Jt (15%) · 250–500 Jt (25%) · 500 Jt–5 M (30%)
\`\`\`

${calc.steps.map((st, idx) => `${idx + 1}. **Lapis ${st.label}:** \`${st.ratePct}% × Rp${u.num(st.portion)} juta\` = **Rp${u.num(st.tax)} juta**`).join('\n')}

- **Total PPh 21 Terutang / Tahun:** **Rp${u.num(calc.total)} juta** (atau sekitar **Rp${u.num(calc.total / 12)} juta/bulan**).`;
    }

    /* 8e. Hitungan Laporan Laba Rugi Perusahaan Dagang (Kelas 12) */
    if (low.includes('laba rugi') || (low.includes('penjualan=') && low.includes('beban='))) {
      if (EK.rag && EK.rag.memory) EK.rag.memory.lastTopicKey = 'hpp_dagang';
      const mPenj = low.match(/penjualan\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const mHpp = low.match(/hpp\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const mBeb = low.match(/beban\s*=\s*(\d+(?:[.,]\d+)?)/i);
      const penj = mPenj ? +mPenj[1] : 220;
      const hpp = mHpp ? +mHpp[1] : 135;
      const beban = mBeb ? +mBeb[1] : 45;
      const labaKotor = penj - hpp;
      const labaBersih = labaKotor - beban;

      return `Berikut rincian **Laporan Laba Rugi Perusahaan Dagang (Kelas 12)**:

\`\`\`
Laba Kotor  = Penjualan Bersih − HPP
Laba Bersih = Laba Kotor − Beban Usaha
\`\`\`

1. **Penjualan Bersih:** **Rp${u.num(penj)} juta**
2. **Harga Pokok Penjualan (HPP):** **(Rp${u.num(hpp)} juta)**
3. **Laba Kotor:** \`${u.num(penj)} − ${u.num(hpp)}\` = **Rp${u.num(labaKotor)} juta**
4. **Beban Operasional/Usaha:** **(Rp${u.num(beban)} juta)**
5. **${labaBersih >= 0 ? 'Laba Bersih Usaha' : 'Rugi Bersih Usaha'}:** **Rp${u.num(labaBersih)} juta**`;
    }

    /* 9. Rekomendasi Belajar Personal (Khusus Kelas Aktif) */
    if (low.includes('rekomendasi') || low.includes('belum dikuasai')) {
      const myGrade = typeof store.userGrade === 'function' ? store.userGrade() : (Number(S.user.kelas || S.grade) || 11);
      const gradeChs = (EK.data.chapters || []).filter((c) => c.kelas === myGrade);
      const weakEntries = Object.entries(S.weak || {})
        .filter(([id]) => gradeChs.some((c) => c.id === id))
        .sort((a, b) => b[1] - a[1]);
      const unfinished = gradeChs.filter((c) => store.chapterProgress(c.id) < 100);
      const rows = (
        weakEntries.length
          ? weakEntries.map(([id, cnt]) => {
              const ch = gradeChs.find((c) => c.id === id);
              return ch
                ? `- **${ch.title} (Kelas ${ch.kelas})** — penguasaan saat ini **${store.chapterProgress(id)}%** (${cnt}× perlu penguatan).`
                : '';
            })
          : unfinished.slice(0, 4).map((ch) => `- **${ch.title} (Kelas ${ch.kelas})** — penguasaan saat ini **${store.chapterProgress(ch.id)}%**.`)
      ).join('\n');

      return `Berdasarkan progres Kelas ${myGrade}-mu saat ini, ini beberapa materi yang paling pas untuk kamu ulas lebih dulu, ${firstName}:\n\n${rows}\n\nMau kita bahas salah satu dari bab Kelas ${myGrade} di atas sekarang?`;
    }

    /* 10. Pencarian bab spesifik dari 27 bab */
    const matchCh = (EK.data.chapters || []).find(
      (c) =>
        low.includes(c.title.toLowerCase()) ||
        (c.subtopics && c.subtopics.some((st) => low.includes(st.toLowerCase()))) ||
        (c.tags && c.tags.some((t) => low.includes(t.toLowerCase())))
    );
    if (matchCh) {
      const mVid = (EK.data.getVideoByChapterId && EK.data.getVideoByChapterId(matchCh.id)) || matchCh;
      if (store.setTutorContext) store.setTutorContext(matchCh.id, 'primary');
      return formatChapterResponse(matchCh, mVid, 'full');
    }

    /* 11. Jika topik terdeteksi di TOPIC_KNOWLEDGE */
    const tKey = EK.rag && EK.rag.detectTopicKey ? EK.rag.detectTopicKey(rawText) : null;
    if (tKey && EK.rag.TOPIC_KNOWLEDGE && EK.rag.TOPIC_KNOWLEDGE[tKey]) {
      const tk = EK.rag.TOPIC_KNOWLEDGE[tKey];
      EK.rag.memory.lastTopicKey = tKey;
      return `${tk.concise}\n\n**Contoh Penerapannya:**\n${tk.example}`;
    }

    /* 12. Respons percakapan umum yang natural */
    return `Siap ${firstName}, aku dengerin kok! 😊 Langsung saja tulis materi Ekonomi atau tempel soal hitungan yang lagi ingin kita bahas di bawah ya.`;
  }

  /* ========================================================================
     Manajemen Sesi Riwayat Percakapan (`ekopuncak_chat_sessions`)
     ======================================================================== */
  function createWelcomeMessage(firstName) {
    const text = EK.t
      ? EK.t('tutor.welcomeMsg', { name: firstName })
      : `Halo **${firstName}**! Ada materi Ekonomi atau soal hitungan yang ingin kita bahas bersama hari ini?`;
    return {
      role: 'bot',
      isWelcome: true,
      text,
    };
  }

  function cleanChapterTitle(rawTitle) {
    return String(rawTitle || '').replace(/^\s*(?:Bab|Chapter|Kapitel|Chapitre|Capítulo)\s*\d+\s*[:.\-–—]\s*/i, '').trim();
  }

  function loadAllSessions(firstName) {
    try {
      const raw = JSON.parse(localStorage.getItem(SESSIONS_STORAGE_KEY) || '[]');
      if (Array.isArray(raw) && raw.length > 0) {
        return raw;
      }
    } catch (e) { /* ignore */ }
    const initial = [
      {
        id: `sess-${Date.now()}`,
        title: 'Percakapan Baru',
        pinned: false,
        updatedAt: Date.now(),
        messages: [createWelcomeMessage(firstName)],
      },
    ];
    saveAllSessions(initial);
    return initial;
  }

  let chatCloudSyncTimer = null;
  async function syncLocalChatsToCloud(explicitList = null) {
    const list = Array.isArray(explicitList)
      ? explicitList
      : (() => {
          try {
            const raw = JSON.parse(localStorage.getItem(SESSIONS_STORAGE_KEY) || '[]');
            return Array.isArray(raw) ? raw : [];
          } catch (e) {
            return [];
          }
        })();
    if (EK.crossSync && typeof EK.crossSync.syncLocalChatsToCloud === 'function' && !explicitList) {
      try {
        return await EK.crossSync.syncLocalChatsToCloud();
      } catch (err) {
        console.warn('[EkoTutor Web] syncLocalChatsToCloud gagal:', err && (err.message || err));
      }
    } else if (EK.crossSync && typeof EK.crossSync.migrateLocalChatsToCloud === 'function' && !explicitList) {
      try {
        return await EK.crossSync.migrateLocalChatsToCloud();
      } catch (err) {
        console.warn('[EkoTutor Web] migrateLocalChatsToCloud gagal:', err && (err.message || err));
      }
    }
    if (EK.db && EK.db.aiChatCloud && typeof EK.db.aiChatCloud.upsertRows === 'function') {
      const S = store.get ? store.get() : null;
      const g = Number(S?.user?.kelas || S?.grade) || 11;
      const res = await EK.db.aiChatCloud.upsertRows(list, g);
      if (!res || !res.ok) {
        console.warn('[EkoTutor Web] Upsert semua sesi ke ai_chat_sessions gagal:', res && res.error);
      }
      return list;
    }
    return list;
  }

  function saveAllSessions(sessions, { immediateSession = null } = {}) {
    try {
      localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
    } catch (e) { /* ignore quota */ }
    if (immediateSession && EK.crossSync && typeof EK.crossSync.upsertSingleChatSession === 'function') {
      EK.crossSync.upsertSingleChatSession(immediateSession).catch((err) => {
        console.warn('[EkoTutor Web] Gagal upsert sesi aktif:', err && (err.message || err));
      });
    }
    if (EK.crossSync && typeof EK.crossSync.syncChatSessionsToCloud === 'function') {
      clearTimeout(chatCloudSyncTimer);
      chatCloudSyncTimer = setTimeout(() => {
        EK.crossSync.syncChatSessionsToCloud(sessions).catch((err) => {
          console.warn('[EkoTutor Web] Gagal syncChatSessionsToCloud:', err && (err.message || err));
        });
      }, immediateSession ? 1200 : 300);
    }
  }

  function makeAutoTitle(firstUserPrompt) {
    const clean = String(firstUserPrompt || '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) return 'Percakapan Baru';
    return clean.length > 30 ? `${clean.slice(0, 30)}…` : clean;
  }

  /* ========================================================================
     Render Utama View `#tutor`
     ======================================================================== */
  EK.views.tutor = function (root) {
    const getMyGrade = () => (typeof store.userGrade === 'function' ? store.userGrade() : (Number(store.get().user.kelas || store.get().grade) || 11));
    const S = store.get();
    const firstName = getNickName(S.user && S.user.name);
    const getCtx = () => {
      const myGrade = getMyGrade();
      const rawCtx = store.getTutorContext ? store.getTutorContext() : null;
      if (rawCtx && Number(rawCtx.grade_level) === myGrade) return rawCtx;
      const firstCh = (EK.data && EK.data.chapters || []).find((c) => c.kelas === myGrade);
      if (firstCh) {
        return {
          id: firstCh.id,
          pos_label: firstCh.pos_label || `Pos ${firstCh.chapter_order || firstCh.no}`,
          grade_level: myGrade,
          phase: firstCh.phase || (myGrade === 10 ? 'Fase E' : myGrade === 11 ? 'Fase F1' : 'Fase F2'),
          title: firstCh.title,
          subtopics: firstCh.subtopics || firstCh.tags || [],
          active_video_title: firstCh.primary_video_title || firstCh.title,
          active_video_channel: firstCh.primary_video_channel || 'EkoPuncak',
          active_video_duration: firstCh.primary_video_duration || '15:00',
        };
      }
      return {
        id: 'k10-1',
        pos_label: 'Pos 1',
        grade_level: myGrade,
        phase: myGrade === 10 ? 'Fase E' : myGrade === 11 ? 'Fase F1' : 'Fase F2',
        title: 'Konsep Dasar Ilmu Ekonomi',
        subtopics: ['Kelangkaan', 'Biaya Peluang'],
      };
    };

    let sessions = loadAllSessions(firstName);
    let activeSessionId = sessions[0].id;
    let drawerOpen = false;
    let workbenchOpen = false;
    let destroyed = false;

    const toggleMobileDrawer = (force) => {
      drawerOpen = force === undefined ? !drawerOpen : !!force;
      if (drawerOpen) workbenchOpen = false;
      const sb = u.$('[data-tutor-sidebar]', root);
      const bd = u.$('[data-tutor-backdrop]', root);
      if (sb) sb.classList.toggle('open', drawerOpen);
      if (bd) bd.classList.toggle('open', drawerOpen);
      const wb = u.$('[data-tutor-workbench]', root);
      const wbd = u.$('[data-workbench-backdrop]', root);
      if (wb && !workbenchOpen) wb.classList.remove('open');
      if (wbd && !workbenchOpen) wbd.classList.remove('open');
    };

    const toggleMobileWorkbench = (force) => {
      workbenchOpen = force === undefined ? !workbenchOpen : !!force;
      if (workbenchOpen) drawerOpen = false;
      const wb = u.$('[data-tutor-workbench]', root);
      const wbd = u.$('[data-workbench-backdrop]', root);
      if (wb) wb.classList.toggle('open', workbenchOpen);
      if (wbd) wbd.classList.toggle('open', workbenchOpen);
      const sb = u.$('[data-tutor-sidebar]', root);
      const bd = u.$('[data-tutor-backdrop]', root);
      if (sb && !drawerOpen) sb.classList.remove('open');
      if (bd && !drawerOpen) bd.classList.remove('open');
    };

    const getActiveSession = () => {
      let found = sessions.find((s) => s.id === activeSessionId);
      if (!found) {
        found = sessions[0];
        activeSessionId = found.id;
      }
      return found;
    };

    const sortSessions = () => {
      sessions.sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return (b.updatedAt || 0) - (a.updatedAt || 0);
      });
    };

    const renderView = () => {
      sortSessions();
      const myGrade = getMyGrade();
      const ctx = getCtx();
      const activeSession = getActiveSession();
      const messages = activeSession.messages;

      const t = (k, p) => (EK.t ? EK.t(k, p) : k);
      const lc = (txt) => (EK.i18n && EK.i18n.localizeContent ? EK.i18n.localizeContent(txt) : txt);
      const rawQuickChips = QUICK_CHIPS_BY_GRADE[myGrade] || QUICK_CHIPS_BY_GRADE[11];
      const QUICK_CHIPS = rawQuickChips.map((chipTxt, idx) => {
        const key = `tutor.chip.g${myGrade}.${idx + 1}`;
        const tr = EK.t ? EK.t(key) : key;
        return tr && tr !== key ? tr : lc(chipTxt);
      });
      const rawCalcOpts = CALC_OPTIONS_BY_GRADE[myGrade] || CALC_OPTIONS_BY_GRADE[11];
      const gradeCalcOpts = rawCalcOpts.map((opt) => {
        const key = `tutor.calcOpt.${opt.id}`;
        const tr = EK.t ? EK.t(key) : key;
        return { id: opt.id, label: tr && tr !== key ? tr : lc(opt.label) };
      });
      const gradeChapters = (EK.data.chapters || []).filter((c) => c.kelas === myGrade);

      root.innerHTML = `
        <div class="view-enter stack-5 tutor-view-shell">
          <!-- Layout 3 Kolom: Sidebar Riwayat Chat (~240px) + Chat Utama + Alat Bantu Hitung -->
          <div class="tutor-layout-3col">
            <div class="tutor-drawer-backdrop ${drawerOpen ? 'open' : ''}" data-tutor-backdrop></div>
            <!-- KOLOM 1 (KIRI): Sidebar Percakapan Baru & Riwayat Chat -->
            <aside class="card tutor-history-sidebar ${drawerOpen ? 'open' : ''}" data-tutor-sidebar>
              <div class="p-3 flex items-center gap-2" style="border-bottom:2px solid var(--line)">
                <button type="button" data-new-chat-btn class="btn btn-primary btn-sm flex-1">
                  <i data-lucide="square-pen" class="ic-xs"></i><span>${u.esc(t('tutor.newChat'))}</span>
                </button>
                <button type="button" data-close-history-drawer class="icon-btn tutor-drawer-close" style="width:34px;height:34px" aria-label="${u.esc(t('common.close'))}">
                  <i data-lucide="x"></i>
                </button>
              </div>
              <div class="tutor-history-head">${u.esc(t('tutor.allChats'))}</div>
              <div class="tutor-history-list" data-history-list>
                ${sessions.map((sess) => `
                  <div class="tutor-history-item ${sess.id === activeSessionId ? 'active' : ''}" data-select-session="${u.esc(sess.id)}">
                    <div class="tutor-history-title" title="${u.esc(sess.title)}">
                      ${sess.pinned ? '<i data-lucide="pin" class="ic-xs c-gold"></i>' : '<i data-lucide="message-square" class="ic-xs c-muted"></i>'}
                      <span class="truncate">${u.esc(sess.title === 'Percakapan Baru' ? t('tutor.newChat') : (sess.title || t('tutor.newChat')))}</span>
                    </div>
                    <div class="tutor-history-actions">
                      <button type="button" class="hist-act-btn ${sess.pinned ? 'pinned' : ''}" data-pin-session="${u.esc(sess.id)}" title="${u.esc(sess.pinned ? t('tutor.unpinChat') : t('tutor.pinChat'))}"><i data-lucide="pin" class="ic-xs"></i></button>
                      <button type="button" class="hist-act-btn del" data-del-session="${u.esc(sess.id)}" title="${u.esc(t('tutor.deleteChat'))}"><i data-lucide="trash-2" class="ic-xs"></i></button>
                    </div>
                  </div>
                `).join('')}
              </div>
              <div class="tutor-drawer-mob-foot p-3 flex items-center gap-2" style="border-top:2px solid var(--line)">
                <button type="button" data-clear-chat class="btn btn-white btn-sm flex-1">
                  <i data-lucide="rotate-ccw"></i><span>${u.esc(t('tutor.resetChat'))}</span>
                </button>
              </div>
            </aside>

            <!-- KOLOM 2 (TENGAH): Ruang Chat Aktif EkoTutor AI -->
            <div class="card chat">
              <!-- Header Chat -->
              <div class="chat-head p-4 flex items-center justify-between flex-wrap gap-3" style="border-bottom:2px solid var(--border-color, var(--line));background:var(--bg-card)">
                <div class="flex items-center gap-3 chat-head-left">
                  <button type="button" data-toggle-history-drawer class="btn btn-white btn-sm tutor-mobile-menu-btn" title="${u.esc(t('tutor.allChats'))}" aria-label="${u.esc(t('tutor.allChats'))}">
                    <i data-lucide="menu"></i><span class="hide-xs-lbl">${u.esc(t('avatar.history'))}</span>
                  </button>
                  <span class="tutor-desktop-mascot">${ui.climberSVG(42, '#8B5CF6')}</span>
                    <div class="tutor-head-title-wrap">
                      <div class="h-card c-ink tutor-main-title">EkoTutor AI · ${u.esc(t('common.gradeLabel', { grade: myGrade }))}</div>
                      <div class="t-xs fw-6 c-muted tutor-main-sub">${u.esc(t('tutor.subtitle', { grade: myGrade }))}</div>
                    </div>
                </div>
                <div class="flex items-center gap-2 chat-head-actions">
                  <button type="button" data-toggle-workbench-sheet class="btn btn-indigo btn-sm tutor-mobile-wb-btn" title="${u.esc(t('tutor.calcAndQuiz'))}">
                    <span>${u.esc(t('tutor.calcAndQuiz'))}</span>
                  </button>
                  <button type="button" data-clear-chat class="btn btn-white btn-sm tutor-desktop-act">
                    <i data-lucide="rotate-ccw"></i><span>${u.esc(t('tutor.resetChat'))}</span>
                  </button>
                </div>
              </div>

              <!-- Stream Pesan (Chip saran hanya muncul saat sesi masih kosong / Empty State) -->
              <div data-stream class="chat-stream messages-container"></div>

              <!-- Input Pesan -->
              <form data-chat-form class="chat-input">
                <input data-chat-input class="input" placeholder="${u.esc(t('tutor.inputPlaceholder'))}" autocomplete="off" />
                <button type="submit" class="btn btn-primary"><i data-lucide="send"></i><span>${u.esc(t('tutor.sendBtn'))}</span></button>
              </form>
            </div>

            <!-- KOLOM 3 (KANAN di Desktop / Slide-Up Bottom Sheet di Mobile <= 768px): Alat Bantu Hitung Ekonomi + Generator Kuis -->
            <div class="tutor-workbench-backdrop ${workbenchOpen ? 'open' : ''}" data-workbench-backdrop></div>
            <aside class="tutor-workbench-sheet ${workbenchOpen ? 'open' : ''}" data-tutor-workbench aria-label="${u.esc(t('tutor.calcTitle'))}">
              <div class="tutor-sheet-grab" aria-hidden="true"><span></span></div>
              <div class="tutor-sheet-head">
                <div class="flex items-center gap-2">
                  <i data-lucide="calculator" class="ic-sm c-indigo"></i>
                  <span class="fw-9 t-md c-ink">${u.esc(t('tutor.calcTitle'))}</span>
                </div>
                <button type="button" data-close-workbench-sheet class="icon-btn" style="width:36px;height:36px" aria-label="${u.esc(t('common.close'))}">
                  <i data-lucide="x"></i>
                </button>
              </div>
              <div class="stack-5 tutor-workbench-body">
              <!-- Card 1: Alat Bantu Hitung Ekonomi -->
              <div class="card card-pad t-indigo">
                <div class="flex items-center justify-between gap-2 mb-3">
                  <div class="flex items-center gap-3">
                    <div class="ic-box sm solid"><i data-lucide="calculator"></i></div>
                    <div>
                      <div class="eyebrow">${u.esc(t('tutor.calcEyebrow'))}</div>
                      <h3 class="h-card c-ink">${u.esc(t('tutor.calcTitle'))}</h3>
                    </div>
                  </div>
                  <span class="badge t-indigo">Chat</span>
                </div>

                <label class="label">${u.esc(t('common.gradeLabel', { grade: myGrade }))}</label>
                <select data-calc-type class="input mb-3">
                  ${gradeCalcOpts.map((opt) => `<option value="${opt.id}">${u.esc(opt.label)}</option>`).join('')}
                </select>

                <div data-calc-fields class="stack-3"></div>

                <div data-calc-preview class="calc-result mt-4"></div>

                <button type="button" data-run-calc class="btn btn-indigo btn-block mt-3">
                  <i data-lucide="list-checks"></i><span>${u.esc(t('tutor.sendToChat'))}</span>
                </button>
              </div>

              <!-- Card 2: Generator Kuis AI -->
              <div class="card card-pad ${u.gradeClass(myGrade)}">
                <div class="flex items-center justify-between gap-2 mb-2">
                  <div>
                    <div class="eyebrow">${u.esc(t('tutor.quizGenEyebrow', { grade: myGrade }))}</div>
                    <h3 class="h-card c-ink mt-1">${u.esc(t('tutor.quizGenTitle'))}</h3>
                  </div>
                  <span class="badge badge-solid">${u.esc(t('tutor.hotsBadge'))}</span>
                </div>
                <p class="t-xs fw-6 c-muted mb-3">
                  ${u.esc(t('tutor.quizGenDesc', { grade: myGrade }))}
                </p>

                <div class="stack-2 mb-3">
                  <button type="button" data-gen-auto-quiz="${u.esc(ctx.id)}" class="btn btn-primary btn-sm btn-block">
                    <i data-lucide="wand-sparkles"></i><span>${u.esc(t('tutor.genAutoQuizBtn', { pos: ctx.pos_label }))}</span>
                  </button>
                </div>

                <div class="t-xs fw-8 c-muted uppercase mb-2">${u.esc(t('tutor.quickAskChapters', { count: gradeChapters.length, grade: myGrade }))}</div>
                <div class="tutor-quick-chapters">
                  ${gradeChapters.map((c) => {
                    const baseTitle = cleanChapterTitle(c.title);
                    const locTitle = lc(baseTitle);
                    const labelText = `${t('common.chapterWord')} ${c.no}: ${locTitle}`;
                    return `
                      <button type="button" data-chip="${u.esc(t('tutor.quickAskPrompt', { title: locTitle }))}" class="chip" title="${u.esc(labelText)}">
                        <span>${u.esc(labelText)}</span>
                      </button>`;
                  }).join('')}
                </div>
              </div>
              </div>
            </aside>
          </div>
        </div>`;

      const stream = u.$('[data-stream]', root);
      const input = u.$('[data-chat-input]', root);
      const calcType = u.$('[data-calc-type]', root);
      const calcFields = u.$('[data-calc-fields]', root);
      const calcPreview = u.$('[data-calc-preview]', root);
      const historyListEl = u.$('[data-history-list]', root);

      const renderHistoryList = () => {
        if (!historyListEl) return;
        sortSessions();
        historyListEl.innerHTML = sessions.map((sess) => `
          <div class="tutor-history-item ${sess.id === activeSessionId ? 'active' : ''}" data-select-session="${u.esc(sess.id)}">
            <div class="tutor-history-title" title="${u.esc(sess.title)}">
              ${sess.pinned ? '<i data-lucide="pin" class="ic-xs c-gold"></i>' : '<i data-lucide="message-square" class="ic-xs c-muted"></i>'}
              <span class="truncate">${u.esc(sess.title === 'Percakapan Baru' ? t('tutor.newChat') : (sess.title || t('tutor.newChat')))}</span>
            </div>
            <div class="tutor-history-actions">
              <button type="button" class="hist-act-btn ${sess.pinned ? 'pinned' : ''}" data-pin-session="${u.esc(sess.id)}" title="${u.esc(sess.pinned ? t('tutor.unpinChat') : t('tutor.pinChat'))}"><i data-lucide="pin" class="ic-xs"></i></button>
              <button type="button" class="hist-act-btn del" data-del-session="${u.esc(sess.id)}" title="${u.esc(t('tutor.deleteChat'))}"><i data-lucide="trash-2" class="ic-xs"></i></button>
            </div>
          </div>
        `).join('');
        u.icons(historyListEl);
      };

      const scrollChatToBottom = () => {
        if (!stream) return;
        stream.scrollTop = stream.scrollHeight;
        if (typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(() => {
            if (stream) stream.scrollTop = stream.scrollHeight;
          });
        }
      };

      const renderStream = () => {
        const curSess = getActiveSession();
        const hasUserMsg = curSess.messages.some((m) => m.role === 'user');
        const msgHtml = curSess.messages.map((m, mIdx) => {
          const isInitialWelcome = m.isWelcome || (mIdx === 0 && m.role === 'bot' && !hasUserMsg && /Ada materi Ekonomi|EkoTutor/i.test(String(m.text || '')));
          const displayText = isInitialWelcome ? t('tutor.welcomeMsg', { name: firstName }) : m.text;
          return `
          <div class="msg ${m.role}">
            ${m.role === 'bot'
              ? `<div class="ic-box sm solid t-violet"><i data-lucide="bot"></i></div>`
              : u.renderUserAvatar(S.user, 36)}
            <div class="bubble">${m.role === 'bot' ? u.md(displayText) : u.esc(displayText)}</div>
          </div>`;
        }).join('');

        const emptyChipsHtml = !hasUserMsg ? `
          <div class="tutor-empty-chips" data-empty-chips>
            <div class="t-xs fw-8 c-muted uppercase inline-flex items-center gap-1"><i data-lucide="sparkles" class="ic-xs"></i><span>${u.esc(t('tutor.tryAsking'))}</span></div>
            <div class="tutor-empty-chips-grid">
              ${QUICK_CHIPS.map((c) => `<button type="button" data-chip="${u.esc(c)}" class="chip"><i data-lucide="sparkles" class="ic-xs shrink-0" style="margin-top:2px"></i><span>${u.esc(c)}</span></button>`).join('')}
            </div>
          </div>` : '';

        stream.innerHTML = msgHtml + emptyChipsHtml;
        u.icons(stream);
        scrollChatToBottom();
      };

      const animateStreamingBubble = (bubbleEl, fullText, onComplete) => {
        const tokens = String(fullText || '').split(/(?<=\s)/);
        if (tokens.length <= 4) {
          bubbleEl.innerHTML = u.md(fullText);
          scrollChatToBottom();
          if (onComplete) onComplete();
          return;
        }

        let currentIdx = 0;
        const stepSize = Math.max(2, Math.ceil(tokens.length / 26));

        const tick = () => {
          currentIdx = Math.min(tokens.length, currentIdx + stepSize);
          const partial = tokens.slice(0, currentIdx).join('');
          bubbleEl.innerHTML = u.md(partial);
          scrollChatToBottom();

          if (currentIdx < tokens.length) {
            setTimeout(tick, 24);
          } else if (onComplete) {
            onComplete();
          }
        };

        tick();
      };

      const sendPrompt = async (text) => {
        if (!text || !text.trim()) return;
        const cleanPrompt = text.trim();
        const curSess = getActiveSession();

        /* Otomatis beri judul sesi berdasarkan pesan pertama pengguna */
        const userMsgCount = curSess.messages.filter((m) => m.role === 'user').length;
        if (userMsgCount === 0 || curSess.title === 'Percakapan Baru') {
          curSess.title = makeAutoTitle(cleanPrompt);
        }

        curSess.messages.push({ role: 'user', text: cleanPrompt });
        curSess.grade = getMyGrade();
        curSess.updatedAt = Date.now();
        saveAllSessions(sessions, { immediateSession: curSess });
        renderHistoryList();
        renderStream();

        const curCtx = getCtx();

        const botMsgEl = document.createElement('div');
        botMsgEl.className = 'msg bot';
        botMsgEl.innerHTML = `
          <div class="ic-box sm solid t-violet"><i data-lucide="bot"></i></div>
          <div class="bubble"><div class="typing"><span></span><span></span><span></span></div></div>`;
        stream.appendChild(botMsgEl);
        u.icons(botMsgEl);
        scrollChatToBottom();

        const bubbleEl = u.$('.bubble', botMsgEl);

        const wait500ms = new Promise((resolve) => setTimeout(resolve, 500));
        const genPromise = EK.ai
          ? EK.ai.generateChatCompletion({
              prompt: cleanPrompt,
              history: curSess.messages.slice(0, -1),
              tutorContext: curCtx,
              fallbackBuilder: (p, c) => buildDeepEconomicsReply(p, c),
            })
          : Promise.resolve({
              answer: EK.rag
                ? EK.rag.generateAdaptiveReply(cleanPrompt, S.user.name, curCtx, buildDeepEconomicsReply)
                : buildDeepEconomicsReply(cleanPrompt, curCtx),
            });

        const [, genRes] = await Promise.all([wait500ms, genPromise]);
        const finalAnswer = (genRes && genRes.answer) || 'Halo! Ada yang bisa kubantu?';

        animateStreamingBubble(bubbleEl, finalAnswer, () => {
          curSess.messages.push({
            role: 'bot',
            text: finalAnswer,
          });
          curSess.grade = getMyGrade();
          curSess.updatedAt = Date.now();
          saveAllSessions(sessions, { immediateSession: curSess });
          store.bump('tutorWeek');
          store.addXP(10, false);
        });
      };

      const updateCalcPreview = () => {
        const ct = calcType.value;
        const val = (k) => +u.$(`[data-f="${k}"]`, calcFields)?.value || 0;
        if (ct === 'pdb') {
          const y = val('c') + val('i') + val('g') + (val('x') - val('m'));
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">${u.esc(t('calc.res.pdb'))}</div><div class="big mt-1">Rp${u.num(y)} ${u.esc(t('calc.unit.trillion'))}</div>`;
        } else if (ct === 'elastis') {
          const p1 = val('p1') || 1, p2 = val('p2'), q1 = val('q1') || 1, q2 = val('q2');
          const pctQ = ((q2 - q1) / q1) * 100;
          const pctP = ((p2 - p1) / p1) * 100;
          const e = Math.abs(pctQ / (pctP || 1));
          const lbl = e > 1 ? t('calc.elastic') : e < 1 ? t('calc.inelastic') : t('calc.unitary');
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">${u.esc(t('calc.res.elastis'))}</div><div class="big mt-1">${u.num(e)} (${u.esc(lbl)})</div>`;
        } else if (ct === 'ekuilibrium') {
          const a = val('a'), b = val('b') || 1, c = val('c'), d = val('d') || 1, tax = val('t');
          const cTax = c - d * tax;
          const pt = (a - cTax) / (b + d);
          const qt = a - b * pt;
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">${u.esc(t('calc.res.ekuilibrium'))}</div><div class="big mt-1">Q* = ${u.num(qt)} · P* = Rp${u.num(pt)}</div>`;
        } else if (ct === 'bep_laba') {
          const fc = val('fc'), p = val('p'), vc = val('vc'), qU = val('q');
          const margin = Math.max(1, p - vc);
          const bepUnit = fc / margin;
          const laba = (p * qU) - (fc + vc * qU);
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">${u.esc(t('calc.res.bep'))}</div><div class="big mt-1">BEP ${u.num(bepUnit)} unit · π ${u.rupiah(laba)}</div>`;
        } else if (ct === 'inflasi') {
          const i1 = val('ihk1') || 1, i2 = val('ihk2');
          const rate = ((i2 - i1) / i1) * 100;
          const kat = rate < 0 ? t('calc.deflation') : rate < 10 ? t('calc.mild') : rate < 30 ? t('calc.moderate') : t('calc.severe');
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">${u.esc(t('calc.res.inflasi'))} (${u.esc(kat)})</div><div class="big mt-1">${u.num(rate)}%</div>`;
        } else if (ct === 'pajak') {
          const pkp = val('pkp');
          const res = calcPPh21Juta(pkp);
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">${u.esc(t('calc.res.pajak'))}</div><div class="big mt-1">Rp${u.num(res.total)} ${u.esc(t('calc.unit.million'))}</div>`;
        } else if (ct === 'kurs') {
          const rp = val('usd') * val('kb');
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">${u.esc(t('calc.res.kurs'))}</div><div class="big mt-1">${u.rupiah(rp)}</div>`;
        } else if (ct === 'hpp') {
          const hpp = val('pa') + val('pb') - val('pk');
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">${u.esc(t('calc.res.hpp'))}</div><div class="big mt-1">Rp${u.num(hpp)} ${u.esc(t('calc.unit.million'))}</div>`;
        } else if (ct === 'labarugi') {
          const lk = val('penj') - val('hpp');
          const lb = lk - val('beban');
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">${u.esc(t('calc.res.labarugi'))}</div><div class="big mt-1">${u.esc(t('calc.grossShort'))} Rp${u.num(lk)} · ${u.esc(t('calc.netShort'))} Rp${u.num(lb)}</div>`;
        } else {
          const mAkhir = (val('h') - val('u')) + val('laba') - val('prive');
          calcPreview.innerHTML = `<div class="t-xs fw-8 uppercase c-green">${u.esc(t('calc.res.pda'))}</div><div class="big mt-1">Rp${u.num(mAkhir)} ${u.esc(t('calc.unit.million'))}</div>`;
        }
      };

      const renderCalcForm = () => {
        const ct = calcType.value;
        if (ct === 'pdb') {
          calcFields.innerHTML = `
            <div class="cols-2" style="gap:10px">
              <div><label class="label">${u.esc(t('calc.field.c'))}</label><input data-f="c" type="number" value="850" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.i'))}</label><input data-f="i" type="number" value="320" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.g'))}</label><input data-f="g" type="number" value="280" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.x'))}</label><input data-f="x" type="number" value="210" class="input"/></div>
              <div class="span-2"><label class="label">${u.esc(t('calc.field.m'))}</label><input data-f="m" type="number" value="160" class="input"/></div>
            </div>`;
        } else if (ct === 'elastis') {
          calcFields.innerHTML = `
            <div class="cols-2" style="gap:10px">
              <div><label class="label">${u.esc(t('calc.field.p1'))}</label><input data-f="p1" type="number" value="10000" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.p2'))}</label><input data-f="p2" type="number" value="12000" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.q1'))}</label><input data-f="q1" type="number" value="100" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.q2'))}</label><input data-f="q2" type="number" value="70" class="input"/></div>
            </div>`;
        } else if (ct === 'ekuilibrium') {
          calcFields.innerHTML = `
            <div class="cols-2" style="gap:10px">
              <div><label class="label">${u.esc(t('calc.field.a'))}</label><input data-f="a" type="number" value="60" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.b'))}</label><input data-f="b" type="number" value="2" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.cs'))}</label><input data-f="c" type="number" value="-12" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.d'))}</label><input data-f="d" type="number" value="4" class="input"/></div>
              <div class="span-2"><label class="label">${u.esc(t('calc.field.tax'))}</label><input data-f="t" type="number" value="3" class="input"/></div>
            </div>`;
        } else if (ct === 'bep_laba') {
          calcFields.innerHTML = `
            <div class="cols-2" style="gap:10px">
              <div><label class="label">${u.esc(t('calc.field.fc'))}</label><input data-f="fc" type="number" value="4000000" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.price'))}</label><input data-f="p" type="number" value="50000" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.vc'))}</label><input data-f="vc" type="number" value="30000" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.qty'))}</label><input data-f="q" type="number" value="250" class="input"/></div>
            </div>`;
        } else if (ct === 'inflasi') {
          calcFields.innerHTML = `
            <div class="cols-2" style="gap:10px">
              <div><label class="label">${u.esc(t('calc.field.ihk1'))}</label><input data-f="ihk1" type="number" value="120" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.ihk2'))}</label><input data-f="ihk2" type="number" value="126" class="input"/></div>
            </div>`;
        } else if (ct === 'pajak') {
          calcFields.innerHTML = `
            <div class="stack-2">
              <div><label class="label">${u.esc(t('calc.field.pkp'))}</label><input data-f="pkp" type="number" value="80" class="input"/></div>
            </div>`;
        } else if (ct === 'kurs') {
          calcFields.innerHTML = `
            <div class="cols-2" style="gap:10px">
              <div><label class="label">${u.esc(t('calc.field.kj'))}</label><input data-f="kj" type="number" value="16400" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.kb'))}</label><input data-f="kb" type="number" value="16200" class="input"/></div>
              <div class="span-2"><label class="label">${u.esc(t('calc.field.usd'))}</label><input data-f="usd" type="number" value="250" class="input"/></div>
            </div>`;
        } else if (ct === 'hpp') {
          calcFields.innerHTML = `
            <div class="cols-2" style="gap:10px">
              <div><label class="label">${u.esc(t('calc.field.pa'))}</label><input data-f="pa" type="number" value="30" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.pb'))}</label><input data-f="pb" type="number" value="85" class="input"/></div>
              <div class="span-2"><label class="label">${u.esc(t('calc.field.pk'))}</label><input data-f="pk" type="number" value="25" class="input"/></div>
            </div>`;
        } else if (ct === 'labarugi') {
          calcFields.innerHTML = `
            <div class="cols-2" style="gap:10px">
              <div><label class="label">${u.esc(t('calc.field.penj'))}</label><input data-f="penj" type="number" value="220" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.hpp'))}</label><input data-f="hpp" type="number" value="135" class="input"/></div>
              <div class="span-2"><label class="label">${u.esc(t('calc.field.beban'))}</label><input data-f="beban" type="number" value="45" class="input"/></div>
            </div>`;
        } else {
          calcFields.innerHTML = `
            <div class="cols-2" style="gap:10px">
              <div><label class="label">${u.esc(t('calc.field.harta'))}</label><input data-f="h" type="number" value="150" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.utang'))}</label><input data-f="u" type="number" value="45" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.laba'))}</label><input data-f="laba" type="number" value="25" class="input"/></div>
              <div><label class="label">${u.esc(t('calc.field.prive'))}</label><input data-f="prive" type="number" value="5" class="input"/></div>
            </div>`;
        }
        u.$$('input', calcFields).forEach((inp) => inp.addEventListener('input', updateCalcPreview));
        updateCalcPreview();
        if (EK.liveTranslator && typeof EK.liveTranslator.translateSubtree === 'function') {
          EK.liveTranslator.translateSubtree(calcFields);
          EK.liveTranslator.translateSubtree(calcPreview);
        }
      };

      renderStream();
      renderCalcForm();
      u.icons(root);
      if (EK.liveTranslator && typeof EK.liveTranslator.translateSubtree === 'function') {
        EK.liveTranslator.translateSubtree(root);
      }

      if (EK.pendingPrompt) {
        const p = EK.pendingPrompt;
        EK.pendingPrompt = null;
        sendPrompt(p);
      }

      calcType.addEventListener('change', renderCalcForm);

      /* Event: Buat Percakapan Baru ("✏️ Percakapan baru") */
      u.$('[data-new-chat-btn]', root)?.addEventListener('click', () => {
        const newSess = {
          id: `sess-${Date.now()}`,
          title: 'Percakapan Baru',
          pinned: false,
          updatedAt: Date.now(),
          messages: [createWelcomeMessage(firstName)],
        };
        sessions.unshift(newSess);
        activeSessionId = newSess.id;
        drawerOpen = false;
        if (EK.rag && EK.rag.memory) EK.rag.memory.activePracticeQuestion = null;
        saveAllSessions(sessions);
        renderView();
        u.$('[data-chat-input]', root)?.focus();
      });

      u.$('[data-gen-auto-quiz]', root)?.addEventListener('click', () => {
        toggleMobileWorkbench(false);
        const curCtx = getCtx();
        sendPrompt(`Buat kuis latihan soal 5 opsi (A–E) untuk ${curCtx.title}`);
      });

      u.$('[data-chat-form]', root).addEventListener('submit', (e) => {
        e.preventDefault();
        const val = input.value;
        input.value = '';
        sendPrompt(val);
      });
    };

    renderView();

    /* Delegasi klik untuk pilih, pin (📌), dan hapus (🗑️) riwayat sesi chat */
    u.on(root, 'click', '[data-pin-session]', (e, btn) => {
      e.stopPropagation();
      const targetId = btn.dataset.pinSession;
      const targetSess = sessions.find((s) => s.id === targetId);
      if (targetSess) {
        targetSess.pinned = !targetSess.pinned;
        targetSess.updatedAt = Date.now();
        saveAllSessions(sessions, { immediateSession: targetSess });
        renderView();
      }
    });

    u.on(root, 'click', '[data-del-session]', (e, btn) => {
      e.stopPropagation();
      const targetId = btn.dataset.delSession;
      sessions = sessions.filter((s) => s.id !== targetId);
      if (EK.crossSync && typeof EK.crossSync.deleteChatSessionFromCloud === 'function') {
        EK.crossSync.deleteChatSessionFromCloud(targetId);
      }
      if (!sessions.length) {
        sessions.push({
          id: `sess-${Date.now()}`,
          title: 'Percakapan Baru',
          pinned: false,
          updatedAt: Date.now(),
          messages: [createWelcomeMessage(firstName)],
        });
      }
      if (activeSessionId === targetId) {
        activeSessionId = sessions[0].id;
      }
      saveAllSessions(sessions);
      renderView();
    });

    u.on(root, 'click', '[data-select-session]', (e, item) => {
      if (e.target.closest('[data-pin-session]') || e.target.closest('[data-del-session]')) return;
      const pickedId = item.dataset.selectSession;
      if (pickedId && pickedId !== activeSessionId) {
        activeSessionId = pickedId;
        if (EK.rag && EK.rag.memory) EK.rag.memory.activePracticeQuestion = null;
        drawerOpen = false;
        renderView();
      } else {
        toggleMobileDrawer(false);
      }
    });

    u.on(root, 'click', '[data-toggle-history-drawer]', () => toggleMobileDrawer());
    u.on(root, 'click', '[data-close-history-drawer]', () => toggleMobileDrawer(false));
    u.on(root, 'click', '[data-tutor-backdrop]', () => toggleMobileDrawer(false));
    u.on(root, 'click', '[data-toggle-workbench-sheet]', () => toggleMobileWorkbench());
    u.on(root, 'click', '[data-close-workbench-sheet]', () => toggleMobileWorkbench(false));
    u.on(root, 'click', '[data-workbench-backdrop]', () => toggleMobileWorkbench(false));

    /* Swipe gesture (buka dari tepi kiri, tutup dengan geser ke kiri) untuk Mobile Browser */
    let touchStartX = 0;
    let touchStartY = 0;
    const onTouchStart = (e) => {
      const t = e.touches && e.touches[0];
      if (!t) return;
      touchStartX = t.clientX;
      touchStartY = t.clientY;
    };
    const onTouchEnd = (e) => {
      const t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - touchStartX;
      const dy = Math.abs(t.clientY - touchStartY);
      if (dy > 60) return;
      if (!drawerOpen && touchStartX < 48 && dx > 55) toggleMobileDrawer(true);
      else if (drawerOpen && dx < -55) toggleMobileDrawer(false);
    };
    root.addEventListener('touchstart', onTouchStart, { passive: true });
    root.addEventListener('touchend', onTouchEnd, { passive: true });

    let unsubCloudChat = null;
    syncLocalChatsToCloud()
      .then((merged) => {
        if (!destroyed && Array.isArray(merged) && merged.length) {
          sessions = merged;
          const activeCur = sessions.find((s) => s.id === activeSessionId);
          const hasUserMsg = activeCur && Array.isArray(activeCur.messages) && activeCur.messages.some((m) => m.role === 'user');
          if (!activeCur || !hasUserMsg) {
            const latestReal = sessions.find((s) => Array.isArray(s.messages) && s.messages.some((m) => m.role === 'user'));
            activeSessionId = (latestReal || sessions[0]).id;
          }
          renderView();
        }
      })
      .catch((err) => {
        console.warn('[EkoTutor Web] Migrasi awal chat gagal:', err && (err.message || err));
      });
    if (EK.crossSync) {
      unsubCloudChat = EK.crossSync.onSyncEvent((ev) => {
        if (destroyed || !ev || ev.type !== 'chat_updated') return;
        sessions = loadAllSessions(firstName);
        if (!sessions.some((s) => s.id === activeSessionId) && sessions.length) {
          activeSessionId = sessions[0].id;
        }
        renderView();
      });
    }

    u.on(root, 'click', '[data-chip]', (_, b) => {
      toggleMobileWorkbench(false);
      toggleMobileDrawer(false);
      const form = u.$('[data-chat-form]', root);
      const inp = u.$('[data-chat-input]', root);
      if (inp && form) {
        inp.value = b.dataset.chip;
        form.dispatchEvent(new Event('submit', { cancelable: true }));
      }
    });

    u.on(root, 'click', '[data-clear-chat]', () => {
      const curSess = getActiveSession();
      curSess.messages = [createWelcomeMessage(firstName)];
      curSess.title = 'Percakapan Baru';
      curSess.updatedAt = Date.now();
      drawerOpen = false;
      if (EK.rag && EK.rag.memory) {
        EK.rag.memory.activePracticeQuestion = null;
      }
      saveAllSessions(sessions, { immediateSession: curSess });
      renderView();
    });

    u.on(root, 'click', '[data-run-calc]', () => {
      toggleMobileWorkbench(false);
      const calcType = u.$('[data-calc-type]', root);
      const calcFields = u.$('[data-calc-fields]', root);
      const t = calcType.value;
      const val = (k) => +u.$(`[data-f="${k}"]`, calcFields)?.value || 0;
      const form = u.$('[data-chat-form]', root);
      const inp = u.$('[data-chat-input]', root);
      if (!inp || !form) return;

      if (t === 'pdb') {
        inp.value = `Cek hitungan Pendapatan Nasionalku: C=${val('c')} I=${val('i')} G=${val('g')} X=${val('x')} M=${val('m')}`;
      } else if (t === 'elastis') {
        inp.value = `Hitung elastisitas harga permintaan P1=${val('p1')} P2=${val('p2')} Q1=${val('q1')} Q2=${val('q2')}`;
      } else if (t === 'ekuilibrium') {
        inp.value = `Hitung keseimbangan pasar Qd = a - bP dan Qs = c + dP dengan a=${val('a')} b=${val('b')} c=${val('c')} d=${val('d')} dan pajak t=${val('t')}`;
      } else if (t === 'bep_laba') {
        inp.value = `Hitung BEP dan laba usaha jika FC=${val('fc')} P=${val('p')} VC=${val('vc')} Q=${val('q')}`;
      } else if (t === 'inflasi') {
        inp.value = `Hitung laju inflasi dari IHK1=${val('ihk1')} dan IHK2=${val('ihk2')}`;
      } else if (t === 'pajak') {
        inp.value = `Hitung PPh Pasal 21 UU HPP untuk PKP=${val('pkp')} juta`;
      } else if (t === 'kurs') {
        inp.value = `Cek konversi kurs valas USD=${val('usd')} ke Rupiah dengan Kurs Jual=${val('kj')} dan Kurs Beli=${val('kb')}`;
      } else if (t === 'hpp') {
        inp.value = `Cek hitungan HPP perusahaan dagang: Persediaan Awal ${val('pa')} juta, Pembelian Bersih ${val('pb')} juta, Persediaan Akhir ${val('pk')} juta`;
      } else if (t === 'labarugi') {
        inp.value = `Hitung Laporan Laba Rugi perusahaan dagang: Penjualan=${val('penj')} juta, HPP=${val('hpp')} juta, Beban=${val('beban')} juta`;
      } else {
        inp.value = `Cek Persamaan Dasar Akuntansi (H=U+M): Harta=${val('h')} juta, Utang=${val('u')} juta, Laba=${val('laba')} juta, Prive=${val('prive')} juta`;
      }
      form.dispatchEvent(new Event('submit', { cancelable: true }));
    });

    const unsubGrade = store.on('grade', () => {
      if (!destroyed) renderView();
    });
    const unsubLang = store.on('language', () => {
      if (!destroyed) renderView();
    });

    return () => {
      destroyed = true;
      root.removeEventListener('touchstart', onTouchStart);
      root.removeEventListener('touchend', onTouchEnd);
      if (typeof unsubCloudChat === 'function') unsubCloudChat();
      try { unsubGrade(); } catch (e) {}
      try { unsubLang(); } catch (e) {}
    };
  };
})();
