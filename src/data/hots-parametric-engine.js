/* ==========================================================================
   EkoPuncak — Dual-Layer Parametric & Analytical HOTS Engine
   File: src/data/hots-parametric-engine.js
   --------------------------------------------------------------------------
   Menghasilkan soal HOTS Ekonomi & Akuntansi SMA (C4–C6) yang deterministik,
   unik per nomor soal (`seed = subchapterCode + "#" + questionIndex`),
   100% akurat secara matematis, dilengkapi pengecoh realistis & pembahasan
   langkah demi langkah (0ms, siap online maupun offline tanpa template dangkal).
   ========================================================================== */
(function (root) {
  const BIZ_JASA = [
    'Bengkel Maju Jaya', 'Studio Desain Karsa', 'Klinik Gigi Harmoni', 'Laundry Express Prima',
    'Percetakan Bintang Timur', 'Biro Wisata Bahari', 'Salon Pesona Indah', 'Konsultan Pajak Nusantara',
    'Kafe Kopi Nusantara', 'CV Logistik Mandiri', 'Studio Foto Pelangi', 'Jasa Kurir Kilat',
  ];
  const BIZ_DAGANG = [
    'UD Makmur Sentosa', 'PD Sinar Mulia', 'Toko Elektronik Cahaya', 'Distributor Pangan Jaya',
    'Minimarket Tunas Karya', 'PD Berkah Abadi', 'Grosir Tekstil Mandiri', 'UD Harapan Baru',
    'Toko Bangunan Sejahtera', 'CV Agro Niaga', 'PD Prima Niaga', 'UD Karya Utama',
  ];
  const BIZ_PROD = [
    'Konveksi Langkah Jaya', 'Pabrik Sepatu Nusantara', 'UMKM Kopi Gayo Prima', 'Sentra Keramik Karsa',
    'Industri Mebel Jati Mas', 'Pabrik Kemasan Ramah', 'UMKM Batik Sekar', 'Pabrik Snack Agro',
  ];
  const OWNERS = [
    'Arif', 'Nadira', 'Budi', 'Sinta', 'Dimas', 'Lestari', 'Fajar', 'Putri', 'Hendra', 'Dewi', 'Bagas', 'Tari',
  ];
  const CITIES = [
    'Bandung', 'Surabaya', 'Semarang', 'Yogyakarta', 'Makassar', 'Medan', 'Malang', 'Denpasar', 'Solo', 'Palembang',
  ];
  const COMMODITIES = [
    { name: 'kedelai impor', unit: 'kg', qtyUnit: 'ton' },
    { name: 'beras premium', unit: 'kg', qtyUnit: 'ton' },
    { name: 'kopi arabika', unit: 'kg', qtyUnit: 'kuintal' },
    { name: 'pupuk organik', unit: 'sak', qtyUnit: 'ratus sak' },
    { name: 'minyak nabati', unit: 'liter', qtyUnit: 'ribu liter' },
    { name: 'jagung pipil', unit: 'kg', qtyUnit: 'ton' },
  ];

  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function makeRng(subCode, qIndex) {
    let a = hashSeed(`${subCode}#${qIndex}#ekopuncak_hots_v2`) || 1337;
    return function next() {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const pick = (arr, rng) => arr[Math.floor(rng() * arr.length)];
  const rint = (min, max, rng) => min + Math.floor(rng() * (max - min + 1));

  function rp(n) {
    const num = Math.round(Number(n) || 0);
    const abs = Math.abs(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (num < 0 ? '-Rp' : 'Rp') + abs;
  }

  function rpJt(jt) {
    return rp(Math.round(jt * 1000000));
  }

  function fmtNum(n, dec = 2) {
    const v = Number(n);
    if (!Number.isFinite(v)) return '0';
    return v.toLocaleString('id-ID', { maximumFractionDigits: dec });
  }

  function packQuestion(spec, rng, subCode, qIndex, defaultDiff) {
    const seen = new Set();
    const cleanCorrect = String(spec.correct || '').trim();
    seen.add(cleanCorrect.toLowerCase());

    const uniqueDistractors = [];
    for (const d of (spec.distractors || [])) {
      const s = String(d || '').trim();
      if (s && !seen.has(s.toLowerCase())) {
        seen.add(s.toLowerCase());
        uniqueDistractors.push(s);
      }
      if (uniqueDistractors.length === 4) break;
    }

    let pad = 1;
    while (uniqueDistractors.length < 4) {
      const fallback = `Data transaksi periode berjalan tidak mengubah keseimbangan akun terkait (skenario alternatif ${pad++})`;
      if (!seen.has(fallback.toLowerCase())) {
        seen.add(fallback.toLowerCase());
        uniqueDistractors.push(fallback);
      }
    }

    const tagged = [
      { text: cleanCorrect, isRight: true },
      ...uniqueDistractors.map((t) => ({ text: t, isRight: false })),
    ];

    /* Jika soal Sebab-Akibat standar, pertahankan urutan baku A..E! */
    if (!spec.preserveOrder) {
      for (let i = tagged.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const tmp = tagged[i];
        tagged[i] = tagged[j];
        tagged[j] = tmp;
      }
    }

    const correctIndex = spec.preserveOrder
      ? (Number.isInteger(spec.fixedCorrectIndex) ? spec.fixedCorrectIndex : 0)
      : tagged.findIndex((x) => x.isRight);

    return {
      id: `${subCode}#${qIndex}`,
      subchapterCode: subCode,
      questionIndex: qIndex,
      type: spec.type || 'kasus',
      cognitive: spec.cognitive || 'C4',
      difficulty: spec.difficulty || defaultDiff || 'menengah',
      stem: spec.stem,
      opts: spec.preserveOrder ? spec.fixedOpts : tagged.map((x) => x.text),
      correctIndex: Math.max(0, Math.min(4, correctIndex)),
      formulaHint: spec.formulaHint || '',
      explanation: spec.explanation || '',
    };
  }

  const SEBAB_OPTS = [
    'Pernyataan BENAR, Alasan BENAR, dan keduanya menunjukkan hubungan sebab-akibat',
    'Pernyataan BENAR, Alasan BENAR, tetapi tidak menunjukkan hubungan sebab-akibat',
    'Pernyataan BENAR, Alasan SALAH',
    'Pernyataan SALAH, Alasan BENAR',
    'Pernyataan dan Alasan keduanya SALAH',
  ];

  function buildSebabAkibat(item, rng, subCode, qIndex, diff) {
    return packQuestion({
      type: 'sebab_akibat',
      cognitive: item.cognitive || 'C5',
      difficulty: diff,
      stem: `Perhatikan pernyataan dan alasan berikut:\n\nPERNYATAAN:\n${item.stmt}\n\nSEBAB\n${item.reason}\n\nEvaluasilah hubungan kebenaran kedua kalimat tersebut:`,
      preserveOrder: true,
      fixedOpts: SEBAB_OPTS,
      fixedCorrectIndex: item.ansIdx,
      formulaHint: item.hint,
      explanation: item.exp,
    }, rng, subCode, qIndex, diff);
  }

  function buildKompleks(item, rng, subCode, qIndex, diff) {
    const comboMap = {
      '123': '(1), (2), dan (3) saja yang benar',
      '13': '(1) dan (3) saja yang benar',
      '24': '(2) dan (4) saja yang benar',
      '12': '(1) dan (2) saja yang benar',
      '124': '(1), (2), dan (4) saja yang benar',
      '134': '(1), (3), dan (4) saja yang benar',
      '234': '(2), (3), dan (4) saja yang benar',
      '1234': 'Semua pernyataan (1), (2), (3), dan (4) benar',
    };
    const rightTxt = comboMap[item.correctKey] || '(1), (2), dan (3) saja yang benar';
    const otherKeys = Object.keys(comboMap).filter((k) => k !== item.correctKey);
    const distractors = otherKeys.slice(0, 4).map((k) => comboMap[k]);
    return packQuestion({
      type: 'kompleks',
      cognitive: item.cognitive || 'C5',
      difficulty: diff,
      stem: `${item.intro}\n(1) ${item.p[0]}\n(2) ${item.p[1]}\n(3) ${item.p[2]}\n(4) ${item.p[3]}\n\nKombinasi pernyataan yang BENAR adalah…`,
      correct: rightTxt,
      distractors,
      formulaHint: item.hint,
      explanation: item.exp,
    }, rng, subCode, qIndex, diff);
  }

  /* =========================================================================
     ENGINE 1: PERSAMAAN DASAR AKUNTANSI (H = U + M) — 12.01.01 & UTBK.03.01
     8 arketipe berbeda per nomor agar nomor #1..#24 100% bervariasi!
     ========================================================================= */
  function genPDA(subCode, qIndex, rng, diff) {
    const biz = BIZ_JASA[(qIndex * 3 + rint(0, 5, rng)) % BIZ_JASA.length];
    const owner = OWNERS[(qIndex * 2 + rint(0, 4, rng)) % OWNERS.length];
    const mode = (qIndex - 1) % 8;

    if (mode === 0 || mode === 7) {
      /* Saldo awal + 3 transaksi campuran -> Harta, Utang, Modal akhir */
      const h0 = rint(60, 140, rng) * 1000000;
      const u0 = rint(15, 45, rng) * 1000000;
      const m0 = h0 - u0;
      const beliAlat = rint(12, 32, rng) * 1000000;
      const bayarTunai = Math.round((beliAlat * pick([0.25, 0.4, 0.5], rng)) / 500000) * 500000;
      const beliKredit = beliAlat - bayarTunai;
      const jasaTunai = rint(8, 22, rng) * 1000000;
      const prive = rint(2, 6, rng) * 1000000;
      const beban = rint(3, 9, rng) * 1000000;

      const hAkhir = h0 - bayarTunai + beliAlat + jasaTunai - prive - beban;
      const uAkhir = u0 + beliKredit;
      const mAkhir = m0 + jasaTunai - prive - beban;

      const d1H = hAkhir + prive; const d1M = mAkhir + prive; // Lupa kurangi Prive
      const d2H = hAkhir + bayarTunai; const d2U = u0 + beliAlat; // Lupa kurangi kas DP
      const d3H = hAkhir; const d3U = u0; const d3M = hAkhir - u0; // Salah catat utang ke modal
      const d4H = hAkhir - beliKredit; const d4U = u0; const d4M = mAkhir; // Tidak catat kredit

      return packQuestion({
        type: 'akuntansi',
        cognitive: mode === 7 ? 'C5' : 'C4',
        difficulty: diff,
        stem: `Pada 1 Maret, ${biz} milik ${owner} mencatat Total Aset ${rp(h0)} dan Liabilitas ${rp(u0)}. Selama bulan Maret terjadi transaksi berurutan:\n(1) Membeli peralatan kerja senilai ${rp(beliAlat)}, dibayar tunai ${rp(bayarTunai)} dan sisanya dibayar kredit bulan depan.\n(2) Menyelesaikan pesanan pelanggan dan menerima tunai ${rp(jasaTunai)}, lalu ${owner} menarik kas untuk keperluan pribadi (Prive) ${rp(prive)}.\n(3) Membayar tunai beban listrik, air, dan gaji staf sebesar ${rp(beban)}.\n\nBerapakah posisi akhir Harta (H), Utang (U), dan Modal (M) pada Persamaan Dasar Akuntansi ${biz}?`,
        correct: `H = ${rp(hAkhir)}; U = ${rp(uAkhir)}; M = ${rp(mAkhir)}`,
        distractors: [
          `H = ${rp(d1H)}; U = ${rp(uAkhir)}; M = ${rp(d1M)}`,
          `H = ${rp(d2H)}; U = ${rp(d2U)}; M = ${rp(mAkhir)}`,
          `H = ${rp(d3H)}; U = ${rp(d3U)}; M = ${rp(d3M)}`,
          `H = ${rp(d4H)}; U = ${rp(d4U)}; M = ${rp(d4M)}`,
        ],
        formulaHint: 'H = U + M. Modal Awal = H0 − U0. Ekuitas Akhir = Modal Awal + Pendapatan − Beban − Prive.',
        explanation: `Langkah 1 (Posisi Awal): H0 = ${rp(h0)}, U0 = ${rp(u0)} → M0 = ${rp(h0)} − ${rp(u0)} = ${rp(m0)}.\nLangkah 2 (Analisis Pengaruh Akun):\n• (1) Beli peralatan ${rp(beliAlat)} (tunai ${rp(bayarTunai)}, kredit ${rp(beliKredit)}): Kas −${rp(bayarTunai)}, Peralatan +${rp(beliAlat)} (Aset neto +${rp(beliKredit)}), Utang Usaha +${rp(beliKredit)}.\n• (2) Pendapatan tunai +${rp(jasaTunai)} & Prive −${rp(prive)}: Kas +${rp(jasaTunai - prive)}, Modal +${rp(jasaTunai - prive)}.\n• (3) Beban tunai −${rp(beban)}: Kas −${rp(beban)}, Modal −${rp(beban)}.\nLangkah 3 (Saldo Akhir & Pembuktian Keseimbangan):\n• Harta Akhir = ${rp(h0)} + ${rp(beliKredit)} + ${rp(jasaTunai - prive)} − ${rp(beban)} = ${rp(hAkhir)}\n• Utang Akhir = ${rp(u0)} + ${rp(beliKredit)} = ${rp(uAkhir)}\n• Modal Akhir = ${rp(m0)} + ${rp(jasaTunai)} − ${rp(prive)} − ${rp(beban)} = ${rp(mAkhir)}\nBukti H = U + M: ${rp(uAkhir)} + ${rp(mAkhir)} = ${rp(hAkhir)} (SEIMBANG!).`,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 1) {
      /* Setoran modal campuran (kas + peralatan) + beli perlengkapan kredit + bayar utang sebagian */
      const kasSetor = rint(25, 60, rng) * 1000000;
      const alatSetor = rint(15, 40, rng) * 1000000;
      const perlKredit = rint(4, 12, rng) * 1000000;
      const bayarUtang = rint(2, Math.max(2, Math.floor(perlKredit / 1000000) - 1), rng) * 1000000;
      const kasAkhir = kasSetor - bayarUtang;
      const utangAkhir = perlKredit - bayarUtang;
      const modalAkhir = kasSetor + alatSetor;
      const asetAkhir = kasAkhir + alatSetor + perlKredit;

      return packQuestion({
        type: 'akuntansi',
        cognitive: 'C4',
        difficulty: diff,
        stem: `${owner} baru mendirikan ${biz} dengan rangkaian transaksi minggu pertama:\n• Tgl 2: Menyetor uang tunai ${rp(kasSetor)} dan peralatan operasional senilai ${rp(alatSetor)} sebagai modal awal.\n• Tgl 5: Membeli perlengkapan habis pakai senilai ${rp(perlKredit)} secara kredit dari pemasok.\n• Tgl 9: Melunasi sebagian utang usaha sebesar ${rp(bayarUtang)} secara tunai.\n\nBerdasarkan analisis tabel Persamaan Dasar Akuntansi, saldo akhir Kas, Utang Usaha, dan Total Aset ${biz} berturut-turut adalah…`,
        correct: `Kas ${rp(kasAkhir)}, Utang Usaha ${rp(utangAkhir)}, dan Total Aset ${rp(asetAkhir)}`,
        distractors: [
          `Kas ${rp(kasSetor)}, Utang Usaha ${rp(utangAkhir)}, dan Total Aset ${rp(asetAkhir + bayarUtang)}`,
          `Kas ${rp(kasAkhir)}, Utang Usaha ${rp(perlKredit)}, dan Total Aset ${rp(modalAkhir)}`,
          `Kas ${rp(kasAkhir - perlKredit)}, Utang Usaha ${rp(0)}, dan Total Aset ${rp(modalAkhir)}`,
          `Kas ${rp(kasAkhir)}, Utang Usaha ${rp(utangAkhir)}, dan Total Aset ${rp(asetAkhir - alatSetor)}`,
        ],
        formulaHint: 'Setoran modal berupa barang tetap menambah Aset (Peralatan) dan Modal. Pelunasan utang mengurangi Kas dan Utang bersamaan.',
        explanation: `• Tgl 2: Kas +${rp(kasSetor)}, Peralatan +${rp(alatSetor)} → Modal +${rp(modalAkhir)}.\n• Tgl 5: Perlengkapan +${rp(perlKredit)}, Utang Usaha +${rp(perlKredit)}.\n• Tgl 9: Kas −${rp(bayarUtang)}, Utang Usaha −${rp(bayarUtang)}.\nRekap Akhir:\n• Kas = ${rp(kasSetor)} − ${rp(bayarUtang)} = ${rp(kasAkhir)}\n• Total Aset = Kas (${rp(kasAkhir)}) + Peralatan (${rp(alatSetor)}) + Perlengkapan (${rp(perlKredit)}) = ${rp(asetAkhir)}\n• Utang Usaha = ${rp(perlKredit)} − ${rp(bayarUtang)} = ${rp(utangAkhir)}; Modal = ${rp(modalAkhir)}\nBukti H = U + M: ${rp(utangAkhir)} + ${rp(modalAkhir)} = ${rp(asetAkhir)} (SEIMBANG).`,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 2) {
      /* Jasa selesai dengan DP Pendapatan Diterima di Muka + Tunai + Piutang */
      const totalJasa = rint(10, 24, rng) * 1000000;
      const dp = rint(2, 5, rng) * 1000000;
      const tunai = rint(3, 6, rng) * 1000000;
      const piutang = totalJasa - dp - tunai;

      return packQuestion({
        type: 'akuntansi',
        cognitive: 'C5',
        difficulty: diff,
        stem: `${biz} menyelesaikan proyek klien senilai total ${rp(totalJasa)}. Bulan lalu klien sudah menyetor uang muka ${rp(dp)} (saat itu dicatat pada kolom Pendapatan Diterima di Muka / Utang Jasa). Hari ini klien membayar tunai ${rp(tunai)} dan sisanya akan dilunasi 14 hari lagi.\n\nBagaimanakah analisis pengaruh transaksi penyelesaian proyek hari ini pada Persamaan Dasar Akuntansi (H = U + M)?`,
        correct: `Kas +${rp(tunai)}, Piutang Usaha +${rp(piutang)}, Liabilitas (Pendapatan Diterima di Muka) −${rp(dp)}, dan Ekuitas (Modal) +${rp(totalJasa)}`,
        distractors: [
          `Kas +${rp(tunai + dp)}, Piutang Usaha +${rp(piutang)}, dan Ekuitas +${rp(totalJasa)} tanpa mengubah Liabilitas`,
          `Kas +${rp(tunai)}, Piutang Usaha +${rp(piutang)}, dan Ekuitas +${rp(tunai + piutang)} (uang muka diabaikan)`,
          `Kas +${rp(tunai)}, Utang Usaha +${rp(piutang)}, dan Ekuitas +${rp(totalJasa)}`,
          `Kas +${rp(totalJasa)}, Piutang Usaha −${rp(dp)}, dan Liabilitas +${rp(dp)}`,
        ],
        formulaHint: 'Saat jasa selesai, Utang Jasa (Pendapatan Diterima di Muka) dihapus (−U) dan seluruh nilai kontrak diakui sebagai Pendapatan (+M).',
        explanation: `1) Sisa piutang tagihan = ${rp(totalJasa)} − ${rp(dp)} (uang muka) − ${rp(tunai)} (tunai hari ini) = ${rp(piutang)}.\n2) Sisi Harta (H): Kas +${rp(tunai)} dan Piutang Usaha +${rp(piutang)} → Total ΔH = +${rp(tunai + piutang)}.\n3) Sisi Utang (U): Kewajiban Pendapatan Diterima di Muka berkurang −${rp(dp)} karena jasa telah diserahkan.\n4) Sisi Modal (M): Pendapatan Jasa penuh menambah Ekuitas +${rp(totalJasa)}.\n5) Cek keseimbangan ΔH = ΔU + ΔM: +${rp(tunai + piutang)} = −${rp(dp)} + ${rp(totalJasa)} = +${rp(totalJasa - dp)} (SEIMBANG!).`,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 3) {
      /* Reverse Engineering Laba Bersih / Pendapatan dari Perubahan PDA */
      const h1 = rint(70, 120, rng) * 1000000;
      const u1 = rint(20, 40, rng) * 1000000;
      const m1 = h1 - u1;
      const setorTambahan = rint(10, 25, rng) * 1000000;
      const prive = rint(4, 10, rng) * 1000000;
      const laba = rint(12, 30, rng) * 1000000;
      const m2 = m1 + setorTambahan + laba - prive;
      const u2 = u1 + rint(-5, 15, rng) * 1000000;
      const h2 = u2 + m2;

      return packQuestion({
        type: 'akuntansi',
        cognitive: 'C6',
        difficulty: 'ekstrem',
        stem: `Data komparatif posisi keuangan ${biz} menunjukkan:\n• 1 Januari: Total Aset ${rp(h1)} dan Total Liabilitas ${rp(u1)}.\n• 31 Desember: Total Aset ${rp(h2)} dan Total Liabilitas ${rp(u2)}.\n\nSelama tahun berjalan, ${owner} menyetor tambahan modal ${rp(setorTambahan)} dan mengambil Prive sebesar ${rp(prive)}. Dengan pendekatan Persamaan Dasar Akuntansi, berapakah Laba Bersih yang dihasilkan ${biz} sepanjang tahun tersebut?`,
        correct: rp(laba),
        distractors: [
          rp(laba + setorTambahan),
          rp(laba - prive),
          rp(m2 - m1),
          rp(h2 - h1),
        ],
        formulaHint: 'M_akhir = M_awal + Setoran Tambahan + Laba Bersih − Prive → Laba = (M_akhir − M_awal) − Setoran + Prive.',
        explanation: `1) Modal Awal (M1) = H1 − U1 = ${rp(h1)} − ${rp(u1)} = ${rp(m1)}.\n2) Modal Akhir (M2) = H2 − U2 = ${rp(h2)} − ${rp(u2)} = ${rp(m2)}.\n3) Kenaikan bersih Modal (ΔM) = ${rp(m2)} − ${rp(m1)} = ${rp(m2 - m1)}.\n4) Karena ΔM = Setoran Tambahan + Laba Bersih − Prive:\n   ${rp(m2 - m1)} = ${rp(setorTambahan)} + Laba − ${rp(prive)}\n   Laba Bersih = ${rp(m2 - m1)} − ${rp(setorTambahan)} + ${rp(prive)} = ${rp(laba)}.`,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 4) {
      /* Pemakaian Perlengkapan + Penyusutan Peralatan + Beban Terutang pada PDA */
      const perlAwal = rint(6, 15, rng) * 1000000;
      const perlSisa = rint(2, Math.floor(perlAwal / 1000000) - 2, rng) * 1000000;
      const perlPakai = perlAwal - perlSisa;
      const susut = rint(2, 5, rng) * 1000000;
      const gajiTerutang = rint(3, 7, rng) * 1000000;
      const deltaH = -(perlPakai + susut);
      const deltaU = gajiTerutang;
      const deltaM = -(perlPakai + susut + gajiTerutang);

      return packQuestion({
        type: 'akuntansi',
        cognitive: 'C5',
        difficulty: diff,
        stem: `Menjelang tutup buku akhir bulan pada ${biz}, terdapat 3 fakta penyesuaian:\n(1) Perlengkapan awal ${rp(perlAwal)}, setelah dihitung fisik di gudang tersisa ${rp(perlSisa)}.\n(2) Peralatan kerja disusutkan sebesar ${rp(susut)} untuk bulan ini.\n(3) Gaji karyawan bulan ini sebesar ${rp(gajiTerutang)} belum dibayar dan baru ditransfer tanggal 2 bulan depan.\n\nBagaimanakah dampak neto ketiga peristiwa tersebut pada Persamaan Dasar Akuntansi (ΔH, ΔU, ΔM)?`,
        correct: `Aset (H) ${rp(deltaH)}, Liabilitas (U) +${rp(deltaU)}, dan Ekuitas (M) ${rp(deltaM)}`,
        distractors: [
          `Aset (H) ${rp(-(perlSisa + susut))}, Liabilitas (U) +${rp(deltaU)}, dan Ekuitas (M) ${rp(-(perlSisa + susut + deltaU))}`,
          `Aset (H) ${rp(deltaM)}, Liabilitas (U) Rp0, dan Ekuitas (M) ${rp(deltaM)}`,
          `Aset (H) ${rp(-perlPakai)}, Liabilitas (U) +${rp(deltaU + susut)}, dan Ekuitas (M) ${rp(deltaM)}`,
          `Aset (H) ${rp(deltaH)}, Liabilitas (U) −${rp(deltaU)}, dan Ekuitas (M) ${rp(deltaH + deltaU)}`,
        ],
        formulaHint: 'Perlengkapan terpakai = Saldo Awal − Sisa Fisik. Gaji belum dibayar menaikkan Utang Gaji (+U) dan mengurangi Modal (−M).',
        explanation: `• (1) Perlengkapan terpakai = ${rp(perlAwal)} − ${rp(perlSisa)} = ${rp(perlPakai)} → Perlengkapan (−${rp(perlPakai)}), Modal (−${rp(perlPakai)}).\n• (2) Penyusutan peralatan → Akumulasi Penyusutan mengurang nilai Aset (−${rp(susut)}), Modal (−${rp(susut)}).\n• (3) Gaji belum dibayar → Utang Gaji (+${rp(gajiTerutang)}), Modal (−${rp(gajiTerutang)}).\nTotal Dampak Neto:\n• ΔH = −${rp(perlPakai)} − ${rp(susut)} = ${rp(deltaH)}\n• ΔU = +${rp(gajiTerutang)}\n• ΔM = ${rp(deltaM)}\nBukti ΔH = ΔU + ΔM: +${rp(deltaU)} + (${rp(deltaM)}) = ${rp(deltaH)} (SEIMBANG!).`,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 5) {
      /* Deteksi kesalahan staf mencatat transaksi di PDA */
      const nominal = rint(4, 14, rng) * 1000000;
      const variants = [
        {
          desc: `staf pembukuan ${biz} mencatat pengambilan pribadi pemilik (Prive) sebesar ${rp(nominal)} sebagai pengurang Kas dan pengurang Utang Usaha (bukan pengurang Modal)`,
          correct: `Utang Usaha tercatat terlalu RENDAH ${rp(nominal)} dan Ekuitas (Modal) tercatat terlalu TINGGI ${rp(nominal)}, padahal Total Aset sudah benar`,
          distractors: [
            `Total Aset tercatat terlalu TINGGI ${rp(nominal)} sementara Ekuitas sudah akurat`,
            `Laporan Laba Rugi menjadi terlalu RENDAH ${rp(nominal)} karena Prive mengurangi laba usaha`,
            `Utang Usaha tercatat terlalu TINGGI ${rp(nominal)} dan Kas terlalu RENDAH ${rp(nominal)}`,
            `Persamaan H = U + M menjadi tidak seimbang dengan selisih ${rp(nominal * 2)}`,
          ],
          hint: 'Prive mengurangi Kas (−H) dan Modal (−M), tidak mengurangi Utang maupun Laba Rugi.',
          exp: `Seharusnya: Kas −${rp(nominal)} dan Modal −${rp(nominal)}. Karena staf malah mengurangi Utang −${rp(nominal)}, maka Kas (Aset) sudah tepat, tetapi Utang menjadi terlalu rendah ${rp(nominal)} dan Modal terlalu tinggi ${rp(nominal)} (persamaan tampak tetap seimbang secara angka namun klasifikasinya salah!).`,
        },
        {
          desc: `staf ${biz} lupa mencatat pembelian perlengkapan secara KREDIT senilai ${rp(nominal)} pada akhir bulan`,
          correct: `Total Aset (Perlengkapan) dan Total Liabilitas (Utang Usaha) sama-sama terlalu RENDAH sebesar ${rp(nominal)}, sedangkan Ekuitas tidak terpengaruh`,
          distractors: [
            `Total Aset terlalu RENDAH ${rp(nominal)} dan Laba Bersih terlalu TINGGI ${rp(nominal)}`,
            `Total Liabilitas terlalu TINGGI ${rp(nominal)} sedangkan Kas terlalu RENDAH ${rp(nominal)}`,
            `Ekuitas tercatat terlalu RENDAH ${rp(nominal)} akibat tidak diakui sebagai modal tambahan`,
            `Neraca tidak seimbang karena hanya sisi Aset yang berkurang ${rp(nominal)}`,
          ],
          hint: 'Pembelian perlengkapan kredit memengaruhi Perlengkapan (+H) dan Utang Usaha (+U) tanpa menyentuh Ekuitas.',
          exp: `Transaksi beli perlengkapan kredit seharusnya menambah Aset (+${rp(nominal)}) dan Utang (+${rp(nominal)}). Kelalaian mencatatnya membuat Aset & Utang sama-sama understated ${rp(nominal)}, sementara Modal/Laba belum terpengaruh sampai perlengkapan tersebut dipakai.`,
        },
      ];
      const v = variants[Math.floor(qIndex / 8) % variants.length];
      return packQuestion({
        type: 'kasus',
        cognitive: 'C5',
        difficulty: 'menengah',
        stem: `Pada audit internal akhir bulan ditemukan bahwa ${v.desc}.\n\nBagaimana evaluasi dampak kesalahan pencatatan tersebut terhadap laporan posisi keuangan (H = U + M)?`,
        correct: v.correct,
        distractors: v.distractors,
        formulaHint: v.hint,
        explanation: v.exp,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 6) {
      /* Sebab-Akibat khusus PDA (rotasi 4 variasi!) */
      const bank = [
        {
          stmt: `Pengambilan uang kas perusahaan oleh pemilik untuk membayar biaya liburan keluarga (Prive) di ${biz} menurunkan saldo Ekuitas pada Persamaan Dasar Akuntansi, namun tidak dimasukkan sebagai Beban pada Laporan Laba Rugi.`,
          reason: `Prive merupakan penarikan kembali sebagian klaim kepemilikan oleh pemilik (transaksi ekuitas), bukan pengorbanan sumber daya untuk menghasilkan pendapatan operasional.`,
          ansIdx: 0,
          hint: 'Prive dilaporkan di Laporan Perubahan Modal (mengurangi Ekuitas), BUKAN di Laporan Laba Rugi.',
          exp: 'Kedua pernyataan BENAR dan memiliki hubungan sebab-akibat langsung. Prive bukan beban usaha sehingga tidak mengurangi Laba Bersih, tetapi mengurangi Modal Akhir pemilik.',
        },
        {
          stmt: `Penerimaan pelunasan piutang dari pelanggan sebesar Rp8.500.000 pada ${biz} akan meningkatkan Total Aset dan Ekuitas secara bersamaan pada hari pelunasan.`,
          reason: `Pelunasan piutang mengubah komposisi aset dari Piutang Usaha (−) menjadi Kas (+) dengan nominal yang sama sehingga Total Aset dan Ekuitas tetap konstan.`,
          ansIdx: 3,
          hint: 'Pendapatan & kenaikan Ekuitas sudah diakui saat jasa diserahkan (timbul Piutang), bukan saat pelunasan piutang.',
          exp: '• PERNYATAAN SALAH: Pelunasan piutang tidak menambah Total Aset maupun Ekuitas (Kas +Rp8,5 jt, Piutang −Rp8,5 jt → neto 0).\n• ALASAN BENAR: Transaksi hanya menukar satu bentuk aset menjadi aset lain (komposisi aset berubah, total tetap).',
        },
        {
          stmt: `Uang muka pelanggan yang diterima sebelum jasa dikerjakan pada ${biz} dicatat pada kolom Liabilitas (Pendapatan Diterima di Muka), bukan langsung menambah Modal.`,
          reason: `Perusahaan masih memiliki kewajiban hukum untuk menyerahkan jasa atau mengembalikan uang kepada pelanggan jika pesanan dibatalkan.`,
          ansIdx: 0,
          hint: 'Basis akrual mengakui pendapatan saat kewajiban kinerja selesai, bukan semata-mata saat kas diterima.',
          exp: 'Kedua kalimat BENAR dan berhubungan sebab-akibat. Selama jasa belum diserahkan, uang muka merupakan utang jasa (Liabilitas) yang menambah Kas (+H) dan Liabilitas (+U).',
        },
      ];
      return buildSebabAkibat(bank[Math.floor(qIndex / 8) % bank.length], rng, subCode, qIndex, diff);
    }

    /* Fallback safety */
    return buildKompleks({
      intro: `Perhatikan empat transaksi keuangan pada ${biz} bulan ini:\n`,
      p: [
        'Menyelesaikan servis pelanggan secara kredit (faktur dikirim) menaikkan Piutang Usaha (+H) dan Ekuitas (+M).',
        'Membeli peralatan secara tunai penuh tidak mengubah Total Aset karena Kas (−) dan Peralatan (+) saling meniadakan.',
        'Menerima pinjaman modal kerja dari bank menaikkan Kas (+H) dan Ekuitas pemilik (+M) secara bersamaan.',
        'Membayar beban sewa bulan berjalan secara tunai menurunkan Kas (−H) dan Ekuitas (−M).',
      ],
      correctKey: '124',
      hint: 'Pinjaman bank menaikkan Liabilitas (Utang Bank), BUKAN Ekuitas pemilik!',
      exp: '• (1), (2), dan (4) BENAR.\n• (3) SALAH: Pinjaman bank menambah Kas (+H) dan Utang Bank (+U), tidak menambah Ekuitas/Modal pemilik.',
    }, rng, subCode, qIndex, diff);
  }

  /* =========================================================================
     ENGINE 2: JURNAL UMUM, BUKU BESAR 4 KOLOM, JURNAL KHUSUS & KOREKSI
     ========================================================================= */
  function genJurnalBukuBesar(subCode, qIndex, rng, diff) {
    const biz = BIZ_JASA[(qIndex * 2) % BIZ_JASA.length];
    const dag = BIZ_DAGANG[(qIndex * 3) % BIZ_DAGANG.length];
    const mode = (qIndex - 1) % 6;

    if (subCode === '12.02.02' || (subCode === '12.02.04' && mode % 2 === 0)) {
      /* 5 Jurnal Khusus & Buku Besar Pembantu Dagang */
      const faktur = rint(12, 36, rng) * 1000000;
      const retur = rint(2, 6, rng) * 1000000;
      const neto = faktur - retur;
      const discPct = pick([2, 3], rng);
      const potongan = Math.round((neto * discPct) / 100);
      const kasDiterima = neto - potongan;

      if (mode % 2 === 0) {
        return packQuestion({
          type: 'akuntansi',
          cognitive: 'C5',
          difficulty: diff,
          stem: `${dag} menjual barang dagang secara kredit kepada Toko Mitra pada 4 Juni sebesar ${rp(faktur)} dengan syarat ${discPct}/10, n/30. Pada 7 Juni diterima kembali barang cacat senilai ${rp(retur)} (Nota Kredit). Pada 12 Juni Toko Mitra melunasi seluruh sisa faktur.\n\nBagaimanakah pencatatan transaksi pelunasan tanggal 12 Juni pada Jurnal Penerimaan Kas (JKM) ${dag}?`,
          correct: `Kas (D) ${rp(kasDiterima)}; Potongan Penjualan (D) ${rp(potongan)}; Piutang Dagang (K) ${rp(neto)}`,
          distractors: [
            `Kas (D) ${rp(faktur - Math.round((faktur * discPct) / 100))}; Potongan Penjualan (D) ${rp(Math.round((faktur * discPct) / 100))}; Piutang Dagang (K) ${rp(faktur)}`,
            `Kas (D) ${rp(neto)}; Piutang Dagang (K) ${rp(neto)} tanpa potongan karena melewati masa diskon`,
            `Kas (D) ${rp(kasDiterima)}; Piutang Dagang (D) ${rp(potongan)}; Penjualan (K) ${rp(neto)}`,
            `Piutang Dagang (D) ${rp(neto)}; Potongan Penjualan (K) ${rp(potongan)}; Kas (K) ${rp(kasDiterima)}`,
          ],
          formulaHint: 'Diskon dihitung dari saldo setelah Retur (Neto = Faktur − Retur) jika pelunasan berada dalam masa diskon (4 Juni → 12 Juni = 8 hari ≤ 10 hari).',
          explanation: `1) Jarak 4 Juni ke 12 Juni = 8 hari (masih dalam masa potongan ${discPct}/10).\n2) Saldo Piutang setelah Retur = ${rp(faktur)} − ${rp(retur)} = ${rp(neto)}.\n3) Potongan Penjualan (${discPct}%) = ${discPct}% × ${rp(neto)} = ${rp(potongan)}.\n4) Kas yang diterima = ${rp(neto)} − ${rp(potongan)} = ${rp(kasDiterima)}.\n5) Jurnal di JKM: Kas (D) ${rp(kasDiterima)}, Potongan Penjualan (D) ${rp(potongan)}, Piutang Dagang (K) ${rp(neto)}.`,
        }, rng, subCode, qIndex, diff);
      }
      const saldoAwal = rint(10, 25, rng) * 1000000;
      const bayar = rint(6, 14, rng) * 1000000;
      const saldoAkhir = saldoAwal + faktur - retur - bayar;
      return packQuestion({
        type: 'akuntansi',
        cognitive: 'C4',
        difficulty: diff,
        stem: `Buku Besar Pembantu Piutang Dagang atas nama pelanggan CV Karya di ${dag} mencatat:\n• Saldo awal 1 Agustus: ${rp(saldoAwal)}\n• 6 Agustus (Jurnal Penjualan): Penjualan kredit ${rp(faktur)}\n• 9 Agustus (Jurnal Umum/Memorial): Retur penjualan ${rp(retur)}\n• 18 Agustus (JKM): Pelunasan piutang tunai ${rp(bayar)}\n\nBerapakah saldo akhir Piutang Dagang CV Karya per 31 Agustus yang harus cocok dengan rekapitulasi Buku Besar Utama?`,
        correct: `Debit ${rp(saldoAkhir)}`,
        distractors: [
          `Debit ${rp(saldoAkhir + retur)}`,
          `Kredit ${rp(saldoAkhir)}`,
          `Debit ${rp(saldoAwal + faktur - bayar + retur)}`,
          `Debit ${rp(faktur - retur - bayar)}`,
        ],
        formulaHint: 'Piutang Dagang bersaldo normal Debit: Saldo Akhir = Saldo Awal + Penjualan Kredit − Retur − Pelunasan.',
        explanation: `Saldo Pembantu Piutang CV Karya:\n• Awal (D): ${rp(saldoAwal)}\n• + Penjualan kredit (D): +${rp(faktur)} → ${rp(saldoAwal + faktur)}\n• − Retur penjualan (K): −${rp(retur)} → ${rp(saldoAwal + faktur - retur)}\n• − Pelunasan JKM (K): −${rp(bayar)} → Saldo Akhir Debit ${rp(saldoAkhir)}.`,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 0 || mode === 3) {
      /* Jurnal Majemuk Pembelian Peralatan sebagian tunai sebagian kredit */
      const harga = rint(14, 40, rng) * 1000000;
      const dp = rint(4, Math.floor(harga / 2000000), rng) * 1000000;
      const utang = harga - dp;
      const saldoAwalAlat = rint(10, 30, rng) * 1000000;
      return packQuestion({
        type: 'akuntansi',
        cognitive: 'C4',
        difficulty: diff,
        stem: `Pada 12 Mei, ${biz} membeli 1 unit mesin operasional baru seharga ${rp(harga)}. Pemilik membayar uang muka tunai ${rp(dp)} (Kuitansi #41) dan sisanya akan dilunasi 3 bulan kemudian (Faktur #88). Sebelumnya akun Peralatan di Buku Besar 4 Kolom bersaldo Debit ${rp(saldoAwalAlat)}.\n\nManakah Jurnal Umum yang tepat sekaligus saldo Buku Besar 4 Kolom akun Peralatan setelah posting?`,
        correct: `Peralatan (D) ${rp(harga)}; Kas (K) ${rp(dp)}; Utang Usaha (K) ${rp(utang)} — saldo Debit Peralatan menjadi ${rp(saldoAwalAlat + harga)}`,
        distractors: [
          `Perlengkapan (D) ${rp(harga)}; Kas (K) ${rp(dp)}; Utang Usaha (K) ${rp(utang)} — saldo Peralatan tetap ${rp(saldoAwalAlat)}`,
          `Peralatan (D) ${rp(dp)}; Utang Usaha (D) ${rp(utang)}; Kas (K) ${rp(harga)} — saldo Debit Peralatan ${rp(saldoAwalAlat + dp)}`,
          `Beban Peralatan (D) ${rp(harga)}; Kas (K) ${rp(dp)}; Piutang Usaha (K) ${rp(utang)} — langsung masuk Laba Rugi`,
          `Kas (D) ${rp(dp)}; Utang Usaha (D) ${rp(utang)}; Peralatan (K) ${rp(harga)} — saldo Kredit Peralatan ${rp(harga)}`,
        ],
        formulaHint: 'Aset Tetap (Peralatan) bertambah di Debit sebesar harga perolehan penuh; Kas berkurang di Kredit; Utang Usaha bertambah di Kredit.',
        explanation: `• Mesin berumur manfaat >1 tahun dicatat ke akun Peralatan (Debit ${rp(harga)}).\n• Kas keluar sebesar uang muka → Kas (Kredit ${rp(dp)}).\n• Sisa kewajiban ${rp(harga)} − ${rp(dp)} = ${rp(utang)} → Utang Usaha (Kredit ${rp(utang)}).\n• Posting ke Buku Besar 4 Kolom: Saldo Debit awal ${rp(saldoAwalAlat)} + Mutasi Debit ${rp(harga)} = Saldo Debit ${rp(saldoAwalAlat + harga)}.`,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 1 || mode === 4) {
      /* Jurnal Koreksi Kesalahan Posting + Dampak Neraca Saldo */
      const salah = rint(6, 18, rng) * 1000000;
      const saldoBebanAwal = salah + rint(3, 8, rng) * 1000000;
      const saldoBebanBenar = saldoBebanAwal - salah;
      return packQuestion({
        type: 'akuntansi',
        cognitive: 'C5',
        difficulty: diff,
        stem: `Akuntan ${biz} secara keliru mencatat pembayaran Sewa Gedung untuk 1 tahun ke depan sebesar ${rp(salah)} ke sisi Debit akun Beban Iklan dan Kredit Kas. Sebelum koreksi, saldo Buku Besar Beban Iklan menunjukkan Debit ${rp(saldoBebanAwal)}.\n\nSusunlah Jurnal Koreksi yang tepat serta tentukan saldo akhir Beban Iklan setelah koreksi diposting!`,
        correct: `Sewa Dibayar di Muka (D) ${rp(salah)}; Beban Iklan (K) ${rp(salah)} — saldo Debit Beban Iklan turun menjadi ${rp(saldoBebanBenar)}`,
        distractors: [
          `Sewa Dibayar di Muka (D) ${rp(salah)}; Kas (K) ${rp(salah)} — saldo Beban Iklan tetap ${rp(saldoBebanAwal)}`,
          `Beban Iklan (D) ${rp(salah)}; Sewa Dibayar di Muka (K) ${rp(salah)} — saldo Beban Iklan menjadi ${rp(saldoBebanAwal + salah)}`,
          `Kas (D) ${rp(salah)}; Beban Iklan (K) ${rp(salah)} — membatalkan pengeluaran uang tunai di bank`,
          `Beban Sewa (D) ${rp(salah)}; Utang Sewa (K) ${rp(salah)} — saldo Beban Iklan menjadi Rp0`,
        ],
        formulaHint: 'Jurnal Koreksi memindahkan saldo dari akun yang keliru (Kredit Beban Iklan) ke akun yang seharusnya (Debit Sewa Dibayar di Muka) tanpa menyentuh Kas yang sudah benar.',
        explanation: `1) Akun Kas (Kredit ${rp(salah)}) sudah benar sehingga tidak diubah.\n2) Akun yang terlanjur didebit (Beban Iklan) dibalik ke Kredit ${rp(salah)}, dan akun yang benar (Sewa Dibayar di Muka) dicatat di Debit ${rp(salah)}.\n3) Saldo bersih Beban Iklan = ${rp(saldoBebanAwal)} − ${rp(salah)} = ${rp(saldoBebanBenar)}.`,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 2) {
      /* Deteksi kesalahan Neraca Saldo (salah sisi / selisih 2x atau transposisi angka) */
      const nominal = (rint(3, 18, rng) * 500000) + ((qIndex % 5) * 100000);
      const selisih = nominal * 2;
      const bulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][(qIndex - 1) % 12];
      return packQuestion({
        type: 'kasus',
        cognitive: 'C5',
        difficulty: diff,
        stem: `Saat menyusun Neraca Saldo akhir bulan ${bulan} pada ${biz}, jumlah kolom Debit lebih besar ${rp(selisih)} dibandingkan kolom Kredit. Penelusuran awal menunjukkan semua jurnal umum sudah seimbang saat dibuat.\n\nBerdasarkan teknik audit Neraca Saldo, jenis kesalahan posting manakah yang PALING mungkin menyebabkan selisih persis sebesar ${rp(selisih)} tersebut?`,
        correct: `Akun bersaldo Kredit (seperti Pendapatan Jasa atau Utang Usaha) sebesar ${rp(nominal)} keliru diposting ke sisi Debit`,
        distractors: [
          `Sebuah transaksi senilai ${rp(selisih)} terlewat sama sekali dan belum dijurnal`,
          `Transaksi penerimaan kas ${rp(nominal)} dicatat terbalik antara Debit dan Kredit sejak di Jurnal Umum`,
          `Akun Beban Gaji sebesar ${rp(nominal)} keliru dicatat sebagai Beban Listrik dengan nominal sama di sisi Debit`,
          `Kesalahan penulisan angka (transposisi digit) sebesar ${rp(selisih)} di kedua sisi Debit dan Kredit`,
        ],
        formulaHint: 'Jika suatu angka N yang seharusnya di Kredit malah diposting ke Debit, sisi Debit bertambah N dan Kredit berkurang N → selisih tepat 2 × N!',
        explanation: `• Memposting saldo Kredit ${rp(nominal)} ke sisi Debit menciptakan selisih 2 × ${rp(nominal)} = ${rp(selisih)} (Debit lebih besar).\n• Opsi lain TIDAK merusak keseimbangan jumlah total Debit = Kredit di Neraca Saldo.`,
      }, rng, subCode, qIndex, diff);
    }

    const sebabJurnal = [
      {
        stmt: `Keseimbangan total kolom Debit dan Kredit pada Neraca Saldo ${biz} (kasus #${qIndex}) secara otomatis membuktikan bahwa tidak ada satu pun kesalahan pencatatan akuntansi selama periode berjalan.`,
        reason: `Transaksi yang terlewat tidak dijurnal sama sekali atau kesalahan pemilihan nama akun (misal Perlengkapan dicatat sebagai Peralatan) tetap menghasilkan jumlah total Debit dan Kredit yang seimbang.`,
        ansIdx: 3,
        hint: 'Neraca Saldo seimbang hanyalah syarat perlu (matematis), BUKAN jaminan bebas salah klasifikasi akun atau transaksi terlewat.',
        exp: '• PERNYATAAN SALAH: Neraca Saldo yang seimbang masih bisa mengandung kesalahan (transaksi tidak dicatat, salah pilih nama akun, atau angka salah yang sama di D dan K).\n• ALASAN BENAR: Kedua jenis kesalahan tersebut tetap menjaga total Debit = total Kredit.',
      },
      {
        stmt: `Posting transaksi dari Jurnal Khusus Penjualan pada ${dag} dilakukan secara rekapitulasi berkala ke Buku Besar Utama sekaligus dicatat harian ke Buku Besar Pembantu Piutang masing-masing pelanggan.`,
        reason: `Buku Besar Pembantu berfungsi merinci saldo tagihan setiap debitur agar kontrol penagihan faktur jatuh tempo akurat dan jumlah totalnya wajib cocok dengan akun kontrol Piutang Dagang di Buku Besar Utama.`,
        ansIdx: 0,
        hint: 'Total seluruh saldo Buku Besar Pembantu Piutang harus persis sama dengan saldo Piutang Dagang di Buku Besar Utama.',
        exp: 'Kedua pernyataan BENAR dan memiliki hubungan sebab-akibat langsung dalam sistem pengendalian buku besar pembantu.',
      },
      {
        stmt: `Pada ${biz}, retur pembelian barang yang sebelumnya dibeli secara KREDIT dicatat ke dalam Jurnal Pengeluaran Kas (JKK) karena mengurangi kewajiban kepada pemasok.`,
        reason: `Retur pembelian kredit tidak melibatkan arus keluar uang tunai sehingga wajib dicatat dalam Jurnal Umum (Jurnal Memorial) dengan mendebit Utang Dagang dan mengkredit Retur Pembelian.`,
        ansIdx: 3,
        hint: 'JKK hanya untuk transaksi keluar KAS! Retur pembelian kredit tidak mengeluarkan kas → Jurnal Umum (Memorial).',
        exp: '• PERNYATAAN SALAH: Tidak ada kas keluar saat retur barang kredit.\n• ALASAN BENAR: Transaksi non-kas yang tidak tertampung 4 jurnal khusus lainnya masuk Jurnal Umum (Memorial).',
      },
    ];
    return buildSebabAkibat(sebabJurnal[Math.floor(qIndex / 6) % sebabJurnal.length], rng, subCode, qIndex, diff);
  }

  /* =========================================================================
     ENGINE 3: AJP, KERTAS KERJA 10 KOLOM, JURNAL PENUTUP & AUDIT KESALAHAN
     ========================================================================= */
  function genAJPWorksheetPenutup(subCode, qIndex, rng, diff) {
    const biz = BIZ_JASA[(qIndex * 3) % BIZ_JASA.length];
    const dag = BIZ_DAGANG[(qIndex * 2) % BIZ_DAGANG.length];
    const mode = (qIndex - 1) % 6;

    if (mode === 0) {
      /* Beban Dibayar di Muka: Pendekatan Harta vs Pendekatan Beban */
      const bulanBayar = pick([
        { nama: '1 April', terpakai: 9, sisa: 3 },
        { nama: '1 Juli', terpakai: 6, sisa: 6 },
        { nama: '1 September', terpakai: 4, sisa: 8 },
        { nama: '1 Oktober', terpakai: 3, sisa: 9 },
      ], rng);
      const perBulan = rint(1, 4, rng) * 500000;
      const total = perBulan * 12;
      const pakaiRp = perBulan * bulanBayar.terpakai;
      const sisaRp = perBulan * bulanBayar.sisa;
      const pakaiPendekatanBeban = qIndex % 2 === 0;

      if (pakaiPendekatanBeban) {
        return packQuestion({
          type: 'akuntansi',
          cognitive: 'C5',
          difficulty: diff,
          stem: `Pada tanggal ${bulanBayar.nama}, ${biz} membayar sewa ruko untuk masa 1 tahun (12 bulan) sebesar ${rp(total)} dan langsung mencatatnya pada akun BEBAN SEWA (Pendekatan Beban).\n\nSusunlah Ayat Jurnal Penyesuaian (AJP) per 31 Desember agar saldo Beban Sewa tahun ini dan Sewa Dibayar di Muka di Neraca akurat!`,
          correct: `Sewa Dibayar di Muka (D) ${rp(sisaRp)}; Beban Sewa (K) ${rp(sisaRp)}`,
          distractors: [
            `Beban Sewa (D) ${rp(pakaiRp)}; Sewa Dibayar di Muka (K) ${rp(pakaiRp)}`,
            `Sewa Dibayar di Muka (D) ${rp(pakaiRp)}; Beban Sewa (K) ${rp(pakaiRp)}`,
            `Beban Sewa (D) ${rp(sisaRp)}; Kas (K) ${rp(sisaRp)}`,
            `Sewa Dibayar di Muka (D) ${rp(total)}; Beban Sewa (K) ${rp(total)}`,
          ],
          formulaHint: 'Pendekatan Beban (dicatat Beban di awal) → AJP mencatat porsi yang BELUM TERPAKAI (${bulanBayar.sisa} bulan) ke Sewa Dibayar di Muka (D) & mengurangi Beban Sewa (K).',
          explanation: `1) Tarif sewa bulanan = ${rp(total)} ÷ 12 = ${rp(perBulan)}/bulan.\n2) Dari ${bulanBayar.nama} s.d. 31 Desember sudah terpakai ${bulanBayar.terpakai} bulan (${rp(pakaiRp)}), sehingga BELUM terpakai ${bulanBayar.sisa} bulan = ${bulanBayar.sisa} × ${rp(perBulan)} = ${rp(sisaRp)}.\n3) Karena saat bayar dicatat sebagai Beban Sewa penuh ${rp(total)}, maka porsi ${rp(sisaRp)} dikeluarkan ke Aset: Sewa Dibayar di Muka (D) ${rp(sisaRp)} / Beban Sewa (K) ${rp(sisaRp)}.`,
        }, rng, subCode, qIndex, diff);
      }
      return packQuestion({
        type: 'akuntansi',
        cognitive: 'C4',
        difficulty: diff,
        stem: `Pada tanggal ${bulanBayar.nama}, ${biz} membayar premi asuransi gedung untuk masa 1 tahun penuh sebesar ${rp(total)} dan mencatatnya sebagai Asuransi Dibayar di Muka (Pendekatan Harta).\n\nBagaimanakah Ayat Jurnal Penyesuaian (AJP) per 31 Desember yang tepat?`,
        correct: `Beban Asuransi (D) ${rp(pakaiRp)}; Asuransi Dibayar di Muka (K) ${rp(pakaiRp)}`,
        distractors: [
          `Asuransi Dibayar di Muka (D) ${rp(sisaRp)}; Beban Asuransi (K) ${rp(sisaRp)}`,
          `Beban Asuransi (D) ${rp(sisaRp)}; Asuransi Dibayar di Muka (K) ${rp(sisaRp)}`,
          `Asuransi Dibayar di Muka (D) ${rp(pakaiRp)}; Beban Asuransi (K) ${rp(pakaiRp)}`,
          `Beban Asuransi (D) ${rp(total)}; Kas (K) ${rp(total)}`,
        ],
        formulaHint: 'Pendekatan Harta → AJP mencatat porsi yang SUDAH TERPAKAI (${bulanBayar.terpakai} bulan) sebagai Beban (D) dan mengurangi Asuransi Dibayar di Muka (K).',
        explanation: `1) Premi per bulan = ${rp(total)} ÷ 12 = ${rp(perBulan)}.\n2) Masa berjalan ${bulanBayar.nama}–31 Des = ${bulanBayar.terpakai} bulan → porsi menjadi beban = ${bulanBayar.terpakai} × ${rp(perBulan)} = ${rp(pakaiRp)}.\n3) AJP: Beban Asuransi (D) ${rp(pakaiRp)} dan Asuransi Dibayar di Muka (K) ${rp(pakaiRp)} (saldo tersisa di Neraca tepat ${rp(sisaRp)}).`,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 1) {
      /* Penyusutan Garis Lurus + Nilai Buku Akhir Tahun */
      const hp = rint(40, 120, rng) * 1000000;
      const residu = rint(4, 16, rng) * 1000000;
      const umur = pick([4, 5, 8], rng);
      const hpClean = residu + Math.round((hp - residu) / (umur * 1000000)) * umur * 1000000;
      const susutThn = (hpClean - residu) / umur;
      const akmAwal = susutThn * rint(1, 2, rng);
      const nilaiBukuAkhir = hpClean - (akmAwal + susutThn);

      return packQuestion({
        type: 'akuntansi',
        cognitive: 'C5',
        difficulty: diff,
        stem: `Neraca Saldo ${biz} per 31 Desember mencatat Mesin Operasional ${rp(hpClean)} dan Akumulasi Penyusutan Mesin ${rp(akmAwal)}. Mesin tersebut disusutkan menggunakan metode Garis Lurus dengan umur ekonomis ${umur} tahun dan nilai residu ${rp(residu)}.\n\nSusunlah AJP penyusutan akhir tahun ini dan tentukan Nilai Buku Mesin di Neraca per 31 Desember!`,
        correct: `Beban Penyusutan Mesin (D) ${rp(susutThn)}; Akumulasi Penyusutan Mesin (K) ${rp(susutThn)} — Nilai Buku Akhir ${rp(nilaiBukuAkhir)}`,
        distractors: [
          `Beban Penyusutan Mesin (D) ${rp(hpClean / umur)}; Akumulasi Penyusutan Mesin (K) ${rp(hpClean / umur)} — mengabaikan nilai residu`,
          `Beban Penyusutan Mesin (D) ${rp(susutThn)}; Mesin Operasional (K) ${rp(susutThn)} — Nilai Buku ${rp(hpClean - susutThn)}`,
          `Akumulasi Penyusutan Mesin (D) ${rp(susutThn)}; Beban Penyusutan Mesin (K) ${rp(susutThn)} — Nilai Buku ${rp(nilaiBukuAkhir)}`,
          `Beban Penyusutan Mesin (D) ${rp(susutThn)}; Kas (K) ${rp(susutThn)} — Nilai Buku Akhir ${rp(hpClean - akmAwal)}`,
        ],
        formulaHint: 'Penyusutan Garis Lurus/tahun = (Harga Perolehan − Nilai Residu) ÷ Umur Ekonomis. Nilai Buku = Harga Perolehan − Total Akumulasi Penyusutan.',
        explanation: `1) Penyusutan per tahun = (${rp(hpClean)} − ${rp(residu)}) ÷ ${umur} = ${rp(susutThn)}.\n2) AJP: Beban Penyusutan Mesin (D) ${rp(susutThn)} dan Akumulasi Penyusutan Mesin (K) ${rp(susutThn)}.\n3) Total Akumulasi Penyusutan akhir tahun = ${rp(akmAwal)} + ${rp(susutThn)} = ${rp(akmAwal + susutThn)}.\n4) Nilai Buku di Neraca = ${rp(hpClean)} − ${rp(akmAwal + susutThn)} = ${rp(nilaiBukuAkhir)}.`,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 2) {
      /* Audit Efek Gabungan 2 Kelalaian AJP terhadap Laba Bersih */
      const gajiLupa = rint(5, 14, rng) * 1000000;
      const pendLupa = rint(3, 10, rng) * 1000000;
      const neto = gajiLupa - pendLupa;
      const status = neto > 0
        ? `terlalu TINGGI (overstated) sebesar ${rp(neto)}`
        : neto < 0
          ? `terlalu RENDAH (understated) sebesar ${rp(Math.abs(neto))}`
          : 'tetap akurat karena kedua kesalahan saling meniadakan persis';

      return packQuestion({
        type: 'akuntansi',
        cognitive: 'C6',
        difficulty: 'ekstrem',
        stem: `Pada pemeriksaan tutup buku 31 Desember ${biz}, auditor menemukan dua AJP yang terlewat belum dibuat:\n(1) Beban Gaji Desember sebesar ${rp(gajiLupa)} belum dibayar dan belum dicatat.\n(2) Pendapatan Jasa Diterima di Muka sebesar ${rp(pendLupa)} yang pekerjaannya telah rampung pada Desember belum disesuaikan ke Pendapatan Jasa.\n\nBagaimanakah dampak neto gabungan kedua kelalaian tersebut terhadap Laba Bersih sebelum dikoreksi?`,
        correct: `Laba Bersih tercatat ${status}`,
        distractors: [
          `Laba Bersih tercatat terlalu TINGGI sebesar ${rp(gajiLupa + pendLupa)}`,
          `Laba Bersih tercatat terlalu RENDAH sebesar ${rp(gajiLupa + pendLupa)}`,
          `Laba Bersih tercatat ${neto >= 0 ? `terlalu RENDAH sebesar ${rp(Math.max(1000000, neto))}` : `terlalu TINGGI sebesar ${rp(Math.abs(neto))}`}`,
          `Laba Bersih hanya terlalu TINGGI sebesar ${rp(gajiLupa)} karena uang muka tidak memengaruhi Laba Rugi`,
        ],
        formulaHint: 'Lupa catat Beban → Laba terlalu tinggi (+Beban). Lupa akui Pendapatan → Laba terlalu rendah (−Pendapatan).',
        explanation: `• Kelalaian (1): Beban kurang dicatat ${rp(gajiLupa)} → Laba terlalu TINGGI (+${rp(gajiLupa)}).\n• Kelalaian (2): Pendapatan kurang diakui ${rp(pendLupa)} → Laba terlalu RENDAH (−${rp(pendLupa)}).\n• Dampak neto gabungan = +${rp(gajiLupa)} − ${rp(pendLupa)} = ${neto >= 0 ? '+' : ''}${rp(neto)} → Laba Bersih ${status}.`,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 3) {
      /* Jurnal Penutup & Modal Akhir */
      const modalAwal = rint(80, 160, rng) * 1000000;
      const pend = rint(45, 95, rng) * 1000000;
      const beban = rint(25, 55, rng) * 1000000;
      const prive = rint(5, 14, rng) * 1000000;
      const laba = pend - beban;
      const modalAkhir = modalAwal + laba - prive;

      return packQuestion({
        type: 'akuntansi',
        cognitive: 'C4',
        difficulty: diff,
        stem: `Data Kertas Kerja kolom Laba Rugi dan Neraca ${biz} per 31 Desember mencatat: Modal Awal ${rp(modalAwal)}, total Pendapatan Jasa ${rp(pend)}, total Beban Usaha ${rp(beban)}, dan Prive ${rp(prive)}.\n\nManakah pasangan Jurnal Penutup Laba/Rugi & Prive yang benar sekaligus nilai Modal Akhir di Neraca Saldo Setelah Penutupan (NSSP)?`,
        correct: `Ikhtisar LR (D) ${rp(laba)} / Modal (K) ${rp(laba)}; Modal (D) ${rp(prive)} / Prive (K) ${rp(prive)} — Modal Akhir ${rp(modalAkhir)}`,
        distractors: [
          `Modal (D) ${rp(laba)} / Ikhtisar LR (K) ${rp(laba)}; Prive (D) ${rp(prive)} / Modal (K) ${rp(prive)} — Modal Akhir ${rp(modalAwal - laba + prive)}`,
          `Ikhtisar LR (D) ${rp(laba)} / Modal (K) ${rp(laba)}; Ikhtisar LR (D) ${rp(prive)} / Prive (K) ${rp(prive)} — Modal Akhir ${rp(modalAkhir)}`,
          `Ikhtisar LR (D) ${rp(pend)} / Modal (K) ${rp(pend)} — Modal Akhir ${rp(modalAwal + pend - prive)}`,
          `Modal (D) ${rp(beban)} / Ikhtisar LR (K) ${rp(beban)} — Modal Akhir ${rp(modalAwal + laba)}`,
        ],
        formulaHint: 'Tutup Laba: Ikhtisar LR (D) / Modal (K). Tutup Prive langsung ke Modal: Modal (D) / Prive (K). Modal Akhir = Modal Awal + Laba − Prive.',
        explanation: `1) Laba Bersih = Pendapatan ${rp(pend)} − Beban ${rp(beban)} = ${rp(laba)}.\n2) Jurnal penutup Laba ke Modal: Ikhtisar Laba Rugi (D) ${rp(laba)}, Modal (K) ${rp(laba)}.\n3) Jurnal penutup Prive (langsung ke Modal, bukan ke Ikhtisar LR!): Modal (D) ${rp(prive)}, Prive (K) ${rp(prive)}.\n4) Saldo Modal Akhir di NSSP = ${rp(modalAwal)} + ${rp(laba)} − ${rp(prive)} = ${rp(modalAkhir)}.`,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 4) {
      /* AJP Persediaan Dagang (Ikhtisar LR vs HPP) & Worksheet 10 Kolom */
      const pAwal = rint(35, 70, rng) * 1000000;
      const pAkhir = rint(40, 85, rng) * 1000000;
      return packQuestion({
        type: 'akuntansi',
        cognitive: 'C5',
        difficulty: diff,
        stem: `Pada Neraca Saldo 31 Desember ${dag} (metode periodik pendekatan Ikhtisar Laba Rugi) tercatat Persediaan Barang Dagang awal ${rp(pAwal)}. Hasil stock opname gudang pada akhir periode menemukan Persediaan Akhir sebesar ${rp(pAkhir)}.\n\nBagaimanakah penempatan saldo Persediaan Barang Dagang & Ikhtisar Laba Rugi pada Kertas Kerja 10 Kolom setelah AJP dipindahkan ke NSD, Laba Rugi, dan Neraca?`,
        correct: `Kolom Neraca (D) menampilkan Persediaan Akhir ${rp(pAkhir)}, sedangkan kolom Laba Rugi menampilkan Ikhtisar LR di Debit ${rp(pAwal)} dan Kredit ${rp(pAkhir)} tanpa diselisihkan di NSD`,
        distractors: [
          `Kolom Neraca (D) menampilkan Persediaan Awal ${rp(pAwal)} dan selisihnya ${rp(Math.abs(pAkhir - pAwal))} masuk kolom Laba Rugi`,
          `Akun Ikhtisar Laba Rugi diselisihkan dahulu di kolom NSD sehingga hanya saldo bersihnya yang masuk ke kolom Neraca`,
          `Persediaan Akhir ${rp(pAkhir)} hanya dicatat pada kolom Laba Rugi (K) dan tidak muncul pada kolom Neraca`,
          `Persediaan Awal ${rp(pAwal)} didebitkan ke HPP dan dikreditkan ke Kas pada kolom AJP`,
        ],
        formulaHint: 'Pendekatan Ikhtisar LR di Kertas Kerja: Ikhtisar LR di kolom AJP (D = Pers. Awal, K = Pers. Akhir) dipindahkan langsung ke NSD dan Laba Rugi TANPA diselisihkan!',
        explanation: `1) AJP 1 (hapus awal): Ikhtisar LR (D) ${rp(pAwal)} / Persediaan (K) ${rp(pAwal)}.\n2) AJP 2 (munculkan akhir): Persediaan (D) ${rp(pAkhir)} / Ikhtisar LR (K) ${rp(pAkhir)}.\n3) Di Kertas Kerja 10 Kolom, saldo Persediaan di NSD & Neraca (D) tepat menjadi ${rp(pAkhir)}, sementara Ikhtisar LR dipindahkan terpisah (Debit ${rp(pAwal)} & Kredit ${rp(pAkhir)}) ke NSD dan Laba Rugi agar mencerminkan komponen awal dan akhir.`,
      }, rng, subCode, qIndex, diff);
    }

    return buildKompleks({
      intro: `Evaluasilah pernyataan berikut mengenai Jurnal Penutup, Neraca Saldo Setelah Penutupan (NSSP), dan Jurnal Pembalik pada ${biz} (Periode Tutup Buku ke-${qIndex}):\n`,
      p: [
        'Akun yang masih memiliki saldo di NSSP hanyalah akun riil (Aset, Liabilitas, dan Modal Akhir).',
        'Jurnal Pembalik wajib dibuat untuk seluruh ayat jurnal penyesuaian termasuk penyusutan aset tetap.',
        'Beban Gaji yang masih harus dibayar pada 31 Desember dapat dibuatkan Jurnal Pembalik pada 1 Januari untuk mencegah pencatatan ganda saat pembayaran gaji.',
        'Pendapatan Jasa, Beban Sewa, dan Prive harus ditutup menjadi saldo Rp0 di akhir periode.',
      ],
      correctKey: '134',
      hint: 'Jurnal Pembalik bersifat OPSIONAL dan tidak dibuat untuk penyusutan maupun pemakaian perlengkapan (pendekatan harta).',
      exp: '• (1), (3), dan (4) BENAR.\n• (2) SALAH: Jurnal Pembalik bersifat opsional dan TIDAK dibuat untuk penyusutan aset tetap.',
    }, rng, subCode, qIndex, diff);
  }

  /* Helper aman untuk kompleks dengan key (1)(3)(4) */
  function buildKompleksExact(intro, p, rightTxt, wrongTxts, hint, exp, rng, subCode, qIndex, diff) {
    return packQuestion({
      type: 'kompleks',
      cognitive: 'C5',
      difficulty: diff,
      stem: `${intro}\n(1) ${p[0]}\n(2) ${p[1]}\n(3) ${p[2]}\n(4) ${p[3]}\n\nKombinasi pernyataan yang BENAR adalah…`,
      correct: rightTxt,
      distractors: wrongTxts,
      formulaHint: hint,
      explanation: exp,
    }, rng, subCode, qIndex, diff);
  }

  /* =========================================================================
     ENGINE 4: HPP, LABA RUGI DAGANG, FIFO/AVERAGE, FOB & REVERSE ENGINEERING
     ========================================================================= */
  function genHPPPersediaanDagang(subCode, qIndex, rng, diff) {
    const dag = BIZ_DAGANG[(qIndex * 3) % BIZ_DAGANG.length];
    const mode = (qIndex - 1) % 5;

    if (subCode === '12.02.05' || mode === 1) {
      /* Penilaian Persediaan FIFO vs Weighted Average (3 batch) */
      const q1 = rint(1, 3, rng) * 100;
      const p1 = rint(30, 45, rng) * 1000;
      const q2 = rint(2, 4, rng) * 100;
      const p2 = p1 + 5000;
      const q3 = rint(1, 2, rng) * 100;
      const p3 = p2 + 5000;
      const totalQ = q1 + q2 + q3;
      const btud = q1 * p1 + q2 * p2 + q3 * p3;
      const sisa = q3 + 50;

      const useAvg = (qIndex % 2 === 0);
      if (!useAvg) {
        /* FIFO */
        const persAkhir = q3 * p3 + 50 * p2;
        const hpp = btud - persAkhir;
        const lifoPers = Math.min(sisa, q1) * p1 + Math.max(0, sisa - q1) * p2;
        const lifoHpp = btud - lifoPers;
        return packQuestion({
          type: 'akuntansi',
          cognitive: 'C5',
          difficulty: 'ekstrem',
          stem: `${dag} mencatat mutasi persediaan barang dagang bulan ini (sistem periodik):\n• Tgl 1 (Persediaan Awal): ${q1} unit @ ${rp(p1)} = ${rp(q1 * p1)}\n• Tgl 11 (Pembelian): ${q2} unit @ ${rp(p2)} = ${rp(q2 * p2)}\n• Tgl 23 (Pembelian): ${q3} unit @ ${rp(p3)} = ${rp(q3 * p3)}\nPada akhir bulan hasil hitung fisik gudang menyisakan ${sisa} unit.\n\nHitunglah nilai Persediaan Akhir dan Harga Pokok Penjualan (HPP) menggunakan metode FIFO!`,
          correct: `Persediaan Akhir = ${rp(persAkhir)} dan HPP = ${rp(hpp)}`,
          distractors: [
            `Persediaan Akhir = ${rp(lifoPers)} dan HPP = ${rp(lifoHpp)}`,
            `Persediaan Akhir = ${rp(sisa * p3)} dan HPP = ${rp(btud - sisa * p3)}`,
            `Persediaan Akhir = ${rp(sisa * p1)} dan HPP = ${rp(btud - sisa * p1)}`,
            `Persediaan Akhir = ${rp(persAkhir - 250000)} dan HPP = ${rp(hpp + 250000)}`,
          ],
          formulaHint: 'FIFO (First In First Out): Barang masuk lebih dulu terjual lebih dulu → Persediaan Akhir diambil dari batch pembelian TERBARU.',
          explanation: `1) Total BTUD = ${totalQ} unit senilai ${rp(btud)}.\n2) Sisa ${sisa} unit metode FIFO diambil dari pembelian terbaru:\n   • ${q3} unit (Tgl 23) @ ${rp(p3)} = ${rp(q3 * p3)}\n   • 50 unit (Tgl 11) @ ${rp(p2)} = ${rp(50 * p2)}\n   Total Persediaan Akhir = ${rp(persAkhir)}.\n3) HPP = BTUD − Persediaan Akhir = ${rp(btud)} − ${rp(persAkhir)} = ${rp(hpp)}.`,
        }, rng, subCode, qIndex, diff);
      }
      /* Weighted Average dengan angka bulat rapi */
      const avgPrice = Math.round(btud / totalQ);
      const persAkhir = avgPrice * sisa;
      const hpp = btud - persAkhir;
      const fifoPers = q3 * p3 + 50 * p2;
      return packQuestion({
        type: 'akuntansi',
        cognitive: 'C5',
        difficulty: 'ekstrem',
        stem: `${dag} mencatat kartu persediaan periodik:\n• Tgl 1 (Awal): ${q1} unit @ ${rp(p1)}\n• Tgl 12 (Beli): ${q2} unit @ ${rp(p2)}\n• Tgl 25 (Beli): ${q3} unit @ ${rp(p3)}\nSisa fisik akhir periode adalah ${sisa} unit. Dengan metode Rata-Rata Tertimbang (Weighted Average, dibulatkan ke rupiah terdekat), berapakah nilai Persediaan Akhir dan HPP-nya?`,
        correct: `Persediaan Akhir ≈ ${rp(persAkhir)} dan HPP ≈ ${rp(hpp)} (harga rata-rata ${rp(avgPrice)}/unit)`,
        distractors: [
          `Persediaan Akhir = ${rp(fifoPers)} dan HPP = ${rp(btud - fifoPers)}`,
          `Persediaan Akhir = ${rp(sisa * p2)} dan HPP = ${rp(btud - sisa * p2)}`,
          `Persediaan Akhir = ${rp(sisa * p1)} dan HPP = ${rp(btud - sisa * p1)}`,
          `Persediaan Akhir = ${rp(Math.round(((p1 + p2 + p3) / 3) * sisa))} (rata-rata sederhana tanpa bobot unit)`,
        ],
        formulaHint: 'Harga Rata-Rata Tertimbang = Total Nilai BTUD ÷ Total Unit BTUD. Persediaan Akhir = Sisa Unit × Harga Rata-Rata.',
        explanation: `1) Total BTUD = ${rp(q1 * p1)} + ${rp(q2 * p2)} + ${rp(q3 * p3)} = ${rp(btud)} untuk ${totalQ} unit.\n2) Harga rata-rata tertimbang = ${rp(btud)} ÷ ${totalQ} ≈ ${rp(avgPrice)}/unit.\n3) Persediaan Akhir = ${sisa} × ${rp(avgPrice)} = ${rp(persAkhir)}.\n4) HPP = ${rp(btud)} − ${rp(persAkhir)} = ${rp(hpp)}.`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode === '12.04.02' || subCode === 'UTBK.03.03' || mode === 2) {
      /* Reverse Engineering Persediaan Awal atau Pembelian Bersih */
      const sales = rint(200, 480, rng) * 1000000;
      const marginPct = pick([20, 25, 30, 35], rng);
      const grossProfit = Math.round((sales * marginPct) / 100);
      const hpp = sales - grossProfit;
      const pAkhir = rint(25, 60, rng) * 1000000;
      const beliBersih = Math.round((hpp * 0.85) / 1000000) * 1000000;
      const pAwal = hpp + pAkhir - beliBersih;

      return packQuestion({
        type: 'akuntansi',
        cognitive: 'C6',
        difficulty: 'ekstrem',
        stem: `Sebagian catatan gudang ${dag} hilang akibat gangguan server, sehingga hanya tersisa data terverifikasi berikut:\n• Penjualan Bersih: ${rp(sales)}\n• Margin Laba Kotor konsisten: ${marginPct}% dari Penjualan Bersih\n• Pembelian Bersih tahun berjalan: ${rp(beliBersih)}\n• Persediaan Barang Dagang Akhir (hasil opname fisik): ${rp(pAkhir)}\n\nDengan rekayasa balik (reverse engineering) rumus HPP, tentukan nilai Persediaan Barang Dagang AWAL periode!`,
        correct: `${rp(pAwal)} (dengan HPP sebesar ${rp(hpp)})`,
        distractors: [
          `${rp(pAwal + pAkhir)} (lupa mengurangkan persediaan akhir dari BTUD)`,
          `${rp(Math.abs(hpp - beliBersih - pAkhir))} (tertukar tanda persediaan akhir)`,
          `${rp(grossProfit - pAkhir)} (menghitung dari laba kotor, bukan HPP)`,
          `${rp(sales - beliBersih)} (selisih langsung penjualan dan pembelian)`,
        ],
        formulaHint: 'Laba Kotor = %Margin × Penjualan Bersih → HPP = Penjualan Bersih − Laba Kotor → Pers. Awal = HPP + Pers. Akhir − Pembelian Bersih.',
        explanation: `1) Laba Kotor = ${marginPct}% × ${rp(sales)} = ${rp(grossProfit)}.\n2) HPP = Penjualan Bersih − Laba Kotor = ${rp(sales)} − ${rp(grossProfit)} = ${rp(hpp)}.\n3) Karena HPP = Pers. Awal + Pembelian Bersih − Pers. Akhir:\n   ${rp(hpp)} = Pers. Awal + ${rp(beliBersih)} − ${rp(pAkhir)}\n   Pers. Awal = ${rp(hpp)} + ${rp(pAkhir)} − ${rp(beliBersih)} = ${rp(pAwal)}.`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode === '12.02.01' || mode === 3) {
      /* Syarat FOB Shipping vs Destination & Diskon Pembayaran 2/10 n/30 */
      const nilai = rint(20, 60, rng) * 1000000;
      const ongkir = rint(1, 4, rng) * 500000;
      const isFobShip = qIndex % 2 === 1;
      return packQuestion({
        type: 'kasus',
        cognitive: 'C4',
        difficulty: diff,
        stem: `Pada 29 Desember, ${dag} membeli barang dagang senilai ${rp(nilai)} dari pemasok di luar pulau dengan biaya pengiriman ${rp(ongkir)} menggunakan syarat ${isFobShip ? 'FOB Shipping Point (Frangko Gudang Penjual)' : 'FOB Destination Point (Frangko Gudang Pembeli)'}. Barang baru diberangkatkan dari pelabuhan penjual pada 30 Desember dan tiba di gudang ${dag} pada 4 Januari tahun berikutnya.\n\nBagaimana perlakuan akuntansi yang benar atas barang dalam perjalanan tersebut per 31 Desember?`,
        correct: isFobShip
          ? `Hak milik sudah beralih sejak 30 Desember saat keluar gudang penjual → ${dag} wajib memasukkan ${rp(nilai)} ke Persediaan Akhir 31 Des dan menanggung Beban Angkut Pembelian ${rp(ongkir)}`
          : `Hak milik baru beralih saat tiba di gudang pembeli (4 Januari) → barang ${rp(nilai)} masih milik PENJUAL pada 31 Des dan ongkos kirim ${rp(ongkir)} ditanggung penjual (Beban Angkut Penjualan)`,
        distractors: [
          isFobShip
            ? `Barang belum tiba di gudang sehingga ${dag} tidak boleh mencatatnya sampai 4 Januari dan ongkir ditanggung penjual`
            : `Barang sudah wajib diakui sebagai Persediaan Akhir ${dag} sejak 30 Desember dan ongkir menambah HPP pembeli`,
          `Nilai barang dibagi 50:50 antara penjual dan ${dag} pada tanggal tutup buku 31 Desember`,
          `Biaya kirim ${rp(ongkir)} selalu dicatat sebagai pengurang Penjualan Bersih di pembukuan pembeli`,
          `Transaksi tidak dicatat di pembukuan siapa pun sampai kas dilunasi penuh 30 hari kemudian`,
        ],
        formulaHint: 'FOB Shipping Point: risiko & ongkir di PEMBELI sejak barang keluar gudang penjual. FOB Destination: risiko & ongkir di PENJUAL sampai tiba di gudang pembeli.',
        explanation: isFobShip
          ? `Pada FOB Shipping Point, kepemilikan sah berpindah di gudang penjual (30 Des). Jadi per 31 Des barang dalam perjalanan wajib masuk Persediaan Akhir ${dag}, dan ongkir ${rp(ongkir)} menambah HPP sebagai Beban Angkut Pembelian.`
          : `Pada FOB Destination Point, kepemilikan baru berpindah saat barang tiba di gudang pembeli (4 Jan). Maka per 31 Des barang masih dihitung sebagai persediaan penjual, dan ongkir ${rp(ongkir)} menjadi Beban Angkut Penjualan di pihak penjual.`,
      }, rng, subCode, qIndex, diff);
    }

    /* HPP Lengkap + Laba Kotor dengan jebakan Beban Angkut Penjualan */
    const pAwal = rint(30, 65, rng) * 1000000;
    const beli = rint(95, 175, rng) * 1000000;
    const angkutBeli = rint(4, 10, rng) * 1000000;
    const angkutJual = rint(3, 8, rng) * 1000000; // JEBAKAN! Bukan HPP!
    const returBeli = rint(3, 8, rng) * 1000000;
    const potBeli = rint(2, 5, rng) * 1000000;
    const pAkhir = rint(25, 55, rng) * 1000000;
    const beliBersih = beli + angkutBeli - returBeli - potBeli;
    const btud = pAwal + beliBersih;
    const hpp = btud - pAkhir;
    const sales = hpp + rint(40, 80, rng) * 1000000;
    const labaKotor = sales - hpp;

    return packQuestion({
      type: 'akuntansi',
      cognitive: 'C4',
      difficulty: diff,
      stem: `Data pembukuan akhir periode ${dag} adalah sebagai berikut:\n• Persediaan Awal: ${rp(pAwal)} | Persediaan Akhir: ${rp(pAkhir)}\n• Pembelian: ${rp(beli)} | Beban Angkut Pembelian: ${rp(angkutBeli)}\n• Beban Angkut Penjualan: ${rp(angkutJual)}\n• Retur Pembelian: ${rp(returBeli)} | Potongan Pembelian: ${rp(potBeli)}\n• Penjualan Bersih: ${rp(sales)}\n\nHitunglah Harga Pokok Penjualan (HPP) dan Laba Kotor ${dag}!`,
      correct: `HPP = ${rp(hpp)} dan Laba Kotor = ${rp(labaKotor)}`,
      distractors: [
        `HPP = ${rp(hpp + angkutJual)} dan Laba Kotor = ${rp(labaKotor - angkutJual)}`,
        `HPP = ${rp(hpp - angkutBeli)} dan Laba Kotor = ${rp(labaKotor + angkutBeli)}`,
        `HPP = ${rp(hpp + returBeli * 2)} dan Laba Kotor = ${rp(labaKotor - returBeli * 2)}`,
        `HPP = ${rp(btud)} dan Laba Kotor = ${rp(sales - btud)}`,
      ],
      formulaHint: 'Pembelian Bersih = Pembelian + Angkut Pembelian − Retur Beli − Potongan Beli. (Beban Angkut Penjualan masuk Beban Usaha, BUKAN HPP!).',
      explanation: `1) Pembelian Bersih = ${rp(beli)} + ${rp(angkutBeli)} − ${rp(returBeli)} − ${rp(potBeli)} = ${rp(beliBersih)}.\n   *(Jebakan: Beban Angkut Penjualan ${rp(angkutJual)} adalah beban pemasaran/usaha, TIDAK masuk HPP!)*\n2) BTUD = ${rp(pAwal)} + ${rp(beliBersih)} = ${rp(btud)}.\n3) HPP = BTUD − Persediaan Akhir = ${rp(btud)} − ${rp(pAkhir)} = ${rp(hpp)}.\n4) Laba Kotor = Penjualan Bersih − HPP = ${rp(sales)} − ${rp(hpp)} = ${rp(labaKotor)}.`,
    }, rng, subCode, qIndex, diff);
  }

  /* =========================================================================
     ENGINE 5: RASIO KEUANGAN UMKM, REKONSILIASI BANK, EKONOMI DIGITAL & AUDIT
     ========================================================================= */
  function genRasioDigitalAudit(subCode, qIndex, rng, diff) {
    const biz = BIZ_JASA[(qIndex * 3) % BIZ_JASA.length];
    const dag = BIZ_DAGANG[(qIndex * 2) % BIZ_DAGANG.length];
    const mode = (qIndex - 1) % 5;

    if (subCode === '12.04.03' || mode === 1) {
      /* Rekonsiliasi Bank Lengkap */
      const saldoBank = rint(45, 95, rng) * 1000000;
      const dit = rint(6, 15, rng) * 1000000; // Deposit in Transit (+)
      const oc = rint(4, 12, rng) * 1000000;  // Outstanding Checks (-)
      const kasBenar = saldoBank + dit - oc;
      const jasaGiro = rint(2, 5, rng) * 250000;
      const adminBank = rint(1, 3, rng) * 100000;
      const cekKosong = rint(2, 6, rng) * 1000000;
      const saldoBuku = kasBenar - jasaGiro + adminBank + cekKosong;

      return packQuestion({
        type: 'akuntansi',
        cognitive: 'C5',
        difficulty: diff,
        stem: `Data Rekonsiliasi Bank ${biz} per 30 November:\n• Saldo menurut Rekening Koran Bank: ${rp(saldoBank)}\n• Saldo Kas menurut Catatan Perusahaan: ${rp(saldoBuku)}\n• Setoran dalam perjalanan (Deposit in Transit): ${rp(dit)}\n• Cek masih beredar (Outstanding Check): ${rp(oc)}\n• Jasa giro bank yang belum dicatat perusahaan: ${rp(jasaGiro)}\n• Biaya administrasi bank: ${rp(adminBank)} dan Cek Kosong (NSF) dari pelanggan: ${rp(cekKosong)}\n\nBerapakah Saldo Kas yang BENAR setelah rekonsiliasi bank selesai disusun?`,
        correct: rp(kasBenar),
        distractors: [
          rp(saldoBank - dit + oc),
          rp(saldoBuku + jasaGiro - adminBank),
          rp(saldoBank + dit),
          rp(kasBenar + cekKosong),
        ],
        formulaHint: 'Sisi Bank: Saldo Bank + Deposit in Transit − Outstanding Check. Sisi Buku: Saldo Buku + Jasa Giro − Admin Bank − Cek Kosong.',
        explanation: `1) Koreksi Sisi Bank = ${rp(saldoBank)} + ${rp(dit)} (setoran dlm perjalanan) − ${rp(oc)} (cek beredar) = ${rp(kasBenar)}.\n2) Koreksi Sisi Buku Perusahaan = ${rp(saldoBuku)} + ${rp(jasaGiro)} (jasa giro) − ${rp(adminBank)} (biaya admin) − ${rp(cekKosong)} (cek kosong) = ${rp(kasBenar)}.\nKedua sisi bertemu persis di angka ${rp(kasBenar)}!`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode === '12.03.02' || mode === 0) {
      /* Rasio Likuiditas & Profitabilitas 2 UMKM */
      const utA = rint(20, 40, rng) * 1000000;
      const alA = utA * 2; // CR = 200%
      const salesA = rint(100, 180, rng) * 1000000;
      const labaA = Math.round(salesA * 0.15); // NPM = 15%

      const utB = rint(25, 50, rng) * 1000000;
      const alB = Math.round(utB * 1.2); // CR = 120%
      const salesB = rint(80, 120, rng) * 1000000;
      const labaB = Math.round(salesB * 0.25); // NPM = 25%

      return packQuestion({
        type: 'akuntansi',
        cognitive: 'C5',
        difficulty: diff,
        stem: `Perbandingan kinerja keuangan akhir tahun dua UMKM:\n• ${biz}: Aset Lancar ${rp(alA)}, Utang Lancar ${rp(utA)}, Penjualan ${rp(salesA)}, Laba Bersih ${rp(labaA)}.\n• ${dag}: Aset Lancar ${rp(alB)}, Utang Lancar ${rp(utB)}, Penjualan ${rp(salesB)}, Laba Bersih ${rp(labaB)}.\n\nKesimpulan evaluasi Current Ratio (likuiditas) dan Net Profit Margin (profitabilitas) kedua UMKM yang paling tepat adalah…`,
        correct: `${biz} lebih likuid (Current Ratio 200% vs 120%), sedangkan ${dag} lebih efisien mencetak margin laba per rupiah penjualan (NPM 25% vs 15%)`,
        distractors: [
          `${dag} lebih likuid karena rasio lancarnya 120% lebih mendekati 100% dan tidak ada kas menganggur`,
          `${biz} unggul di kedua rasio karena nominal aset lancar dan penjualannya lebih besar`,
          `Net Profit Margin ${biz} adalah 25% sedangkan ${dag} sebesar 15%`,
          `Kedua UMKM mengalami gagal bayar jangka pendek karena Utang Lancar melampaui Laba Bersih`,
        ],
        formulaHint: 'Current Ratio = (Aset Lancar ÷ Utang Lancar) × 100%. Net Profit Margin = (Laba Bersih ÷ Penjualan) × 100%.',
        explanation: `• ${biz}: Current Ratio = (${rp(alA)} ÷ ${rp(utA)}) × 100% = 200%; NPM = (${rp(labaA)} ÷ ${rp(salesA)}) × 100% = 15%.\n• ${dag}: Current Ratio = (${rp(alB)} ÷ ${rp(utB)}) × 100% = 120%; NPM = (${rp(labaB)} ÷ ${rp(salesB)}) × 100% = 25%.\nJadi ${biz} unggul di kemampuan bayar jangka pendek, sementara ${dag} unggul di margin laba bersih.`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode === '12.03.03' || subCode === '12.03.04' || mode === 2) {
      /* PPN PMSE 11% & Literasi 50/30/20 + Real Return vs Inflasi */
      if (subCode === '12.03.04' || qIndex % 2 === 0) {
        const langganan = rint(2, 10, rng) * 100000;
        const ppn = Math.round(langganan * 0.11);
        const total = langganan + ppn;
        return packQuestion({
          type: 'hitungan',
          cognitive: 'C4',
          difficulty: diff,
          stem: `${biz} berlangganan perangkat lunak desain berbasis cloud dari penyedia luar negeri yang telah ditunjuk sebagai pemungut PPN PMSE (Perdagangan Melalui Sistem Elektronik) di Indonesia dengan tarif langganan dasar ${rp(langganan)}/bulan sebelum pajak (tarif PPN 11%).\n\nBerapakah PPN PMSE yang dipungut serta total tagihan bulanan yang dibayar ${biz}, dan apa tujuan kebijakan PPN PMSE tersebut?`,
          correct: `PPN ${rp(ppn)} sehingga total ${rp(total)}; bertujuan menciptakan kesetaraan perlakuan pajak (level playing field) antara pelaku digital asing dan UMKM lokal`,
          distractors: [
            `PPN Rp0 (total ${rp(langganan)}) karena layanan digital luar negeri bebas pajak di Indonesia`,
            `PPN ${rp(Math.round(langganan * 0.05))} sehingga total ${rp(Math.round(langganan * 1.05))}`,
            `PPN ${rp(ppn)} namun dibebankan sebagai pajak penghasilan pribadi pemilik software`,
            `PPN ${rp(Math.round(langganan * 0.22))} sehingga total ${rp(Math.round(langganan * 1.22))}`,
          ],
          formulaHint: 'PPN PMSE = 11% × Dasar Pengenaan Pajak (Harga Langganan). Menciptakan kesetaraan pajak digital domestik & global.',
          explanation: `1) PPN PMSE 11% = 11% × ${rp(langganan)} = ${rp(ppn)}.\n2) Total dibayar = ${rp(langganan)} + ${rp(ppn)} = ${rp(total)}.\n3) Secara kebijakan fiskal, PPN PMSE menutup ketimpangan pajak agar pelaku usaha domestik tidak dirugikan oleh penyedia digital lintas negara.`,
        }, rng, subCode, qIndex, diff);
      }
      const gaji = rint(6, 16, rng) * 1000000;
      const butuh = Math.round(gaji * 0.5);
      const ingin = Math.round(gaji * 0.3);
      const invest = Math.round(gaji * 0.2);
      return packQuestion({
        type: 'hitungan',
        cognitive: 'C4',
        difficulty: diff,
        stem: `${pick(OWNERS, rng)} memperoleh penghasilan bersih ${rp(gaji)}/bulan dan menerapkan kaidah pengelolaan keuangan pribadi 50/30/20 (50% kebutuhan pokok, 30% keinginan, 20% tabungan/investasi). Ia juga menaruh dana investasinya pada reksa dana pasar uang berimbal hasil 6%/tahun saat inflasi 3,5%/tahun.\n\nBerapakah alokasi bulanan tabungan/investasinya serta laju pertumbuhan daya beli riil estimasinya per tahun?`,
        correct: `Alokasi investasi ${rp(invest)}/bulan (kebutuhan ${rp(butuh)}, keinginan ${rp(ingin)}) dengan imbal hasil riil positif ≈ +2,5%/tahun`,
        distractors: [
          `Alokasi investasi ${rp(ingin)}/bulan dengan imbal hasil riil +9,5%/tahun`,
          `Alokasi investasi ${rp(butuh)}/bulan dengan imbal hasil riil −2,5%/tahun`,
          `Alokasi investasi ${rp(invest)}/bulan namun daya beli riil turun karena inflasi 3,5%`,
          `Alokasi kebutuhan ${rp(invest)}/bulan dan investasi ${rp(butuh)}/bulan`,
        ],
        formulaHint: 'Aturan 50/30/20: 20% × Gaji untuk tabungan/investasi. Imbal Hasil Riil ≈ Return Nominal − Inflasi.',
        explanation: `• Kebutuhan (50%) = ${rp(butuh)}; Keinginan (30%) = ${rp(ingin)}; Investasi (20%) = ${rp(invest)}.\n• Pendekatan Fisher untuk imbal hasil riil ≈ 6% − 3,5% = +2,5%/tahun (positif, artinya daya beli berkembang melampaui inflasi).`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode === '12.03.05' || mode === 3) {
      /* BEP UMKM & Crowdfunding */
      const fc = rint(12, 30, rng) * 1000000;
      const p = rint(50, 90, rng) * 1000;
      const avc = p - pick([20000, 25000, 30000], rng);
      const margin = p - avc;
      const bepUnit = Math.round(fc / margin);
      const targetLaba = margin * rint(2, 5, rng) * 100;
      const qTarget = Math.round((fc + targetLaba) / margin);
      return packQuestion({
        type: 'hitungan',
        cognitive: 'C4',
        difficulty: diff,
        stem: `${pick(BIZ_PROD, rng)} menganggarkan biaya tetap bulanan ${rp(fc)}, biaya variabel ${rp(avc)}/unit, dan harga jual ${rp(p)}/unit. Jika manajemen menargetkan laba operasi ${rp(targetLaba)} per bulan, berapa unit BEP dasar dan target volume penjualan yang wajib tercapai?`,
        correct: `BEP dasar = ${fmtNum(bepUnit, 0)} unit; target penjualan = ${fmtNum(qTarget, 0)} unit`,
        distractors: [
          `BEP dasar = ${fmtNum(Math.round(fc / p), 0)} unit; target penjualan = ${fmtNum(bepUnit, 0)} unit`,
          `BEP dasar = ${fmtNum(qTarget, 0)} unit; target penjualan = ${fmtNum(qTarget + 200, 0)} unit`,
          `BEP dasar = ${fmtNum(bepUnit, 0)} unit; target penjualan = ${fmtNum(Math.round(targetLaba / margin), 0)} unit`,
          `BEP dasar = ${fmtNum(Math.round(fc / avc), 0)} unit; target penjualan = ${fmtNum(qTarget, 0)} unit`,
        ],
        formulaHint: 'Margin Kontribusi = P − AVC. BEP Unit = FC ÷ (P − AVC). Q_target = (FC + Target Laba) ÷ (P − AVC).',
        explanation: `1) Margin kontribusi/unit = ${rp(p)} − ${rp(avc)} = ${rp(margin)}.\n2) BEP dasar = ${rp(fc)} ÷ ${rp(margin)} = ${fmtNum(bepUnit, 0)} unit.\n3) Q target laba = (${rp(fc)} + ${rp(targetLaba)}) ÷ ${rp(margin)} = ${fmtNum(qTarget, 0)} unit.`,
      }, rng, subCode, qIndex, diff);
    }

    /* 12.01.03 & 12.03.01: Kasus Pengawasan Fintech BI vs OJK & Kualitas Informasi Akuntansi */
    if (subCode === '12.01.03') {
      return buildKompleksExact(
        `Dalam Sistem Informasi Akuntansi, laporan keuangan ${biz} wajib memenuhi karakteristik kualitatif berikut:`,
        [
          'Relevan: informasi mampu memengaruhi keputusan ekonomi pengguna melalui nilai prediktif atau konfirmatori.',
          'Andal / Representasi Tepat: bebas dari bias menyesatkan dan didukung bukti transaksi autentik.',
          'Dapat Dibandingkan: kebijakan akuntansi diterapkan konsisten antarperiode sehingga tren kinerja bisa dievaluasi.',
          'Eksklusif: hanya boleh disajikan untuk kepentingan pemilik mayoritas dan dirahasiakan dari otoritas pajak.',
        ],
        '(1), (2), dan (3) saja yang benar',
        ['(1) dan (4) saja yang benar', '(2), (3), dan (4) saja yang benar', '(1) dan (2) saja yang benar', 'Semua pernyataan benar'],
        '4 Karakteristik Kualitatif Utama SAK: Relevan, Andal (Faithful Representation), Dapat Dibandingkan, Dapat Dipahami.',
        'Pernyataan (1), (2), dan (3) adalah pilar karakteristik kualitatif standar akuntansi keuangan. Pernyataan (4) salah karena laporan keuangan juga digunakan oleh pihak eksternal (kreditur, investor, pemerintah/pajak).',
        rng, subCode, qIndex, diff
      );
    }

    return packQuestion({
      type: 'kasus',
      cognitive: 'C5',
      difficulty: diff,
      stem: `Perusahaan rintisan teknologi finansial mitra ${biz} di ${pick(CITIES, rng)} (seri evaluasi #${qIndex}) menawarkan dua lini layanan sekaligus: (i) dompet elektronik & gerbang pembayaran QRIS untuk pedagang kuliner, serta (ii) layanan urun dana saham UMKM (Securities Crowdfunding) dan pinjaman daring P2P Lending.\n\nBerdasarkan kerangka regulasi keuangan Indonesia, bagaimana pembagian izin & pengawasan otoritas atas kedua lini bisnis tersebut?`,
      correct: `Lini dompet elektronik & QRIS (sistem pembayaran) diawasi Bank Indonesia, sedangkan Securities Crowdfunding & P2P Lending diawasi Otoritas Jasa Keuangan (OJK)`,
      distractors: [
        `Seluruh layanan fintech baik dompet digital maupun pinjaman daring diawasi tunggal oleh Bank Indonesia`,
        `Dompet elektronik diawasi Kementerian Perdagangan, sementara QRIS dan P2P Lending diawasi LPS`,
        `OJK khusus mengatur standar kode QRIS, sedangkan Bank Indonesia menetapkan bunga pinjaman P2P Lending`,
        `Layanan fintech digital di bawah omzet Rp50 miliar dibebaskan dari pengawasan BI maupun OJK`,
      ],
      formulaHint: 'Fintech Sistem Pembayaran (e-wallet, QRIS, payment gateway) → BI. Fintech Pendanaan/Investasi (P2P Lending, Crowdfunding) → OJK.',
      explanation: 'Bank Indonesia memiliki mandat penuh atas sistem pembayaran (e-money, e-wallet, QRIS, BI-FAST), sementara OJK mengawasi jasa keuangan mikroprudensial termasuk P2P Lending, Securities Crowdfunding, dan investasi pasar modal.',
    }, rng, subCode, qIndex, diff);
  }

  /* =========================================================================
     ENGINE 6: BIAYA PELUANG, PPC, KELANGKAAN & SISTEM EKONOMI (10.01.* / UTBK.01.01)
     ========================================================================= */
  function genOpportunityCostSistem(subCode, qIndex, rng, diff) {
    const owner = OWNERS[(qIndex * 3) % OWNERS.length];
    const city = CITIES[(qIndex * 2) % CITIES.length];
    const mode = (qIndex - 1) % 5;

    if (subCode === '10.01.05' || mode === 3) {
      const country = ['Negara Nordia', 'Negara Meranti', 'Negara Samudra', 'Negara Sentosa', 'Negara Kencana', 'Negara Harmoni'][(qIndex - 1) % 6];
      const sector = ['baja dan energi', 'pangan pokok', 'transportasi rel', 'telekomunikasi dan ritel', 'perkebunan rakyat', 'manufaktur elektronik'][(qIndex - 1) % 6];
      const scenarios = [
        {
          desc: `Pemerintah ${country} menetapkan kuota produksi sektor ${sector} secara terpusat, memiliki seluruh pabrik strategis, serta mematok harga eceran nasional tanpa mekanisme tawar-menawar pasar`,
          right: 'Sistem Ekonomi Komando (Terpusat) — unggul dalam pengendalian inflasi & pemerataan dasar, namun rentan mematikan inovasi dan kreativitas individu',
          wrongs: [
            'Sistem Ekonomi Pasar Bebas (Liberal) — menjamin kebebasan hak milik tanpa campur tangan negara',
            'Sistem Ekonomi Tradisional — bertumpu penuh pada pertukaran barter dan adat istiadat lokal',
            'Sistem Ekonomi Campuran — menyerahkan seluruh BUMN strategis kepada swasta asing',
            'Sistem Ekonomi Pancasila — melarang seluruh bentuk kepemilikan perusahaan negara',
          ],
          hint: 'Ciri khas Ekonomi Komando: perencanaan terpusat oleh negara, kepemilikan faktor produksi dominan oleh negara.',
          exp: 'Pengendalian penuh atas kuota produksi, kepemilikan pabrik, dan harga oleh negara adalah ciri mutlak Sistem Ekonomi Komando/Terpusat.',
        },
        {
          desc: `Di ${country}, UMKM dan swasta bebas bersaing di sektor ritel serta kuliner, namun sektor ${sector} yang menguasai hajat hidup orang banyak dikuasai negara disertai peran aktif koperasi dan regulasi antimonopoli`,
          right: 'Sistem Ekonomi Campuran / Demokrasi Ekonomi — memadukan inisiatif pasar dengan kendali negara atas sektor vital demi kemakmuran rakyat serta mencegah monopoli merugikan',
          wrongs: [
            'Sistem Ekonomi Kapitalis Murni karena swasta diizinkan memiliki ritel dan pabrik kuliner',
            'Sistem Ekonomi Komando Penuh karena adanya BUMN di sektor strategis',
            'Sistem Monopoli Oligarki yang meniadakan peran koperasi rakyat dalam perekonomian',
            'Sistem Ekonomi Tradisional karena masih mempertahankan asas kekeluargaan',
          ],
          hint: 'Ekonomi Campuran / Pancasila menolak free fight liberalism, etatisme, dan pemusatan monopoli.',
          exp: 'Sistem Campuran/Demokrasi Ekonomi mengakui peran swasta, koperasi, dan BUMN secara harmonis seraya menjaga sektor vital dikuasai negara.',
        },
        {
          desc: `Seluruh harga barang di sektor ${sector} pada ${country} murni ditentukan oleh interaksi permintaan dan penawaran tanpa regulasi upah minimum, tanpa BUMN, dan hak milik swasta dijamin penuh oleh hukum`,
          right: 'Sistem Ekonomi Pasar Bebas (Liberal) — memacu efisiensi dan inovasi tinggi, namun rentan menimbulkan ketimpangan pendapatan, monopoli swasta, dan krisis siklikal',
          wrongs: [
            'Sistem Ekonomi Komando karena pemerintah mematok harga keseimbangan pasar',
            'Sistem Ekonomi Tradisional yang hanya memproduksi untuk konsumsi sendiri',
            'Sistem Ekonomi Pancasila yang mengutamakan penguasaan cabang produksi vital oleh negara',
            'Sistem Ekonomi Terpimpin yang menghapus hak kepemilikan pribadi atas modal',
          ],
          hint: 'Pasar Bebas (Laissez-Faire): invisible hand menentukan alokasi, peran pemerintah sangat minimal.',
          exp: 'Penyerahan penuh mekanisme harga & kepemilikan modal kepada swasta tanpa intervensi negara adalah ciri Sistem Ekonomi Pasar/Liberal.',
        },
      ];
      const sc = scenarios[qIndex % scenarios.length];
      return packQuestion({
        type: 'kasus',
        cognitive: 'C5',
        difficulty: diff,
        stem: `Perhatikan gambaran tata kelola ekonomi ${country} (Kasus ${subCode}#${qIndex}):\n"${sc.desc}."\n\nSistem ekonomi apakah yang diterapkan sekaligus evaluasi karakteristik utamanya?`,
        correct: sc.right,
        distractors: sc.wrongs,
        formulaHint: sc.hint,
        explanation: sc.exp,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 0 || subCode === '10.01.01' && mode !== 1 && mode !== 4) {
      /* Biaya Peluang 3 Alternatif + Biaya Eksplisit */
      const gaji1 = rint(42, 65, rng) * 100000;
      const gaji2 = gaji1 - rint(5, 12, rng) * 100000;
      const omzet3 = rint(70, 95, rng) * 100000;
      const biaya3 = omzet3 - (gaji1 - rint(4, 10, rng) * 100000);
      const laba3 = omzet3 - biaya3;
      const kursus = rint(12, 25, rng) * 100000;
      const bestOpp = Math.max(gaji1, gaji2, laba3);
      const totalEkonomi = bestOpp + kursus;
      const askTotal = qIndex % 2 === 0;

      return packQuestion({
        type: 'hitungan',
        cognitive: 'C4',
        difficulty: diff,
        stem: `Lulus dari SMA di ${city}, ${owner} menerima tiga pilihan kegiatan penuh waktu dalam sebulan:\n1) Staf administrasi digital dengan gaji bersih ${rp(gaji1)}/bulan.\n2) Asisten kedai kopi dengan honor ${rp(gaji2)}/bulan.\n3) Berjualan pakaian daring dengan proyeksi omzet ${rp(omzet3)}/bulan dan total biaya bahan serta ongkir ${rp(biaya3)}/bulan.\n\nJika ${owner} menolak ketiganya demi mengikuti pelatihan intensif persiapan PTN dengan membayar biaya kursus ${rp(kursus)}/bulan, berapakah ${askTotal ? 'TOTAL BIAYA EKONOMI (Biaya Eksplisit + Biaya Peluang)' : 'BIAYA PELUANG (Implicit Opportunity Cost)'} yang ditanggung ${owner}?`,
        correct: rp(askTotal ? totalEkonomi : bestOpp),
        distractors: [
          rp(askTotal ? bestOpp : totalEkonomi),
          rp(gaji1 + gaji2 + laba3),
          rp(laba3),
          rp(omzet3 + kursus),
        ],
        formulaHint: 'Biaya Peluang = SATU alternatif terbaik yang dikorbankan (tidak dijumlah semua opsi). Total Biaya Ekonomi = Biaya Eksplisit + Biaya Peluang.',
        explanation: `1) Manfaat bersih tiap alternatif:\n   • Opsi 1 = ${rp(gaji1)}\n   • Opsi 2 = ${rp(gaji2)}\n   • Opsi 3 = ${rp(omzet3)} − ${rp(biaya3)} = ${rp(laba3)}\n2) Alternatif terbaik yang dikorbankan (Biaya Peluang) = ${rp(bestOpp)}.\n3) ${askTotal ? `Total Biaya Ekonomi = Biaya Eksplisit (${rp(kursus)}) + Biaya Peluang (${rp(bestOpp)}) = ${rp(totalEkonomi)}.` : `Maka Biaya Peluang implisit = ${rp(bestOpp)} (bukan dijumlah seluruh opsi dan tidak menambah biaya eksplisit kursus).`}`,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 1 || subCode === 'UTBK.01.01') {
      /* PPC Cekung & MRT */
      const stepQ = 10;
      const yA = rint(100, 140, rng);
      const drop1 = rint(15, 25, rng);
      const drop2 = drop1 + rint(10, 15, rng);
      const drop3 = drop2 + rint(10, 15, rng);
      const yB = yA - drop1;
      const yC = yB - drop2;
      const yD = yC - drop3;
      const mrtBC = (drop2 / stepQ).toFixed(1).replace('.', ',');
      const mrtCD = (drop3 / stepQ).toFixed(1).replace('.', ',');

      return packQuestion({
        type: 'hitungan',
        cognitive: 'C5',
        difficulty: diff,
        stem: `Tabel kombinasi output efisien pada Kurva Kemungkinan Produksi (PPC) sebuah wilayah:\n• Titik A: 0 unit mesin & ${yA} ton pangan\n• Titik B: ${stepQ} unit mesin & ${yB} ton pangan\n• Titik C: ${stepQ * 2} unit mesin & ${yC} ton pangan\n• Titik D: ${stepQ * 3} unit mesin & ${yD} ton pangan\n\nAnalisislah pergeseran dari Titik B → C → D berdasarkan Hukum Biaya Peluang Meningkat!`,
        correct: `Biaya peluang per 1 unit mesin meningkat dari ${mrtBC} ton pangan (B→C) menjadi ${mrtCD} ton pangan (C→D), menandakan kurva PPC cekung ke titik asal`,
        distractors: [
          `Biaya peluang per 1 unit mesin tetap konstan sebesar ${(drop1 / stepQ).toFixed(1).replace('.', ',')} ton pangan di seluruh titik`,
          `Pergeseran dari B ke C menandakan adanya sumber daya menganggur di dalam batas produksi`,
          `Kombinasi ${stepQ} unit mesin dan ${yB - 15} ton pangan mustahil diproduksi dengan teknologi saat ini`,
          `Kurva PPC berbentuk garis lurus karena seluruh sumber daya sama cocoknya untuk mesin maupun pangan`,
        ],
        formulaHint: 'Biaya Peluang Marjinal (MRT) = ΔPangan yang dikorbankan ÷ ΔMesin yang ditambah.',
        explanation: `• B→C (+${stepQ} mesin): mengorbankan ${yB} − ${yC} = ${drop2} ton → ${drop2}/${stepQ} = ${mrtBC} ton/mesin.\n• C→D (+${stepQ} mesin): mengorbankan ${yC} − ${yD} = ${drop3} ton → ${drop3}/${stepQ} = ${mrtCD} ton/mesin.\nKenaikan pengorbanan (${mrtBC} → ${mrtCD}) membuktikan faktor produksi bersifat terspesialisasi (PPC cekung ke titik asal).`,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 2) {
      /* Masalah Pokok Ekonomi Modern & Positif vs Normatif */
      return packQuestion({
        type: 'kasus',
        cognitive: 'C4',
        difficulty: diff,
        stem: `Manajemen ${pick(BIZ_PROD, rng)} di ${city} mengambil dua keputusan strategis: (I) beralih dari tenun manual ke mesin jahit otomatis demi menekan biaya per potong, dan (II) menargetkan pemasaran koleksi khusus pelajar SMA serta mahasiswa.\n\nDalam kerangka Masalah Pokok Ekonomi Modern (Paul Samuelson), keputusan (I) dan (II) masing-masing menjawab persoalan…`,
        correct: `How (bagaimana teknik/metode produksi padat modal vs padat karya) dan For Whom (untuk segmen pasar siapa barang didistribusikan)`,
        distractors: [
          `What (jenis komoditas) dan How (saluran distribusi ritel)`,
          `For Whom (sasaran konsumen) dan What (jumlah produksi harian)`,
          `Produksi dan Konsumsi menurut klasifikasi Masalah Ekonomi Klasik semata`,
          `Skala prioritas konsumen dan penentuan pajak pertambahan nilai`,
        ],
        formulaHint: 'Masalah Modern: What = apa & berapa banyak; How = metode/teknologi produksi; For Whom = segmen sasaran distribusi.',
        explanation: 'Memilih teknologi mesin otomatis vs tenaga kerja manual menjawab pertanyaan HOW (bagaimana cara memproduksi secara efisien), sedangkan menetapkan segmen target pelajar/mahasiswa menjawab FOR WHOM.',
      }, rng, subCode, qIndex, diff);
    }

    const sebabDasar = [
      {
        stmt: `Pernyataan "Kenaikan suku bunga acuan sebesar ${(qIndex % 4 + 1) * 25} bps menurunkan permintaan kredit properti di ${city} sebesar ${(qIndex % 5) + 3}%" merupakan contoh analisis Ekonomi Positif, bukan Ekonomi Normatif.`,
        reason: `Ekonomi Positif menjelaskan hubungan sebab-akibat fakta ekonomi secara objektif yang dapat diuji dengan data empiris, sedangkan Ekonomi Normatif memuat penilaian nilai (seharusnya/sebaiknya).`,
        ansIdx: 0,
        hint: 'Positif = "apa yang terjadi" (objektif & teruji data). Normatif = "apa yang seharusnya terjadi" (opini kebijakan).',
        exp: 'Kedua pernyataan BENAR dan memiliki hubungan sebab-akibat langsung. Kalimat fakta sebab-akibat terukur termasuk Ekonomi Positif.',
      },
      {
        stmt: `Dalam analisis kelangkaan ekonomi di ${city}, air minum kemasan yang tersedia terbatas saat musim kemarau termasuk barang bebas karena berasal dari alam.`,
        reason: `Setiap barang yang memperolehnya membutuhkan pengorbanan ekonomi (biaya pengolahan, distribusi, atau harga beli) tergolong barang ekonomi, bukan barang bebas.`,
        ansIdx: 3,
        hint: 'Barang Ekonomi memerlukan pengorbanan untuk memperolehnya; Barang Bebas tersedia melimpah tanpa pengorbanan.',
        exp: 'PERNYATAAN SALAH (air kemasan adalah barang ekonomi); ALASAN BENAR.',
      },
    ];
    return buildSebabAkibat(sebabDasar[qIndex % sebabDasar.length], rng, subCode, qIndex, diff);
  }

  /* =========================================================================
     ENGINE 7: PERMINTAAN, PENAWARAN, PAJAK, SUBSIDI, SURPLUS & CIRCULAR FLOW
     ========================================================================= */
  function genKeseimbanganPajakSubsidi(subCode, qIndex, rng, diff) {
    const comm = COMMODITIES[(qIndex * 2) % COMMODITIES.length];
    const mode = (qIndex - 1) % 5;

    if (subCode === '10.02.06') {
      /* Circular Flow 2/3/4 Sektor — 100% bervariasi antara analisis panah & neraca arus uang! */
      const flowUpah = rint(400, 900, rng);
      const flowSewa = rint(120, 260, rng);
      const flowBunga = rint(80, 180, rng);
      const flowLaba = rint(150, 320, rng);
      const totPend = flowUpah + flowSewa + flowBunga + flowLaba;
      const pajak = rint(90, 180, rng);
      const ekspor = rint(200, 420, rng);
      const impor = rint(150, 340, rng);

      if (qIndex % 2 === 1) {
        return packQuestion({
          type: 'hitungan',
          cognitive: 'C4',
          difficulty: diff,
          stem: `Diagram Circular Flow 4 Sektor suatu perekonomian mencatat arus pembayaran balas jasa faktor produksi dari RTP ke RTK melalui Pasar Input (dalam miliar rupiah): Upah/Gaji ${flowUpah}, Sewa Tanah ${flowSewa}, Bunga Modal ${flowBunga}, dan Laba Pengusaha ${flowLaba}. Selain itu terdapat aliran pajak ke Pemerintah sebesar ${pajak} serta aliran ekspor ${ekspor} dan impor ${impor} dengan Masyarakat Luar Negeri.\n\nBerapakah total arus pendapatan faktor produksi yang diterima RTK dari Pasar Input sekaligus efek neto perdagangan luar negeri terhadap aliran devisa?`,
          correct: `Total pendapatan faktor RTK = Rp${totPend} miliar dan arus devisa perdagangan neto = ${ekspor - impor >= 0 ? `+Rp${ekspor - impor} miliar (surplus)` : `-Rp${Math.abs(ekspor - impor)} miliar (defisit)`}`,
          distractors: [
            `Total pendapatan faktor RTK = Rp${totPend - pajak} miliar dan arus devisa neto = +Rp${ekspor + impor} miliar`,
            `Total pendapatan faktor RTK = Rp${flowUpah + flowLaba} miliar karena sewa dan bunga masuk Pasar Output`,
            `Total pendapatan faktor RTK = Rp${totPend + pajak} miliar dan arus devisa neto = Rp0`,
            `Total pendapatan faktor RTK = Rp${totPend} miliar dan arus devisa neto = ${impor - ekspor >= 0 ? `+Rp${impor - ekspor}` : `-Rp${Math.abs(impor - ekspor)}`} miliar`,
          ],
          formulaHint: 'Arus uang Pasar Input (RTP → RTK) = Upah + Sewa + Bunga + Laba. Arus devisa neto perdagangan = Ekspor − Impor.',
          explanation: `1) Total balas jasa faktor produksi di Pasar Input = ${flowUpah} + ${flowSewa} + ${flowBunga} + ${flowLaba} = Rp${totPend} miliar.\n2) Arus devisa perdagangan neto = Ekspor (${ekspor}) − Impor (${impor}) = ${ekspor - impor >= 0 ? '+' : ''}${ekspor - impor} miliar rupiah.`,
        }, rng, subCode, qIndex, diff);
      }
      return buildKompleksExact(
        `Perhatikan alur interaksi 4 pelaku ekonomi (RTK, RTP, Pemerintah, dan Masyarakat Luar Negeri) pada skenario diagram Circular Flow #${qIndex} (${pick(CITIES, rng)}):`,
        [
          'RTK menyediakan faktor produksi (tenaga kerja, tanah, modal) di pasar input dan menerima balas jasa berupa upah, sewa, bunga, dan laba dari RTP.',
          'Pembayaran pajak oleh RTK dan RTP kepada Pemerintah merupakan arus uang yang digunakan kembali membiayai barang publik dan subsidi.',
          'Kegiatan ekspor komoditas oleh RTP ke Masyarakat Luar Negeri menghasilkan aliran masuk devisa ke dalam negeri.',
          'Pasar output (pasar barang & jasa) merupakan tempat RTP membeli bahan baku dan menyewa tenaga kerja dari RTK.',
        ],
        '(1), (2), dan (3) saja yang benar',
        ['(1) dan (4) saja yang benar', '(2) dan (4) saja yang benar', '(1) dan (3) saja yang benar', 'Semua pernyataan benar'],
        'Pasar Input = tempat faktor produksi diperjualbelikan (RTK → RTP). Pasar Output = tempat barang & jasa jadi dijual (RTP → RTK).',
        '• (1), (2), dan (3) BENAR sesuai mekanisme Circular Flow 4 sektor.\n• (4) SALAH: Tenaga kerja dan faktor produksi diperdagangkan di Pasar Input, bukan Pasar Output.',
        rng, subCode, qIndex, diff
      );
    }

    if (subCode === '10.02.04' || mode === 3) {
      /* Floor Price (Excess Supply) vs Ceiling Price (Shortage) */
      const b = pick([2, 3], rng);
      const d = pick([2, 4], rng);
      const p0 = rint(15, 30, rng);
      const q0 = rint(40, 80, rng);
      const a = q0 + b * p0; // Qd = a - bP
      const c = d * p0 - q0; // Qs = -c + dP
      const isFloor = qIndex % 2 === 1;
      const deltaP = pick([4, 5, 6], rng);
      const pReg = isFloor ? p0 + deltaP : p0 - deltaP;
      const qdReg = a - b * pReg;
      const qsReg = -c + d * pReg;
      const gap = Math.abs(qsReg - qdReg);

      return packQuestion({
        type: 'hitungan',
        cognitive: 'C5',
        difficulty: diff,
        stem: `Pasar ${comm.name} memiliki fungsi permintaan Qd = ${a} − ${b}P dan penawaran Qs = ${c >= 0 ? `−${c}` : `+${Math.abs(c)}`} + ${d}P (P dalam ribu rupiah/${comm.unit}, Q dalam ${comm.qtyUnit}). Pemerintah menetapkan ${isFloor ? `Harga Dasar (Floor Price) sebesar Rp${pReg}.000/${comm.unit}` : `Harga Eceran Tertinggi (Ceiling Price) sebesar Rp${pReg}.000/${comm.unit}`}.\n\nAnalisislah kondisi ketidakseimbangan pasar yang muncul akibat kebijakan harga tersebut!`,
        correct: isFloor
          ? `Terjadi kelebihan penawaran (Excess Supply / Surplus) sebesar ${gap} ${comm.qtyUnit} (Qs = ${qsReg} > Qd = ${qdReg}, karena Floor Price di atas P* = Rp${p0}.000)`
          : `Terjadi kelebihan permintaan (Excess Demand / Shortage) sebesar ${gap} ${comm.qtyUnit} (Qd = ${qdReg} > Qs = ${qsReg}, karena Ceiling Price di bawah P* = Rp${p0}.000)`,
        distractors: [
          isFloor
            ? `Terjadi kelangkaan (Shortage) sebesar ${gap} ${comm.qtyUnit} karena konsumen memborong barang`
            : `Terjadi kelebihan penawaran (Surplus) sebesar ${gap} ${comm.qtyUnit} karena produsen menaikkan produksi`,
          `Pasar tetap berada pada titik keseimbangan Q* = ${q0} ${comm.qtyUnit} tanpa kelebihan maupun kekurangan`,
          `Selisih ketidakseimbangan yang terjadi hanya sebesar ${Math.round(gap / 2)} ${comm.qtyUnit}`,
          `Kebijakan tidak efektif sama sekali karena ${isFloor ? 'Floor Price berada di bawah harga pasar' : 'Ceiling Price berada di atas harga pasar'}`,
        ],
        formulaHint: 'Floor Price efektif jika P_floor > P* → Excess Supply (Qs − Qd). Ceiling Price efektif jika P_ceil < P* → Excess Demand (Qd − Qs).',
        explanation: `1) Keseimbangan awal: ${a} − ${b}P = ${-c} + ${d}P → ${b + d}P = ${a + c} → P* = ${p0} (Rp${p0}.000), Q* = ${q0}.\n2) Substitusi P_reg = ${pReg}:\n   • Qd = ${a} − ${b}(${pReg}) = ${qdReg}\n   • Qs = ${-c} + ${d}(${pReg}) = ${qsReg}\n3) ${isFloor ? `Karena P_floor (${pReg}) > P* (${p0}), timbul Excess Supply = Qs − Qd = ${qsReg} − ${qdReg} = ${gap} ${comm.qtyUnit}.` : `Karena P_ceil (${pReg}) < P* (${p0}), timbul Excess Demand (Shortage) = Qd − Qs = ${qdReg} − ${qsReg} = ${gap} ${comm.qtyUnit}.`}`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode === '10.02.03' || mode === 2) {
      /* Surplus Konsumen (CS) & Surplus Produsen (PS) exact */
      const kD = pick([1, 2], rng);
      const kS = pick([1, 2], rng);
      const qStar = rint(10, 25, rng) * 2; // genap agar 1/2 * Q bulat!
      const pMin = rint(10, 20, rng);
      const pStar = pMin + kS * qStar;
      const pMax = pStar + kD * qStar;
      const cs = 0.5 * qStar * (pMax - pStar);
      const ps = 0.5 * qStar * (pStar - pMin);

      return packQuestion({
        type: 'hitungan',
        cognitive: 'C5',
        difficulty: diff,
        stem: `Pada pasar ${comm.name}, kurva permintaan berbunyi P = ${pMax} − ${kD === 1 ? '' : kD}Q dan kurva penawaran P = ${pMin} + ${kS === 1 ? '' : kS}Q (P dalam ribu rupiah).\n\nHitunglah titik keseimbangan (Q*, P*), Surplus Konsumen (CS), dan Surplus Produsen (PS)!`,
        correct: `Q* = ${qStar}, P* = ${pStar}; CS = ${rp(cs * 1000)} dan PS = ${rp(ps * 1000)}`,
        distractors: [
          `Q* = ${qStar}, P* = ${pStar}; CS = ${rp(ps * 1000)} dan PS = ${rp(cs * 1000)}`,
          `Q* = ${qStar}, P* = ${pStar}; CS = ${rp(cs * 2000)} dan PS = ${rp(ps * 2000)}`,
          `Q* = ${qStar + 4}, P* = ${pStar - 4}; CS = ${rp(cs * 1000)} dan PS = ${rp(ps * 1000)}`,
          `Q* = ${qStar}, P* = ${pStar}; CS = ${rp((cs + ps) * 1000)} dan PS = Rp0`,
        ],
        formulaHint: 'CS = ½ × Q* × (P_max − P*); PS = ½ × Q* × (P* − P_min).',
        explanation: `1) Ekuilibrium: ${pMax} − ${kD}Q = ${pMin} + ${kS}Q → ${kD + kS}Q = ${pMax - pMin} → Q* = ${qStar}, P* = ${pStar}.\n2) CS = ½ × ${qStar} × (${pMax} − ${pStar}) = ${cs} → ${rp(cs * 1000)}.\n3) PS = ½ × ${qStar} × (${pStar} − ${pMin}) = ${ps} → ${rp(ps * 1000)}.`,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 1) {
      /* Subsidi s pada penawaran -> Ps, Qs, Subsidi Konsumen, Total Anggaran */
      const kD = 1;
      const kS = 2;
      const q0 = rint(14, 30, rng);
      const pMin = rint(10, 22, rng);
      const p0 = pMin + kS * q0;
      const pMax = p0 + kD * q0;
      const s = pick([6, 9, 12], rng); // habis dibagi (kD+kS)=3!
      const qSub = q0 + s / (kD + kS);
      const pSub = pMax - kD * qSub;
      const totalSub = s * qSub;
      const subKons = p0 - pSub;

      return packQuestion({
        type: 'hitungan',
        cognitive: 'C5',
        difficulty: diff,
        stem: `Diketahui pasar ${comm.name} memiliki fungsi permintaan P = ${pMax} − Q dan penawaran P = ${pMin} + 2Q. Pemerintah memberikan subsidi spesifik sebesar s = ${s} per unit kepada produsen untuk menekan harga jual.\n\nTentukan harga keseimbangan sesudah subsidi (Ps), kuantitas sesudah subsidi (Qs), dan total anggaran subsidi yang dikeluarkan pemerintah!`,
        correct: `Ps = ${pSub} (turun ${subKons} dari ${p0}), Qs = ${qSub} unit, dan total subsidi pemerintah = ${totalSub}`,
        distractors: [
          `Ps = ${p0 - s} (turun penuh ${s}), Qs = ${q0 + s} unit, dan total subsidi = ${s * (q0 + s)}`,
          `Ps = ${p0 + subKons}, Qs = ${q0 - s / 3} unit, dan total subsidi = ${s * (q0 - s / 3)}`,
          `Ps = ${pSub}, Qs = ${q0} unit, dan total subsidi = ${s * q0}`,
          `Ps = ${pSub - 2}, Qs = ${qSub + 2} unit, dan total subsidi = ${s * (qSub + 2)}`,
        ],
        formulaHint: 'Subsidi s menggeser kurva penawaran ke kanan bawah: Ps\' = a + bQ − s.',
        explanation: `1) Sebelum subsidi: ${pMax} − Q = ${pMin} + 2Q → 3Q = ${pMax - pMin} → Q0 = ${q0}, P0 = ${p0}.\n2) Setelah subsidi s = ${s}: Ps' = ${pMin} + 2Q − ${s} = ${pMin - s} + 2Q.\n3) Ekuilibrium baru: ${pMax} − Q = ${pMin - s} + 2Q → 3Q = ${pMax - pMin + s} → Qs = ${qSub}; Ps = ${pMax} − ${qSub} = ${pSub}.\n4) Subsidi dinikmati konsumen = ${p0} − ${pSub} = ${subKons}/unit; Total anggaran = ${s} × ${qSub} = ${totalSub}.`,
      }, rng, subCode, qIndex, diff);
    }

    /* Pajak Spesifik t + Beban Konsumen + Total Pajak + DWL */
    const b = 2;
    const d = 4;
    const p0 = rint(18, 36, rng);
    const q0 = rint(45, 90, rng);
    const a = q0 + b * p0;
    const c = d * p0 - q0;
    const t = pick([3, 6, 9], rng); // habis dibagi (b+d)=6 dengan d=4 -> dP = 4t/6 = 2t/3 bulat!
    const deltaP = (d * t) / (b + d);
    const pt = p0 + deltaP;
    const qt = a - b * pt;
    const totalTax = t * qt;
    const dwl = 0.5 * (q0 - qt) * t;
    const askDwl = subCode === 'UTBK.01.02' || mode === 4;

    return packQuestion({
      type: 'hitungan',
      cognitive: askDwl ? 'C6' : 'C4',
      difficulty: 'ekstrem',
      stem: `Pasar ${comm.name} dicerminkan oleh fungsi Qd = ${a} − ${b}P dan Qs = ${c >= 0 ? `−${c}` : `+${Math.abs(c)}`} + ${d}P. Pemerintah mengenakan pajak spesifik sebesar t = ${t} per unit kepada produsen.\n\n${askDwl ? 'Hitunglah harga & kuantitas setelah pajak (Pt, Qt) sekaligus besar kerugian efisiensi (Deadweight Loss / DWL) akibat pajak tersebut!' : 'Hitunglah harga setelah pajak (Pt), kuantitas setelah pajak (Qt), beban pajak konsumen per unit, dan total penerimaan pajak negara!'}`,
      correct: askDwl
        ? `Pt = ${pt}, Qt = ${qt}, dan Deadweight Loss (DWL) = ${fmtNum(dwl)}`
        : `Pt = ${pt}, Qt = ${qt}, beban konsumen = ${deltaP}/unit, dan total pajak = ${totalTax}`,
      distractors: askDwl
        ? [
            `Pt = ${pt}, Qt = ${qt}, dan Deadweight Loss (DWL) = ${fmtNum(dwl * 2)}`,
            `Pt = ${p0 + t}, Qt = ${q0 - b * t}, dan Deadweight Loss (DWL) = ${fmtNum(totalTax)}`,
            `Pt = ${pt}, Qt = ${q0}, dan Deadweight Loss (DWL) = 0`,
            `Pt = ${p0 + (t - deltaP)}, Qt = ${qt + 2}, dan Deadweight Loss (DWL) = ${fmtNum(dwl / 2)}`,
          ]
        : [
            `Pt = ${p0 + t}, Qt = ${q0 - b * t}, beban konsumen = ${t}/unit, dan total pajak = ${t * (q0 - b * t)}`,
            `Pt = ${p0 + (t - deltaP)}, Qt = ${qt + 4}, beban konsumen = ${t - deltaP}/unit, dan total pajak = ${t * (qt + 4)}`,
            `Pt = ${pt}, Qt = ${q0}, beban konsumen = ${deltaP}/unit, dan total pajak = ${t * q0}`,
            `Pt = ${p0}, Qt = ${qt}, beban konsumen = 0/unit, dan total pajak = ${totalTax}`,
          ],
      formulaHint: 'Pajak t pada penawaran: Qs\' = −c + d(P − t). Beban konsumen = Pt − P0. DWL = ½ × (Q0 − Qt) × t.',
      explanation: `1) Sebelum pajak: ${a} − ${b}P = ${-c} + ${d}P → ${b + d}P = ${a + c} → P0 = ${p0}, Q0 = ${q0}.\n2) Setelah pajak t = ${t}: Qs' = ${-c} + ${d}(P − ${t}) = ${-c - d * t} + ${d}P.\n3) Ekuilibrium baru: ${a} − ${b}P = ${-c - d * t} + ${d}P → Pt = ${pt}, Qt = ${a} − ${b}(${pt}) = ${qt}.\n4) Beban konsumen = ${pt} − ${p0} = ${deltaP}/unit; Beban produsen = ${t - deltaP}/unit; Total pajak = ${t} × ${qt} = ${totalTax}.\n5) Deadweight Loss (DWL) = ½ × (${q0} − ${qt}) × ${t} = ${fmtNum(dwl)}.`,
    }, rng, subCode, qIndex, diff);
  }

  /* =========================================================================
     ENGINE 8: ELASTISITAS HARGA, SILANG, PENDAPATAN & TOTAL REVENUE (10.02.02)
     ========================================================================= */
  function genElastisitas(subCode, qIndex, rng, diff) {
    const mode = (qIndex - 1) % 4;
    if (mode === 0) {
      /* Point Elasticity & Aturan Total Revenue (TR) */
      const slope = pick([2, 4, 5], rng);
      const pMax = pick([100, 120, 150], rng);
      const a = slope * pMax; // Qd = a - slope*P
      const isInelastic = qIndex % 2 === 1;
      const pCur = isInelastic ? Math.round(pMax * 0.25) : Math.round(pMax * 0.75);
      const qCur = a - slope * pCur;
      const edAbs = (slope * pCur) / qCur; // 1/3 atau 3!
      const edStr = fmtNum(edAbs, 2);

      return packQuestion({
        type: 'hitungan',
        cognitive: 'C5',
        difficulty: 'ekstrem',
        stem: `Fungsi permintaan tiket wahana edukasi di ${pick(CITIES, rng)} adalah Qd = ${a} − ${slope}P (P dalam ribu rupiah). Saat ini pengelola menjual tiket pada harga Rp${pCur}.000 (P = ${pCur}).\n\nHitunglah koefisien elastisitas titik (|Ed|) saat ini dan tentukan strategi harga terbaik untuk MENINGKATKAN Total Penerimaan (TR)!`,
        correct: isInelastic
          ? `|Ed| = ${edStr} (Inelastis) → pengelola sebaiknya MENAIKKAN harga karena persentase kenaikan harga lebih besar daripada penurunan jumlah pengunjung`
          : `|Ed| = ${edStr} (Elastis) → pengelola sebaiknya MENURUNKAN harga karena lonjakan persentase jumlah pengunjung jauh melampaui penurunan harga`,
        distractors: [
          isInelastic
            ? `|Ed| = ${edStr} (Inelastis) → turunkan harga agar penerimaan melonjak`
            : `|Ed| = ${edStr} (Elastis) → naikkan harga setinggi mungkin agar TR meningkat`,
          `|Ed| = 1,00 (Uniter) → TR sudah berada pada titik maksimum di P = ${pCur}`,
          `|Ed| = ${fmtNum(1 / edAbs, 2)} → menaikkan maupun menurunkan harga tidak mengubah TR`,
          `|Ed| = 0 (Inelastis Sempurna) → pengunjung tetap ${qCur} pada semua tingkat harga`,
        ],
        formulaHint: 'Ed = (dQ/dP) × (P/Q). |Ed| < 1 (Inelastis) → Naikkan P agar TR naik. |Ed| > 1 (Elastis) → Turunkan P agar TR naik.',
        explanation: `1) Saat P = ${pCur}: Q = ${a} − ${slope}(${pCur}) = ${qCur}.\n2) Ed = (−${slope}) × (${pCur} / ${qCur}) = −${edStr} → |Ed| = ${edStr}.\n3) Karena ${isInelastic ? '|Ed| < 1 (Inelastis), kenaikan harga akan meningkatkan TR (TR maksimum tercapai pada P = ' + pMax / 2 + ')' : '|Ed| > 1 (Elastis), penurunan harga akan memperbesar volume penjualan secara proporsional lebih tinggi sehingga TR meningkat'}.`,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 1) {
      /* Elastisitas Silang (Komplementer vs Substitusi) */
      const p1 = 20000;
      const pctP = pick([20, 25], rng);
      const p2 = p1 * (1 + pctP / 100);
      const q1 = 400;
      const isComp = qIndex % 2 === 1;
      const pctQ = isComp ? -pick([10, 15, 20], rng) : pick([15, 20, 30], rng);
      const q2 = Math.round(q1 * (1 + pctQ / 100));
      const ec = pctQ / pctP;
      const ecStr = (ec > 0 ? '+' : '−') + fmtNum(Math.abs(ec), 2);
      const pair = isComp ? ['kopi bubuk', 'gula aren cair'] : ['tiket kereta cepat', 'tiket pesawat rute sama'];

      return packQuestion({
        type: 'hitungan',
        cognitive: 'C4',
        difficulty: diff,
        stem: `Ketika harga ${pair[0]} naik dari ${rp(p1)} menjadi ${rp(p2)}, jumlah permintaan ${pair[1]} (yang harganya tetap) berubah dari ${q1} unit menjadi ${q2} unit per minggu.\n\nHitunglah koefisien Elastisitas Silang (Ec) dan klasifikasikan hubungan kedua barang tersebut!`,
        correct: `Ec = ${ecStr}; keduanya merupakan barang ${isComp ? 'komplementer (saling melengkapi)' : 'substitusi (saling menggantikan)'}`,
        distractors: [
          `Ec = ${(ec > 0 ? '−' : '+') + fmtNum(Math.abs(ec), 2)}; keduanya barang ${isComp ? 'substitusi' : 'komplementer'}`,
          `Ec = ${fmtNum(Math.abs(pctP / pctQ), 2)}; keduanya barang inferior`,
          `Ec = 0,00; kedua barang bersifat independen (netral)`,
          `Ec = ${ecStr}; menandakan elastisitas pendapatan negatif`,
        ],
        formulaHint: 'Ec = %ΔQx ÷ %ΔPy. Ec < 0 → Komplementer; Ec > 0 → Substitusi.',
        explanation: `1) %ΔPy = (${rp(p2)} − ${rp(p1)}) ÷ ${rp(p1)} = +${pctP}%.\n2) %ΔQx = (${q2} − ${q1}) ÷ ${q1} = ${pctQ > 0 ? '+' : ''}${pctQ}%.\n3) Ec = (${pctQ}%) ÷ (+${pctP}%) = ${ecStr}.\n4) Karena tanda ${isComp ? 'negatif (< 0), kedua barang saling melengkapi (komplementer)' : 'positif (> 0), konsumen beralih ke barang pengganti (substitusi)'}.`,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 2) {
      /* Elastisitas Pendapatan (Inferior vs Pokok vs Mewah) */
      const pctI = pick([20, 25], rng);
      const pctInf = -pick([5, 10], rng);
      const pctLux = pick([30, 35, 40], rng);
      const eyInf = (pctInf / pctI).toFixed(2).replace('.', ',');
      const eyLux = (pctLux / pctI).toFixed(2).replace('.', ',');
      return packQuestion({
        type: 'kasus',
        cognitive: 'C4',
        difficulty: diff,
        stem: `Survei rumah tangga di ${pick(CITIES, rng)} mencatat bahwa kenaikan rata-rata pendapatan bersih sebesar ${pctI}% menyebabkan konsumsi beras curah kualitas rendah turun ${Math.abs(pctInf)}%, sedangkan permintaan paket liburan keluarga naik ${pctLux}%.\n\nBerdasarkan Elastisitas Pendapatan (Ey), klasifikasi paling tepat kedua komoditas tersebut adalah…`,
        correct: `Beras curah rendah = barang inferior (Ey = ${eyInf} < 0); paket liburan = barang mewah/superior (Ey = +${eyLux} > 1)`,
        distractors: [
          `Keduanya merupakan barang normal kebutuhan pokok karena sama-sama responsif terhadap pendapatan`,
          `Beras curah rendah = barang komplementer; paket liburan = barang substitusi`,
          `Beras curah rendah = barang Giffen (Ey > 1); paket liburan = barang inelastis (0 < Ey < 1)`,
          `Paket liburan memiliki Ey = +${(pctI / pctLux).toFixed(2).replace('.', ',')} sehingga tergolong kebutuhan primer`,
        ],
        formulaHint: 'Ey = %ΔQ ÷ %ΔI. Ey < 0 (Inferior), 0 < Ey < 1 (Normal/Pokok), Ey > 1 (Mewah/Superior).',
        explanation: `• Beras curah: Ey = ${pctInf}% ÷ ${pctI}% = ${eyInf} (< 0 → Barang Inferior).\n• Paket liburan: Ey = +${pctLux}% ÷ ${pctI}% = +${eyLux} (> 1 → Barang Superior/Mewah).`,
      }, rng, subCode, qIndex, diff);
    }

    const sebabElast = [
      { stmt: `Obat insulin bagi penderita diabetes di rumah sakit ${pick(CITIES, rng)} (studi #${qIndex}) memiliki kurva permintaan yang jauh lebih inelastis dibandingkan tiket bioskop akhir pekan.`, reason: `Barang yang tidak memiliki substitusi dekat dan bersifat kebutuhan vital sehari-hari menyebabkan konsumen tetap membelinya meskipun harganya naik signifikan.`, ansIdx: 0, hint: 'Penentu elastisitas: ketersediaan substitusi dekat, tingkat urgensi kebutuhan, proporsi pendapatan, dan rentang waktu.', exp: 'Kedua pernyataan BENAR dan berhubungan sebab-akibat langsung. Tidak adanya substitusi dekat serta urgensi medis membuat permintaan insulin sangat inelastis (|Ed| mendekati 0).' },
      { stmt: `Dalam rentang waktu jangka panjang (kasus #${qIndex}), elastisitas permintaan BBM cenderung lebih elastis dibandingkan dalam jangka sangat pendek.`, reason: `Dalam jangka panjang konsumen memiliki waktu lebih luas untuk mencari alternatif transportasi publik atau beralih ke kendaraan listrik.`, ansIdx: 0, hint: 'Semakin panjang horizon waktu penyesuaian, semakin elastis kurva permintaan maupun penawaran.', exp: 'Kedua pernyataan BENAR dan berhubungan sebab-akibat langsung.' },
    ];
    return buildSebabAkibat(sebabElast[qIndex % sebabElast.length], rng, subCode, qIndex, diff);
  }

  /* =========================================================================
     ENGINE 9: BIAYA PRODUKSI, MR=MC (PPS vs MONOPOLI), KONSUMEN & PRODUSEN
     ========================================================================= */
  function genBiayaPasarKonsumenProdusen(subCode, qIndex, rng, diff) {
    const prod = BIZ_PROD[(qIndex * 2) % BIZ_PROD.length];
    const mode = (qIndex - 1) % 5;

    if (subCode === '10.03.03' || subCode === 'UTBK.01.03' || mode === 3) {
      /* Keseimbangan Konsumen Kardinal (MUx/Px = MUy/Py) atau Budget Line */
      const px = pick([10000, 15000, 20000], rng);
      const py = pick([20000, 30000, 40000], rng);
      const budget = px * rint(4, 6, rng) + py * rint(2, 4, rng);
      const maxX = Math.floor(budget / px);
      const maxY = (budget / py).toFixed(1).replace('.0', '').replace('.', ',');
      const muX = pick([30, 45, 60], rng);
      const muY = Math.round((muX / px) * py);
      const muYWrong = muY + 20;

      return packQuestion({
        type: 'hitungan',
        cognitive: 'C5',
        difficulty: 'ekstrem',
        stem: `Seorang konsumen memiliki anggaran ${rp(budget)} untuk membeli barang X (harga ${rp(px)}/unit) dan barang Y (harga ${rp(py)}/unit). Pada kombinasi konsumsinya saat ini, utilitas marjinal barang X adalah MUx = ${muX} dan barang Y adalah MUy = ${muYWrong}.\n\nBerdasarkan Hukum Gossen II (syarat keseimbangan konsumen MUx/Px = MUy/Py), tindakan rasional apakah yang harus diambil konsumen agar utilitas totalnya meningkat?`,
        correct: `Menambah pembelian barang Y dan mengurangi pembelian barang X karena utilitas per rupiah Y (${fmtNum(muYWrong / (py / 1000), 2)}) lebih tinggi daripada X (${fmtNum(muX / (px / 1000), 2)})`,
        distractors: [
          `Menambah pembelian barang X dan mengurangi barang Y karena harga X lebih murah dari Y`,
          `Mempertahankan kombinasi saat ini karena kedua nilai MU bernilai positif`,
          `Membelanjakan seluruh anggaran ${rp(budget)} hanya untuk membeli ${maxX} unit barang X`,
          `Menurunkan konsumsi kedua barang sekaligus sampai MUx = MUy = 0`,
        ],
        formulaHint: 'Keseimbangan konsumen: MUx/Px = MUy/Py. Jika MUy/Py > MUx/Px, alihkan belanja ke barang Y sampai rasio seimbang.',
        explanation: `1) Rasio utilitas per Rp1.000 untuk X = ${muX} ÷ ${px / 1000} = ${fmtNum(muX / (px / 1000), 2)}.\n2) Rasio utilitas per Rp1.000 untuk Y = ${muYWrong} ÷ ${py / 1000} = ${fmtNum(muYWrong / (py / 1000), 2)} (keseimbangan baru tercapai jika MUy turun ke ${muY}).\n3) Karena MUy/Py > MUx/Px, tambahan kepuasan per rupiah lebih besar di Y → konsumen wajib menambah Y dan mengurangi X (titik potong Budget Line di sumbu X = ${maxX}, sumbu Y = ${maxY}).`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode === '10.03.05' || mode === 4) {
      /* Tabel TP, AP, MP parametrik + Tahap Produksi I, II, III */
      if (qIndex % 2 === 1) {
        const base = rint(10, 22, rng);
        const tp1 = base;
        const tp2 = tp1 + base + 8;
        const tp3 = tp2 + base + 14;
        const tp4 = tp3 + base + 4; // LDR mulai bekerja di L=4!
        const tp5 = tp4 - 4;        // MP negatif di L=5 (Tahap III)!
        const mp3 = tp3 - tp2;
        const mp4 = tp4 - tp3;
        const mp5 = tp5 - tp4;
        return packQuestion({
          type: 'hitungan',
          cognitive: 'C5',
          difficulty: 'ekstrem',
          stem: `Tabel produksi jangka pendek ${prod} dengan mesin tetap dan tambahan tenaga kerja (L):\n• L = 1 → TP = ${tp1} unit\n• L = 2 → TP = ${tp2} unit\n• L = 3 → TP = ${tp3} unit\n• L = 4 → TP = ${tp4} unit\n• L = 5 → TP = ${tp5} unit\n\nPada tenaga kerja ke berapakah Hukum Tambahan Hasil yang Semakin Berkurang (Law of Diminishing Returns) MULAI berlaku, dan berapa Produksi Marjinal (MP) pada L = 4 dan L = 5?`,
          correct: `Mulai berlaku pada L = 4 (MP turun dari puncak ${mp3} ke ${mp4}), lalu pada L = 5 masuk Tahap III dengan MP = ${mp5} (negatif)`,
          distractors: [
            `Mulai berlaku sejak L = 2 dengan MP = ${tp2 - tp1} dan pada L = 5 MP = +4`,
            `Mulai berlaku pada L = 5 karena pada L = 4 Produksi Total masih naik`,
            `Tidak pernah terjadi diminishing returns karena TP pada L = 4 (${tp4}) tertinggi`,
            `Tahap produksi rasional berada pada L = 5 dengan MP = ${mp5}`,
          ],
          formulaHint: 'MP_n = TP_n − TP_(n-1). Law of Diminishing Returns mulai bekerja tepat saat MP turun setelah melewati puncaknya.',
          explanation: `• MP(1)=${tp1}; MP(2)=${tp2 - tp1}; MP(3)=${mp3} (puncak MP); MP(4)=${tp4}−${tp3}=${mp4} (mulai turun → LDR bekerja di L=4); MP(5)=${tp5}−${tp4}=${mp5} (negatif → Tahap III tidak efisien).`,
        }, rng, subCode, qIndex, diff);
      }
      return buildKompleksExact(
        `Perhatikan perilaku kurva Produksi Total (TP), Produksi Rata-Rata (AP), dan Produksi Marjinal (MP) jangka pendek pada ${prod} (analisis #${qIndex}):`,
        [
          'Tahap II (daerah produksi rasional) dimulai ketika AP mencapai titik maksimum (memotong MP) dan berakhir saat MP = 0 (TP maksimum).',
          'Hukum Tambahan Hasil yang Semakin Berkurang (Law of Diminishing Returns) mulai bekerja sejak kurva MP mencapai titik puncaknya lalu mulai menurun.',
          'Pada Tahap III, nilai MP bernilai negatif sehingga menambah tenaga kerja baru justru menurunkan Produksi Total (TP).',
          'Produsen rasional akan selalu beroperasi pada Tahap III karena jumlah tenaga kerjanya paling banyak.',
        ],
        '(1), (2), dan (3) saja yang benar',
        ['(1) dan (4) saja yang benar', '(2) dan (4) saja yang benar', '(1) dan (3) saja yang benar', 'Semua pernyataan benar'],
        'Tahap rasional produksi adalah Tahap II (MP positif & menurun, di antara AP maksimum dan MP = 0).',
        '• (1), (2), dan (3) BENAR sesuai teori produksi jangka pendek.\n• (4) SALAH: Tahap III tidak rasional karena MP < 0 (tambahan pekerja justru menurunkan output total).',
        rng, subCode, qIndex, diff
      );
    }

    if (mode === 0 || subCode === '10.03.01') {
      /* MR = MC pada Monopoli vs Persaingan Sempurna */
      const isMono = (qIndex % 2 === 0);
      if (!isMono) {
        const a = pick([1, 2], rng);
        const b = pick([10, 20], rng);
        const fc = rint(1, 3, rng) * 100;
        const qStar = rint(10, 20, rng);
        const p = 2 * a * qStar + b; // P = MC(qStar) = 2aQ + b
        const tr = p * qStar;
        const tc = a * qStar * qStar + b * qStar + fc;
        const profit = tr - tc;
        return packQuestion({
          type: 'hitungan',
          cognitive: 'C5',
          difficulty: 'ekstrem',
          stem: `${prod} beroperasi di Pasar Persaingan Sempurna dengan fungsi biaya total TC = ${a === 1 ? '' : a}Q² + ${b}Q + ${fc} (dalam ribuan rupiah). Harga pasar yang terbentuk adalah P = ${p} (Rp${p}.000/unit).\n\nHitunglah output optimal Q* untuk meraih laba maksimum dan besarnya laba bersih maksimum tersebut!`,
          correct: `Q* = ${qStar} unit dengan laba maksimum ${rp(profit * 1000)}`,
          distractors: [
            `Q* = ${qStar + 5} unit dengan laba maksimum ${rp((profit + 150) * 1000)}`,
            `Q* = ${qStar - 4} unit dengan laba maksimum ${rp((profit - 80) * 1000)}`,
            `Q* = ${qStar} unit pada kondisi impas (laba Rp0)`,
            `Q* = ${qStar * 2} unit dengan laba maksimum ${rp(tr * 1000)}`,
          ],
          formulaHint: 'Pasar Persaingan Sempurna: P = MR. Laba maksimum saat MR = MC (MC = dTC/dQ). Laba = TR − TC.',
          explanation: `1) Turunkan TC untuk mendapat MC = ${2 * a}Q + ${b}.\n2) Syarat laba maksimum PPS (P = MC): ${p} = ${2 * a}Q + ${b} → ${2 * a}Q = ${p - b} → Q* = ${qStar} unit.\n3) TR = ${p} × ${qStar} = ${tr}; TC = ${a}(${qStar}²) + ${b}(${qStar}) + ${fc} = ${tc}.\n4) Laba maksimum = ${tr} − ${tc} = ${profit} (${rp(profit * 1000)}).`,
        }, rng, subCode, qIndex, diff);
      }
      /* Monopoli: P = A - Q, TC = Q² + bQ + fc -> MR = A - 2Q = MC = 2Q + b -> 4Q = A - b */
      const b = pick([12, 20, 24], rng);
      const qStar = rint(15, 30, rng);
      const A = 4 * qStar + b;
      const fc = rint(100, 250, rng);
      const pMono = A - qStar;
      const tr = pMono * qStar;
      const tc = qStar * qStar + b * qStar + fc;
      const profit = tr - tc;
      return packQuestion({
        type: 'hitungan',
        cognitive: 'C6',
        difficulty: 'ekstrem',
        stem: `Sebuah perusahaan monopoli menghadapi kurva permintaan pasar P = ${A} − Q dan fungsi biaya total TC = Q² + ${b}Q + ${fc}.\n\nTentukan kuantitas (Q*), harga jual monopoli (P*), dan laba maksimum perusahaan tersebut!`,
        correct: `Q* = ${qStar} unit, P* = ${pMono}, dan Laba Maksimum = ${fmtNum(profit, 0)}`,
        distractors: [
          `Q* = ${qStar} unit, P* = ${2 * qStar + b} (diambil langsung dari titik potong MR=MC)`,
          `Q* = ${qStar * 2} unit, P* = ${A - qStar * 2}, dan Laba Maksimum = ${fmtNum(profit - 200, 0)}`,
          `Q* = ${qStar + 5} unit, P* = ${pMono - 5}, dan Laba Maksimum = ${fmtNum(profit + 120, 0)}`,
          `Q* = ${qStar} unit, P* = ${pMono}, dan Laba Maksimum = ${fmtNum(tr, 0)}`,
        ],
        formulaHint: 'Monopoli: TR = (A − Q)Q → MR = A − 2Q. Setarakan MR = MC untuk Q*, lalu masukkan Q* ke kurva Permintaan P!',
        explanation: `1) TR = ${A}Q − Q² → MR = ${A} − 2Q; MC = 2Q + ${b}.\n2) MR = MC: ${A} − 2Q = 2Q + ${b} → 4Q = ${A - b} → Q* = ${qStar}.\n3) Harga dibaca pada kurva D (bukan di nilai MC = ${2 * qStar + b}!): P* = ${A} − ${qStar} = ${pMono}.\n4) TR = ${pMono} × ${qStar} = ${tr}; TC = ${qStar}² + ${b}(${qStar}) + ${fc} = ${tc} → Laba = ${profit}.`,
      }, rng, subCode, qIndex, diff);
    }

    if (mode === 1 || subCode === '10.03.02') {
      const fc = rint(10, 24, rng) * 1000000;
      const avc = rint(25, 45, rng) * 1000;
      const cm = pick([15000, 20000, 25000, 30000], rng);
      const p = avc + cm;
      const bepU = Math.round(fc / cm);
      const bepRp = bepU * p;
      return packQuestion({
        type: 'hitungan',
        cognitive: 'C4',
        difficulty: diff,
        stem: `${prod} memiliki Biaya Tetap (FC) ${rp(fc)}/bulan, Biaya Variabel Rata-Rata (AVC) ${rp(avc)}/unit, dan Harga Jual ${rp(p)}/unit.\n\nHitunglah Titik Impas (Break-Even Point) dalam unit dan dalam omzet rupiah!`,
        correct: `BEP = ${fmtNum(bepU, 0)} unit atau omzet ${rp(bepRp)}`,
        distractors: [
          `BEP = ${fmtNum(Math.round(fc / p), 0)} unit atau omzet ${rp(fc)}`,
          `BEP = ${fmtNum(Math.round(fc / avc), 0)} unit atau omzet ${rp(Math.round(fc / avc) * p)}`,
          `BEP = ${fmtNum(bepU + 150, 0)} unit atau omzet ${rp((bepU + 150) * p)}`,
          `BEP = ${fmtNum(bepU, 0)} unit atau omzet ${rp(bepU * avc)}`,
        ],
        formulaHint: 'BEP Unit = FC ÷ (P − AVC); BEP Rupiah = BEP Unit × P.',
        explanation: `1) Margin kontribusi = P − AVC = ${rp(p)} − ${rp(avc)} = ${rp(cm)}.\n2) BEP Unit = ${rp(fc)} ÷ ${rp(cm)} = ${fmtNum(bepU, 0)} unit.\n3) BEP Rupiah = ${fmtNum(bepU, 0)} × ${rp(p)} = ${rp(bepRp)}.`,
      }, rng, subCode, qIndex, diff);
    }

    /* Oligopoli Kurva Patah, Eksternalitas & Pasar Faktor Produksi */
    const indNames = ['operator seluler', 'maskapai penerbangan domestik', 'produsen semen nasional', 'industri otomotif roda empat', 'layanan logistik kargo'];
    const indPick = indNames[qIndex % indNames.length];
    return packQuestion({
      type: 'kasus',
      cognitive: 'C5',
      difficulty: diff,
      stem: `Pada industri ${indPick} di ${pick(CITIES, rng)} yang hanya dikuasai 3–4 perusahaan besar (pasar Oligopoli, skenario #${qIndex}), jika satu perusahaan menaikkan harga maka pesaing tidak ikut menaikkan harga sehingga pelanggannya kabur. Sebaliknya, jika ia menurunkan harga, pesaing langsung ikut banting harga.\n\nFenomena strategis tersebut dalam teori Mikroekonomi digambarkan melalui…`,
      correct: `Kurva Permintaan Patah (Kinked Demand Curve — Paul Sweezy): bagian atas elastis (pesaing diam saat naik harga) dan bagian bawah inelastis (pesaing ikut banting harga), sehingga harga cenderung kaku (price rigidity)`,
      distractors: [
        `Kurva Permintaan Horizontal sempurna karena setiap perusahaan adalah price taker`,
        `Pasar Monopsoni murni karena hanya terdapat satu pembeli di industri tersebut`,
        `Kurva Penawaran Vertikal karena kapasitas produksi tidak pernah dapat ditambah`,
        `Efisiensi alokatif sempurna di mana P = MC = AC minimum pada jangka panjang`,
      ],
      formulaHint: 'Oligopoli (Sweezy): Kinked Demand Curve menjelaskan kekakuan harga & perang harga asimetris antar-oligopolis.',
      explanation: 'Ketika kenaikan harga tidak diikuti pesaing (kurva atas elastis) dan penurunan harga selalu dibalas pesaing (kurva bawah inelastis), kurva permintaan patah tepat di harga pasar sehingga kurva MR terputus dan harga cenderung stabil/kaku.',
    }, rng, subCode, qIndex, diff);
  }

  /* =========================================================================
     ENGINE 10: LJK (OJK/BI/LPS), KOPERASI SHU, BADAN USAHA, POAC & SYARIAH
     ========================================================================= */
  function genLJKKoperasiManajemenSyariah(subCode, qIndex, rng, diff) {
    const owner = OWNERS[(qIndex * 3) % OWNERS.length];

    if (subCode === '10.04.05') {
      /* SHU Anggota Koperasi */
      const shu = rint(40, 90, rng) * 1000000;
      const pctJM = 25;
      const pctJU = 30;
      const totSimp = 200000000;
      const totOmzet = 300000000;
      const simpAng = rint(4, 14, rng) * 1000000;
      const omzetAng = rint(6, 21, rng) * 1000000;
      const jm = Math.round((simpAng / totSimp) * (pctJM / 100) * shu);
      const ju = Math.round((omzetAng / totOmzet) * (pctJU / 100) * shu);
      const tot = jm + ju;
      return packQuestion({
        type: 'hitungan',
        cognitive: 'C4',
        difficulty: diff,
        stem: `Koperasi "Sejahtera Bersama" meraih SHU bersih ${rp(shu)} dengan alokasi AD/ART: Jasa Modal ${pctJM}% dan Jasa Usaha ${pctJU}%. Total simpanan seluruh anggota ${rp(totSimp)} dan total omzet transaksi anggota ${rp(totOmzet)}. Anggota bernama ${owner} memiliki simpanan ${rp(simpAng)} dan bertransaksi sebesar ${rp(omzetAng)} sepanjang tahun.\n\nBerapakah total SHU yang diterima ${owner}?`,
        correct: `${rp(tot)} (Jasa Modal ${rp(jm)} + Jasa Usaha ${rp(ju)})`,
        distractors: [
          `${rp(jm)} (hanya menerima bagian Jasa Modal saja)`,
          `${rp(ju)} (hanya menerima bagian Jasa Usaha saja)`,
          `${rp(tot + 450000)} (ditambah dana pendidikan & sosial koperasi)`,
          `${rp(Math.round(tot * 0.8))} (setelah dipotong simpanan pokok)`,
        ],
        formulaHint: 'SHU Anggota = (Simpanan/Total Simpanan × %JM × SHU) + (Transaksi/Total Omzet × %JU × SHU).',
        explanation: `1) Bagian Jasa Modal = (${rp(simpAng)} / ${rp(totSimp)}) × (${pctJM}% × ${rp(shu)}) = ${rp(jm)}.\n2) Bagian Jasa Usaha = (${rp(omzetAng)} / ${rp(totOmzet)}) × (${pctJU}% × ${rp(shu)}) = ${rp(ju)}.\n3) Total SHU ${owner} = ${rp(jm)} + ${rp(ju)} = ${rp(tot)}.`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode.startsWith('10.07')) {
      /* Ekonomi Syariah: Mudharabah, Musyarakah, Murabahah */
      const modal = rint(60, 150, rng) * 1000000;
      const laba = rint(15, 35, rng) * 1000000;
      const nisbahBank = pick([30, 40], rng);
      const nisbahNasabah = 100 - nisbahBank;
      if (qIndex % 2 === 1) {
        const bagiBank = Math.round((laba * nisbahBank) / 100);
        const bagiNasabah = laba - bagiBank;
        return packQuestion({
          type: 'hitungan',
          cognitive: 'C5',
          difficulty: diff,
          stem: `Bank Syariah Amanah membiayai usaha ${owner} dengan akad Mudharabah sebesar ${rp(modal)} (100% modal bank) dengan kesepakatan nisbah bagi hasil ${nisbahBank}% Bank : ${nisbahNasabah}% Pengelola (Mudharib). Tahun ini usaha meraih laba bersih riil ${rp(laba)}.\n\nBerapakah pembagian hasil yang sah, dan bagaimana jika tahun berikutnya terjadi kerugian murni akibat bencana alam (bukan kelalaian ${owner})?`,
          correct: `Bank menerima ${rp(bagiBank)} & ${owner} menerima ${rp(bagiNasabah)}; jika terjadi kerugian non-kelalaian, 100% kerugian modal finansial ditanggung Bank sedangkan ${owner} rugi tenaga & waktu`,
          distractors: [
            `Bank menerima ${rp(bagiNasabah)} & ${owner} menerima ${rp(bagiBank)}; kerugian selalu ditanggung ${owner} 100%`,
            `Bank wajib menerima bunga tetap 10% dari ${rp(modal)} baik saat untung maupun saat rugi`,
            `Laba dan rugi sama-sama dibagi persis ${nisbahBank}:${nisbahNasabah} tanpa melihat porsi modal`,
            `Seluruh laba ${rp(laba)} menjadi milik pengelola hingga modal ${rp(modal)} selesai dicicil`,
          ],
          formulaHint: 'Mudharabah: Laba dibagi sesuai nisbah; Kerugian finansial murni (bukan kelalaian) 100% ditanggung pemilik modal (Shahibul Maal).',
          explanation: `1) Bagi hasil Bank (${nisbahBank}%) = ${rp(bagiBank)}; Bagi hasil ${owner} (${nisbahNasabah}%) = ${rp(bagiNasabah)}.\n2) Sesuai kaidah fikih Muamalah akad Mudharabah, risiko kehilangan modal non-kelalaian ditanggung penuh pemilik modal (Bank), bukan dibebankan sebagai utang berbunga kepada pengelola.`,
        }, rng, subCode, qIndex, diff);
      }
      const hargaBeli = rint(18, 45, rng) * 1000000;
      const margin = rint(3, 8, rng) * 1000000;
      const tenor = pick([12, 24], rng);
      const cicilan = Math.round((hargaBeli + margin) / tenor);
      return packQuestion({
        type: 'hitungan',
        cognitive: 'C4',
        difficulty: diff,
        stem: `Pada pembiayaan akad Murabahah (jual-beli dengan margin transparan), Bank Syariah membeli mesin produksi seharga ${rp(hargaBeli)} lalu menjualnya kepada ${owner} dengan margin keuntungan disepakati di muka sebesar ${rp(margin)} untuk dicicil tetap selama ${tenor} bulan.\n\nBerapakah harga jual akad dan cicilan bulanan tetapnya, serta mengapa akad ini terhindar dari unsur Riba & Gharar?`,
        correct: `Harga jual ${rp(hargaBeli + margin)} dengan cicilan tetap ${rp(cicilan)}/bulan; terhindar dari Riba & Gharar karena harga pokok + margin disepakati transparan di awal tanpa bunga mengambang`,
        distractors: [
          `Cicilan berubah mengikuti fluktuasi suku bunga BI-Rate setiap 6 bulan`,
          `Harga jual ${rp(hargaBeli)} dengan denda bunga majemuk 2% per hari keterlambatan`,
          `Akad Murabahah termasuk akad bagi hasil sehingga cicilan bergantung pada omzet bulanan ${owner}`,
          `Harga jual ${rp(hargaBeli + margin)} dengan cicilan ${rp(Math.round(hargaBeli / tenor))}/bulan (margin dibayar terpisah)`,
        ],
        formulaHint: 'Murabahah = Harga Perolehan + Margin Keuntungan disepakati di awal (angsuran tetap hingga lunas).',
        explanation: `Harga jual Murabahah = ${rp(hargaBeli)} + ${rp(margin)} = ${rp(hargaBeli + margin)} → Cicilan tetap = ${rp(hargaBeli + margin)} ÷ ${tenor} = ${rp(cicilan)}/bulan. Transparansi harga pokok dan margin tetap membebaskannya dari Gharar (ketidakjelasan) dan Riba.`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode === '10.04.03') {
      const lot = rint(10, 40, rng);
      const beli = pick([1000, 1200, 1500, 2000], rng);
      const jual = beli + pick([200, 300, 400], rng);
      const div = pick([50, 80, 100], rng);
      const lembar = lot * 100;
      const modal = lembar * beli;
      const cg = (jual - beli) * lembar;
      const divTot = div * lembar;
      const totGain = cg + divTot;
      const retPct = ((totGain / modal) * 100).toFixed(1).replace('.', ',');
      return packQuestion({
        type: 'hitungan',
        cognitive: 'C5',
        difficulty: diff,
        stem: `${owner} membeli ${lot} lot saham perusahaan consumer goods di BEI pada harga ${rp(beli)}/lembar (1 lot = 100 lembar). Setahun kemudian ia menerima dividen ${rp(div)}/lembar dan menjual seluruh sahamnya di harga ${rp(jual)}/lembar.\n\nBerapakah total keuntungan bersih dan persentase total return investasinya (abaikan fee transaksi)?`,
        correct: `Total untung ${rp(totGain)} (Capital Gain ${rp(cg)} + Dividen ${rp(divTot)}) dengan return ${retPct}%`,
        distractors: [
          `Total untung ${rp(cg)} saja dengan return ${((cg / modal) * 100).toFixed(1).replace('.', ',')}%`,
          `Total untung ${rp(divTot)} saja karena selisih harga saham belum terealisasi`,
          `Total untung ${rp(totGain / 100)} karena perhitungan dikalikan jumlah lot tanpa dikali 100 lembar`,
          `Mengalami Capital Loss ${rp(cg)} karena harga jual melebihi nilai nominal IPO`,
        ],
        formulaHint: 'Total Lembar = Lot × 100. Total Return = ((Capital Gain + Dividen) ÷ Modal Beli) × 100%.',
        explanation: `1) Lembar = ${lot} × 100 = ${lembar}; Modal = ${rp(modal)}.\n2) Capital Gain = (${rp(jual)} − ${rp(beli)}) × ${lembar} = ${rp(cg)}.\n3) Dividen = ${rp(div)} × ${lembar} = ${rp(divTot)}.\n4) Total = ${rp(totGain)} → Return = (${rp(totGain)} ÷ ${rp(modal)}) × 100% = ${retPct}%.`,
      }, rng, subCode, qIndex, diff);
    }

    /* Kasus OJK/LPS/BI-RTGS/BI-FAST/Badan Usaha/POAC — diparameterisasi per nomor soal agar unik! */
    const depRp = rint(12, 19, rng) * 100000000;
    const bungaBank = (rint(80, 115, rng) / 10).toFixed(1).replace('.', ',');
    const nominalTrx = rint(110, 240, rng) * 1000000;
    const nominalRtgs = rint(350, 900, rng) * 1000000;
    const cacatPct = rint(12, 24, rng);
    const city = CITIES[(qIndex * 3) % CITIES.length];
    const prodName = BIZ_PROD[(qIndex * 2) % BIZ_PROD.length];

    const cases = [
      {
        stem: `Seorang nasabah bernama ${owner} di ${city} menyimpan deposito ${rp(depRp)} di sebuah Bank Umum peserta LPS dengan bunga ${bungaBank}%/tahun (padahal Tingkat Bunga Penjaminan LPS yang berlaku adalah 4,25%/tahun). Ketika bank tersebut dicabut izin usahanya, apakah simpanan ${owner} dijamin LPS?`,
        right: 'TIDAK dijamin LPS karena melanggar salah satu syarat 3T (Tingkat bunga melebihi batas penjaminan LPS yang berlaku)',
        wrongs: [
          `Dijamin penuh 100% oleh LPS karena saldo ${rp(depRp)} masih di bawah batas maksimal Rp2 miliar`,
          'Dijamin oleh Bank Indonesia melalui pencetakan uang kartal darurat',
          'Dijamin OJK sebesar 50% sebagai kompensasi pengawasan mikroprudensial',
          'Otomatis dialihkan menjadi saham bank milik pemerintah tanpa syarat 3T',
        ],
        hint: 'Syarat 3T LPS: (1) Tercatat di pembukuan bank, (2) Tingkat bunga ≤ bunga penjaminan LPS, (3) Tidak melakukan tindakan merugikan bank.',
        exp: `Meskipun nominal ${rp(depRp)} di bawah plafon Rp2 M, bunga ${bungaBank}% melampaui tingkat bunga penjaminan LPS (4,25%), sehingga syarat 3T gagal dipenuhi dan simpanan tidak layak bayar oleh LPS.`,
      },
      {
        stem: `Tiga perusahaan produsen bahan bangunan di wilayah ${city} diam-diam menandatangani kesepakatan pembagian kuota wilayah penjualan dan penetapan harga minimum bersama tanpa meleburkan badan hukum masing-masing.\n\nBentuk kolusi usaha apakah yang terjadi dan bagaimana dampaknya bagi konsumen?`,
        right: 'Kartel — perusahaan tetap berdiri sendiri namun bersekongkol mengatur harga/kuota, merugikan konsumen karena harga melambung di atas harga kompetitif dan melanggar UU Persaingan Usaha (KPPU)',
        wrongs: [
          'Merger vertikal — menyatukan pemasok bahan baku hingga distributor menjadi satu PT baru',
          'Holding Company — perusahaan induk menguasai mayoritas saham anak perusahaan secara sah di BEI',
          'Joint Venture — kerja sama riset teknologi sementara yang meningkatkan efisiensi harga konsumen',
          'Waralaba (Franchise) — lisensi merek dagang kepada mitra UMKM lokal',
        ],
        hint: 'Kartel = kesepakatan antar-pesaing untuk membatasi output/menentukan harga (ilegal menurut UU Antimonopoli).',
        exp: 'Kesepakatan harga dan pembagian wilayah antar-pesaing tanpa peleburan badan hukum adalah Kartel, yang menaikkan harga secara artifisial dan dilarang oleh KPPU.',
      },
      {
        stem: `${prodName} di ${city} mengalami lonjakan produk cacat hingga ${cacatPct}% pada akhir kuartal. Manajer Operasional segera membandingkan kualitas produk aktual terhadap standar mutu SOP lalu melakukan kalibrasi ulang mesin produksi.\n\nBerdasarkan teori manajemen George R. Terry (POAC), tindakan evaluasi dan koreksi tersebut termasuk fungsi…`,
        right: 'Controlling (Pengawasan & Pengendalian) — mengukur capaian aktual terhadap standar rencana serta mengambil tindakan korektif',
        wrongs: [
          'Planning (Perencanaan) — merumuskan visi jangka panjang lima tahunan perusahaan',
          'Organizing (Pengorganisasian) — menyusun struktur departemen dan pembagian wewenang awal',
          'Actuating (Penggerakan) — memberi motivasi harian kepada tim penjualan lapangan',
          'Forecasting — memproyeksikan kurs valuta asing untuk impor bahan baku',
        ],
        hint: 'POAC: Planning (rencana), Organizing (struktur), Actuating (eksekusi/motivasi), Controlling (evaluasi vs standar & koreksi).',
        exp: 'Membandingkan hasil aktual dengan standar SOP lalu melakukan tindakan perbaikan langsung merupakan inti dari fungsi Controlling.',
      },
      {
        stem: `Bendahara ${prodName} harus melunasi faktur bahan baku senilai ${rp(nominalTrx)} lintas bank pada hari libur nasional secara real-time dengan biaya transfer ritel terjangkau (Rp2.500). Kanal sistem pembayaran Bank Indonesia manakah yang paling tepat dipilih?`,
        right: `BI-FAST — beroperasi 24/7 (termasuk hari libur) secara real-time dengan batas hingga Rp250 juta/transaksi sehingga ${rp(nominalTrx)} dapat dikirim seketika`,
        wrongs: [
          'BI-RTGS — karena tidak memiliki jam operasional dan berbiaya Rp2.500 per transaksi',
          'SKNBI — karena berjalan real-time 24 jam penuh termasuk akhir pekan',
          'Cek tunai fisik — karena dapat dicairkan seketika di hari libur nasional',
          'QRIS Tanpa Tatap Muka — karena plafon per transaksinya mencapai Rp500 juta',
        ],
        hint: 'BI-FAST: ritel real-time 24/7 maks Rp250 jt (Rp2.500). BI-RTGS: nilai besar >Rp100 jt pada hari/jam kerja BI.',
        exp: `Nominal ${rp(nominalTrx)} berada di bawah batas BI-FAST (Rp250 juta/transaksi) dan transaksi dilakukan pada hari libur nasional, sehingga BI-FAST 24/7 adalah pilihan paling tepat.`,
      },
      {
        stem: `Seorang pengusaha properti di ${city} harus mentransfer pelunasan pembelian lahan senilai ${rp(nominalRtgs)} antarbank agar akta jual-beli sah hari kerja ini juga. Kanal pembayaran Bank Indonesia manakah yang wajib dipakai?`,
        right: `BI-RTGS (Real Time Gross Settlement) — dirancang khusus untuk transaksi bernilai besar (>Rp100 juta hingga miliaran) dengan penyelesaian seketika per instruksi`,
        wrongs: [
          `BI-FAST — karena plafon sekali transfer BI-FAST melampaui ${rp(nominalRtgs)}`,
          'SKNBI — karena memproses transfer bernilai di atas Rp500 juta secara instan tanpa batch',
          'Uang Elektronik berbasis chip — karena tidak mengenal batas saldo maksimal',
          'QRIS Statis — karena ditujukan khusus untuk pembelian aset tanah antarbank',
        ],
        hint: 'Nominal > Rp250 juta tidak bisa lewat sekali transfer BI-FAST → gunakan BI-RTGS!',
        exp: `Nominal ${rp(nominalRtgs)} melampaui batas maksimal per transaksi BI-FAST (Rp250 juta) dan menuntut penyelesaian real-time segera, sehingga BI-RTGS adalah kanal resmi yang tepat.`,
      },
    ];
    const c = cases[(qIndex + (subCode.endsWith('03') ? 2 : 0)) % cases.length];
    return packQuestion({
      type: 'kasus',
      cognitive: 'C5',
      difficulty: diff,
      stem: c.stem,
      correct: c.right,
      distractors: c.wrongs,
      formulaHint: c.hint,
      explanation: c.exp,
    }, rng, subCode, qIndex, diff);
  }

  /* =========================================================================
     ENGINE 11: PDB, PNB→DI, PERTUMBUHAN RIIL, GINI & KETENAGAKERJAAN (11.01.*)
     ========================================================================= */
  function genPDBPendapatanNasional(subCode, qIndex, rng, diff) {
    const mode = (qIndex - 1) % 5;

    if (subCode === '11.01.02' || mode === 1) {
      /* Turunan GNP -> NNP -> NNI -> PI -> DI ATAU Fungsi Konsumsi C = a + bY */
      if (qIndex % 2 === 1) {
        const gnp = rint(4500, 7000, rng);
        const susut = rint(200, 450, rng);
        const ptl = rint(180, 320, rng);
        const labaTahan = rint(100, 220, rng);
        const iuran = rint(60, 120, rng);
        const transfer = rint(140, 260, rng);
        const pLangsung = rint(150, 280, rng);
        const nnp = gnp - susut;
        const nni = nnp - ptl;
        const pi = nni - labaTahan - iuran + transfer;
        const di = pi - pLangsung;

        return packQuestion({
          type: 'hitungan',
          cognitive: 'C5',
          difficulty: 'ekstrem',
          stem: `Data pendapatan nasional suatu negara (dalam miliar rupiah):\n• PNB (GNP) = ${gnp} | Penyusutan = ${susut} | Pajak Tidak Langsung = ${ptl}\n• Laba Ditahan = ${labaTahan} | Iuran Jaminan Sosial = ${iuran}\n• Pembayaran Transfer Pemerintah (Transfer Payment) = ${transfer} | Pajak Langsung = ${pLangsung}\n\nHitunglah berturut-turut Pendapatan Perseorangan (PI) dan Pendapatan Disposabel (DI)!`,
          correct: `PI = Rp${pi} miliar dan DI = Rp${di} miliar`,
          distractors: [
            `PI = Rp${pi - transfer * 2} miliar dan DI = Rp${di - transfer * 2} miliar (keliru mengurangkan Transfer Payment)`,
            `PI = Rp${pi + ptl} miliar dan DI = Rp${di + ptl} miliar (lupa mengurangkan Pajak Tidak Langsung)`,
            `PI = Rp${nni} miliar dan DI = Rp${nni - pLangsung} miliar`,
            `PI = Rp${pi} miliar dan DI = Rp${pi + pLangsung} miliar`,
          ],
          formulaHint: 'NNP = GNP − Penyusutan; NNI = NNP − PTL; PI = NNI − (Laba Ditahan + Iuran) + Transfer; DI = PI − Pajak Langsung.',
          explanation: `1) NNP = ${gnp} − ${susut} = ${nnp}.\n2) NNI = ${nnp} − ${ptl} = ${nni}.\n3) PI = ${nni} − ${labaTahan} − ${iuran} + ${transfer} = ${pi}.\n4) DI = ${pi} − ${pLangsung} = ${di} miliar rupiah.`,
        }, rng, subCode, qIndex, diff);
      }
      const a = rint(2, 6, rng) * 100;
      const mpc = pick([0.75, 0.8], rng);
      const mps = Number((1 - mpc).toFixed(2));
      const yBep = Math.round(a / mps);
      return packQuestion({
        type: 'hitungan',
        cognitive: 'C4',
        difficulty: diff,
        stem: `Fungsi konsumsi agregat masyarakat dinyatakan sebagai C = ${a} + ${String(mpc).replace('.', ',')}Y (dalam triliun rupiah).\n\nTentukan fungsi tabungan (S) dan tingkat pendapatan impas (Break-Even Income, saat S = 0 atau Y = C)!`,
        correct: `S = −${a} + ${String(mps).replace('.', ',')}Y dengan pendapatan impas Y = Rp${yBep} triliun`,
        distractors: [
          `S = +${a} + ${String(mps).replace('.', ',')}Y dengan pendapatan impas Y = Rp${Math.round(a / mpc)} triliun`,
          `S = −${a} + ${String(mpc).replace('.', ',')}Y dengan pendapatan impas Y = Rp${yBep} triliun`,
          `S = −${a} − ${String(mps).replace('.', ',')}Y dengan pendapatan impas Y = Rp${a} triliun`,
          `S = −${a} + ${String(mps).replace('.', ',')}Y dengan pendapatan impas Y = Rp${yBep / 2} triliun`,
        ],
        formulaHint: 'Jika C = a + bY, maka S = −a + (1 − b)Y. Impas (S = 0) tercapai pada Y = a ÷ (1 − b).',
        explanation: `1) Karena Y = C + S → S = Y − (${a} + ${mpc}Y) = −${a} + ${mps}Y.\n2) Titik impas (S = 0): 0 = −${a} + ${mps}Y → Y = ${a} ÷ ${mps} = Rp${yBep} triliun.`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode === '11.01.03' || mode === 2) {
      /* Pertumbuhan Ekonomi PDB Riil vs Nominal */
      const r1 = rint(8, 15, rng) * 1000;
      const gPct = pick([4, 5, 6, 8], rng);
      const r2 = Math.round(r1 * (1 + gPct / 100));
      const nom1 = r1;
      const nom2 = Math.round(r2 * 1.05);
      const gNom = (((nom2 - nom1) / nom1) * 100).toFixed(2).replace('.', ',');
      return packQuestion({
        type: 'hitungan',
        cognitive: 'C5',
        difficulty: diff,
        stem: `Data statistik makroekonomi Negara Khatulistiwa:\n• Tahun 2024: PDB Riil = Rp${fmtNum(r1, 0)} T; PDB Nominal = Rp${fmtNum(nom1, 0)} T.\n• Tahun 2025: PDB Riil = Rp${fmtNum(r2, 0)} T; PDB Nominal = Rp${fmtNum(nom2, 0)} T.\n\nBerapakah Laju Pertumbuhan Ekonomi riil tahun 2025, dan mengapa angkanya lebih rendah daripada pertumbuhan PDB nominal (${gNom}%)?`,
        correct: `Tepat ${gPct},00% — karena pertumbuhan PDB riil menggunakan harga konstan (mengeluarkan distorsi kenaikan harga/inflasi sebesar ≈5%)`,
        distractors: [
          `Sebesar ${gNom}% — karena pertumbuhan ekonomi selalu dihitung dari nilai harga berlaku tahun berjalan`,
          `Sebesar ${(gPct + 5)},00% — hasil penjumlahan pertumbuhan fisik dan laju inflasi`,
          `Sebesar ${(gPct / 2).toFixed(2).replace('.', ',')}% — karena harus dibagi dua periode pengamatan`,
          `Mengalami kontraksi −5,00% akibat perbedaan deflator PDB`,
        ],
        formulaHint: 'Laju Pertumbuhan Ekonomi = ((PDB Riil_t − PDB Riil_t-1) ÷ PDB Riil_t-1) × 100%.',
        explanation: `Pertumbuhan Ekonomi Riil = ((${r2} − ${r1}) ÷ ${r1}) × 100% = (${r2 - r1} ÷ ${r1}) × 100% = ${gPct}%. PDB nominal tumbuh lebih tinggi (${gNom}%) karena masih mengandung efek kenaikan harga (inflasi).`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode === '11.01.05' || mode === 3) {
      /* Ketenagakerjaan: TPAK, TPT & Jenis Pengangguran */
      const usiaKerja = 200; // juta
      const bekerja = rint(126, 134, rng);
      const menganggur = rint(6, 12, rng);
      const angkatanKerja = bekerja + menganggur;
      const tpak = ((angkatanKerja / usiaKerja) * 100).toFixed(1).replace('.', ',');
      const tpt = ((menganggur / angkatanKerja) * 100).toFixed(2).replace('.', ',');

      return packQuestion({
        type: 'hitungan',
        cognitive: 'C4',
        difficulty: diff,
        stem: `Data ketenagakerjaan suatu negara (dalam juta jiwa):\n• Penduduk Usia Kerja (≥15 tahun): ${usiaKerja} juta\n• Penduduk Bekerja: ${bekerja} juta\n• Pengangguran Terbuka (sedang aktif mencari kerja): ${menganggur} juta\n• Bukan Angkatan Kerja (pelajar, ibu rumah tangga, pensiunan): ${usiaKerja - angkatanKerja} juta\n\nHitunglah Tingkat Partisipasi Angkatan Kerja (TPAK) dan Tingkat Pengangguran Terbuka (TPT)!`,
        correct: `TPAK = ${tpak}% dan TPT = ${tpt}%`,
        distractors: [
          `TPAK = ${((bekerja / usiaKerja) * 100).toFixed(1).replace('.', ',')}% dan TPT = ${((menganggur / usiaKerja) * 100).toFixed(2).replace('.', ',')}%`,
          `TPAK = ${tpak}% dan TPT = ${((menganggur / bekerja) * 100).toFixed(2).replace('.', ',')}%`,
          `TPAK = ${((angkatanKerja / (usiaKerja + 50)) * 100).toFixed(1).replace('.', ',')}% dan TPT = ${tpt}%`,
          `TPAK = 100,0% dan TPT = ${((menganggur / usiaKerja) * 100).toFixed(2).replace('.', ',')}%`,
        ],
        formulaHint: 'Angkatan Kerja = Bekerja + Menganggur. TPAK = (Angkatan Kerja ÷ Usia Kerja) × 100%. TPT = (Menganggur ÷ Angkatan Kerja) × 100%.',
        explanation: `1) Angkatan Kerja = ${bekerja} + ${menganggur} = ${angkatanKerja} juta jiwa.\n2) TPAK = (${angkatanKerja} ÷ ${usiaKerja}) × 100% = ${tpak}%.\n3) TPT = (${menganggur} ÷ ${angkatanKerja}) × 100% = ${tpt}% (penyebut TPT adalah Angkatan Kerja, BUKAN seluruh penduduk usia kerja!).`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode === '11.01.04' || mode === 4) {
      /* Rasio Gini & Kurva Lorenz */
      const g1 = (rint(24, 30, rng) / 100).toFixed(2).replace('.', ',');
      const g2 = (rint(52, 62, rng) / 100).toFixed(2).replace('.', ',');
      return packQuestion({
        type: 'kasus',
        cognitive: 'C5',
        difficulty: diff,
        stem: `Provinsi Alpha mencatat pertumbuhan ekonomi 6,4% dengan Rasio Gini naik dari ${g1} menjadi ${g2} dalam lima tahun terakhir, sedangkan Provinsi Beta tumbuh 5,1% dengan Rasio Gini stabil di ${g1}.\n\nBagaimana interpretasi geometris Kurva Lorenz dan kesimpulan kebijakan ekonomi yang tepat atas data tersebut?`,
        correct: `Kurva Lorenz Provinsi Alpha semakin melengkung menjauhi garis pemerataan diagonal 45° (ketimpangan tinggi > 0,50), sehingga pertumbuhan tingginya belum inklusif dan perlu pajak progresif + akses pendidikan/UMKM`,
        distractors: [
          `Kurva Lorenz Provinsi Alpha semakin berimpit dengan garis diagonal 45° karena PDB tumbuh 6,4%`,
          `Rasio Gini ${g2} berarti 50% warga termiskin menguasai lebih dari separuh pendapatan daerah`,
          `Provinsi Beta mengalami ketimpangan ekstrem karena koefisien Gini-nya di bawah 0,35`,
          `Kenaikan Rasio Gini menandakan seluruh warga Provinsi Alpha mengalami penurunan pendapatan absolut`,
        ],
        formulaHint: 'Rasio Gini 0 = merata sempurna (berimpit garis 45°); > 0,50 = ketimpangan tinggi (Kurva Lorenz melengkung jauh ke kanan bawah).',
        explanation: `Rasio Gini ${g2} (> 0,50) menandakan ketimpangan distribusi pendapatan yang tajam (Kurva Lorenz menjauh dari diagonal). Sebaliknya ${g1} (< 0,35) mencerminkan distribusi yang relatif merata.`,
      }, rng, subCode, qIndex, diff);
    }

    /* PDB Pengeluaran & PNB */
    const C = rint(1800, 3200, rng);
    const I = rint(600, 1100, rng);
    const G = rint(450, 850, rng);
    const X = rint(400, 750, rng);
    const M = rint(350, 680, rng);
    const wna = rint(220, 400, rng);
    const wni = rint(100, 210, rng);
    const pdb = C + I + G + (X - M);
    const pnb = pdb + (wni - wna);

    return packQuestion({
      type: 'hitungan',
      cognitive: 'C4',
      difficulty: diff,
      stem: `Data ekonomi makro Negara Bahari (dalam miliar rupiah):\n• Konsumsi Rumah Tangga (C) = ${C} | Investasi Bruto (I) = ${I} | Belanja Pemerintah (G) = ${G}\n• Ekspor (X) = ${X} | Impor (M) = ${M}\n• Pendapatan WNA di dalam negeri = ${wna} | Pendapatan WNI di luar negeri = ${wni}\n\nHitunglah Produk Domestik Bruto (PDB) dan Produk Nasional Bruto (PNB) negara tersebut!`,
      correct: `PDB = Rp${fmtNum(pdb, 0)} miliar dan PNB = Rp${fmtNum(pnb, 0)} miliar`,
      distractors: [
        `PDB = Rp${fmtNum(pdb, 0)} miliar dan PNB = Rp${fmtNum(pdb + (wna - wni), 0)} miliar`,
        `PDB = Rp${fmtNum(C + I + G + X + M, 0)} miliar dan PNB = Rp${fmtNum(C + I + G + X + M + wni - wna, 0)} miliar`,
        `PDB = Rp${fmtNum(pnb, 0)} miliar dan PNB = Rp${fmtNum(pdb, 0)} miliar`,
        `PDB = Rp${fmtNum(C + I + G, 0)} miliar dan PNB = Rp${fmtNum(C + I + G + wni - wna, 0)} miliar`,
      ],
      formulaHint: 'PDB = C + I + G + (X − M). PNB = PDB + (Pendapatan WNI di LN − Pendapatan WNA di DN).',
      explanation: `1) PDB = ${C} + ${I} + ${G} + (${X} − ${M}) = Rp${fmtNum(pdb, 0)} miliar.\n2) Faktor Neto LN = WNI LN (${wni}) − WNA DN (${wna}) = ${wni - wna} miliar.\n3) PNB = ${pdb} + (${wni - wna}) = Rp${fmtNum(pnb, 0)} miliar.`,
    }, rng, subCode, qIndex, diff);
  }

  /* =========================================================================
     ENGINE 12: INFLASI, LASPEYRES, FISHER MV=PT, MONETER & FISKAL MULTIPLIER
     ========================================================================= */
  function genInflasiMoneterFiskal(subCode, qIndex, rng, diff) {
    const mode = (qIndex - 1) % 5;

    if (subCode === '11.02.01' || mode === 0) {
      /* Indeks Harga Laspeyres & Inflasi */
      const p0a = 10000; const p1a = 10000 + rint(2, 4, rng) * 1000; const q0a = 10;
      const p0b = 20000; const p1b = 20000 + rint(2, 6, rng) * 1000; const q0b = 5;
      const p0c = 15000; const p1c = 15000 + rint(1, 3, rng) * 1000; const q0c = 4;
      const sum0 = p0a * q0a + p0b * q0b + p0c * q0c;
      const sum1 = p1a * q0a + p1b * q0b + p1c * q0c;
      const il = (sum1 / sum0) * 100;
      const infl = il - 100;
      return packQuestion({
        type: 'hitungan',
        cognitive: 'C4',
        difficulty: diff,
        stem: `Data keranjang 3 kebutuhan pokok di ${pick(CITIES, rng)}:\n• Beras: P0 = ${rp(p0a)} (Q0 = ${q0a} kg), Pn = ${rp(p1a)} (Qn = 8 kg)\n• Telur: P0 = ${rp(p0b)} (Q0 = ${q0b} kg), Pn = ${rp(p1b)} (Qn = 6 kg)\n• Minyak: P0 = ${rp(p0c)} (Q0 = ${q0c} L), Pn = ${rp(p1c)} (Qn = 5 L)\n\nHitunglah Indeks Harga Laspeyres (IL) dan persentase laju kenaikan harga (inflasi keranjang)!`,
        correct: `IL = ${fmtNum(il, 2)} (inflasi sebesar ${fmtNum(infl, 2)}%)`,
        distractors: [
          `IL = ${fmtNum(il - 3.4, 2)} (inflasi sebesar ${fmtNum(infl - 3.4, 2)}%)`,
          `IL = ${fmtNum(il + 4.1, 2)} (inflasi sebesar ${fmtNum(infl + 4.1, 2)}%)`,
          `IL = ${fmtNum(((p1a + p1b + p1c) / (p0a + p0b + p0c)) * 100, 2)} (metode tak tertimbang)`,
          `IL = ${fmtNum(100 - infl, 2)} (deflasi sebesar ${fmtNum(infl, 2)}%)`,
        ],
        formulaHint: 'Indeks Laspeyres (IL) = (Σ Pn·Qo ÷ Σ Po·Qo) × 100. Gunakan kuantitas tahun dasar Qo!',
        explanation: `1) Σ(Po·Qo) = (${p0a}×${q0a}) + (${p0b}×${q0b}) + (${p0c}×${q0c}) = ${rp(sum0)}.\n2) Σ(Pn·Qo) = (${p1a}×${q0a}) + (${p1b}×${q0b}) + (${p1c}×${q0c}) = ${rp(sum1)}.\n3) IL = (${sum1} ÷ ${sum0}) × 100 = ${fmtNum(il, 2)} → Inflasi = ${fmtNum(infl, 2)}%.`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode === '11.02.03' || mode === 1) {
      /* Teori Kuantitas Uang Irving Fisher: M × V = P × T */
      const M = rint(40, 80, rng); // triliun
      const V = pick([4, 5, 6], rng);
      const T = pick([10, 20], rng); // juta transaksi
      const P = (M * V) / T;
      const pctM = pick([20, 25, 50], rng);
      const M2 = M * (1 + pctM / 100);
      const P2 = (M2 * V) / T;
      return packQuestion({
        type: 'hitungan',
        cognitive: 'C5',
        difficulty: diff,
        stem: `Menurut Teori Kuantitas Uang Irving Fisher (M·V = P·T), diketahui jumlah uang beredar M = Rp${M} triliun, kecepatan peredaran uang V = ${V} kali/tahun, dan volume transaksi barang T = ${T} juta unit. Jika Bank Sentral menambah uang beredar sebesar ${pctM}% sementara V dan T tetap konstan dalam jangka pendek:\n\nBagaimanakah perubahan tingkat harga umum (P) dari kondisi awal ke kondisi baru?`,
        correct: `Tingkat harga umum (P) naik persis ${pctM}% dari ${fmtNum(P, 2)} menjadi ${fmtNum(P2, 2)}`,
        distractors: [
          `Tingkat harga umum (P) tetap ${fmtNum(P, 2)} karena V dan T tidak berubah`,
          `Tingkat harga umum (P) naik ${pctM * 2}% menjadi ${fmtNum(P * (1 + (pctM * 2) / 100), 2)}`,
          `Tingkat harga umum (P) justru turun menjadi ${fmtNum(P / (1 + pctM / 100), 2)}`,
          `Kecepatan peredaran uang V otomatis naik menjadi ${V * 2} kali`,
        ],
        formulaHint: 'M × V = P × T → P = (M × V) ÷ T. Saat V dan T tetap, kenaikan M sebesar x% menaikkan P sebesar x% pula.',
        explanation: `1) P awal = (${M} × ${V}) ÷ ${T} = ${fmtNum(P, 2)}.\n2) M baru = ${M} × (1 + ${pctM}%) = ${fmtNum(M2, 2)}.\n3) P baru = (${fmtNum(M2, 2)} × ${V}) ÷ ${T} = ${fmtNum(P2, 2)} (naik tepat ${pctM}% — prinsip netralitas uang klasik).`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode === '11.03.02' || mode === 2) {
      /* Money Multiplier & Kebijakan Moneter BI */
      const reserve = rint(2, 12, rng) * 100 + ((qIndex % 4) * 50); // miliar
      const gwmPairs = [[10, 20], [5, 10], [8, 20], [10, 25]];
      const [gwm1, gwm2] = gwmPairs[qIndex % gwmPairs.length];
      const m1 = Math.round(reserve * (100 / gwm1));
      const m2 = Math.round(reserve * (100 / gwm2));
      const delta = m1 - m2;
      return packQuestion({
        type: 'hitungan',
        cognitive: 'C5',
        difficulty: 'ekstrem',
        stem: `Dengan uang primer (cadangan baru) masuk ke sistem perbankan sebesar Rp${fmtNum(reserve, 0)} miliar, Bank Sentral menaikkan rasio Giro Wajib Minimum (GWM) dari ${gwm1}% menjadi ${gwm2}% untuk meredam inflasi permintaan.\n\nBerapakah penyusutan kapasitas maksimal penciptaan uang beredar (Money Multiplier sederhana) akibat kebijakan moneter kontraktif tersebut?`,
        correct: `Menyusut sebesar Rp${fmtNum(delta, 0)} miliar (dari Rp${fmtNum(m1, 0)} M turun menjadi Rp${fmtNum(m2, 0)} M)`,
        distractors: [
          `Meningkat sebesar Rp${fmtNum(delta, 0)} miliar karena cadangan bank naik tajam`,
          `Berkurang hanya sebesar Rp${fmtNum(reserve, 0)} miliar`,
          `Tetap sebesar Rp${fmtNum(m1, 0)} miliar selama suku bunga acuan tidak diubah`,
          `Menyusut dari Rp${fmtNum(m1 * 2, 0)} M menjadi Rp${fmtNum(m1, 0)} M`,
        ],
        formulaHint: 'Money Multiplier = 1 ÷ GWM. Kapasitas Uang Beredar = Cadangan Primer × (1 ÷ GWM).',
        explanation: `1) GWM ${gwm1}% → multiplier 100/${gwm1} = ${fmtNum(100 / gwm1, 1)}× → Rp${fmtNum(reserve, 0)} M × ${fmtNum(100 / gwm1, 1)} = Rp${fmtNum(m1, 0)} M.\n2) GWM ${gwm2}% → multiplier 100/${gwm2} = ${fmtNum(100 / gwm2, 1)}× → Rp${fmtNum(reserve, 0)} M × ${fmtNum(100 / gwm2, 1)} = Rp${fmtNum(m2, 0)} M.\n3) Penyusutan likuiditas = Rp${fmtNum(m1, 0)} M − Rp${fmtNum(m2, 0)} M = Rp${fmtNum(delta, 0)} miliar.`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode === '11.03.01' || subCode === 'UTBK.02.01' || mode === 3) {
      /* Multiplier Kebijakan Fiskal (Belanja G vs Pajak Tx) */
      const mpc = pick([0.75, 0.8], rng);
      const kG = Math.round(1 / (1 - mpc));
      const kTx = -(kG - 1);
      const dG = rint(20, 60, rng);
      const dTx = rint(10, 30, rng);
      const dY = kG * dG + kTx * dTx;
      return packQuestion({
        type: 'hitungan',
        cognitive: 'C6',
        difficulty: 'ekstrem',
        stem: `Pada perekonomian tertutup dengan MPC = ${String(mpc).replace('.', ',')}, pemerintah menaikkan Belanja Negara (ΔG) sebesar +Rp${dG} triliun dan secara bersamaan menaikkan Pajak Lump-Sum (ΔTx) sebesar +Rp${dTx} triliun.\n\nHitunglah perubahan neto Pendapatan Nasional keseimbangan (ΔY) akibat kombinasi kebijakan fiskal tersebut!`,
        correct: `Pendapatan Nasional NAIK sebesar +Rp${dY} triliun (k_G = ${kG} → +${kG * dG} T; k_Tx = ${kTx} → ${kTx * dTx} T)`,
        distractors: [
          `Pendapatan Nasional naik hanya sebesar +Rp${dG - dTx} triliun (selisih langsung ΔG − ΔTx)`,
          `Pendapatan Nasional naik sebesar +Rp${kG * dG} triliun (mengabaikan efek kontraksi pajak)`,
          `Pendapatan Nasional turun sebesar −Rp${Math.abs(kTx * dTx)} triliun`,
          `Pendapatan Nasional naik sebesar +Rp${kG * (dG + dTx)} triliun`,
        ],
        formulaHint: 'k_G = 1 ÷ (1 − MPC); k_Tx = −MPC ÷ (1 − MPC). ΔY = (k_G × ΔG) + (k_Tx × ΔTx).',
        explanation: `1) Multiplier belanja k_G = 1 / (1 − ${mpc}) = ${kG} → efek ΔG = +${kG} × ${dG} = +Rp${kG * dG} T.\n2) Multiplier pajak k_Tx = −${mpc} / (1 − ${mpc}) = ${kTx} → efek ΔTx = ${kTx} × ${dTx} = Rp${kTx * dTx} T.\n3) Perubahan bersih ΔY = +${kG * dG} + (${kTx * dTx}) = +Rp${dY} triliun.`,
      }, rng, subCode, qIndex, diff);
    }

    /* Demand-Pull vs Cost-Push, Kurva Phillips & Bauran Kebijakan */
    const shockSrc = ['lonjakan harga minyak mentah dunia', 'gangguan rantai pasok pelabuhan global', 'kenaikan tajam tarif angkutan kontainer', 'lonjakan harga pupuk & gas industri'][qIndex % 4];
    const inflRate = (rint(55, 88, rng) / 10).toFixed(1).replace('.', ',');
    return packQuestion({
      type: 'kasus',
      cognitive: 'C5',
      difficulty: diff,
      stem: `Akibat ${shockSrc} (kasus makro #${qIndex}), inflasi tahunan menembus ${inflRate}% disertai perlambatan pertumbuhan output dan kenaikan pengangguran (stagflasi).\n\nJenis inflasi apakah yang terjadi pada kurva AD–AS serta bauran kebijakan apa yang paling tepat ditempuh otoritas moneter dan fiskal?`,
      correct: `Cost-Push Inflation (kurva AS bergeser ke kiri atas → harga naik, output turun); diatasi lewat koordinasi reformasi pasokan/subsidi logistik fiskal disertai penjangkaran ekspektasi inflasi oleh Bank Sentral`,
      distractors: [
        `Demand-Pull Inflation (kurva AD bergeser ke kanan); cukup diatasi dengan mencetak uang baru`,
        `Imported Deflation karena harga bahan baku energi dunia sedang menurun drastis`,
        `Hyperinflation murni yang hanya muncul ketika tarif pajak ekspor diturunkan`,
        `Kurva AS bergeser ke kanan bawah sehingga harga turun sekaligus pengangguran hilang otomatis`,
      ],
      formulaHint: 'Cost-Push Inflation: biaya input melonjak → AS geser ke kiri atas → Harga naik & Output turun (Stagflasi).',
      explanation: 'Kenaikan biaya input dan logistik menggeser kurva Penawaran Agregat (AS) ke kiri atas, menciptakan Cost-Push Inflation / Stagflasi. Penanganannya membutuhkan sinergi sisi penawaran (fiskal/logistik) dan stabilisasi moneter.',
    }, rng, subCode, qIndex, diff);
  }

  /* =========================================================================
     ENGINE 13: PERDAGANGAN INTERNASIONAL, KOMPARATIF, KURS VALAS & NPI (11.04.*)
     ========================================================================= */
  function genPerdaganganKursNPI(subCode, qIndex, rng, diff) {
    const owner = OWNERS[(qIndex * 2) % OWNERS.length];
    const mode = (qIndex - 1) % 4;

    if (subCode === '11.04.01' || mode === 0) {
      /* Keunggulan Komparatif David Ricardo & DTDN — bervariasi negara, komoditas & produktivitas! */
      const pairs = [
        { n1: 'Indonesia', n2: 'Vietnam', c1: 'Kopi', u1: 'kg', c2: 'Kain', u2: 'meter' },
        { n1: 'Indonesia', n2: 'Thailand', c1: 'Karet', u1: 'kg', c2: 'Beras', u2: 'karung' },
        { n1: 'Malaysia', n2: 'Filipina', c1: 'Sawit', u1: 'liter', c2: 'Tekstil', u2: 'meter' },
        { n1: 'Jepang', n2: 'Korea Selatan', c1: 'Chip', u1: 'unit', c2: 'Baja', u2: 'ton' },
        { n1: 'Brasil', n2: 'Argentina', c1: 'Kakao', u1: 'kg', c2: 'Gandum', u2: 'karung' },
      ];
      const pr = pairs[(qIndex - 1) % pairs.length];
      const n1c1 = 44 + ((qIndex * 3) % 7) * 4; // 44..68
      const n1c2 = 16 + ((qIndex % 3) * 4);     // 16, 20, 24
      const n2c1 = Math.max(18, n1c1 - 20 - (qIndex % 3) * 2);
      const n2c2 = Math.max(12, n1c2 - 2);
      const dtdn1 = (n1c1 / n1c2).toFixed(2).replace('.', ',');
      const dtdn2 = (n2c1 / n2c2).toFixed(2).replace('.', ',');
      return packQuestion({
        type: 'hitungan',
        cognitive: 'C5',
        difficulty: 'ekstrem',
        stem: `Tabel output per 1 hari kerja pada dua negara mitra dagang:\n• ${pr.n1}: ${n1c1} ${pr.u1} ${pr.c1} ATAU ${n1c2} ${pr.u2} ${pr.c2}\n• ${pr.n2}: ${n2c1} ${pr.u1} ${pr.c1} ATAU ${n2c2} ${pr.u2} ${pr.c2}\n\nBerdasarkan Teori Keunggulan Komparatif David Ricardo dan Dasar Tukar Dalam Negeri (DTDN), spesialisasi mana yang saling menguntungkan kedua negara?`,
        correct: `${pr.n1} berspesialisasi di ${pr.c1} (1 ${pr.u2} ${pr.c2} mahal: ${dtdn1} ${pr.u1} ${pr.c1}) dan ${pr.n2} berspesialisasi di ${pr.c2} (biaya peluang 1 ${pr.u2} ${pr.c2} lebih murah: ${dtdn2} ${pr.u1} ${pr.c1})`,
        distractors: [
          `${pr.n1} tidak perlu berdagang karena unggul mutlak pada ${pr.c1} maupun ${pr.c2}`,
          `${pr.n1} berspesialisasi di ${pr.c2} dan ${pr.n2} di ${pr.c1} karena produktivitas mutlak ${pr.c2} ${pr.n1} lebih tinggi`,
          `Perdagangan mustahil menguntungkan jika kedua negara memiliki rasio biaya peluang yang berbeda`,
          `${pr.n2} berspesialisasi di kedua komoditas karena biaya tenaga kerjanya lebih kecil`,
        ],
        formulaHint: `Keunggulan Komparatif: pilih produk dengan BIAYA PELUANG (DTDN) terkecil! 1 ${pr.u2} ${pr.c2} = ${pr.c1} ÷ ${pr.c2}.`,
        explanation: `1) Biaya peluang 1 ${pr.u2} ${pr.c2} di ${pr.n1} = ${n1c1}/${n1c2} = ${dtdn1} ${pr.u1} ${pr.c1}.\n2) Biaya peluang 1 ${pr.u2} ${pr.c2} di ${pr.n2} = ${n2c1}/${n2c2} = ${dtdn2} ${pr.u1} ${pr.c1} (LEBIH MURAH!).\n3) Maka ${pr.n2} unggul komparatif di ${pr.c2}, dan ${pr.n1} unggul komparatif di ${pr.c1}.`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode === '11.04.02' || subCode === 'UTBK.02.04' || mode === 1) {
      /* Kurs Valas 2 Tahap (Beli valas -> Kurs Jual; Tukar balik ke Rp -> Kurs Beli) */
      const usdBeli = rint(2, 5, rng) * 1000;
      const kJual1 = rint(156, 164, rng) * 100;
      const kBeli1 = kJual1 - 400;
      const modalRp = usdBeli * kJual1;
      const dipakai = Math.round(usdBeli * 0.7);
      const sisaUsd = usdBeli - dipakai;
      const kJual2 = kJual1 + 500;
      const kBeli2 = kJual2 - 400;
      const diterimaRp = sisaUsd * kBeli2;

      return packQuestion({
        type: 'hitungan',
        cognitive: 'C4',
        difficulty: diff,
        stem: `${owner} membeli ${fmtNum(usdBeli, 0)} USD di bank devisa dengan papan kurs: Kurs Jual ${rp(kJual1)}/USD dan Kurs Beli ${rp(kBeli1)}/USD. Selama perjalanan bisnis, ${owner} membelanjakan ${fmtNum(dipakai, 0)} USD. Sekembalinya di tanah air, sisa USD ditukar kembali ke Rupiah pada kurs terbaru: Kurs Jual ${rp(kJual2)}/USD dan Kurs Beli ${rp(kBeli2)}/USD.\n\nBerapakah biaya Rupiah awal yang dibayar ${owner} dan jumlah Rupiah yang diterima kembali dari sisa USD?`,
        correct: `Biaya awal ${rp(modalRp)} (Kurs Jual) dan sisa diterima kembali ${rp(diterimaRp)} (Kurs Beli)`,
        distractors: [
          `Biaya awal ${rp(usdBeli * kBeli1)} (Kurs Beli) dan sisa diterima ${rp(sisaUsd * kJual2)} (Kurs Jual)`,
          `Biaya awal ${rp(modalRp)} dan sisa diterima ${rp(sisaUsd * kJual2)}`,
          `Biaya awal ${rp(usdBeli * ((kJual1 + kBeli1) / 2))} dan sisa diterima ${rp(sisaUsd * kBeli1)}`,
          `Biaya awal ${rp(modalRp)} dan sisa diterima ${rp(sisaUsd * kBeli1)}`,
        ],
        formulaHint: 'Sudut pandang BANK: Nasabah beli valas = Bank MENJUAL (pakai Kurs Jual). Nasabah tukar valas ke Rp = Bank MEMBELI (pakai Kurs Beli).',
        explanation: `1) Beli ${fmtNum(usdBeli, 0)} USD pakai Kurs Jual awal (${rp(kJual1)}) = ${rp(modalRp)}.\n2) Sisa USD = ${usdBeli} − ${dipakai} = ${fmtNum(sisaUsd, 0)} USD.\n3) Tukar kembali ke Rupiah pakai Kurs Beli terbaru (${rp(kBeli2)}) = ${sisaUsd} × ${rp(kBeli2)} = ${rp(diterimaRp)}.`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode === '11.04.03' || mode === 2) {
      /* Neraca Pembayaran Internasional (NPI) & Cadangan Devisa */
      const ex = rint(140, 220, rng);
      const im = rint(120, 190, rng);
      const jasaNet = -rint(15, 35, rng);
      const modalFin = rint(20, 50, rng);
      const ca = ex - im + jasaNet;
      const overall = ca + modalFin;
      return packQuestion({
        type: 'hitungan',
        cognitive: 'C5',
        difficulty: diff,
        stem: `Ikhtisar Neraca Pembayaran Internasional (NPI) suatu negara (dalam miliar USD):\n• Ekspor Barang = +${ex} | Impor Barang = −${im} | Neraca Jasa & Pendapatan Primer Neto = ${jasaNet}\n• Neraca Transaksi Modal & Finansial (Investasi Asing Neto) = +${modalFin}\n\nHitunglah saldo Transaksi Berjalan (Current Account) dan posisi Neraca Pembayaran Keseluruhan serta dampaknya terhadap Cadangan Devisa!`,
        correct: `Current Account = ${ca >= 0 ? '+' : ''}${ca} M USD; NPI Keseluruhan = ${overall >= 0 ? `SURPLUS +${overall} M USD (Cadangan Devisa bertambah)` : `DEFISIT ${overall} M USD (Cadangan Devisa berkurang)`}`,
        distractors: [
          `Current Account = +${ex - im} M USD; NPI Keseluruhan = +${ex - im + modalFin} M USD (mengabaikan jasa neto)`,
          `Current Account = +${ex + im} M USD; Cadangan Devisa selalu konstan`,
          `Current Account = ${ca - modalFin} M USD; NPI Keseluruhan = ${ca} M USD`,
          `NPI Keseluruhan = ${overall >= 0 ? `DEFISIT −${overall}` : `SURPLUS +${Math.abs(overall)}`} M USD`,
        ],
        formulaHint: 'Current Account = Neraca Perdagangan (X − M) + Jasa & Pendapatan Neto. NPI Keseluruhan = Current Account + Capital/Financial Account.',
        explanation: `1) Current Account = (${ex} − ${im}) + (${jasaNet}) = ${ca >= 0 ? '+' : ''}${ca} miliar USD.\n2) NPI Keseluruhan = ${ca} + ${modalFin} = ${overall >= 0 ? '+' : ''}${overall} miliar USD → ${overall >= 0 ? 'Surplus sehingga Cadangan Devisa meningkat' : 'Defisit sehingga menggerus Cadangan Devisa'}.`,
      }, rng, subCode, qIndex, diff);
    }

    const dumpItem = ['baja lembaran', 'keramik lantai', 'tekstil sintetis', 'panel surya', 'ban kendaraan'][qIndex % 5];
    const dumpPct = rint(18, 35, rng);
    return packQuestion({
      type: 'kasus',
      cognitive: 'C4',
      difficulty: diff,
      stem: `Sebuah negara industri mengekspor ${dumpItem} ke pasar negara berkembang dengan harga ${dumpPct}% lebih murah daripada harga jual di pasar domestiknya sendiri demi menyingkirkan produsen lokal (kasus perdagangan #${qIndex}).\n\nPraktik perdagangan apakah yang terjadi dan instrumen proteksi sah apa yang diizinkan WTO untuk menangkalnya?`,
      correct: `Politik Dumping — negara tujuan berhak mengenakan Bea Masuk Anti-Dumping (BMAD) berdasarkan bukti kerugian industri domestik sesuai aturan WTO`,
      distractors: [
        `Kuota Ekspor — ditangkal dengan mendevaluasi kurs mata uang hingga 50%`,
        `Autarki Ekonomi — ditangkal dengan menutup seluruh pelabuhan internasional selamanya`,
        `Free Trade Area — merupakan bentuk persaingan sehat yang dilindungi WTO`,
        `Kartel Internasional — ditangkal dengan menghapus seluruh tarif bea masuk menjadi 0%`,
      ],
      formulaHint: 'Dumping = menjual di luar negeri lebih murah dari harga dalam negeri (predatory pricing). Respon sah WTO: Bea Masuk Anti-Dumping.',
      explanation: `Menjual ${dumpItem} di pasar ekspor ${dumpPct}% di bawah harga normal domestik adalah praktik Dumping. Aturan WTO mengizinkan negara terdampak menerapkan Bea Masuk Anti-Dumping setelah investigasi kerugian industri lokal.`,
    }, rng, subCode, qIndex, diff);
  }

  /* =========================================================================
     ENGINE 14: APBN, PAJAK (PPh 21 UU HPP, PBB-P2, PPN) & PASAR MODAL (11.05–11.06)
     ========================================================================= */
  function genAPBNPajakPasarModal(subCode, qIndex, rng, diff) {
    const owner = OWNERS[(qIndex * 3) % OWNERS.length];

    if (subCode === '11.05.02' || (subCode.startsWith('11.05') && qIndex % 3 === 1)) {
      /* PPh Pasal 21 UU HPP (5% <=60jt; 15% 60-250jt) */
      const statusList = [
        { code: 'TK/0', ptkp: 54000000 },
        { code: 'K/0', ptkp: 58500000 },
        { code: 'K/1', ptkp: 63000000 },
        { code: 'K/2', ptkp: 67500000 },
        { code: 'K/3', ptkp: 72000000 },
      ];
      const st = statusList[qIndex % statusList.length];
      const pkp = pick([50, 70, 80, 90, 110, 140], rng) * 1000000;
      const neto = st.ptkp + pkp;
      const layer1 = Math.min(pkp, 60000000) * 0.05;
      const layer2 = Math.max(0, pkp - 60000000) * 0.15;
      const pph = Math.round(layer1 + layer2);
      const flatErr = Math.round(pkp * (pkp > 60000000 ? 0.15 : 0.05) + (pkp <= 60000000 ? 500000 : 0));

      return packQuestion({
        type: 'hitungan',
        cognitive: 'C5',
        difficulty: 'ekstrem',
        stem: `${owner} berstatus ${st.code} memiliki penghasilan neto setahun sebesar ${rp(neto)}. Diketahui PTKP WP Pribadi Rp54.000.000, status kawin Rp4.500.000, dan tiap tanggungan Rp4.500.000. Tarif progresif PPh UU HPP: 5% s.d. Rp60 juta; 15% di atas Rp60 juta s.d. Rp250 juta.\n\nBerapakah total PPh Pasal 21 terutang ${owner} dalam setahun?`,
        correct: rp(pph),
        distractors: [
          rp(flatErr),
          rp(Math.round(neto * 0.05)),
          rp(pph + 675000),
          rp(Math.max(500000, pph - 750000)),
        ],
        formulaHint: 'PKP = Penghasilan Neto − PTKP. Terapkan tarif lapisan berjenjang (5% untuk 60 jt pertama, 15% untuk sisanya di atas 60 jt).',
        explanation: `1) PTKP (${st.code}) = ${rp(st.ptkp)}.\n2) PKP = ${rp(neto)} − ${rp(st.ptkp)} = ${rp(pkp)}.\n3) Tarif Progresif UU HPP:\n   • Lapisan 1 (5% × ${rp(Math.min(pkp, 60000000))}) = ${rp(layer1)}\n   ${layer2 > 0 ? `• Lapisan 2 (15% × ${rp(pkp - 60000000)}) = ${rp(layer2)}\n` : ''}4) Total PPh 21 setahun = ${rp(pph)}.`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode === '11.05.03' || (subCode.startsWith('11.05') && qIndex % 3 === 2)) {
      /* PBB-P2 */
      const luasT = rint(150, 300, rng);
      const hT = pick([1000000, 1500000, 2000000], rng);
      const luasB = rint(80, 160, rng);
      const hB = pick([1500000, 2000000], rng);
      const njop = luasT * hT + luasB * hB;
      const njoptkp = 10000000;
      const dasar = njop - njoptkp;
      const pbb = Math.round(dasar * 0.001); // 0,1%
      return packQuestion({
        type: 'hitungan',
        cognitive: 'C4',
        difficulty: diff,
        stem: `${owner} memiliki rumah di ${pick(CITIES, rng)} dengan rincian:\n• Tanah seluas ${luasT} m² dengan NJOP ${rp(hT)}/m²\n• Bangunan seluas ${luasB} m² dengan NJOP ${rp(hB)}/m²\n• NJOPTKP daerah sebesar ${rp(njoptkp)} dan tarif efektif PBB-P2 sebesar 0,1%.\n\nBerapakah PBB-P2 terutang yang harus dibayar ${owner} setiap tahun?`,
        correct: rp(pbb),
        distractors: [
          rp(Math.round(njop * 0.001)),
          rp(Math.round(dasar * 0.002)),
          rp(Math.round(dasar * 0.005)),
          rp(Math.round((luasT * hT - njoptkp) * 0.001)),
        ],
        formulaHint: 'NJOP Total = (Luas Tanah × Harga) + (Luas Bangunan × Harga). PBB-P2 = Tarif × (NJOP Total − NJOPTKP).',
        explanation: `1) NJOP Tanah = ${rp(luasT * hT)}; NJOP Bangunan = ${rp(luasB * hB)} → Total NJOP = ${rp(njop)}.\n2) NJOP Kena Pajak = ${rp(njop)} − ${rp(njoptkp)} = ${rp(dasar)}.\n3) PBB-P2 terutang = 0,1% × ${rp(dasar)} = ${rp(pbb)}.`,
      }, rng, subCode, qIndex, diff);
    }

    if (subCode.startsWith('11.06')) {
      /* Pasar Modal: Obligasi ORI, Return Saham, NAB Reksadana & FDI vs Portofolio */
      const pmMode = (qIndex - 1) % 3;
      if (pmMode === 0) {
        const nominal = (rint(15, 90, rng) * 1000000) + ((qIndex % 4) * 5000000);
        const kuponPct = pick([6, 6.5, 7, 7.5, 8], rng);
        const pajakPct = 10;
        const bruto = Math.round((nominal * kuponPct) / 100);
        const pajak = Math.round((bruto * pajakPct) / 100);
        const bersih = bruto - pajak;
        return packQuestion({
          type: 'hitungan',
          cognitive: 'C4',
          difficulty: diff,
          stem: `${owner} berinvestasi pada Obligasi Negara Ritel (ORI) senilai nominal ${rp(nominal)} dengan tingkat kupon tetap ${String(kuponPct).replace('.', ',')}%/tahun dan pajak final atas bunga obligasi sebesar ${pajakPct}%.\n\nBerapakah pendapatan kupon bersih yang diterima ${owner} dalam setahun penuh?`,
          correct: `${rp(bersih)} (kupon bruto ${rp(bruto)} dikurangi pajak final ${rp(pajak)})`,
          distractors: [
            `${rp(bruto)} (karena kupon surat utang negara bebas pajak 0%)`,
            `${rp(Math.round(bruto * 0.8))} (dipotong pajak 20% seperti deposito biasa)`,
            `${rp(Math.round(bersih / 12))} per tahun`,
            `${rp(nominal + bersih)} sebagai kupon tahunan`,
          ],
          formulaHint: 'Kupon Bersih = (Nominal × %Kupon) × (1 − 10% Pajak Final Obligasi).',
          explanation: `1) Kupon bruto tahunan = ${kuponPct}% × ${rp(nominal)} = ${rp(bruto)}.\n2) Pajak final 10% = ${rp(pajak)}.\n3) Kupon bersih = ${rp(bruto)} − ${rp(pajak)} = ${rp(bersih)}/tahun.`,
        }, rng, subCode, qIndex, diff);
      }
      if (pmMode === 1) {
        const lot = rint(10, 50, rng);
        const beli = pick([1000, 1200, 1500, 2000, 2500], rng);
        const jual = beli + pick([200, 250, 300, 400], rng);
        const div = pick([50, 75, 100, 120], rng);
        const lbr = lot * 100;
        const modal = lbr * beli;
        const cg = (jual - beli) * lbr;
        const divTot = div * lbr;
        const gain = cg + divTot;
        const pct = ((gain / modal) * 100).toFixed(2).replace('.', ',');
        return packQuestion({
          type: 'hitungan',
          cognitive: 'C5',
          difficulty: diff,
          stem: `Di Pasar Sekunder BEI, ${owner} membeli ${lot} lot saham emiten infrastruktur pada harga ${rp(beli)}/lembar (1 lot = 100 lembar). Setahun kemudian ia menerima dividen tunai ${rp(div)}/lembar lalu menjual seluruh sahamnya di harga ${rp(jual)}/lembar.\n\nHitunglah total imbal hasil rupiah (Capital Gain + Dividen) dan persentase return investasinya!`,
          correct: `Total keuntungan ${rp(gain)} (Capital Gain ${rp(cg)} + Dividen ${rp(divTot)}) dengan total return ${pct}%`,
          distractors: [
            `Total keuntungan ${rp(cg)} dengan return ${((cg / modal) * 100).toFixed(2).replace('.', ',')}%`,
            `Total keuntungan ${rp(divTot)} karena kenaikan harga saham belum masuk pendapatan`,
            `Total keuntungan ${rp(Math.round(gain / 100))} karena hanya dikalikan ${lot} lot`,
            `Mengalami Capital Loss ${rp(cg)} akibat kenaikan suku bunga`,
          ],
          formulaHint: 'Lembar = Lot × 100. Total Return = ((Capital Gain + Dividen) ÷ Modal Beli) × 100%.',
          explanation: `1) Lembar = ${lot}×100 = ${lbr}; Modal = ${rp(modal)}.\n2) Capital Gain = (${jual}−${beli})×${lbr} = ${rp(cg)}; Dividen = ${div}×${lbr} = ${rp(divTot)}.\n3) Total = ${rp(gain)} → Return = (${rp(gain)} ÷ ${rp(modal)}) × 100% = ${pct}%.`,
        }, rng, subCode, qIndex, diff);
      }
      const bps = pick([50, 75, 100, 125], rng);
      const sektor = ['pabrik baterai kendaraan listrik', 'pusat data cloud', 'smelter pengolahan nikel', 'pabrik komponen semikonduktor'][qIndex % 4];
      return packQuestion({
        type: 'kasus',
        cognitive: 'C5',
        difficulty: 'ekstrem',
        stem: `Ketika bank sentral AS menaikkan suku bunga sebesar ${bps} bps (kasus pasar global #${qIndex}), dana asing pada SBN dan saham domestik langsung keluar deras dalam hitungan minggu (capital outflow), sementara investasi asing pada ${sektor} di Indonesia tetap beroperasi dan memperluas kapasitas.\n\nKonsep ekonomi internasional apakah yang membedakan kedua jenis aliran modal asing tersebut?`,
        correct: `Investasi Portofolio (Hot Money) bersifat jangka pendek & sangat sensitif terhadap selisih suku bunga global, sedangkan Foreign Direct Investment (FDI) berbentuk aset fisik jangka panjang yang stabil dan menciptakan lapangan kerja`,
        distractors: [
          `FDI lebih mudah ditarik seketika daripada saham karena berbentuk kontrak konstruksi pabrik`,
          `Investasi Portofolio tercatat pada Transaksi Berjalan (ekspor barang), bukan Neraca Finansial`,
          `Kenaikan suku bunga AS selalu menguatkan kurs mata uang negara berkembang terhadap USD`,
          `Kedua jenis aliran modal asing tidak memiliki pengaruh terhadap stabilitas kurs dan cadangan devisa`,
        ],
        formulaHint: 'FDI = investasi langsung pabrik/jangka panjang (stabil). Portofolio = saham/obligasi/hot money (volatil saat bunga global naik).',
        explanation: 'Investasi portofolio sangat likuid dan rentan arus keluar cepat (sudden reversal) saat suku bunga global naik, berbeda dengan FDI yang tertanam jangka panjang dalam bentuk fisik dan alih teknologi.',
      }, rng, subCode, qIndex, diff);
    }

    /* APBN Defisit & Batas 3% PDB UU Keuangan Negara */
    const pdb = 22000;
    const rev = rint(2500, 2900, rng);
    const exp = rev + rint(450, 620, rng);
    const defisit = exp - rev;
    const rasio = ((defisit / pdb) * 100).toFixed(2).replace('.', ',');
    return packQuestion({
      type: 'hitungan',
      cognitive: 'C5',
      difficulty: diff,
      stem: `Rancangan APBN suatu negara mencatat Pendapatan Negara Rp${rev} triliun dan Belanja Negara Rp${exp} triliun dengan proyeksi PDB nominal Rp${pdb} triliun.\n\nHitunglah besaran serta rasio defisit APBN terhadap PDB, dan evaluasi kepatuhannya terhadap batas maksimal UU Keuangan Negara Indonesia (3% PDB)!`,
      correct: `Defisit Rp${defisit} triliun (${rasio}% terhadap PDB) — masih AMAN dan mematuhi batas maksimal 3% PDB`,
      distractors: [
        `Surplus Rp${defisit} triliun (${rasio}% terhadap PDB) sehingga tidak memerlukan penerbitan SBN`,
        `Defisit Rp${defisit} triliun (${((defisit / exp) * 100).toFixed(2).replace('.', ',')}% terhadap PDB) — melanggar batas UU`,
        `Defisit Rp${defisit} triliun namun melampaui batas maksimal UU Keuangan Negara sebesar 1% PDB`,
        `APBN berada pada kondisi anggaran berimbang karena dibiayai penerbitan SBN`,
      ],
      formulaHint: 'Defisit = Belanja − Pendapatan. Rasio Defisit (%) = (Defisit ÷ PDB) × 100% (batas disiplin fiskal UU No. 17/2003 ≤ 3%).',
      explanation: `1) Defisit APBN = Rp${exp} T − Rp${rev} T = Rp${defisit} triliun.\n2) Rasio terhadap PDB = (${defisit} ÷ ${pdb}) × 100% = ${rasio}% (< 3,00% → sesuai koridor disiplin fiskal).`,
    }, rng, subCode, qIndex, diff);
  }

  /* =========================================================================
     ENGINE 15 & 16: UTBK-SNBT SEBAB–AKIBAT & MULTI-PERNYATAAN (UTBK.03.04 / 05)
     ========================================================================= */
  const UTBK_SEBAB_BANK = [
    { stmt: 'Kenaikan harga barang substitusi seperti daging ayam akan menggeser kurva permintaan daging sapi ke kanan atas.', reason: 'Konsumen cenderung mengalihkan belanja ke daging sapi yang menjadi relatif lebih murah dibandingkan daging ayam.', ansIdx: 0, hint: 'Barang substitusi memiliki elastisitas silang positif (+).', exp: 'Kedua pernyataan BENAR dan berhubungan sebab-akibat langsung.' },
    { stmt: 'Pada pasar persaingan sempurna jangka panjang, perusahaan masih dapat menikmati laba supernormal secara terus-menerus.', reason: 'Hambatan masuk (free entry) yang rendah mendorong perusahaan baru masuk pasar hingga harga turun ke titik AC minimum (laba normal).', ansIdx: 3, hint: 'Free entry menghilangkan laba supernormal PPS di jangka panjang.', exp: 'PERNYATAAN SALAH (jangka panjang PPS hanya mencetak laba normal); ALASAN BENAR.' },
    { stmt: 'Penurunan Giro Wajib Minimum (GWM) oleh Bank Indonesia merupakan kebijakan moneter ekspansif untuk mendorong pemulihan ekonomi.', reason: 'Penurunan GWM membebaskan sebagian cadangan wajib bank umum sehingga kapasitas penyaluran kredit ke sektor riil meningkat.', ansIdx: 0, hint: 'GWM turun → cadangan bebas naik → uang beredar naik (ekspansif).', exp: 'Kedua pernyataan BENAR dan memiliki hubungan sebab-akibat langsung.' },
    { stmt: 'Apabila Persediaan Barang Dagang Akhir dicatat terlalu TINGGI (overstated), maka Laba Bersih periode berjalan akan ikut terlalu TINGGI.', reason: 'Dalam rumus HPP = BTUD − Persediaan Akhir, nilai pengurang yang terlalu besar menyebabkan HPP terlalu rendah sehingga Laba Kotor membengkak.', ansIdx: 0, hint: 'Pers. Akhir ↑ → HPP ↓ → Laba ↑.', exp: 'Kedua pernyataan BENAR dan berhubungan sebab-akibat langsung.' },
    { stmt: 'Inflasi yang tidak terduga cenderung menguntungkan pihak kreditur (pemberi pinjaman) dengan suku bunga nominal tetap.', reason: 'Kenaikan harga umum menurunkan daya beli riil uang pelunasan yang diterima kembali oleh kreditur di masa depan.', ansIdx: 3, hint: 'Inflasi tak terduga menguntungkan DEBITUR dan merugikan KREDITUR berbunga tetap.', exp: 'PERNYATAAN SALAH (kreditur justru dirugikan); ALASAN BENAR.' },
    { stmt: 'Depresiasi mata uang Rupiah cenderung meningkatkan daya saing harga produk ekspor Indonesia di pasar internasional.', reason: 'Dengan kurs Rupiah yang melemah, pembeli luar negeri membutuhkan lebih sedikit Dolar AS untuk menebus barang berbiaya produksi Rupiah.', ansIdx: 0, hint: 'Depresiasi menguntungkan eksportir lokal, memberatkan importir & debitur valas.', exp: 'Kedua pernyataan BENAR dan berhubungan sebab-akibat langsung.' },
    { stmt: 'Pendapatan per kapita yang tinggi selalu menjamin rendahnya koefisien ketimpangan Gini di suatu negara.', reason: 'Koefisien Gini mengukur derajat pemerataan distribusi pendapatan antar-lapisan penduduk, bukan sekadar rata-rata PDB per orang.', ansIdx: 3, hint: 'PDB per kapita = rata-rata; Gini = pemerataan distribusi.', exp: 'PERNYATAAN SALAH (negara kaya bisa timpang jika Gini > 0,5); ALASAN BENAR.' },
    { stmt: 'Jurnal Penutup pada akhir periode akuntansi juga harus menutup akun Kas, Piutang Usaha, dan Peralatan agar saldonya kembali nol.', reason: 'Hanya akun nominal (Pendapatan, Beban, Ikhtisar Laba Rugi, dan Prive) yang ditutup setiap akhir periode, sedangkan akun riil diteruskan ke periode berikutnya.', ansIdx: 3, hint: 'Akun Riil (H, U, M) TIDAK ditutup; hanya Akun Nominal & Prive yang ditutup.', exp: 'PERNYATAAN SALAH; ALASAN BENAR.' },
    { stmt: 'Pada kondisi permintaan inelastis (|Ed| < 1), keputusan perusahaan menaikkan harga jual sedikit akan meningkatkan Total Penerimaan (TR).', reason: 'Persentase kenaikan harga lebih besar daripada persentase penurunan kuantitas yang diminta konsumen.', ansIdx: 0, hint: 'Inelastis → P naik, TR naik.', exp: 'Kedua pernyataan BENAR dan memiliki hubungan sebab-akibat langsung.' },
    { stmt: 'Penetapan Harga Eceran Tertinggi (Ceiling Price) di atas harga keseimbangan pasar akan segera memicu kelangkaan (shortage) parah.', reason: 'Ceiling Price hanya mengikat dan memicu shortage apabila ditetapkan DI BAWAH harga keseimbangan pasar.', ansIdx: 3, hint: 'Ceiling Price efektif di bawah P*; Floor Price efektif di atas P*.', exp: 'PERNYATAAN SALAH (Ceiling di atas P* tidak mengikat); ALASAN BENAR.' },
    { stmt: 'Kenaikan belanja pemerintah (ΔG) sebesar Rp20 T memberikan efek pengganda PDB yang lebih besar daripada penurunan pajak (ΔTx) sebesar Rp20 T.', reason: 'Belanja G langsung menggerakkan output 100% di putaran pertama, sedangkan sebagian potongan pajak masuk ke tabungan rumah tangga (MPS).', ansIdx: 0, hint: '|k_G| = 1/(1−MPC) selalu lebih besar 1 angka dari |k_Tx| = MPC/(1−MPC).', exp: 'Kedua pernyataan BENAR dan berhubungan sebab-akibat langsung.' },
    { stmt: 'Beban Angkut Penjualan (Freight-Out) pada perusahaan dagang wajib ditambahkan ke dalam perhitungan Harga Pokok Penjualan (HPP).', reason: 'Beban Angkut Penjualan merupakan biaya operasional pemasaran untuk mengirim barang ke pelanggan, sedangkan yang masuk HPP adalah Beban Angkut Pembelian (Freight-In).', ansIdx: 3, hint: 'Freight-In → HPP. Freight-Out → Beban Operasional (Penjualan).', exp: 'PERNYATAAN SALAH; ALASAN BENAR.' },
  ];

  const UTBK_KOMPLEKS_BANK = [
    { intro: 'Perhatikan pernyataan mengenai efisiensi dan kegagalan pasar mikroekonomi berikut:', p: ['Barang publik murni memiliki sifat non-rivalry dan non-excludable sehingga rentan memicu free-rider problem.', 'Pajak Pigouvian dikenakan untuk menginternalisasi eksternalitas negatif seperti polusi pabrik.', 'Monopoli alamiah terjadi ketika skala ekonomi (economies of scale) menyebabkan satu penyedia jauh lebih efisien daripada banyak pesaing kecil.', 'Asimetri informasi pada pasar asuransi selalu menghapus risiko moral hazard secara otomatis.'], correctKey: '123', hint: 'Asimetri informasi justru MEMICU adverse selection & moral hazard.', exp: '(1), (2), dan (3) BENAR. (4) SALAH karena asimetri informasi menimbulkan moral hazard.' },
    { intro: 'Evaluasilah pernyataan berikut mengenai Kurva Phillips dan kebijakan stabilisasi makro:', p: ['Dalam jangka pendek terdapat trade-off terbalik antara tingkat inflasi dan tingkat pengangguran.', 'Kenaikan BI-Rate secara tajam berpotensi memperlambat inflasi sekaligus sedikit menahan laju pertumbuhan kredit.', 'Kebijakan fiskal counter-cyclical berarti menaikkan belanja/menurunkan pajak saat resesi dan mengerem defisit saat ekonomi booming.', 'Crowding out terjadi ketika pembiayaan defisit negara menurunkan suku bunga pasar hingga nol persen.'], correctKey: '123', hint: 'Crowding out terjadi saat pinjaman pemerintah MENAIKKAN suku bunga sehingga investasi swasta terdesak.', exp: '(1), (2), dan (3) BENAR. (4) SALAH karena crowding out menaikkan suku bunga.' },
    { intro: 'Perhatikan karakteristik laporan keuangan perusahaan dagang berikut:', p: ['Penjualan Bersih = Penjualan Kotor − Retur Penjualan − Potongan Penjualan.', 'Laba Kotor = Penjualan Bersih − Harga Pokok Penjualan (HPP).', 'Pada saat harga barang cenderung naik (inflasi), metode FIFO menghasilkan nilai Persediaan Akhir lebih tinggi daripada LIFO.', 'Prive pemilik dimasukkan sebagai pengurang Laba Kotor pada Laporan Laba Rugi.'], correctKey: '123', hint: 'Prive masuk Laporan Perubahan Modal, BUKAN Laporan Laba Rugi.', exp: '(1), (2), dan (3) BENAR. (4) SALAH.' },
    { intro: 'Evaluasi dampak pengenaan tarif bea masuk impor oleh negara importir kecil:', p: ['Harga domestik barang impor tersebut meningkat sehingga surplus konsumen menurun.', 'Produsen domestik memperoleh kenaikan surplus produsen karena terlindungi dari produk impor murah.', 'Pemerintah menerima pendapatan pajak bea masuk sebesar tarif × volume impor baru.', 'Efisiensi kesejahteraan total masyarakat meningkat karena seluruh deadweight loss hilang.'], correctKey: '123', hint: 'Tarif impor menimbulkan Deadweight Loss (distorsi produksi & konsumsi).', exp: '(1), (2), dan (3) BENAR. (4) SALAH karena tarif memunculkan Deadweight Loss.' },
    { intro: 'Perhatikan pernyataan terkait neraca saldo, jurnal penyesuaian, dan akuntansi akrual:', p: ['Basis akrual mengakui pendapatan saat jasa diselesaikan meskipun kas belum diterima.', 'Kelalaian mencatat penyusutan peralatan membuat Aset Tetap neto dan Laba Bersih sama-sama terlalu tinggi.', 'Pendapatan Diterima di Muka diklasifikasikan sebagai Liabilitas Lancar di Neraca.', 'Kertas kerja (worksheet) wajib diterbitkan kepada publik menggantikan Neraca dan Laporan Arus Kas.'], correctKey: '123', hint: 'Worksheet adalah alat bantu internal, bukan laporan keuangan resmi.', exp: '(1), (2), dan (3) BENAR. (4) SALAH.' },
    { intro: 'Manakah pernyataan yang tepat tentang Pasar Modal dan Perbankan di Indonesia?', p: ['Dana hasil penjualan saham di Pasar Perdana (IPO) masuk langsung ke kas perusahaan emiten.', 'Transaksi jual-beli saham di Pasar Sekunder (BEI) berlangsung antar-investor dan tidak langsung menambah modal disetor emiten.', 'KSEI berperan sebagai lembaga penyimpanan dan penyelesaian efek secara elektronik.', 'OJK berfungsi mencetak uang kertas rupiah dan menetapkan suku bunga acuan BI-Rate.'], correctKey: '123', hint: 'Mencetak rupiah & BI-Rate adalah kewenangan Bank Indonesia, bukan OJK.', exp: '(1), (2), dan (3) BENAR. (4) SALAH.' },
    { intro: 'Evaluasilah pernyataan berikut mengenai kurva biaya produksi jangka pendek perusahaan manufaktur:', p: ['Kurva Marginal Cost (MC) memotong kurva Average Cost (AC) dan Average Variable Cost (AVC) tepat pada titik minimumnya masing-masing.', 'Average Fixed Cost (AFC) selalu menurun secara kontinyu seiring bertambahnya volume output Q.', 'Jarak vertikal antara kurva AC dan AVC sama dengan besarnya AFC pada setiap tingkat output.', 'Fixed Cost (FC) meningkat secara proporsional setiap kali perusahaan menambah 1 unit produksi baru.'], correctKey: '123', hint: 'FC konstan dalam jangka pendek, sehingga AFC = FC/Q terus mengecil.', exp: '(1), (2), dan (3) BENAR. (4) SALAH karena FC tetap konstan dalam jangka pendek.' },
    { intro: 'Perhatikan pernyataan mengenai Neraca Pembayaran Internasional (NPI) dan sistem kurs mata uang:', p: ['Ekspor barang dan jasa dicatat pada sisi kredit (arus masuk devisa) di Transaksi Berjalan.', 'Pembayaran bunga utang luar negeri dan dividen kepada investor asing tercatat sebagai debit pada pendapatan primer.', 'Surplus Neraca Pembayaran keseluruhan cenderung menambah posisi Cadangan Devisa Bank Sentral.', 'Pada sistem kurs mengambang bebas murni, Bank Sentral wajib mematok nilai tukar tetap melalui devaluasi resmi setiap bulan.'], correctKey: '123', hint: 'Kurs mengambang bebas ditentukan mekanisme permintaan-penawaran pasar valas.', exp: '(1), (2), dan (3) BENAR. (4) SALAH karena pematokan kurs/devaluasi merupakan ciri sistem kurs tetap.' },
    { intro: 'Analisis pengaruh pajak dan subsidi terhadap keseimbangan pasar kompetitif:', p: ['Pajak spesifik per unit menggeser kurva penawaran ke kiri atas sehingga harga beli konsumen naik dan kuantitas turun.', 'Subsidi per unit menggeser kurva penawaran ke kanan bawah sehingga harga beli turun dan kuantitas keseimbangan naik.', 'Semakin inelastis kurva permintaan dibanding penawaran, semakin besar porsi beban pajak yang jatuh ke konsumen.', 'Pemberian subsidi selalu menghapus pengeluaran anggaran negara (APBN) menjadi nol.'], correctKey: '123', hint: 'Subsidi justru menimbulkan beban anggaran pemerintah sebesar s × Qs.', exp: '(1), (2), dan (3) BENAR. (4) SALAH.' },
    { intro: 'Perhatikan kaidah pencatatan Jurnal Khusus pada perusahaan dagang:', p: ['Pembelian barang dagang secara kredit dicatat ke dalam Jurnal Pembelian.', 'Pelunasan piutang dari pelanggan dengan potongan 2/10, n/30 dicatat pada Jurnal Penerimaan Kas (JKM).', 'Retur pembelian barang dagang yang sebelumnya dibeli secara kredit dicatat dalam Jurnal Umum (Memorial).', 'Pembayaran beban listrik toko secara tunai dicatat di Jurnal Penjualan.'], correctKey: '123', hint: 'Pembayaran kas tunai masuk Jurnal Pengeluaran Kas (JKK), bukan Jurnal Penjualan.', exp: '(1), (2), dan (3) BENAR. (4) SALAH.' },
    { intro: 'Evaluasilah pernyataan berikut mengenai Koperasi, BUMN, dan Ekonomi Syariah di Indonesia:', p: ['Kekuasaan tertinggi pada struktur organisasi koperasi di Indonesia berada di tangan Rapat Anggota (RAT).', 'Pembagian SHU anggota koperasi mempertimbangkan kontribusi jasa modal (simpanan) dan jasa usaha (transaksi anggota).', 'Akad Musyarakah membagi keuntungan sesuai nisbah yang disepakati, sedangkan kerugian finansial non-kelalaian ditanggung sesuai porsi penyertaan modal.', 'Seluruh BUMN berbentuk Perum wajib menawarkan sahamnya secara bebas kepada publik di Bursa Efek Indonesia.'], correctKey: '123', hint: 'Perum dimiliki 100% oleh negara dan modalnya tidak terbagi atas saham; yang berbentuk saham adalah Persero/Tbk.', exp: '(1), (2), dan (3) BENAR. (4) SALAH.' },
    { intro: 'Perhatikan pernyataan mengenai APBN, Perpajakan, dan Utang Publik:', p: ['Tarif PPh Pasal 21 UU HPP menggunakan sistem tarif progresif berjenjang berdasarkan lapisan Penghasilan Kena Pajak (PKP).', 'PPN bersifat pajak tidak langsung dan regresif secara proporsi terhadap kelompok berpendapatan sangat rendah jika tanpa pengecualian barang pokok.', 'Dana Alokasi Umum (DAU) bertujuan mengurangi ketimpangan kemampuan keuangan antar-pemerintah daerah.', 'Defisit APBN Indonesia menurut UU Keuangan Negara diperbolehkan mencapai maksimal 15% dari PDB per tahun.'], correctKey: '123', hint: 'Batas defisit APBN UU No. 17 Tahun 2003 adalah maksimal 3% dari PDB.', exp: '(1), (2), dan (3) BENAR. (4) SALAH (batas UU adalah 3% PDB).' },
  ];

  /* =========================================================================
     ROUTER UTAMA DUAL-LAYER PARAMETRIC ENGINE (92 SUB-BAB TERCAKUP 100%)
     ========================================================================= */
  function generateParametricHotsQuestion(subchapterCode, questionIndex, subMeta = {}) {
    const subCode = String(subchapterCode || '10.01.01');
    const idx = Math.max(1, Number(questionIndex) || 1);
    const rng = makeRng(subCode, idx);
    const diff = subMeta.difficulty || (subCode.startsWith('UTBK') ? 'ekstrem' : subMeta.quant ? 'menengah' : 'standar');

    /* Kelas 12 & UTBK Akuntansi */
    if (subCode === '12.01.01' || subCode === 'UTBK.03.01') return genPDA(subCode, idx, rng, diff);
    if (['12.01.02', '12.01.04', '12.02.02', '12.02.04'].includes(subCode)) return genJurnalBukuBesar(subCode, idx, rng, diff);
    if (['12.01.05', '12.01.06', '12.01.07', '12.02.06', '12.02.07', '12.04.01', 'UTBK.03.02'].includes(subCode)) return genAJPWorksheetPenutup(subCode, idx, rng, diff);
    if (['12.02.01', '12.02.03', '12.02.05', '12.04.02', 'UTBK.03.03'].includes(subCode)) return genHPPPersediaanDagang(subCode, idx, rng, diff);
    if (subCode.startsWith('12.03') || subCode === '12.01.03' || subCode === '12.04.03') return genRasioDigitalAudit(subCode, idx, rng, diff);

    /* UTBK Sebab-Akibat & Multi-Pernyataan */
    if (subCode === 'UTBK.03.04') {
      const item = UTBK_SEBAB_BANK[(idx - 1) % UTBK_SEBAB_BANK.length];
      return buildSebabAkibat(item, rng, subCode, idx, 'ekstrem');
    }
    if (subCode === 'UTBK.03.05') {
      const item = UTBK_KOMPLEKS_BANK[(idx - 1) % UTBK_KOMPLEKS_BANK.length];
      return buildKompleks(item, rng, subCode, idx, 'ekstrem');
    }

    /* Kelas 10 & UTBK Mikro */
    if (subCode.startsWith('10.01') || subCode === 'UTBK.01.01') return genOpportunityCostSistem(subCode, idx, rng, diff);
    if (subCode === '10.02.02') return genElastisitas(subCode, idx, rng, diff);
    if (subCode.startsWith('10.02') || subCode === 'UTBK.01.02') return genKeseimbanganPajakSubsidi(subCode, idx, rng, diff);
    if (subCode.startsWith('10.03') || ['UTBK.01.03', 'UTBK.01.04', 'UTBK.01.05'].includes(subCode)) return genBiayaPasarKonsumenProdusen(subCode, idx, rng, diff);
    if (subCode.startsWith('10.04') || subCode.startsWith('10.05') || subCode.startsWith('10.06') || subCode.startsWith('10.07')) return genLJKKoperasiManajemenSyariah(subCode, idx, rng, diff);

    /* Kelas 11 & UTBK Makro */
    if (subCode.startsWith('11.01') || subCode === 'UTBK.02.05') return genPDBPendapatanNasional(subCode, idx, rng, diff);
    if (subCode.startsWith('11.02') || subCode.startsWith('11.03') || ['UTBK.02.01', 'UTBK.02.02', 'UTBK.02.03'].includes(subCode)) return genInflasiMoneterFiskal(subCode, idx, rng, diff);
    if (subCode.startsWith('11.04') || subCode.startsWith('12.05') || subCode === 'UTBK.02.04') return genPerdaganganKursNPI(subCode, idx, rng, diff);
    if (subCode.startsWith('11.05') || subCode.startsWith('11.06')) return genAPBNPajakPasarModal(subCode, idx, rng, diff);

    /* Fallback kelas berdasarkan prefix */
    if (subCode.startsWith('12')) return genPDA(subCode, idx, rng, diff);
    if (subCode.startsWith('11')) return genPDBPendapatanNasional(subCode, idx, rng, diff);
    return genKeseimbanganPajakSubsidi(subCode, idx, rng, diff);
  }

  const api = { generateParametricHotsQuestion };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.EkoPuncak = root.EkoPuncak || {};
    root.EK = root.EkoPuncak;
    root.EkoPuncak.data = root.EkoPuncak.data || {};
    root.EkoPuncak.data.hotsParametricEngine = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
