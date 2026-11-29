/* =========================================================
   EkoPuncak — Studio Video 3D/AI Data (gabungan scene Kelas 10–12)
   ========================================================= */
/* =========================================================
   EkoPuncak — Video AI Scenes (Bagian A: Kelas 10 & 11)
   1. demand-supply : Pergeseran Kurva Permintaan & Penawaran (3D)
   2. circular-flow : Circular Flow Diagram 4 Sektor (3D)
   3. monetary-fiscal: BI-Rate & Kebijakan Fiskal Kendalikan Inflasi
   ========================================================= */
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
;(function (EK) {
  const u = EK.u;
  const V = EK.videos;

  /* =========================================================
     1. KELAS 10 — Pergeseran Kurva Permintaan & Penawaran (3D)
     ========================================================= */
  V.register({
    id: 'demand-supply',
    kelas: 10,
    chapterId: 'k10-2',
    title: 'Pergeseran Kurva Permintaan & Penawaran Menuju Keseimbangan',
    subtitle: 'Visualisasi 3D pergeseran kurva D & S serta pembentukan titik ekuilibrium baru',
    duration: 28,
    style: '3D Isometric Curve Space',
    captions: [
      [0, 'Selamat datang! Mari amati bagaimana pasar mencapai titik keseimbangan dalam ruang 3D.'],
      [3.5, 'Kurva Permintaan (D₁) miring ke bawah: saat harga turun, jumlah yang diminta naik.'],
      [8, 'Kurva Penawaran (S₁) miring ke atas: saat harga naik, produsen menawarkan lebih banyak.'],
      [12.5, 'Perpotongan D₁ dan S₁ membentuk Keseimbangan Awal E₁ pada P₁ = Rp20.000 dan Q₁ = 500 unit.'],
      [17, 'Pendapatan konsumen meningkat! Kurva Permintaan bergeser ke kanan menjadi D₂ (surplus permintaan).'],
      [21.5, 'Harga terdorong naik ke E₂ (P₂ = Rp26.000, Q₂ = 650). Lalu teknologi baru menggeser S₁ ke S₂!'],
      [25, 'Ekuilibrium akhir E₃ tercapai: kuantitas melonjak ke Q₃ = 800 dengan harga stabil kembali.'],
    ],
    quiz: [
      { q: 'Berdasarkan video, apa yang terjadi pada kurva permintaan ketika pendapatan masyarakat meningkat?', opts: ['Kurva D bergeser ke kanan (D₁ → D₂)', 'Kurva D bergeser ke kiri', 'Bergerak sepanjang kurva D₁', 'Kurva S bergeser ke kiri'], a: 0, exp: 'Pendapatan adalah faktor di luar harga barang itu sendiri sehingga menggeser seluruh kurva D ke kanan.' },
      { q: 'Saat D₁ bergeser ke D₂ sementara penawaran tetap di S₁, bagaimana perubahan titik keseimbangan?', opts: ['Harga dan jumlah keseimbangan sama-sama naik (ke E₂)', 'Harga turun, jumlah naik', 'Harga naik, jumlah turun', 'Tidak berubah'], a: 0, exp: 'Pergeseran permintaan ke kanan mendorong harga keseimbangan naik dari Rp20.000 ke Rp26.000 dan Q naik ke 650.' },
      { q: 'Mengapa inovasi teknologi pada tahap akhir video mampu menurunkan kembali harga dari E₂ ke E₃?', opts: ['Karena kurva penawaran bergeser ke kanan (S₁ → S₂)', 'Karena permintaan menghilang', 'Karena pemerintah menetapkan harga tertinggi', 'Karena biaya produksi naik'], a: 0, exp: 'Teknologi menurunkan biaya produksi sehingga penawaran bertambah (S₁ → S₂), membuat barang lebih melimpah.' },
    ],
    build(plane, H) {
      plane.innerHTML = `
        <svg viewBox="0 0 1600 900">
          <defs>
            <linearGradient id="dsBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0b192e"/>
              <stop offset="100%" stop-color="#050811"/>
            </linearGradient>
            <linearGradient id="dGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0284c7"/>
            </linearGradient>
            <linearGradient id="sGrad" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stop-color="#34d399"/><stop offset="100%" stop-color="#10b981"/>
            </linearGradient>
            <filter id="glow"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          </defs>
          <rect width="1600" height="900" fill="url(#dsBg)"/>
          ${H.grid('rgba(56,189,248,0.06)')}

          <!-- 3D Floor Platform -->
          <g data-k="stage">
            <polygon points="240,740 310,680 1280,680 1210,740" fill="rgba(16,185,129,0.08)" stroke="rgba(52,211,153,0.3)"/>
            <polygon points="240,150 310,90 310,680 240,740" fill="rgba(56,189,248,0.06)" stroke="rgba(56,189,248,0.25)"/>
            <!-- Grid lines inside graph -->
            ${[1, 2, 3, 4].map((i) => `<line x1="280" y1="${700 - i * 120}" x2="1200" y2="${700 - i * 120}" stroke="rgba(255,255,255,0.07)" stroke-dasharray="6 8"/>`).join('')}
            ${[1, 2, 3, 4, 5].map((i) => `<line x1="${280 + i * 165}" y1="160" x2="${280 + i * 165}" y2="700" stroke="rgba(255,255,255,0.07)" stroke-dasharray="6 8"/>`).join('')}
            <!-- Axes -->
            <line x1="280" y1="700" x2="280" y2="130" stroke="#94a3b8" stroke-width="4"/>
            <line x1="280" y1="700" x2="1240" y2="700" stroke="#94a3b8" stroke-width="4"/>
            <text x="255" y="135" text-anchor="end" fill="#e2e8f0" font-size="22" font-weight="800">P (Harga)</text>
            <text x="1245" y="738" text-anchor="end" fill="#e2e8f0" font-size="22" font-weight="800">Q (Kuantitas)</text>

            <!-- Curves -->
            <path data-k="d1" d="M 340 210 Q 670 430 1020 650" fill="none" stroke="url(#dGrad)" stroke-width="8" stroke-linecap="round" filter="url(#glow)"/>
            <text data-k="d1Lbl" x="1035" y="655" fill="#38bdf8" font-size="26" font-weight="800">D₁</text>

            <path data-k="s1" d="M 340 650 Q 670 430 1020 210" fill="none" stroke="url(#sGrad)" stroke-width="8" stroke-linecap="round" filter="url(#glow)"/>
            <text data-k="s1Lbl" x="1035" y="215" fill="#34d399" font-size="26" font-weight="800">S₁</text>

            <!-- Shifted D2 -->
            <g data-k="d2G" opacity="0">
              <path d="M 480 180 Q 810 400 1160 620" fill="none" stroke="#60a5fa" stroke-width="8" stroke-dasharray="14 8" stroke-linecap="round" filter="url(#glow)"/>
              <text x="1175" y="625" fill="#93c5fd" font-size="26" font-weight="800">D₂</text>
              <!-- Shift arrows -->
              <g fill="#fbbf24" stroke="#fbbf24" stroke-width="3">
                <line x1="520" y1="330" x2="635" y2="305"/>
                <polygon points="635,305 620,300 623,315"/>
                <line x1="760" y1="490" x2="875" y2="465"/>
                <polygon points="875,465 860,460 863,475"/>
              </g>
            </g>

            <!-- Shifted S2 -->
            <g data-k="s2G" opacity="0">
              <path d="M 480 680 Q 810 460 1160 240" fill="none" stroke="#6ee7b7" stroke-width="8" stroke-dasharray="14 8" stroke-linecap="round" filter="url(#glow)"/>
              <text x="1175" y="245" fill="#6ee7b7" font-size="26" font-weight="800">S₂</text>
            </g>

            <!-- E1 -->
            <g data-k="e1" opacity="0">
              <line x1="280" y1="430" x2="680" y2="430" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="6 6"/>
              <line x1="680" y1="430" x2="680" y2="700" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="6 6"/>
              <circle cx="680" cy="430" r="14" fill="#fbbf24" stroke="#fff" stroke-width="4" filter="url(#glow)"/>
              <text x="268" y="436" text-anchor="end" fill="#fde047" font-size="18" font-weight="700">P₁ = 20rb</text>
              <text x="680" y="732" text-anchor="middle" fill="#fde047" font-size="18" font-weight="700">Q₁ = 500</text>
              <rect x="615" y="365" width="130" height="40" rx="10" fill="#fbbf24"/>
              <text x="680" y="391" text-anchor="middle" fill="#0a0e17" font-size="18" font-weight="800">E₁ Awal</text>
            </g>

            <!-- E2 -->
            <g data-k="e2" opacity="0">
              <line x1="280" y1="365" x2="778" y2="365" stroke="#f472b6" stroke-width="2.5" stroke-dasharray="6 6"/>
              <line x1="778" y1="365" x2="778" y2="700" stroke="#f472b6" stroke-width="2.5" stroke-dasharray="6 6"/>
              <circle cx="778" cy="365" r="14" fill="#f472b6" stroke="#fff" stroke-width="4" filter="url(#glow)"/>
              <text x="268" y="370" text-anchor="end" fill="#f9a8d4" font-size="18" font-weight="700">P₂ = 26rb</text>
              <text x="778" y="732" text-anchor="middle" fill="#f9a8d4" font-size="18" font-weight="700">Q₂ = 650</text>
              <rect x="720" y="302" width="120" height="38" rx="10" fill="#f472b6"/>
              <text x="780" y="327" text-anchor="middle" fill="#0a0e17" font-size="18" font-weight="800">E₂ Baru</text>
            </g>

            <!-- E3 -->
            <g data-k="e3" opacity="0">
              <line x1="875" y1="430" x2="875" y2="700" stroke="#34d399" stroke-width="2.5" stroke-dasharray="6 6"/>
              <circle cx="875" cy="430" r="15" fill="#34d399" stroke="#fff" stroke-width="4" filter="url(#glow)"/>
              <text x="875" y="732" text-anchor="middle" fill="#6ee7b7" font-size="18" font-weight="700">Q₃ = 800</text>
              <rect x="810" y="455" width="130" height="38" rx="10" fill="#34d399"/>
              <text x="875" y="480" text-anchor="middle" fill="#052e1c" font-size="18" font-weight="800">E₃ Akhir</text>
            </g>
          </g>

          <!-- Right telemetry panel -->
          <g transform="translate(1285,150)">
            <rect width="265" height="540" rx="22" fill="rgba(15,23,42,0.85)" stroke="rgba(255,255,255,0.1)"/>
            <text x="24" y="44" fill="#94a3b8" font-size="14" font-weight="800" letter-spacing="2">TELEMETRI PASAR</text>
            <text x="24" y="92" fill="#94a3b8" font-size="15">Harga Ekuilibrium</text>
            <text data-k="pVal" x="24" y="130" fill="#fbbf24" font-size="32" font-weight="800">Rp20.000</text>
            <text x="24" y="185" fill="#94a3b8" font-size="15">Kuantitas (Q*)</text>
            <text data-k="qVal" x="24" y="222" fill="#38bdf8" font-size="32" font-weight="800">500 unit</text>
            <line x1="24" y1="252" x2="241" y2="252" stroke="rgba(255,255,255,0.08)"/>
            <text x="24" y="286" fill="#94a3b8" font-size="14" font-weight="700">STATUS KURVA</text>
            <text data-k="statusTxt" x="24" y="318" fill="#e2e8f0" font-size="17" font-weight="700">Menunggu Kurva...</text>
            <!-- 3D Iso Bars -->
            <g transform="translate(85,495)">
              ${H.isoBox(0, 0, 28, 90, '#60a5fa', '#2563eb', '#1d4ed8', 'barD')}
              <text x="0" y="30" text-anchor="middle" fill="#93c5fd" font-size="14" font-weight="700">D</text>
            </g>
            <g transform="translate(180,495)">
              ${H.isoBox(0, 0, 28, 90, '#6ee7b7', '#10b981', '#047857', 'barS')}
              <text x="0" y="30" text-anchor="middle" fill="#6ee7b7" font-size="14" font-weight="700">S</text>
            </g>
          </g>

          ${H.titleCard('Pergeseran Kurva D & S', 'Visualisasi 3D Menuju Keseimbangan Pasar · Kelas 10', '#34d399')}
        </svg>`;

      const d1 = H.k(plane, 'd1'), s1 = H.k(plane, 's1');
      const d1Lbl = H.k(plane, 'd1Lbl'), s1Lbl = H.k(plane, 's1Lbl');
      const e1 = H.k(plane, 'e1'), e2 = H.k(plane, 'e2'), e3 = H.k(plane, 'e3');
      const d2G = H.k(plane, 'd2G'), s2G = H.k(plane, 's2G');
      const pVal = H.k(plane, 'pVal'), qVal = H.k(plane, 'qVal'), statusTxt = H.k(plane, 'statusTxt');
      const title = H.k(plane, 'title');

      return {
        render(t) {
          // 3D camera tilt
          const rx = 8 * Math.sin(t * 0.35);
          const ry = -10 + 12 * Math.cos(t * 0.25);
          plane.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;

          H.op(title, 1 - u.seg(t, 2.4, 3.3));
          H.draw(d1, u.seg(t, 3.5, 7.2));
          H.op(d1Lbl, u.seg(t, 6.5, 7.5));
          H.draw(s1, u.seg(t, 8, 11.8));
          H.op(s1Lbl, u.seg(t, 11, 12));

          H.show(e1, t, 12.4, 13.4);
          H.show(d2G, t, 17, 19.2);
          H.show(e2, t, 20.5, 21.5);
          H.show(s2G, t, 23.2, 24.8);
          H.show(e3, t, 25, 26);

          if (t < 12.4) {
            pVal.textContent = '—'; qVal.textContent = '—';
            statusTxt.textContent = t < 8 ? 'Membentuk Kurva D₁' : 'Membentuk Kurva S₁';
          } else if (t < 20.5) {
            pVal.textContent = 'Rp20.000'; qVal.textContent = '500 unit';
            statusTxt.textContent = t < 17 ? 'E₁ Seimbang (Qd = Qs)' : 'D₁ → D₂ (Pendapatan ↑)';
          } else if (t < 25) {
            const p = Math.round(u.lerp(20000, 26000, u.seg(t, 20.5, 21.5)));
            const q = Math.round(u.lerp(500, 650, u.seg(t, 20.5, 21.5)));
            pVal.textContent = u.rupiah(p); qVal.textContent = q + ' unit';
            statusTxt.textContent = t < 23 ? 'E₂ Baru (Harga Naik)' : 'S₁ → S₂ (Teknologi ↑)';
          } else {
            const p = Math.round(u.lerp(26000, 20000, u.seg(t, 25, 26)));
            const q = Math.round(u.lerp(650, 800, u.seg(t, 25, 26)));
            pVal.textContent = u.rupiah(p); qVal.textContent = q + ' unit';
            statusTxt.textContent = 'E₃ Stabil (Output ↑↑)';
          }
        },
      };
    },
  });

  /* =========================================================
     2. KELAS 10 — Circular Flow Diagram 4 Sektor (3D)
     ========================================================= */
  V.register({
    id: 'circular-flow',
    kelas: 10,
    chapterId: 'k10-1',
    title: 'Diagram Aliran Melingkar (Circular Flow) 4 Sektor',
    subtitle: 'Arus faktor produksi, barang/jasa, pajak, subsidi, serta ekspor-impor',
    duration: 27,
    style: '3D Economic Network',
    captions: [
      [0, 'Mari memetakan interaksi 4 Pelaku Ekonomi dalam Circular Flow Diagram!'],
      [3, 'Empat pelaku utama: RTK (Konsumen), RTP (Produsen), Pemerintah, dan Masyarakat Luar Negeri.'],
      [7.5, 'RTK menyerahkan faktor produksi (tenaga kerja, tanah, modal) ke RTP melalui Pasar Input.'],
      [12, 'Sebagai balas jasa, RTP membayar sewa, upah, bunga, dan laba (pendapatan) kepada RTK.'],
      [16.5, 'RTP menjual barang & jasa ke RTK melalui Pasar Output; RTK membayar dengan pengeluaran konsumsi.'],
      [20.5, 'Pemerintah memungut pajak dari RTK & RTP lalu mengembalikannya sebagai subsidi dan layanan publik.'],
      [24, 'Masyarakat Luar Negeri terhubung lewat arus Ekspor & Impor serta aliran devisa.'],
    ],
    quiz: [
      { q: 'Apa yang diserahkan Rumah Tangga Konsumen (RTK) kepada Rumah Tangga Produsen (RTP) melalui Pasar Input?', opts: ['Faktor produksi (tenaga kerja, modal, alam, keahlian)', 'Barang dan jasa akhir', 'Subsidi dan fasilitas publik', 'Pajak penghasilan'], a: 0, exp: 'RTK adalah pemilik faktor produksi yang ditawarkan kepada perusahaan di pasar faktor produksi (input).' },
      { q: 'Balas jasa yang diterima RTK dari RTP atas penyerahan faktor produksi berupa…', opts: ['Sewa, upah/gaji, bunga, dan laba', 'Pajak dan retribusi', 'Barang konsumsi gratis', 'Bea masuk impor'], a: 0, exp: 'Tanah → sewa (rent), tenaga kerja → upah (wage), modal → bunga (interest), keahlian → laba (profit).' },
      { q: 'Peran utama Pemerintah dalam arus melingkar 4 sektor terhadap RTK dan RTP adalah…', opts: ['Memungut pajak serta memberi subsidi & belanja publik', 'Hanya mengekspor barang ke luar negeri', 'Menentukan kurs valuta asing sendiri', 'Menghapus pasar faktor produksi'], a: 0, exp: 'Pemerintah menerima pajak dari RTK/RTP dan menyalurkannya kembali melalui belanja negara, subsidi, dan fasilitas umum.' },
    ],
    build(plane, H) {
      const nodeBox = (x, y, title, sub, col, k) => `
        <g data-k="${k}" transform="translate(${x},${y})">
          <rect x="-155" y="-58" width="310" height="116" rx="22" fill="#0f172a" stroke="${col}" stroke-width="4" filter="url(#cfGlow)"/>
          <circle cx="-110" cy="0" r="26" fill="${col}" opacity="0.2"/>
          <circle cx="-110" cy="0" r="14" fill="${col}"/>
          <text x="-68" y="-8" fill="#fff" font-size="22" font-weight="800">${title}</text>
          <text x="-68" y="22" fill="#94a3b8" font-size="15" font-weight="600">${sub}</text>
        </g>`;

      plane.innerHTML = `
        <svg viewBox="0 0 1600 900">
          <defs>
            <filter id="cfGlow"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          </defs>
          <rect width="1600" height="900" fill="#070d19"/>
          ${H.grid('rgba(52,211,153,0.05)')}

          <!-- Market Badges Top & Bottom -->
          <g data-k="mInput" opacity="0">
            <rect x="650" y="60" width="300" height="54" rx="27" fill="rgba(56,189,248,0.15)" stroke="#38bdf8" stroke-width="2"/>
            <text x="800" y="94" text-anchor="middle" fill="#bae6fd" font-size="18" font-weight="800">PASAR INPUT (Faktor Produksi)</text>
          </g>
          <g data-k="mOutput" opacity="0">
            <rect x="650" y="786" width="300" height="54" rx="27" fill="rgba(52,211,153,0.15)" stroke="#34d399" stroke-width="2"/>
            <text x="800" y="820" text-anchor="middle" fill="#a7f3d0" font-size="18" font-weight="800">PASAR OUTPUT (Barang & Jasa)</text>
          </g>

          <!-- Flow Paths -->
          <path data-k="pFactor" d="M 310 380 C 360 140, 1240 140, 1290 380" fill="none" stroke="#38bdf8" stroke-width="6" stroke-dasharray="12 10"/>
          <path data-k="pIncome" d="M 1250 380 C 1180 215, 420 215, 350 380" fill="none" stroke="#fbbf24" stroke-width="6"/>
          <path data-k="pGoods" d="M 1290 500 C 1240 755, 360 755, 310 500" fill="none" stroke="#34d399" stroke-width="6"/>
          <path data-k="pSpend" d="M 350 500 C 420 680, 1180 680, 1250 500" fill="none" stroke="#f472b6" stroke-width="6" stroke-dasharray="12 10"/>

          <!-- Gov & Foreign lines -->
          <g data-k="govLines" opacity="0" stroke="#a78bfa" stroke-width="4" stroke-dasharray="8 8" fill="none">
            <line x1="415" y1="415" x2="645" y2="330"/>
            <line x1="1185" y1="415" x2="955" y2="330"/>
            <text x="515" y="348" fill="#c4b5fd" font-size="16" font-weight="700">Pajak & Subsidi</text>
            <text x="1085" y="348" text-anchor="end" fill="#c4b5fd" font-size="16" font-weight="700">Pajak & Belanja</text>
          </g>
          <g data-k="lnLines" opacity="0" stroke="#fb923c" stroke-width="4" stroke-dasharray="8 8" fill="none">
            <line x1="415" y1="470" x2="645" y2="575"/>
            <line x1="1185" y1="470" x2="955" y2="575"/>
            <text x="510" y="555" fill="#fdba74" font-size="16" font-weight="700">Impor & Devisa</text>
            <text x="1090" y="555" text-anchor="end" fill="#fdba74" font-size="16" font-weight="700">Ekspor & Devisa</text>
          </g>

          <!-- Flow labels -->
          <text data-k="lFactor" x="800" y="158" text-anchor="middle" fill="#38bdf8" font-size="18" font-weight="800" opacity="0">Arus Faktor Produksi (Tenaga Kerja, Tanah, Modal)</text>
          <text data-k="lIncome" x="800" y="232" text-anchor="middle" fill="#fbbf24" font-size="18" font-weight="800" opacity="0">Arus Uang: Sewa, Upah, Bunga, Laba</text>
          <text data-k="lSpend" x="800" y="665" text-anchor="middle" fill="#f472b6" font-size="18" font-weight="800" opacity="0">Arus Uang: Pengeluaran Konsumsi</text>
          <text data-k="lGoods" x="800" y="748" text-anchor="middle" fill="#34d399" font-size="18" font-weight="800" opacity="0">Arus Barang & Jasa</text>

          <!-- Moving orbs -->
          <circle data-k="orb1" r="11" fill="#38bdf8" filter="url(#cfGlow)" opacity="0"/>
          <circle data-k="orb2" r="11" fill="#fbbf24" filter="url(#cfGlow)" opacity="0"/>
          <circle data-k="orb3" r="11" fill="#34d399" filter="url(#cfGlow)" opacity="0"/>
          <circle data-k="orb4" r="11" fill="#f472b6" filter="url(#cfGlow)" opacity="0"/>

          <!-- 4 Actor Boxes -->
          ${nodeBox(260, 440, 'RTK', 'Rumah Tangga Konsumen', '#38bdf8', 'nRTK')}
          ${nodeBox(1340, 440, 'RTP', 'Rumah Tangga Produsen', '#34d399', 'nRTP')}
          ${nodeBox(800, 325, 'PEMERINTAH', 'Pajak · Subsidi · APBN', '#a78bfa', 'nGov')}
          ${nodeBox(800, 585, 'LUAR NEGERI', 'Ekspor · Impor · Valas', '#fb923c', 'nLN')}

          ${H.titleCard('Circular Flow 4 Sektor', 'Arus Melingkar Kegiatan Ekonomi · Kelas 10', '#38bdf8')}
        </svg>`;

      const follow = (path, orb, t, start) => {
        if (t < start) { H.op(orb, 0); return; }
        H.op(orb, 1);
        const len = path.getTotalLength();
        const pt = path.getPointAtLength(((t - start) * 0.28 % 1) * len);
        H.attr(orb, { cx: pt.x, cy: pt.y });
      };

      const pFactor = H.k(plane, 'pFactor'), pIncome = H.k(plane, 'pIncome');
      const pGoods = H.k(plane, 'pGoods'), pSpend = H.k(plane, 'pSpend');
      const orb1 = H.k(plane, 'orb1'), orb2 = H.k(plane, 'orb2'), orb3 = H.k(plane, 'orb3'), orb4 = H.k(plane, 'orb4');

      return {
        render(t) {
          plane.style.transform = `rotateX(${(7 * Math.cos(t * 0.3)).toFixed(2)}deg) rotateY(${(9 * Math.sin(t * 0.25)).toFixed(2)}deg)`;
          H.op(H.k(plane, 'title'), 1 - u.seg(t, 2.2, 3));

          ['nRTK', 'nRTP', 'nGov', 'nLN'].forEach((k, i) => H.show(H.k(plane, k), t, 3 + i * 0.4, 3.8 + i * 0.4));
          H.show(H.k(plane, 'mInput'), t, 7.2, 8);
          H.draw(pFactor, u.seg(t, 7.5, 11));
          H.show(H.k(plane, 'lFactor'), t, 8, 9);
          follow(pFactor, orb1, t, 8);

          H.draw(pIncome, u.seg(t, 12, 15.5));
          H.show(H.k(plane, 'lIncome'), t, 12.4, 13.4);
          follow(pIncome, orb2, t, 12.5);

          H.show(H.k(plane, 'mOutput'), t, 16.2, 17);
          H.draw(pGoods, u.seg(t, 16.5, 19.2));
          H.draw(pSpend, u.seg(t, 17.2, 20));
          H.show(H.k(plane, 'lGoods'), t, 16.8, 17.8);
          H.show(H.k(plane, 'lSpend'), t, 17.5, 18.5);
          follow(pGoods, orb3, t, 17);
          follow(pSpend, orb4, t, 17.5);

          H.show(H.k(plane, 'govLines'), t, 20.5, 22);
          H.show(H.k(plane, 'lnLines'), t, 24, 25.5);
        },
      };
    },
  });

  /* =========================================================
     3. KELAS 11 — BI-Rate & Kebijakan Fiskal Kendalikan Inflasi
     ========================================================= */
  V.register({
    id: 'monetary-fiscal',
    kelas: 11,
    chapterId: 'k11-5',
    title: 'Simulasi BI-Rate & Kebijakan Fiskal Mengendalikan Inflasi',
    subtitle: 'Bagaimana Bank Indonesia & Pemerintah meredam lonjakan harga dan menjaga stabilitas',
    duration: 28,
    style: '3D Macro Control Room',
    captions: [
      [0, 'Inflasi melonjak ke 7,8%! Daya beli masyarakat tertekan karena uang beredar terlalu banyak.'],
      [4, 'Bank Indonesia bertindak: menaikkan suku bunga acuan BI-Rate dari 5,50% menjadi 6,50%.'],
      [9, 'Suku bunga tabungan & kredit ikut naik → masyarakat menabung, pinjaman konsumtif berkurang.'],
      [14, 'BI juga melakukan Operasi Pasar Terbuka (menjual SRBI/SBN) & menaikkan GWM perbankan.'],
      [19, 'Bersamaan itu, Pemerintah menerapkan Fiskal Kontraktif: menaikkan pajak & menahan belanja nonprioritas.'],
      [23.5, 'Jumlah uang beredar (JUB) menyusut → permintaan agregat terkendali → inflasi turun ke 2,8%!'],
    ],
    quiz: [
      { q: 'Ketika inflasi tinggi (7,8%), langkah kebijakan moneter kontraktif yang diambil Bank Indonesia dalam video adalah…', opts: ['Menaikkan BI-Rate dari 5,50% ke 6,50%', 'Menurunkan BI-Rate hingga 3%', 'Membeli surat berharga dari masyarakat', 'Menurunkan Giro Wajib Minimum (GWM)'], a: 0, exp: 'Kenaikan BI-Rate mendorong suku bunga simpanan & kredit naik sehingga jumlah uang beredar berkurang.' },
      { q: 'Bagaimana kebijakan fiskal pemerintah membantu BI dalam menekan inflasi?', opts: ['Menaikkan pajak dan menghemat belanja pemerintah', 'Menurunkan pajak dan memperbesar subsidi konsumtif', 'Mencetak uang baru', 'Menetapkan kurs valas'], a: 0, exp: 'Fiskal kontraktif mengurangi permintaan agregat melalui kenaikan tarif pajak dan pengendalian belanja negara.' },
      { q: 'Urutan transmisi kebijakan moneter ketat yang benar adalah…', opts: ['BI-Rate naik → bunga kredit naik → JUB turun → inflasi turun', 'BI-Rate naik → kredit melonjak → JUB naik → inflasi turun', 'BI-Rate turun → tabungan naik → inflasi turun', 'Pajak turun → JUB turun → inflasi naik'], a: 0, exp: 'Kenaikan suku bunga acuan mengerem penyaluran kredit, menyerap likuiditas, dan menurunkan tekanan inflasi.' },
    ],
    build(plane, H) {
      plane.innerHTML = `
        <svg viewBox="0 0 1600 900">
          <defs>
            <linearGradient id="hotGrad" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stop-color="#10b981"/>
              <stop offset="50%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#f43f5e"/>
            </linearGradient>
          </defs>
          <rect width="1600" height="900" fill="#070c18"/>
          ${H.grid('rgba(56,189,248,0.05)')}

          <!-- Left: Bank Indonesia Tower -->
          <g transform="translate(110,140)">
            <rect width="410" height="620" rx="26" fill="rgba(15,23,42,0.88)" stroke="rgba(56,189,248,0.35)" stroke-width="2"/>
            <text x="34" y="50" fill="#38bdf8" font-size="16" font-weight="800" letter-spacing="2">KEBIJAKAN MONETER · BANK INDONESIA</text>
            <text x="34" y="88" fill="#fff" font-size="28" font-weight="800">Suku Bunga BI-Rate</text>

            <!-- Dial -->
            <g transform="translate(205,230)">
              <circle r="98" fill="#091022" stroke="rgba(255,255,255,0.1)" stroke-width="14"/>
              <path d="M -78 55 A 95 95 0 1 1 78 55" fill="none" stroke="#38bdf8" stroke-width="14" stroke-linecap="round"/>
              <line data-k="biNeedle" x1="0" y1="0" x2="-45" y2="-62" stroke="#fbbf24" stroke-width="6" stroke-linecap="round"/>
              <circle r="12" fill="#fbbf24"/>
              <text data-k="biTxt" x="0" y="54" text-anchor="middle" fill="#fff" font-size="34" font-weight="800">5,50%</text>
            </g>

            <!-- Instruments -->
            <g transform="translate(34,375)">
              <rect data-k="optBox" width="342" height="64" rx="14" fill="rgba(56,189,248,0.08)" stroke="rgba(56,189,248,0.3)"/>
              <text x="20" y="28" fill="#bae6fd" font-size="15" font-weight="800">Operasi Pasar Terbuka (OPT)</text>
              <text data-k="optSub" x="20" y="50" fill="#94a3b8" font-size="14">Menunggu instruksi...</text>

              <rect data-k="gwmBox" y="82" width="342" height="64" rx="14" fill="rgba(56,189,248,0.08)" stroke="rgba(56,189,248,0.3)"/>
              <text x="20" y="110" fill="#bae6fd" font-size="15" font-weight="800">Giro Wajib Minimum (GWM)</text>
              <text data-k="gwmSub" x="20" y="132" fill="#94a3b8" font-size="14">Cadangan wajib bank umum</text>

              <rect y="164" width="342" height="60" rx="14" fill="rgba(16,185,129,0.08)" stroke="rgba(16,185,129,0.25)"/>
              <text x="20" y="200" fill="#a7f3d0" font-size="15" font-weight="700">Kredit Konsumtif: <tspan data-k="loanTxt" fill="#fff">Tinggi</tspan></text>
            </g>
          </g>

          <!-- Center: Inflation Thermometer & Money Pool -->
          <g transform="translate(565,140)">
            <rect width="470" height="620" rx="26" fill="rgba(15,23,42,0.88)" stroke="rgba(255,255,255,0.12)" stroke-width="2"/>
            <text x="235" y="50" text-anchor="middle" fill="#94a3b8" font-size="16" font-weight="800" letter-spacing="2">INDIKATOR STABILITAS MAKRO</text>
            <text data-k="infNum" x="235" y="110" text-anchor="middle" fill="#f43f5e" font-size="52" font-weight="800">7,8%</text>
            <text data-k="infTag" x="235" y="140" text-anchor="middle" fill="#fda4af" font-size="16" font-weight="700">INFLASI TINGGI · DI ATAS SASARAN</text>

            <!-- Thermometer -->
            <g transform="translate(115,180)">
              <rect x="0" y="0" width="46" height="310" rx="23" fill="#091022" stroke="rgba(255,255,255,0.15)" stroke-width="3"/>
              <rect data-k="thermoFill" x="7" y="40" width="32" height="260" rx="16" fill="url(#hotGrad)"/>
              <circle cx="23" cy="310" r="34" fill="#f43f5e"/>
              <text x="68" y="30" fill="#fda4af" font-size="14" font-weight="700">8% Panas</text>
              <text x="68" y="170" fill="#fde047" font-size="14" font-weight="700">5% Waspada</text>
              <text x="68" y="275" fill="#6ee7b7" font-size="14" font-weight="700">2,5%±1% Target BI</text>
            </g>

            <!-- Money supply tank -->
            <g transform="translate(275,185)">
              <text x="70" y="-8" text-anchor="middle" fill="#cbd5e1" font-size="15" font-weight="800">Uang Beredar (JUB)</text>
              <rect x="0" y="10" width="140" height="300" rx="18" fill="#091022" stroke="rgba(255,255,255,0.15)" stroke-width="3"/>
              <rect data-k="jubFill" x="8" y="30" width="124" height="272" rx="12" fill="rgba(251,191,36,0.35)" stroke="#fbbf24"/>
              <text data-k="jubTxt" x="70" y="175" text-anchor="middle" fill="#fde047" font-size="22" font-weight="800">BERLEBIH</text>
            </g>

            <rect x="35" y="535" width="400" height="54" rx="14" fill="rgba(255,255,255,0.04)"/>
            <text data-k="summaryTxt" x="235" y="568" text-anchor="middle" fill="#e2e8f0" font-size="16" font-weight="700">Likuiditas berlebih mendorong harga naik</text>
          </g>

          <!-- Right: Fiscal Policy -->
          <g transform="translate(1080,140)">
            <rect width="410" height="620" rx="26" fill="rgba(15,23,42,0.88)" stroke="rgba(245,158,11,0.35)" stroke-width="2"/>
            <text x="34" y="50" fill="#fbbf24" font-size="16" font-weight="800" letter-spacing="2">KEBIJAKAN FISKAL · PEMERINTAH</text>
            <text x="34" y="88" fill="#fff" font-size="28" font-weight="800">Instrumen APBN</text>

            <g transform="translate(34,130)">
              <rect width="342" height="195" rx="18" fill="rgba(245,158,11,0.08)" stroke="rgba(245,158,11,0.3)"/>
              <text x="24" y="40" fill="#fde047" font-size="18" font-weight="800">1. Tarif Pajak (T)</text>
              <text data-k="taxTxt" x="24" y="82" fill="#fff" font-size="32" font-weight="800">Normal</text>
              <text x="24" y="118" fill="#94a3b8" font-size="14">Menyerap daya beli berlebih</text>
              <rect x="24" y="140" width="294" height="14" rx="7" fill="rgba(255,255,255,0.08)"/>
              <rect data-k="taxBar" x="24" y="140" width="130" height="14" rx="7" fill="#fbbf24"/>
            </g>

            <g transform="translate(34,355)">
              <rect width="342" height="195" rx="18" fill="rgba(16,185,129,0.08)" stroke="rgba(16,185,129,0.3)"/>
              <text x="24" y="40" fill="#6ee7b7" font-size="18" font-weight="800">2. Belanja Pemerintah (G)</text>
              <text data-k="govTxt" x="24" y="82" fill="#fff" font-size="32" font-weight="800">Ekspansif</text>
              <text x="24" y="118" fill="#94a3b8" font-size="14">Belanja nonprioritas ditahan saat panas</text>
              <rect x="24" y="140" width="294" height="14" rx="7" fill="rgba(255,255,255,0.08)"/>
              <rect data-k="govBar" x="24" y="140" width="250" height="14" rx="7" fill="#34d399"/>
            </g>
          </g>

          ${H.titleCard('BI-Rate & Kebijakan Fiskal', 'Simulasi Pengendalian Inflasi & Jumlah Uang Beredar · Kelas 11', '#38bdf8')}
        </svg>`;

      const biNeedle = H.k(plane, 'biNeedle'), biTxt = H.k(plane, 'biTxt');
      const optSub = H.k(plane, 'optSub'), gwmSub = H.k(plane, 'gwmSub'), loanTxt = H.k(plane, 'loanTxt');
      const infNum = H.k(plane, 'infNum'), infTag = H.k(plane, 'infTag'), thermoFill = H.k(plane, 'thermoFill');
      const jubFill = H.k(plane, 'jubFill'), jubTxt = H.k(plane, 'jubTxt'), summaryTxt = H.k(plane, 'summaryTxt');
      const taxTxt = H.k(plane, 'taxTxt'), taxBar = H.k(plane, 'taxBar'), govTxt = H.k(plane, 'govTxt'), govBar = H.k(plane, 'govBar');

      return {
        render(t) {
          plane.style.transform = `rotateX(${(5 * Math.sin(t * 0.3)).toFixed(2)}deg) rotateY(${(-6 * Math.cos(t * 0.25)).toFixed(2)}deg)`;
          H.op(H.k(plane, 'title'), 1 - u.seg(t, 2.2, 3));

          // BI-Rate rises between 4..8s
          const pBI = u.seg(t, 4, 8);
          const rate = u.lerp(5.5, 6.5, pBI);
          biTxt.textContent = rate.toFixed(2).replace('.', ',') + '%';
          const ang = u.lerp(-35, 42, pBI) * (Math.PI / 180);
          H.attr(biNeedle, { x2: Math.sin(ang) * 76, y2: -Math.cos(ang) * 76 });

          optSub.textContent = t < 14 ? 'Siaga' : 'Menjual SRBI/SBN → menyerap rupiah';
          gwmSub.textContent = t < 14 ? 'GWM 7,5% (Normal)' : 'GWM dinaikkan ke 9,0% (Ketat)';
          loanTxt.textContent = t < 9 ? 'Tinggi' : t < 18 ? 'Mulai Melambat' : 'Terkendali';

          // Fiscal tightening 19..23s
          const pF = u.seg(t, 19, 23);
          taxTxt.textContent = pF > 0.3 ? 'Dinaikkan (Kontraktif)' : 'Normal';
          H.attr(taxBar, { width: u.lerp(130, 260, pF) });
          govTxt.textContent = pF > 0.3 ? 'Dihemat / Selektif' : 'Ekspansif';
          H.attr(govBar, { width: u.lerp(250, 135, pF) });

          // JUB & Inflation drop across 9..26s
          const cool = u.seg(t, 9, 26);
          const inf = u.lerp(7.8, 2.8, cool);
          infNum.textContent = inf.toFixed(1).replace('.', ',') + '%';
          infNum.setAttribute('fill', inf > 5.5 ? '#f43f5e' : inf > 3.8 ? '#fbbf24' : '#34d399');
          infTag.textContent = inf > 5.5 ? 'INFLASI TINGGI · DI ATAS SASARAN' : inf > 3.8 ? 'INFLASI MELANDAI' : 'STABIL DALAM SASARAN BI (2,5%±1%)';
          infTag.setAttribute('fill', inf > 5.5 ? '#fda4af' : inf > 3.8 ? '#fde047' : '#6ee7b7');

          const thH = u.lerp(260, 95, cool);
          H.attr(thermoFill, { y: 300 - thH, height: thH });

          const jH = u.lerp(272, 140, cool);
          H.attr(jubFill, { y: 302 - jH, height: jH });
          jubTxt.textContent = cool < 0.35 ? 'BERLEBIH' : cool < 0.8 ? 'MENYUSUT' : 'IDEAL';
          summaryTxt.textContent = cool < 0.3 ? 'Likuiditas berlebih mendorong harga naik' : cool < 0.85 ? 'Sinergi BI & Pemerintah menyerap kelebihan uang' : 'Stabilitas nilai rupiah & harga berhasil terjaga!';
        },
      };
    },
  });
})(window.EK);

/* =========================================================
   EkoPuncak — Video AI Scenes (Bagian B: Kelas 12)
   4. accounting-scale : Neraca Timbangan 3D Persamaan Dasar Akuntansi
   5. ledger-flow      : Aliran Jurnal Umum → Buku Besar → Neraca Saldo
   ========================================================= */
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
;(function (EK) {
  const u = EK.u;
  const V = EK.videos;

  /* =========================================================
     4. KELAS 12 — 3D Balance Scale: Aset = Liabilitas + Ekuitas
     ========================================================= */
  V.register({
    id: 'accounting-scale',
    kelas: 12,
    chapterId: 'k12-3',
    title: 'Neraca Timbangan 3D: Persamaan Dasar Akuntansi',
    subtitle: 'Simulasi transaksi nyata pada keseimbangan Aset = Liabilitas + Ekuitas',
    duration: 28,
    style: '3D Balance Scale Simulation',
    captions: [
      [0, 'Prinsip emas akuntansi: Aset (Harta) harus selalu sama dengan Liabilitas (Utang) + Ekuitas (Modal).'],
      [4, 'Transaksi 1: Pemilik menyetor modal tunai Rp50 juta → Kas (+50 jt) dan Modal (+50 jt) seimbang!'],
      [9.5, 'Transaksi 2: Membeli peralatan Rp20 juta secara kredit → Peralatan (+20 jt) & Utang Usaha (+20 jt).'],
      [15, 'Total sisi kiri Rp70 juta (Kas 50 + Peralatan 20) = sisi kanan Rp70 juta (Utang 20 + Modal 50).'],
      [19.5, 'Transaksi 3: Menerima pendapatan jasa Rp15 juta tunai → Kas (+15 jt) dan Ekuitas/Modal (+15 jt).'],
      [24, 'Transaksi 4: Membayar beban sewa Rp5 juta → Kas (−5 jt) & Modal (−5 jt). Timbangan tetap 80 = 80!'],
    ],
    quiz: [
      { q: 'Dalam video, ketika perusahaan membeli peralatan Rp20 juta secara kredit, mengapa timbangan tetap seimbang?', opts: ['Aset (Peralatan) bertambah Rp20 jt dan Liabilitas (Utang) bertambah Rp20 jt', 'Kas berkurang Rp20 jt dan Modal bertambah Rp20 jt', 'Aset tidak berubah sama sekali', 'Modal berkurang Rp20 jt'], a: 0, exp: 'Pembelian kredit menambah Aset di sisi kiri dan menambah Liabilitas di sisi kanan dengan nilai yang sama.' },
      { q: 'Bagaimana dampak penerimaan pendapatan jasa tunai Rp15 juta terhadap persamaan dasar akuntansi?', opts: ['Kas bertambah Rp15 juta dan Ekuitas (Modal) bertambah Rp15 juta', 'Kas bertambah Rp15 juta dan Utang bertambah Rp15 juta', 'Peralatan bertambah Rp15 juta', 'Kas berkurang Rp15 juta'], a: 0, exp: 'Pendapatan menambah kas (Aset) sekaligus menambah hak pemilik (Ekuitas).' },
      { q: 'Berapa posisi akhir keseimbangan setelah seluruh 4 transaksi pada video selesai?', opts: ['Aset Rp80 juta = Liabilitas Rp20 juta + Ekuitas Rp60 juta', 'Aset Rp70 juta = Liabilitas Rp20 juta + Ekuitas Rp50 juta', 'Aset Rp85 juta = Liabilitas Rp25 juta + Ekuitas Rp60 juta', 'Aset Rp50 juta = Ekuitas Rp50 juta'], a: 0, exp: 'Kas akhir 60 jt + Peralatan 20 jt = 80 jt; Utang 20 jt + Modal akhir 60 jt = 80 jt.' },
    ],
    build(plane, H) {
      plane.innerHTML = `
        <svg viewBox="0 0 1600 900">
          <rect width="1600" height="900" fill="#090c15"/>
          ${H.grid('rgba(245,158,11,0.05)')}

          <!-- Top Equation Banner -->
          <g transform="translate(250,55)">
            <rect width="1100" height="86" rx="22" fill="rgba(15,23,42,0.9)" stroke="rgba(255,255,255,0.12)" stroke-width="2"/>
            <text x="200" y="36" text-anchor="middle" fill="#38bdf8" font-size="15" font-weight="800">TOTAL ASET (HARTA)</text>
            <text data-k="eqA" x="200" y="68" text-anchor="middle" fill="#fff" font-size="28" font-weight="800">Rp0</text>
            <text x="415" y="62" text-anchor="middle" fill="#fbbf24" font-size="36" font-weight="800">=</text>
            <text x="615" y="36" text-anchor="middle" fill="#f472b6" font-size="15" font-weight="800">LIABILITAS (UTANG)</text>
            <text data-k="eqL" x="615" y="68" text-anchor="middle" fill="#fff" font-size="28" font-weight="800">Rp0</text>
            <text x="785" y="62" text-anchor="middle" fill="#fbbf24" font-size="34" font-weight="800">+</text>
            <text x="945" y="36" text-anchor="middle" fill="#34d399" font-size="15" font-weight="800">EKUITAS (MODAL)</text>
            <text data-k="eqE" x="945" y="68" text-anchor="middle" fill="#fff" font-size="28" font-weight="800">Rp0</text>
          </g>

          <!-- Pedestal Base -->
          <polygon points="720,790 880,790 920,835 680,835" fill="#1e293b" stroke="#475569" stroke-width="3"/>
          <rect x="784" y="395" width="32" height="398" rx="10" fill="#334155" stroke="#64748b" stroke-width="2"/>
          <circle cx="800" cy="395" r="24" fill="#fbbf24" stroke="#fff" stroke-width="4"/>

          <!-- Tilting Beam Group -->
          <g data-k="beam" transform="translate(800,395)">
            <rect x="-430" y="-10" width="860" height="20" rx="10" fill="#fbbf24"/>
            <!-- Left pan (Assets) -->
            <g transform="translate(-360,0)">
              <line x1="-80" y1="10" x2="-130" y2="155" stroke="#94a3b8" stroke-width="3"/>
              <line x1="80" y1="10" x2="130" y2="155" stroke="#94a3b8" stroke-width="3"/>
              <rect x="-175" y="155" width="350" height="22" rx="11" fill="#0ea5e9"/>
              <text x="0" y="205" text-anchor="middle" fill="#7dd3fc" font-size="20" font-weight="800">SISI KIRI · ASET</text>

              <!-- Asset blocks -->
              <g data-k="blkKas" opacity="0" transform="translate(-145,65)">
                <rect width="145" height="86" rx="14" fill="#0284c7" stroke="#bae6fd" stroke-width="3"/>
                <text x="72" y="36" text-anchor="middle" fill="#e0f2fe" font-size="16" font-weight="800">KAS</text>
                <text data-k="kasVal" x="72" y="66" text-anchor="middle" fill="#fff" font-size="22" font-weight="800">Rp50 jt</text>
              </g>
              <g data-k="blkEquip" opacity="0" transform="translate(10,80)">
                <rect width="140" height="71" rx="14" fill="#0369a1" stroke="#7dd3fc" stroke-width="3"/>
                <text x="70" y="32" text-anchor="middle" fill="#e0f2fe" font-size="15" font-weight="800">PERALATAN</text>
                <text x="70" y="56" text-anchor="middle" fill="#fff" font-size="20" font-weight="800">Rp20 jt</text>
              </g>
            </g>

            <!-- Right pan (Liabilities + Equity) -->
            <g transform="translate(360,0)">
              <line x1="-80" y1="10" x2="-130" y2="155" stroke="#94a3b8" stroke-width="3"/>
              <line x1="80" y1="10" x2="130" y2="155" stroke="#94a3b8" stroke-width="3"/>
              <rect x="-175" y="155" width="350" height="22" rx="11" fill="#10b981"/>
              <text x="0" y="205" text-anchor="middle" fill="#6ee7b7" font-size="20" font-weight="800">SISI KANAN · UTANG + MODAL</text>

              <g data-k="blkUtang" opacity="0" transform="translate(-150,80)">
                <rect width="138" height="71" rx="14" fill="#db2777" stroke="#fbcfe8" stroke-width="3"/>
                <text x="69" y="32" text-anchor="middle" fill="#fce7f3" font-size="15" font-weight="800">UTANG USAHA</text>
                <text x="69" y="56" text-anchor="middle" fill="#fff" font-size="20" font-weight="800">Rp20 jt</text>
              </g>
              <g data-k="blkModal" opacity="0" transform="translate(0,65)">
                <rect width="150" height="86" rx="14" fill="#059669" stroke="#a7f3d0" stroke-width="3"/>
                <text x="75" y="36" text-anchor="middle" fill="#d1fae5" font-size="16" font-weight="800">EKUITAS</text>
                <text data-k="modalVal" x="75" y="66" text-anchor="middle" fill="#fff" font-size="22" font-weight="800">Rp50 jt</text>
              </g>
            </g>
          </g>

          <!-- Transaction Badge -->
          <g transform="translate(500,700)">
            <rect width="600" height="64" rx="18" fill="rgba(245,158,11,0.14)" stroke="rgba(251,191,36,0.4)"/>
            <text data-k="txBanner" x="300" y="40" text-anchor="middle" fill="#fde047" font-size="20" font-weight="800">Menunggu transaksi pertama...</text>
          </g>

          ${H.titleCard('Persamaan Dasar Akuntansi', 'Neraca Timbangan 3D: Aset = Liabilitas + Ekuitas · Kelas 12', '#fbbf24')}
        </svg>`;

      const beam = H.k(plane, 'beam');
      const blkKas = H.k(plane, 'blkKas'), blkEquip = H.k(plane, 'blkEquip');
      const blkUtang = H.k(plane, 'blkUtang'), blkModal = H.k(plane, 'blkModal');
      const kasVal = H.k(plane, 'kasVal'), modalVal = H.k(plane, 'modalVal');
      const eqA = H.k(plane, 'eqA'), eqL = H.k(plane, 'eqL'), eqE = H.k(plane, 'eqE');
      const txBanner = H.k(plane, 'txBanner');

      return {
        render(t) {
          plane.style.transform = `rotateX(${(6 * Math.sin(t * 0.35)).toFixed(2)}deg) rotateY(${(8 * Math.cos(t * 0.25)).toFixed(2)}deg)`;
          H.op(H.k(plane, 'title'), 1 - u.seg(t, 2.2, 3));

          // Slight damped wobble at each transaction moment
          let tilt = 0;
          [4.2, 9.7, 19.7, 24.2].forEach((ts) => {
            const dt = t - ts;
            if (dt > 0 && dt < 2.2) tilt += Math.sin(dt * 9) * Math.exp(-dt * 2.2) * 5;
          });
          beam.setAttribute('transform', `translate(800,395) rotate(${tilt.toFixed(2)})`);

          H.op(blkKas, u.seg(t, 4, 4.8));
          H.op(blkModal, u.seg(t, 4, 4.8));
          H.op(blkEquip, u.seg(t, 9.5, 10.3));
          H.op(blkUtang, u.seg(t, 9.5, 10.3));

          let kas = 0, equip = 0, utang = 0, modal = 0, msg = 'Siap mencatat transaksi...';
          if (t >= 4 && t < 9.5) {
            kas = 50; modal = 50; msg = 'Tx 1: Setoran modal tunai Rp50 juta';
          } else if (t >= 9.5 && t < 19.5) {
            kas = 50; equip = 20; utang = 20; modal = 50;
            msg = t < 15 ? 'Tx 2: Beli peralatan Rp20 juta secara kredit' : 'Seimbang! Rp70 juta = Rp20 juta + Rp50 juta';
          } else if (t >= 19.5 && t < 24) {
            kas = 65; equip = 20; utang = 20; modal = 65;
            msg = 'Tx 3: Terima pendapatan jasa tunai Rp15 juta';
          } else if (t >= 24) {
            kas = 60; equip = 20; utang = 20; modal = 60;
            msg = 'Tx 4: Bayar beban sewa Rp5 juta → Seimbang Rp80 jt = Rp80 jt';
          }
          kasVal.textContent = `Rp${kas} jt`;
          modalVal.textContent = `Rp${modal} jt`;
          eqA.textContent = `Rp${kas + equip} juta`;
          eqL.textContent = `Rp${utang} juta`;
          eqE.textContent = `Rp${modal} juta`;
          txBanner.textContent = msg;
        },
      };
    },
  });

  /* =========================================================
     5. KELAS 12 — Siklus Akuntansi: Jurnal Umum → Buku Besar → Neraca Saldo
     ========================================================= */
  V.register({
    id: 'ledger-flow',
    kelas: 12,
    chapterId: 'k12-4',
    title: 'Alur Siklus Akuntansi: Jurnal Umum ke Buku Besar & Neraca Saldo',
    subtitle: 'Visualisasi pencatatan debit-kredit, posting ke akun T, dan verifikasi keseimbangan',
    duration: 27,
    style: '3D Ledger Pipeline',
    captions: [
      [0, 'Bagaimana transaksi berubah menjadi Laporan Keuangan? Mari ikuti pipa Siklus Akuntansi!'],
      [3.5, 'Tahap 1 — Bukti Transaksi dicatat ke Jurnal Umum secara kronologis (Debit = Kredit).'],
      [8.5, 'Contoh: Setor modal Rp50 jt (Kas D, Modal K) & Pendapatan jasa Rp12 jt (Kas D, Pendapatan K).'],
      [14, 'Tahap 2 — Posting: setiap baris jurnal dipindahkan ke akun masing-masing di Buku Besar.'],
      [19.5, 'Akun Kas memiliki saldo akhir Debit Rp62 juta; Modal Kredit Rp50 juta; Pendapatan Kredit Rp12 juta.'],
      [23.5, 'Tahap 3 — Neraca Saldo: Total Debit Rp62 juta = Total Kredit Rp62 juta. Siap disusun jadi laporan!'],
    ],
    quiz: [
      { q: 'Proses memindahkan ayat-ayat jurnal umum ke kelompok akun masing-masing di buku besar disebut…', opts: ['Posting', 'Penjurnalan', 'Rekonsiliasi', 'Penutupan'], a: 0, exp: 'Posting adalah pemindahan angka dari jurnal umum ke akun buku besar yang sesuai.' },
      { q: 'Jika perusahaan menerima pendapatan jasa tunai Rp12 juta, bagaimana pencatatan di Jurnal Umum?', opts: ['Kas (Debit) Rp12 juta dan Pendapatan Jasa (Kredit) Rp12 juta', 'Pendapatan Jasa (Debit) dan Kas (Kredit)', 'Modal (Debit) dan Kas (Kredit)', 'Utang (Debit) dan Kas (Kredit)'], a: 0, exp: 'Kas sebagai aset bertambah di Debit, sedangkan Pendapatan bertambah di Kredit.' },
      { q: 'Apa indikator utama bahwa pencatatan pada Neraca Saldo di akhir video sudah benar secara aritmetika?', opts: ['Total kolom Debit sama persis dengan total kolom Kredit (Rp62 juta)', 'Saldo Kas bernilai nol', 'Tidak ada akun beban', 'Semua akun bersaldo kredit'], a: 0, exp: 'Neraca saldo menguji keseimbangan jumlah seluruh saldo Debit dan saldo Kredit dari buku besar.' },
    ],
    build(plane, H) {
      plane.innerHTML = `
        <svg viewBox="0 0 1600 900">
          <rect width="1600" height="900" fill="#080c16"/>
          ${H.grid('rgba(52,211,153,0.05)')}

          <!-- Step 1: Jurnal Umum -->
          <g data-k="sJurnal" opacity="0" transform="translate(70,135)">
            <rect width="450" height="630" rx="22" fill="rgba(15,23,42,0.9)" stroke="#38bdf8" stroke-width="3"/>
            <text x="28" y="46" fill="#38bdf8" font-size="15" font-weight="800" letter-spacing="2">TAHAP 1 · PENCATATAN</text>
            <text x="28" y="82" fill="#fff" font-size="28" font-weight="800">Jurnal Umum</text>

            <g transform="translate(24,115)">
              <rect width="402" height="44" rx="10" fill="rgba(56,189,248,0.16)"/>
              <text x="16" y="28" fill="#bae6fd" font-size="15" font-weight="800">Akun / Keterangan</text>
              <text x="275" y="28" text-anchor="end" fill="#bae6fd" font-size="15" font-weight="800">Debit</text>
              <text x="386" y="28" text-anchor="end" fill="#bae6fd" font-size="15" font-weight="800">Kredit</text>

              <!-- Entry 1 -->
              <g data-k="jRow1" opacity="0" transform="translate(0,60)">
                <rect width="402" height="110" rx="12" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)"/>
                <text x="16" y="36" fill="#fff" font-size="17" font-weight="700">Kas</text>
                <text x="275" y="36" text-anchor="end" fill="#34d399" font-size="17" font-weight="800">50.000</text>
                <text x="36" y="76" fill="#94a3b8" font-size="17" font-weight="700">Modal Pemilik</text>
                <text x="386" y="76" text-anchor="end" fill="#fbbf24" font-size="17" font-weight="800">50.000</text>
              </g>

              <!-- Entry 2 -->
              <g data-k="jRow2" opacity="0" transform="translate(0,190)">
                <rect width="402" height="110" rx="12" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.08)"/>
                <text x="16" y="36" fill="#fff" font-size="17" font-weight="700">Kas</text>
                <text x="275" y="36" text-anchor="end" fill="#34d399" font-size="17" font-weight="800">12.000</text>
                <text x="36" y="76" fill="#94a3b8" font-size="17" font-weight="700">Pendapatan Jasa</text>
                <text x="386" y="76" text-anchor="end" fill="#fbbf24" font-size="17" font-weight="800">12.000</text>
              </g>

              <text x="16" y="355" fill="#64748b" font-size="14">*Angka dalam ribuan rupiah</text>
            </g>
          </g>

          <!-- Step 2: Buku Besar -->
          <g data-k="sLedger" opacity="0" transform="translate(575,135)">
            <rect width="450" height="630" rx="22" fill="rgba(15,23,42,0.9)" stroke="#a78bfa" stroke-width="3"/>
            <text x="28" y="46" fill="#c4b5fd" font-size="15" font-weight="800" letter-spacing="2">TAHAP 2 · PENGGOLONGAN (POSTING)</text>
            <text x="28" y="82" fill="#fff" font-size="28" font-weight="800">Buku Besar (Akun T)</text>

            <!-- T-account Kas -->
            <g transform="translate(28,118)">
              <rect width="394" height="175" rx="16" fill="rgba(167,139,250,0.08)" stroke="rgba(167,139,250,0.3)"/>
              <text x="197" y="32" text-anchor="middle" fill="#fff" font-size="18" font-weight="800">AKUN: KAS (101)</text>
              <line x1="24" y1="45" x2="370" y2="45" stroke="#a78bfa" stroke-width="2"/>
              <line x1="197" y1="45" x2="197" y2="155" stroke="#a78bfa" stroke-width="2"/>
              <text x="40" y="76" fill="#34d399" font-size="16" font-weight="700">(D) Setor Modal: 50.000</text>
              <text x="40" y="106" fill="#34d399" font-size="16" font-weight="700">(D) Pendapatan: 12.000</text>
              <text x="40" y="145" fill="#fde047" font-size="17" font-weight="800">Saldo Debit = 62.000</text>
            </g>

            <!-- T-account Modal -->
            <g transform="translate(28,315)">
              <rect width="394" height="130" rx="16" fill="rgba(167,139,250,0.08)" stroke="rgba(167,139,250,0.3)"/>
              <text x="197" y="32" text-anchor="middle" fill="#fff" font-size="18" font-weight="800">AKUN: MODAL PEMILIK (301)</text>
              <line x1="24" y1="45" x2="370" y2="45" stroke="#a78bfa" stroke-width="2"/>
              <line x1="197" y1="45" x2="197" y2="115" stroke="#a78bfa" stroke-width="2"/>
              <text x="215" y="88" fill="#fbbf24" font-size="17" font-weight="800">Saldo Kredit = 50.000</text>
            </g>

            <!-- T-account Pendapatan -->
            <g transform="translate(28,465)">
              <rect width="394" height="130" rx="16" fill="rgba(167,139,250,0.08)" stroke="rgba(167,139,250,0.3)"/>
              <text x="197" y="32" text-anchor="middle" fill="#fff" font-size="18" font-weight="800">AKUN: PENDAPATAN JASA (401)</text>
              <line x1="24" y1="45" x2="370" y2="45" stroke="#a78bfa" stroke-width="2"/>
              <line x1="197" y1="45" x2="197" y2="115" stroke="#a78bfa" stroke-width="2"/>
              <text x="215" y="88" fill="#fbbf24" font-size="17" font-weight="800">Saldo Kredit = 12.000</text>
            </g>
          </g>

          <!-- Step 3: Neraca Saldo -->
          <g data-k="sTrial" opacity="0" transform="translate(1080,135)">
            <rect width="450" height="630" rx="22" fill="rgba(15,23,42,0.9)" stroke="#34d399" stroke-width="3"/>
            <text x="28" y="46" fill="#6ee7b7" font-size="15" font-weight="800" letter-spacing="2">TAHAP 3 · PENGIKHTISARAN</text>
            <text x="28" y="82" fill="#fff" font-size="28" font-weight="800">Neraca Saldo</text>

            <g transform="translate(24,118)">
              <rect width="402" height="44" rx="10" fill="rgba(52,211,153,0.16)"/>
              <text x="16" y="28" fill="#a7f3d0" font-size="15" font-weight="800">Nama Akun</text>
              <text x="275" y="28" text-anchor="end" fill="#a7f3d0" font-size="15" font-weight="800">Debit</text>
              <text x="386" y="28" text-anchor="end" fill="#a7f3d0" font-size="15" font-weight="800">Kredit</text>

              <g transform="translate(0,65)">
                <text x="16" y="30" fill="#fff" font-size="18" font-weight="700">101 · Kas</text>
                <text x="275" y="30" text-anchor="end" fill="#34d399" font-size="18" font-weight="800">62.000</text>
                <text x="16" y="80" fill="#fff" font-size="18" font-weight="700">301 · Modal Pemilik</text>
                <text x="386" y="80" text-anchor="end" fill="#fbbf24" font-size="18" font-weight="800">50.000</text>
                <text x="16" y="130" fill="#fff" font-size="18" font-weight="700">401 · Pendapatan Jasa</text>
                <text x="386" y="130" text-anchor="end" fill="#fbbf24" font-size="18" font-weight="800">12.000</text>
              </g>

              <rect y="250" width="402" height="62" rx="14" fill="rgba(52,211,153,0.2)" stroke="#34d399" stroke-width="2"/>
              <text x="18" y="288" fill="#fff" font-size="19" font-weight="800">TOTAL SEIMBANG</text>
              <text x="275" y="288" text-anchor="end" fill="#6ee7b7" font-size="20" font-weight="800">62.000</text>
              <text x="386" y="288" text-anchor="end" fill="#fde047" font-size="20" font-weight="800">62.000</text>

              <rect y="340" width="402" height="90" rx="14" fill="rgba(255,255,255,0.04)"/>
              <text x="201" y="378" text-anchor="middle" fill="#a7f3d0" font-size="17" font-weight="800">✓ VERIFIKASI LULUS</text>
              <text x="201" y="406" text-anchor="middle" fill="#cbd5e1" font-size="14">Siap disusun ke Laporan Laba Rugi & Neraca</text>
            </g>
          </g>

          ${H.titleCard('Alur Buku Besar & Siklus Akuntansi', 'Dari Jurnal Umum → Posting Buku Besar → Neraca Saldo · Kelas 12', '#a78bfa')}
        </svg>`;

      return {
        render(t) {
          plane.style.transform = `rotateX(${(5 * Math.cos(t * 0.3)).toFixed(2)}deg) rotateY(${(7 * Math.sin(t * 0.25)).toFixed(2)}deg)`;
          H.op(H.k(plane, 'title'), 1 - u.seg(t, 2.2, 3));
          H.show(H.k(plane, 'sJurnal'), t, 3.2, 4.2);
          H.show(H.k(plane, 'jRow1'), t, 6.5, 7.5);
          H.show(H.k(plane, 'jRow2'), t, 9.5, 10.5);
          H.show(H.k(plane, 'sLedger'), t, 14, 15.2);
          H.show(H.k(plane, 'sTrial'), t, 22.5, 23.8);
        },
      };
    },
  });
})(window.EK);

