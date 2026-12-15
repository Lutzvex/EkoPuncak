// Renderer Media Visual, Bintang Kesulitan & Evaluator Soal
(function (root, factory) {
  const schema =
    typeof module !== 'undefined' && module.exports
      ? require('./question-schema.js')
      : (root && root.EK && root.EK.questionSchema) || null;
  const api = factory(schema);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.EkoPuncak = root.EkoPuncak || {};
    root.EK = root.EkoPuncak;
    root.EK.utils = root.EK.utils || {};
    root.EK.questionRenderer = api;
    root.EK.utils.questionRenderer = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function (schema) {
  'use strict';

  function tr(key, fallback) {
    if (typeof window !== 'undefined' && window.EK && typeof window.EK.t === 'function') {
      const val = window.EK.t(key);
      if (val && val !== key) return val;
    }
    return fallback;
  }

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeImageUrl(rawUrl) {
    const s = String(rawUrl || '').trim();
    if (!s) return '';
    if (/^(?:javascript|vbscript|file):/i.test(s)) return '';
    if (/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(s)) return s;
    if (/^data:/i.test(s)) return '';
    if (/^https?:\/\/[^\s"'<>]+$/i.test(s)) return s;
    if (/^(?:\.?\.?\/)?assets\/[A-Za-z0-9_./%-]+$/i.test(s)) return s;
    return '';
  }

  function isNumericCell(str) {
    const s = String(str ?? '').trim();
    if (!s) return false;
    return /^[-+(]?\s*(?:Rp\.?\s*|USD\s*|\$\s*)?[\d.,]+(?:\s*(?:%|jt|rb|M|T|juta|ribu|ton|unit))?\)?$/i.test(s);
  }

  function renderCaptionHtml(caption) {
    if (!caption) return '';
    return `<figcaption class="qr-media-caption">${esc(caption)}</figcaption>`;
  }

  function renderHeaderHtml(title, badgeText) {
    if (!title && !badgeText) return '';
    return `
      <div class="qr-media-head">
        ${title ? `<div class="qr-media-title">${esc(title)}</div>` : '<div></div>'}
        ${badgeText ? `<span class="qr-media-badge">${esc(badgeText)}</span>` : ''}
      </div>`;
  }

  // 1. TABEL AKUNTANSI & DATA MAKRO
  function renderTableMedia(media) {
    const headers = Array.isArray(media.headers) ? media.headers : [];
    const rows = Array.isArray(media.rows) ? media.rows : [];
    const aligns = Array.isArray(media.align) ? media.align : [];
    if (!headers.length && !rows.length) return '';

    const colNumeric = headers.map((_, ci) => {
      if (aligns[ci] === 'right') return true;
      if (aligns[ci] === 'left' || aligns[ci] === 'center') return false;
      if (!rows.length) return false;
      const numericCount = rows.filter((r) => isNumericCell(Array.isArray(r) ? r[ci] : '')).length;
      return numericCount >= Math.ceil(rows.length * 0.6);
    });

    const headHtml = headers.length
      ? `<thead><tr>${headers
          .map((h, ci) => `<th class="${colNumeric[ci] ? 'is-num' : ''}">${esc(h)}</th>`)
          .join('')}</tr></thead>`
      : '';

    const bodyHtml = rows.length
      ? `<tbody>${rows
          .map((r) => {
            const arr = Array.isArray(r) ? r : [r];
            return `<tr>${arr
              .map((cell, ci) => {
                const num = colNumeric[ci] || isNumericCell(cell);
                return `<td class="${num ? 'is-num' : ''}">${esc(cell)}</td>`;
              })
              .join('')}</tr>`;
          })
          .join('')}</tbody>`
      : '';

    return `
      <figure class="qr-media-card is-table" data-qr-media="table">
        ${renderHeaderHtml(media.title, tr('common.dataTable', 'Tabel Data'))}
        <div class="qr-table-wrap">
          <table class="qr-table">${headHtml}${bodyHtml}</table>
        </div>
        ${renderCaptionHtml(media.caption)}
      </figure>`;
  }

  // 2. SVG KURVA PERMINTAAN & PENAWARAN
  function renderSupplyDemandSvg(media) {
    const d = (media && media.data) || {};
    const xLabel = esc(d.xLabel || 'Kuantitas (Q)');
    const yLabel = esc(d.yLabel || 'Harga (P)');
    const shift = String(d.shift || '').toLowerCase();
    const eq1Label = esc(d.eq1Label || 'E1');
    const eq2Label = esc(d.eq2Label || 'E2');

    const isSupplyShift = shift === 'supply_left' || shift === 'supply_right';
    const isDemandShift = shift === 'demand_left' || shift === 'demand_right';
    const isCeiling = shift === 'ceiling' || Boolean(d.priceCeiling);
    const isFloor = shift === 'floor' || Boolean(d.priceFloor);

    let shiftSvg = '';
    if (shift === 'supply_left') {
      shiftSvg = `
        <line x1="92" y1="168" x2="296" y2="38" class="qr-svg-shift" stroke-dasharray="6 4" />
        <text x="302" y="42" class="qr-svg-lbl is-shift">S2</text>
        <circle cx="194" cy="103" r="5" class="qr-svg-dot-shift" />
        <line x1="60" y1="103" x2="194" y2="103" class="qr-svg-guide" />
        <line x1="194" y1="103" x2="194" y2="205" class="qr-svg-guide" />
        <text x="150" y="92" class="qr-svg-eq is-shift">${eq2Label}</text>
        ${d.taxBox ? '<rect x="60" y="103" width="134" height="27" class="qr-svg-zone-amber" />' : ''}`;
    } else if (shift === 'supply_right') {
      shiftSvg = `
        <line x1="146" y1="196" x2="352" y2="66" class="qr-svg-shift" stroke-dasharray="6 4" />
        <text x="356" y="70" class="qr-svg-lbl is-shift">S2</text>
        <circle cx="248" cy="132" r="5" class="qr-svg-dot-shift" />
        <line x1="60" y1="132" x2="248" y2="132" class="qr-svg-guide" />
        <line x1="248" y1="132" x2="248" y2="205" class="qr-svg-guide" />
        <text x="256" y="138" class="qr-svg-eq is-shift">${eq2Label}</text>`;
    } else if (shift === 'demand_right') {
      shiftSvg = `
        <line x1="145" y1="36" x2="355" y2="176" class="qr-svg-shift" stroke-dasharray="6 4" />
        <text x="359" y="180" class="qr-svg-lbl is-shift">D2</text>
        <circle cx="250" cy="106" r="5" class="qr-svg-dot-shift" />
        <line x1="60" y1="106" x2="250" y2="106" class="qr-svg-guide" />
        <line x1="250" y1="106" x2="250" y2="205" class="qr-svg-guide" />
        <text x="258" y="102" class="qr-svg-eq is-shift">${eq2Label}</text>`;
    } else if (shift === 'demand_left') {
      shiftSvg = `
        <line x1="88" y1="68" x2="292" y2="196" class="qr-svg-shift" stroke-dasharray="6 4" />
        <text x="296" y="198" class="qr-svg-lbl is-shift">D2</text>
        <circle cx="192" cy="133" r="5" class="qr-svg-dot-shift" />
        <line x1="60" y1="133" x2="192" y2="133" class="qr-svg-guide" />
        <line x1="192" y1="133" x2="192" y2="205" class="qr-svg-guide" />
        <text x="148" y="148" class="qr-svg-eq is-shift">${eq2Label}</text>`;
    } else if (isCeiling) {
      shiftSvg = `
        <line x1="60" y1="152" x2="365" y2="152" class="qr-svg-policy" stroke-dasharray="5 4" />
        <rect x="172" y="152" width="102" height="53" class="qr-svg-zone-rose" />
        <text x="280" y="147" class="qr-svg-lbl is-policy">${esc(d.policyLabel || 'HET (Price Ceiling)')}</text>
        <text x="223" y="182" text-anchor="middle" class="qr-svg-small">Shortage</text>`;
    } else if (isFloor) {
      shiftSvg = `
        <line x1="60" y1="86" x2="365" y2="86" class="qr-svg-policy" stroke-dasharray="5 4" />
        <rect x="172" y="86" width="102" height="32" class="qr-svg-zone-amber" />
        <text x="275" y="80" class="qr-svg-lbl is-policy">${esc(d.policyLabel || 'Harga Dasar (Floor)')}</text>
        <text x="223" y="106" text-anchor="middle" class="qr-svg-small">Surplus</text>`;
    }

    const svg = `
      <svg viewBox="0 0 420 245" class="qr-svg" role="img" aria-label="${esc(media.title || 'Kurva Permintaan dan Penawaran')}">
        <line x1="60" y1="24" x2="60" y2="205" class="qr-svg-axis" />
        <line x1="60" y1="205" x2="386" y2="205" class="qr-svg-axis" />
        <line x1="60" y1="70" x2="375" y2="70" class="qr-svg-grid" />
        <line x1="60" y1="118" x2="375" y2="118" class="qr-svg-grid" />
        <line x1="60" y1="166" x2="375" y2="166" class="qr-svg-grid" />

        <!-- Kurva D1 & S1 -->
        <line x1="110" y1="44" x2="334" y2="192" class="qr-svg-demand" />
        <text x="338" y="195" class="qr-svg-lbl is-demand">D1</text>

        <line x1="110" y1="190" x2="334" y2="48" class="qr-svg-supply" />
        <text x="338" y="52" class="qr-svg-lbl is-supply">S1</text>

        <!-- Titik Keseimbangan E1 -->
        <line x1="60" y1="118" x2="222" y2="118" class="qr-svg-guide" />
        <line x1="222" y1="118" x2="222" y2="205" class="qr-svg-guide" />
        <circle cx="222" cy="118" r="5" class="qr-svg-dot" />
        <text x="230" y="114" class="qr-svg-eq">${eq1Label}</text>

        ${shiftSvg}

        <!-- Label Sumbu -->
        <text x="16" y="20" class="qr-svg-axis-lbl">${yLabel}</text>
        <text x="386" y="228" text-anchor="end" class="qr-svg-axis-lbl">${xLabel}</text>
        <text x="52" y="218" text-anchor="end" class="qr-svg-small">0</text>
      </svg>`;

    const badge = isSupplyShift || isDemandShift ? tr('common.marketCurve', 'Kurva Pasar') : tr('common.marketCurve', 'Kurva Pasar');
    return `
      <figure class="qr-media-card is-chart" data-qr-media="curve_supply_demand">
        ${renderHeaderHtml(media.title, badge)}
        <div class="qr-svg-stage">${svg}</div>
        ${renderCaptionHtml(media.caption)}
      </figure>`;
  }

  // 3. SVG GRAFIK GARIS (INFLASI / PDB / KURS / LORENZ)
  function renderLineChartSvg(media) {
    const d = (media && media.data) || {};
    const labels = Array.isArray(d.labels) && d.labels.length ? d.labels : ['2021', '2022', '2023', '2024', '2025'];
    const rawValues = Array.isArray(d.values) && d.values.length
      ? d.values.map(Number)
      : (Array.isArray(d.series) && d.series[0] && Array.isArray(d.series[0].values))
        ? d.series[0].values.map(Number)
        : [2.1, 4.2, 3.4, 2.8, 3.1];

    const unit = esc(d.unit || '');
    const yLabel = esc(d.yLabel || '');
    const minVal = Math.min(0, ...rawValues);
    const maxVal = Math.max(...rawValues, minVal + 1);
    const padSpan = (maxVal - minVal) * 0.15 || 1;
    const lo = Math.floor(minVal);
    const hi = maxVal + padSpan;

    const left = 54;
    const right = 388;
    const top = 30;
    const bottom = 196;
    const stepX = labels.length > 1 ? (right - left) / (labels.length - 1) : 0;

    const pts = rawValues.map((v, idx) => {
      const x = left + idx * stepX;
      const ratio = (v - lo) / (hi - lo || 1);
      const y = bottom - ratio * (bottom - top);
      return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, v, lbl: labels[idx] ?? '' };
    });

    const polyStr = pts.map((p) => `${p.x},${p.y}`).join(' ');
    const areaStr = `${left},${bottom} ${polyStr} ${pts[pts.length - 1].x},${bottom}`;
    const gridYs = [0, 0.33, 0.66, 1].map((t) => {
      const gy = Math.round(bottom - t * (bottom - top));
      const gv = Math.round((lo + t * (hi - lo)) * 10) / 10;
      return `
        <line x1="${left}" y1="${gy}" x2="${right}" y2="${gy}" class="qr-svg-grid" />
        <text x="${left - 8}" y="${gy + 4}" text-anchor="end" class="qr-svg-small">${gv}${unit}</text>`;
    }).join('');

    const svg = `
      <svg viewBox="0 0 420 236" class="qr-svg" role="img" aria-label="${esc(media.title || 'Grafik Garis Ekonomi')}">
        ${gridYs}
        <line x1="${left}" y1="${top - 6}" x2="${left}" y2="${bottom}" class="qr-svg-axis" />
        <line x1="${left}" y1="${bottom}" x2="${right + 8}" y2="${bottom}" class="qr-svg-axis" />
        <polygon points="${areaStr}" class="qr-svg-area" />
        <polyline points="${polyStr}" fill="none" class="qr-svg-line" />
        ${pts
          .map(
            (p) => `
          <circle cx="${p.x}" cy="${p.y}" r="4.5" class="qr-svg-dot" />
          <text x="${p.x}" y="${p.y - 9}" text-anchor="middle" class="qr-svg-val">${p.v}${unit}</text>
          <text x="${p.x}" y="${bottom + 18}" text-anchor="middle" class="qr-svg-small">${esc(p.lbl)}</text>`
          )
          .join('')}
        ${yLabel ? `<text x="${left}" y="16" class="qr-svg-axis-lbl">${yLabel}</text>` : ''}
      </svg>`;

    return `
      <figure class="qr-media-card is-chart" data-qr-media="chart_line">
        ${renderHeaderHtml(media.title, tr('common.lineChart', 'Grafik Garis'))}
        <div class="qr-svg-stage">${svg}</div>
        ${renderCaptionHtml(media.caption)}
      </figure>`;
  }

  // 4. SVG GRAFIK BATANG (PDB / APBN / EKSPOR)
  function renderBarChartSvg(media) {
    const d = (media && media.data) || {};
    const labels = Array.isArray(d.labels) && d.labels.length ? d.labels : ['Q1', 'Q2', 'Q3', 'Q4'];
    const values = Array.isArray(d.values) && d.values.length ? d.values.map(Number) : [45, 62, 54, 78];
    const unit = esc(d.unit || '');
    const maxVal = Math.max(...values.map((v) => Math.abs(v)), 1) * 1.18;

    const left = 52;
    const right = 392;
    const top = 28;
    const bottom = 196;
    const plotW = right - left;
    const slotW = plotW / Math.max(1, labels.length);
    const barW = Math.min(46, Math.max(18, slotW * 0.56));

    const barsHtml = values
      .map((v, idx) => {
        const h = Math.max(4, Math.round((Math.max(0, v) / maxVal) * (bottom - top)));
        const x = Math.round(left + idx * slotW + (slotW - barW) / 2);
        const y = bottom - h;
        return `
          <rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="6" class="qr-svg-bar" />
          <text x="${x + barW / 2}" y="${y - 6}" text-anchor="middle" class="qr-svg-val">${v}${unit}</text>
          <text x="${x + barW / 2}" y="${bottom + 18}" text-anchor="middle" class="qr-svg-small">${esc(labels[idx] ?? '')}</text>`;
      })
      .join('');

    const svg = `
      <svg viewBox="0 0 420 236" class="qr-svg" role="img" aria-label="${esc(media.title || 'Grafik Batang Ekonomi')}">
        <line x1="${left}" y1="${top}" x2="${right}" y2="${top}" class="qr-svg-grid" />
        <line x1="${left}" y1="${Math.round((top + bottom) / 2)}" x2="${right}" y2="${Math.round((top + bottom) / 2)}" class="qr-svg-grid" />
        <line x1="${left}" y1="${top - 6}" x2="${left}" y2="${bottom}" class="qr-svg-axis" />
        <line x1="${left}" y1="${bottom}" x2="${right + 6}" y2="${bottom}" class="qr-svg-axis" />
        ${barsHtml}
      </svg>`;

    return `
      <figure class="qr-media-card is-chart" data-qr-media="chart_bar">
        ${renderHeaderHtml(media.title, tr('common.barChart', 'Grafik Batang'))}
        <div class="qr-svg-stage">${svg}</div>
        ${renderCaptionHtml(media.caption)}
      </figure>`;
  }

  // 5. SVG DIAGRAM ALUR (CIRCULAR FLOW / KEBIJAKAN / SIKLUS)
  function renderFlowDiagramSvg(media) {
    const d = (media && media.data) || {};
    const kind = String(d.diagramKind || d.kind || 'circular_flow').toLowerCase();
    const customSteps = Array.isArray(d.steps) && d.steps.length ? d.steps : null;

    let svg = '';
    if (customSteps) {
      const steps = customSteps.slice(0, 4);
      const boxW = 90;
      const gap = 14;
      const totalW = steps.length * boxW + (steps.length - 1) * gap;
      const startX = Math.max(12, Math.round((420 - totalW) / 2));
      svg = `
        <svg viewBox="0 0 420 130" class="qr-svg" role="img" aria-label="${esc(media.title || 'Diagram Alur Ekonomi')}">
          ${steps
            .map((st, idx) => {
              const x = startX + idx * (boxW + gap);
              const arrow =
                idx < steps.length - 1
                  ? `<line x1="${x + boxW + 2}" y1="64" x2="${x + boxW + gap - 3}" y2="64" class="qr-svg-arrow" /><polygon points="${x + boxW + gap - 1},64 ${x + boxW + gap - 7},60 ${x + boxW + gap - 7},68" class="qr-svg-arrowhead" />`
                  : '';
              return `
                <rect x="${x}" y="36" width="${boxW}" height="56" rx="11" class="qr-svg-node" />
                <text x="${x + boxW / 2}" y="68" text-anchor="middle" class="qr-svg-node-txt">${esc(String(st).slice(0, 16))}</text>
                ${arrow}`;
            })
            .join('')}
        </svg>`;
    } else if (kind === 'accounting_cycle') {
      const cols = ['Bukti Transaksi', 'Jurnal Umum', 'Buku Besar', 'Lap. Keuangan'];
      svg = `
        <svg viewBox="0 0 420 128" class="qr-svg" role="img" aria-label="${esc(media.title || 'Siklus Akuntansi')}">
          ${cols
            .map((lbl, idx) => {
              const x = 14 + idx * 101;
              const arrow =
                idx < cols.length - 1
                  ? `<line x1="${x + 88}" y1="64" x2="${x + 98}" y2="64" class="qr-svg-arrow" /><polygon points="${x + 100},64 ${x + 94},60 ${x + 94},68" class="qr-svg-arrowhead" />`
                  : '';
              return `
                <rect x="${x}" y="36" width="86" height="56" rx="10" class="qr-svg-node" />
                <text x="${x + 43}" y="68" text-anchor="middle" class="qr-svg-node-txt">${esc(lbl)}</text>
                ${arrow}`;
            })
            .join('')}
        </svg>`;
    } else if (kind === 'policy_flow') {
      const p1 = esc(d.instrument || 'Instrumen BI / APBN');
      const p2 = esc(d.channel || 'Uang Beredar / AD');
      const p3 = esc(d.impact || 'Inflasi & Output');
      svg = `
        <svg viewBox="0 0 420 128" class="qr-svg" role="img" aria-label="${esc(media.title || 'Alur Transmisi Kebijakan Ekonomi')}">
          <rect x="14" y="36" width="116" height="56" rx="12" class="qr-svg-node is-accent" />
          <text x="72" y="68" text-anchor="middle" class="qr-svg-node-txt">${p1}</text>
          <line x1="132" y1="64" x2="150" y2="64" class="qr-svg-arrow" />
          <polygon points="153,64 146,60 146,68" class="qr-svg-arrowhead" />
          <rect x="154" y="36" width="112" height="56" rx="12" class="qr-svg-node" />
          <text x="210" y="68" text-anchor="middle" class="qr-svg-node-txt">${p2}</text>
          <line x1="268" y1="64" x2="286" y2="64" class="qr-svg-arrow" />
          <polygon points="289,64 282,60 282,68" class="qr-svg-arrowhead" />
          <rect x="290" y="36" width="116" height="56" rx="12" class="qr-svg-node is-emerald" />
          <text x="348" y="68" text-anchor="middle" class="qr-svg-node-txt">${p3}</text>
        </svg>`;
    } else {
      /* Circular Flow Diagram (RTK <-> RTP <-> Pasar Input & Output) */
      svg = `
        <svg viewBox="0 0 420 198" class="qr-svg" role="img" aria-label="${esc(media.title || 'Circular Flow Diagram Pelaku Ekonomi')}">
          <rect x="142" y="12" width="136" height="36" rx="10" class="qr-svg-node is-accent" />
          <text x="210" y="34" text-anchor="middle" class="qr-svg-node-txt">Pasar Output (Barang)</text>

          <rect x="16" y="80" width="114" height="42" rx="11" class="qr-svg-node is-emerald" />
          <text x="73" y="105" text-anchor="middle" class="qr-svg-node-txt">RT Konsumen (RTK)</text>

          <rect x="290" y="80" width="114" height="42" rx="11" class="qr-svg-node is-emerald" />
          <text x="347" y="105" text-anchor="middle" class="qr-svg-node-txt">RT Produsen (RTP)</text>

          <rect x="142" y="150" width="136" height="36" rx="10" class="qr-svg-node is-accent" />
          <text x="210" y="172" text-anchor="middle" class="qr-svg-node-txt">Pasar Input (Faktor)</text>

          <path d="M 73 80 C 73 36, 108 30, 140 30" fill="none" class="qr-svg-arrow" />
          <path d="M 280 30 C 314 30, 347 36, 347 80" fill="none" class="qr-svg-arrow" />
          <path d="M 347 122 C 347 162, 314 168, 280 168" fill="none" class="qr-svg-arrow" />
          <path d="M 140 168 C 108 168, 73 162, 73 122" fill="none" class="qr-svg-arrow" />

          <text x="210" y="96" text-anchor="middle" class="qr-svg-small">Arus Uang &amp; Barang</text>
          <text x="210" y="112" text-anchor="middle" class="qr-svg-small">(Pajak &amp; Subsidi Pemerintah)</text>
        </svg>`;
    }

    return `
      <figure class="qr-media-card is-diagram" data-qr-media="diagram_flow">
        ${renderHeaderHtml(media.title, tr('common.flowDiagram', 'Diagram Alur'))}
        <div class="qr-svg-stage">${svg}</div>
        ${renderCaptionHtml(media.caption)}
      </figure>`;
  }

  // 6. GAMBAR / INFOGRAFIS AMAN
  function renderImageMedia(media) {
    const src = safeImageUrl(media.src);
    if (!src) return '';
    const alt = esc(media.alt || media.caption || 'Ilustrasi soal Ekonomi');
    return `
      <figure class="qr-media-card is-image" data-qr-media="image">
        ${media.title ? renderHeaderHtml(media.title, 'Infografis') : ''}
        <div class="qr-img-frame">
          <img src="${esc(src)}" alt="${alt}" class="qr-media-img" loading="lazy" />
        </div>
        ${renderCaptionHtml(media.caption)}
      </figure>`;
  }

  /**
   * Merender 1 objek media atau array media menjadi HTML siap pakai yang aman anti-XSS.
   */
  function renderQuestionMedia(mediaInput) {
    if (!mediaInput) return '';
    const rawList = Array.isArray(mediaInput) ? mediaInput : [mediaInput];
    const htmlBlocks = rawList
      .map((item) => {
        const m = schema && typeof schema.normalizeSingleMedia === 'function'
          ? schema.normalizeSingleMedia(item)
          : item;
        if (!m || !m.type) return '';
        switch (m.type) {
          case 'table':
            return renderTableMedia(m);
          case 'curve_supply_demand':
            return renderSupplyDemandSvg(m);
          case 'chart_line':
            return renderLineChartSvg(m);
          case 'chart_bar':
            return renderBarChartSvg(m);
          case 'diagram_flow':
            return renderFlowDiagramSvg(m);
          case 'image':
            return renderImageMedia(m);
          default:
            return '';
        }
      })
      .filter(Boolean);

    if (!htmlBlocks.length) return '';
    return `<div class="qr-media-stack">${htmlBlocks.join('')}</div>`;
  }

  // Menampilkan 5 bintang tingkat kesulitan (star aktif warna emas/amber, redup).
  function renderDifficultyStars(difficulty, { showTier = true } = {}) {
    const level = Math.max(1, Math.min(5, Math.round(Number(difficulty) || 3)));
    const tier = level <= 2 ? 'LOTS' : level === 3 ? 'MOTS' : 'HOTS';
    const starsHtml = [1, 2, 3, 4, 5]
      .map((n) => `<span class="qr-star ${n <= level ? 'is-on' : 'is-off'}" aria-hidden="true">${n <= level ? '★' : '☆'}</span>`)
      .join('');
    return `
      <span class="qr-stars" role="img" aria-label="Kesulitan ${level} dari 5 (${tier})" title="Tingkat Kesulitan ${level}/5 (${tier})">
        ${starsHtml}
        ${showTier ? `<span class="qr-stars-tier is-${tier.toLowerCase()}">${tier}</span>` : ''}
      </span>`;
  }

  const LETTERS = ['A', 'B', 'C', 'D', 'E'];

  function getMultiSelectKeys(question) {
    if (!question || typeof question !== 'object') return [];
    const rawKeys = Array.isArray(question.correctIndices)
      ? question.correctIndices
      : Array.isArray(question.correctAnswers)
        ? question.correctAnswers
        : Array.isArray(question.answerIndices)
          ? question.answerIndices
          : Array.isArray(question.correct_indices)
            ? question.correct_indices
            : [];
    const opts = Array.isArray(question.options) ? question.options : (Array.isArray(question.opts) ? question.opts : []);
    const maxLen = opts.length || 5;
    return Array.from(
      new Set(rawKeys.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < maxLen))
    ).sort((a, b) => a - b);
  }

  function isMultiSelectQuestion(question) {
    if (!question || typeof question !== 'object') return false;
    const qt = String(question.questionType || question.question_type || question.type || '').trim().toLowerCase();
    if (qt === 'multi_select' || qt === 'pgk' || qt === 'multiple_select') return true;
    return getMultiSelectKeys(question).length > 0;
  }

  function normalizeQuestionSafe(question) {
    if (!question || typeof question !== 'object') return null;
    if (question.questionType && question.prompt && question.sourceType && typeof question.difficulty === 'number') {
      return question;
    }
    if (schema && typeof schema.normalizeQuestion === 'function') {
      return schema.normalizeQuestion(question) || question;
    }
    return question;
  }

  function formatCleanMultiline(rawText) {
    const cleaned = schema && typeof schema.stripRawLatex === 'function'
      ? schema.stripRawLatex(rawText)
      : String(rawText ?? '');
    let str = Array.isArray(cleaned) ? cleaned.join('\n') : String(cleaned || '');
    // Bersihkan delimiter blok $$...$$ dan inline LaTeX $...$ tanpa mengganggu nominal mata uang (US$50, $100)
    str = str
      .replace(/\$\$([\s\S]*?)\$\$/g, '$1')
      .replace(/(^|[\s(])\$(?![\d.,]+\s+[a-z])([^$\n]*[=÷×^_\\][^$\n]*)\$(?=[\s.,;:!?)]|$)/g, '$1$2')
      .replace(/(^|[\s(])\$([A-Za-z][A-Za-z0-9_^{}()\s+\-*/><=,.]{0,32})\$(?=[\s.,;:!?)]|$)/g, '$1$2');
    return esc(str).replace(/\n/g, '<br>');
  }

  function renderSourceBadge(question) {
    const q = normalizeQuestionSafe(question);
    const st = (q && (q.sourceType || q.source_type)) || 'adaptif_ai';
    if (st === 'buku_paket' || st === 'textbook') {
      return `<span class="qr-src-badge is-book">${esc(tr('qb.sourceTextbook', 'Buku Paket'))}</span>`;
    }
    if (st === 'arsip_internet' || st === 'internet_archive' || st === 'official_archive') {
      return `<span class="qr-src-badge is-archive">${esc(tr('qb.sourceArchive', 'Arsip Internet'))}</span>`;
    }
    return `<span class="qr-src-badge is-ai">${esc(tr('qb.sourceAi', 'Adaptif AI'))}</span>`;
  }

  // Merender 5 kartu opsi Pilihan Ganda (A–E) ala GO Expert:
  function renderPgOptions(question, { mode = 'attempt', selectedIndex = null, pickAttr = 'data-qb-pick', disabled = false } = {}) {
    const q = normalizeQuestionSafe(question);
    if (!q) return '';
    const opts = Array.isArray(q.options) ? q.options : (Array.isArray(q.opts) ? q.opts : []);
    if (!opts.length) return '';

    const keyIdx =
      q.answerIndex !== undefined
        ? Number(q.answerIndex)
        : q.correctIndex !== undefined
          ? Number(q.correctIndex)
          : Number(q.correct_index);
    const hasSelected =
      selectedIndex !== null &&
      selectedIndex !== undefined &&
      selectedIndex !== '' &&
      !Array.isArray(selectedIndex) &&
      typeof selectedIndex !== 'object' &&
      typeof selectedIndex !== 'boolean' &&
      !Number.isNaN(Number(selectedIndex)) &&
      Number(selectedIndex) >= 0;
    const selIdx = hasSelected ? Number(selectedIndex) : -1;

    if (mode === 'attempt') {
      return `
        <div class="qr-pg-list" role="radiogroup" aria-label="Pilihan Jawaban A sampai E">
          ${opts.slice(0, 5).map((optText, idx) => {
            const isSelected = selIdx === idx;
            return `
              <button type="button" class="qr-pg-card ${isSelected ? 'is-selected' : ''}" ${pickAttr}="${idx}" aria-pressed="${isSelected ? 'true' : 'false'}" ${disabled ? 'disabled' : ''}>
                <span class="qr-pg-letter">${LETTERS[idx] || idx + 1}</span>
                <span class="qr-pg-text">${formatCleanMultiline(optText)}</span>
              </button>`;
          }).join('')}
        </div>`;
    }

    const isLockedBlank = mode === 'locked_unanswered';
    if (isLockedBlank) {
      return `
        <div class="qr-pg-list is-readonly is-locked-blank" aria-label="Opsi terkunci karena soal belum dijawab">
          ${opts.slice(0, 5).map((optText, idx) => `
            <div class="qr-pg-card is-static is-locked-blank" data-qr-pg-opt="${idx}">
              <span class="qr-pg-letter">${LETTERS[idx] || idx + 1}</span>
              <span class="qr-pg-text">${formatCleanMultiline(optText)}</span>
            </div>`).join('')}
        </div>`;
    }

    const isTeacher = mode === 'teacher_key';
    return `
      <div class="qr-pg-list is-readonly">
        ${opts.slice(0, 5).map((optText, idx) => {
          const isKey = idx === keyIdx;
          const isPicked = !isTeacher && selIdx === idx;
          let cls = 'qr-pg-card is-static';
          let rightMark = '';

          if (isKey) {
            cls += isPicked ? ' is-key is-student-correct' : ' is-key';
            rightMark = '<span class="qr-pg-mark is-ok" title="Kunci Jawaban Benar" aria-label="Kunci Benar">✓</span>';
          } else if (isPicked) {
            cls += ' is-student-wrong';
            rightMark = '<span class="qr-pg-mark is-err" title="Pilihanmu Salah" aria-label="Salah">×</span>';
          } else {
            cls += ' is-dim-wrong';
            rightMark = '<span class="qr-pg-mark is-muted-x" title="Bukan Kunci" aria-hidden="true">×</span>';
          }

          const pickedPill = isPicked
            ? `<span class="qr-pg-picked-tag ${isKey ? 'is-ok' : 'is-err'}">${esc(tr('common.yourAnswer', 'Jawabanmu'))}${isKey ? ' ✓' : ''}</span>`
            : '';

          return `
            <div class="${cls}" data-qr-pg-opt="${idx}">
              <span class="qr-pg-letter">${LETTERS[idx] || idx + 1}</span>
              <span class="qr-pg-text">${formatCleanMultiline(optText)}${pickedPill}</span>
              ${rightMark}
            </div>`;
        }).join('')}
      </div>`;
  }

  // Merender kartu opsi Pilihan Ganda Kompleks (multi-select A–E dengan checkbox + tombol Periksa Jawaban):
  function renderMultiSelectOptions(
    question,
    {
      mode = 'attempt',
      selectedIndices = [],
      pickAttr = 'data-mtn-multi',
      confirmAttr = 'data-mtn-multi-confirm',
      disabled = false,
      showConfirm = true,
    } = {}
  ) {
    const q = normalizeQuestionSafe(question);
    if (!q) return '';
    const opts = Array.isArray(q.options) ? q.options : (Array.isArray(q.opts) ? q.opts : []);
    if (!opts.length) return '';

    const expectedKeys = getMultiSelectKeys(q);
    const expectedSet = new Set(expectedKeys);
    const pickedArr = Array.from(
      new Set(
        (Array.isArray(selectedIndices) ? selectedIndices : [])
          .filter((v) => v !== null && v !== undefined && v !== '' && typeof v !== 'boolean' && typeof v !== 'object')
          .map(Number)
          .filter((n) => Number.isInteger(n) && n >= 0 && n < opts.length)
      )
    ).sort((a, b) => a - b);
    const pickedSet = new Set(pickedArr);
    const targetCount = expectedKeys.length;
    const guideHint = targetCount > 0
      ? `Pilih ${targetCount} jawaban`
      : 'Pilih semua jawaban yang benar';

    const headerHtml = `
      <div class="flex items-center justify-between flex-wrap gap-2 mb-2" style="padding:8px 12px;border-radius:11px;border:1.5px solid rgba(99,102,241,0.32);background:rgba(99,102,241,0.08)">
        <span class="t-xs fw-8 c-ink">Pilihan Ganda Kompleks — ${esc(guideHint)}</span>
        ${mode === 'attempt'
          ? `<span class="badge ${targetCount > 0 && pickedSet.size === targetCount ? 't-green' : 't-indigo'}" style="font-size:11px">${pickedSet.size}${targetCount > 0 ? `/${targetCount}` : ''} dipilih</span>`
          : ''}
      </div>`;

    if (mode === 'attempt') {
      return `
        <div class="qr-multi-wrap" data-qr-multi-select>
          ${headerHtml}
          <div class="qr-pg-list" role="group" aria-label="Pilihan Ganda Kompleks A sampai E">
            ${opts.slice(0, 5).map((optText, idx) => {
              const isSelected = pickedSet.has(idx);
              return `
                <button type="button" class="qr-pg-card ${isSelected ? 'is-selected' : ''}" ${pickAttr}="${idx}" role="checkbox" aria-checked="${isSelected ? 'true' : 'false'}" ${disabled ? 'disabled' : ''}>
                  <span class="qb-check-box ${isSelected ? 'is-checked' : ''}" aria-hidden="true">${isSelected ? '✓' : ''}</span>
                  <span class="qr-pg-letter">${LETTERS[idx] || idx + 1}</span>
                  <span class="qr-pg-text">${formatCleanMultiline(optText)}</span>
                </button>`;
            }).join('')}
          </div>
          ${showConfirm ? `
            <div class="qr-tf-footer mt-3">
              <span class="t-xs fw-7 c-muted">${pickedSet.size}${targetCount > 0 ? `/${targetCount}` : ''} dipilih</span>
              <button type="button" class="btn btn-primary" ${confirmAttr} ${pickedSet.size === 0 || disabled ? 'disabled' : ''}>
                <i data-lucide="check-circle-2"></i><span>${esc(tr('qb.checkAnswer', 'Periksa Jawaban'))}</span>
              </button>
            </div>
          ` : ''}
        </div>`;
    }

    const isLockedBlank = mode === 'locked_unanswered';
    if (isLockedBlank) {
      return `
        <div class="qr-multi-wrap" data-qr-multi-select>
          ${headerHtml}
          <div class="qr-pg-list is-readonly is-locked-blank" aria-label="Opsi terkunci karena soal belum dijawab">
            ${opts.slice(0, 5).map((optText, idx) => `
              <div class="qr-pg-card is-static is-locked-blank" data-qr-pg-opt="${idx}">
                <span class="qr-pg-letter">${LETTERS[idx] || idx + 1}</span>
                <span class="qr-pg-text">${formatCleanMultiline(optText)}</span>
              </div>`).join('')}
          </div>
        </div>`;
    }

    const isTeacher = mode === 'teacher_key';
    return `
      <div class="qr-multi-wrap" data-qr-multi-select>
        ${headerHtml}
        <div class="qr-pg-list is-readonly">
          ${opts.slice(0, 5).map((optText, idx) => {
            const isKey = expectedSet.has(idx);
            const isPicked = !isTeacher && pickedSet.has(idx);
            let cls = 'qr-pg-card is-static';
            let rightMark = '';

            if (isKey) {
              cls += isPicked ? ' is-key is-student-correct' : ' is-key';
              rightMark = '<span class="qr-pg-mark is-ok" title="Kunci Jawaban Benar" aria-label="Kunci Benar">✓</span>';
            } else if (isPicked) {
              cls += ' is-student-wrong';
              rightMark = '<span class="qr-pg-mark is-err" title="Pilihanmu Salah" aria-label="Salah">×</span>';
            } else {
              cls += ' is-dim-wrong';
              rightMark = '<span class="qr-pg-mark is-muted-x" title="Bukan Kunci" aria-hidden="true">×</span>';
            }

            const pickedPill = isPicked
              ? `<span class="qr-pg-picked-tag ${isKey ? 'is-ok' : 'is-err'}">${esc(tr('common.yourAnswer', 'Jawabanmu'))}${isKey ? ' ✓' : ''}</span>`
              : (!isTeacher && isKey
                  ? `<span class="qr-pg-picked-tag is-ok">Kunci Benar</span>`
                  : '');

            return `
              <div class="${cls}" data-qr-pg-opt="${idx}">
                <span class="qb-check-box ${isPicked || (isTeacher && isKey) ? 'is-checked' : ''}" aria-hidden="true">${isPicked || (isTeacher && isKey) ? '✓' : ''}</span>
                <span class="qr-pg-letter">${LETTERS[idx] || idx + 1}</span>
                <span class="qr-pg-text">${formatCleanMultiline(optText)}${pickedPill}</span>
                ${rightMark}
              </div>`;
          }).join('')}
        </div>
      </div>`;
  }

  // Merender tabel pernyataan Benar/Salah (matrix_tf) ala GO Expert:
  function renderMatrixTrueFalse(
    question,
    {
      mode = null,
      selections = [],
      evaluation = null,
      disabled = false,
      pickAttrPrefix = 'tf',
      showConfirm = true,
    } = {}
  ) {
    const q = normalizeQuestionSafe(question);
    const stmts = Array.isArray(q && q.statements) ? q.statements : [];
    if (!stmts.length) return '';

    const resolvedMode = mode || (evaluation || disabled ? 'review' : 'attempt');
    const isAttempt = resolvedMode === 'attempt';
    const isTeacher = resolvedMode === 'teacher_key';
    const isLockedBlank = resolvedMode === 'locked_unanswered';
    const isLocked = !isAttempt || Boolean(disabled);
    const allChosen = stmts.every((_, idx) => typeof selections[idx] === 'boolean');

    const rowsHtml = stmts
      .map((st, idx) => {
        const expected = typeof st.answer === 'boolean' ? st.answer : Boolean(st.isTrue);
        const picked = Array.isArray(selections) && typeof selections[idx] === 'boolean' ? selections[idx] : null;
        const evalRows = evaluation && Array.isArray(evaluation.rows)
          ? evaluation.rows
          : (evaluation && Array.isArray(evaluation.rowResults) ? evaluation.rowResults : null);
        const rowEval = evalRows ? evalRows[idx] : null;

        if (isLockedBlank) {
          return `
            <tr class="qr-tf-row is-blank is-locked-blank" data-tf-row="${idx}">
              <td class="qr-tf-stmt">
                <div class="qr-tf-stmt-txt"><span class="qr-tf-num">${idx + 1}.</span> ${formatCleanMultiline(st.text)}</div>
              </td>
              <td class="qr-tf-choice"><span class="qr-tf-cell-empty">—</span></td>
              <td class="qr-tf-choice"><span class="qr-tf-cell-empty">—</span></td>
            </tr>`;
        }

        if (isAttempt) {
          const trueAttr =
            pickAttrPrefix === 'qb'
              ? `data-qb-tf-row="${idx}" data-qb-tf-val="true"`
              : `data-tf-pick="${idx}:true"`;
          const falseAttr =
            pickAttrPrefix === 'qb'
              ? `data-qb-tf-row="${idx}" data-qb-tf-val="false"`
              : `data-tf-pick="${idx}:false"`;

          return `
            <tr class="qr-tf-row" data-tf-row="${idx}">
              <td class="qr-tf-stmt">
                <div class="qr-tf-stmt-txt"><span class="qr-tf-num">${idx + 1}.</span> ${formatCleanMultiline(st.text)}</div>
              </td>
              <td class="qr-tf-choice">
                <button type="button" class="qr-tf-radio ${picked === true ? 'is-checked' : ''}" ${trueAttr} role="radio" aria-checked="${picked === true ? 'true' : 'false'}" aria-label="Pernyataan ${idx + 1}: Benar" ${isLocked ? 'disabled' : ''}>
                  <span class="qr-tf-radio-dot"></span>
                </button>
              </td>
              <td class="qr-tf-choice">
                <button type="button" class="qr-tf-radio ${picked === false ? 'is-checked' : ''}" ${falseAttr} role="radio" aria-checked="${picked === false ? 'true' : 'false'}" aria-label="Pernyataan ${idx + 1}: Salah" ${isLocked ? 'disabled' : ''}>
                  <span class="qr-tf-radio-dot"></span>
                </button>
              </td>
            </tr>`;
        }

        /* Mode review siswa & Mode kunci guru: sorotan blok hijau di sel kunci, blok merah jika meleset */
        const trueIsKey = expected === true;
        const falseIsKey = expected === false;
        const pickedTrueWrong = !isTeacher && picked === true && !trueIsKey;
        const pickedFalseWrong = !isTeacher && picked === false && !falseIsKey;
        const pickedTrueRight = !isTeacher && picked === true && trueIsKey;
        const pickedFalseRight = !isTeacher && picked === false && falseIsKey;

        const trueCellCls = trueIsKey
          ? 'qr-tf-choice is-key-block'
          : pickedTrueWrong
            ? 'qr-tf-choice is-wrong-block'
            : 'qr-tf-choice';
        const falseCellCls = falseIsKey
          ? 'qr-tf-choice is-key-block'
          : pickedFalseWrong
            ? 'qr-tf-choice is-wrong-block'
            : 'qr-tf-choice';

        const trueMark = trueIsKey
          ? `<span class="qr-tf-cell-icon is-ok" title="Kunci: Benar">✓</span>${pickedTrueRight ? '<span class="qr-tf-cell-sub">Kamu</span>' : ''}`
          : pickedTrueWrong
            ? '<span class="qr-tf-cell-icon is-err" title="Pilihanmu keliru">✕</span><span class="qr-tf-cell-sub">Kamu</span>'
            : '<span class="qr-tf-cell-empty">—</span>';

        const falseMark = falseIsKey
          ? `<span class="qr-tf-cell-icon is-ok" title="Kunci: Salah">✓</span>${pickedFalseRight ? '<span class="qr-tf-cell-sub">Kamu</span>' : ''}`
          : pickedFalseWrong
            ? '<span class="qr-tf-cell-icon is-err" title="Pilihanmu keliru">✕</span><span class="qr-tf-cell-sub">Kamu</span>'
            : '<span class="qr-tf-cell-empty">—</span>';

        const rowStatusCls = isTeacher
          ? ''
          : picked === null
            ? 'is-blank'
            : picked === expected
              ? 'is-correct'
              : 'is-wrong';

        return `
          <tr class="qr-tf-row ${rowStatusCls}" data-tf-row="${idx}">
            <td class="qr-tf-stmt">
              <div class="qr-tf-stmt-txt"><span class="qr-tf-num">${idx + 1}.</span> ${formatCleanMultiline(st.text)}</div>
              ${
                !isTeacher && rowEval && rowEval.explanation
                  ? `<div class="qr-tf-row-fb ${rowEval.isCorrect ? 'ok' : 'bad'}">${esc(rowEval.explanation)}</div>`
                  : ''
              }
            </td>
            <td class="${trueCellCls}">${trueMark}</td>
            <td class="${falseCellCls}">${falseMark}</td>
          </tr>`;
      })
      .join('');

    return `
      <div class="qr-tf-wrap${isLockedBlank ? ' is-locked-blank' : ''}" data-qr-matrix-tf>
        <div class="qr-table-wrap">
          <table class="qr-tf-table">
            <thead>
              <tr>
                <th>${esc(tr('common.statement', 'Pernyataan'))}</th>
                <th class="qr-tf-col">${esc(tr('common.trueLabel', 'Benar'))}</th>
                <th class="qr-tf-col">${esc(tr('common.falseLabel', 'Salah'))}</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        ${
          isAttempt && showConfirm
            ? `<div class="qr-tf-footer">
                 <span class="t-xs fw-7 c-muted">${esc(tr('common.trueLabel', 'Benar'))} / ${esc(tr('common.falseLabel', 'Salah'))} (${stmts.length})</span>
                 <button type="button" class="btn btn-primary" data-tf-confirm ${allChosen ? '' : 'disabled'}>
                   <i data-lucide="check-circle-2"></i><span>${esc(tr('common.confirmAnswer', 'Konfirmasi Jawaban'))}</span>
                 </button>
               </div>`
            : ''
        }
      </div>`;
  }

  /**
   * Merender panel buka-tutup "Tampilkan Solusi" -> "Solusi :" ala GO Expert (bersih tanpa LaTeX mentah).
   */
  function renderSolutionToggleBlock(
    question,
    {
      expanded = false,
      toggleAttr = 'data-qr-toggle-sol',
      toggleValue = '1',
      extraActionsHtml = '',
    } = {}
  ) {
    const q = normalizeQuestionSafe(question);
    if (!q) return '';
    const isMatrix = q.questionType === 'matrix_tf' || q.question_type === 'true_false_table';
    const isMulti = !isMatrix && isMultiSelectQuestion(q);
    const stmts = Array.isArray(q.statements) ? q.statements : [];
    const opts = Array.isArray(q.options) ? q.options : (Array.isArray(q.opts) ? q.opts : []);
    const multiKeys = isMulti ? getMultiSelectKeys(q) : [];
    const keyIdx =
      q.answerIndex !== undefined
        ? Number(q.answerIndex)
        : q.correctIndex !== undefined
          ? Number(q.correctIndex)
          : Number(q.correct_index);

    const hideDupMatrixSol = isMatrix && stmts.length > 0 && Boolean(question && question._tfShuffled);
    const solStepsHtml = hideDupMatrixSol
      ? ''
      : Array.isArray(q.solution)
        ? `<ol class="qr-sol-steps">${q.solution.map((s) => `<li>${formatCleanMultiline(s)}</li>`).join('')}</ol>`
        : `<div class="qr-sol-text">${formatCleanMultiline(q.solution || q.explanation || 'Pelajari konsep inti pada bab terkait.')}</div>`;

    const matrixBreakdownHtml =
      isMatrix && stmts.length
        ? `<div class="qr-sol-matrix-list">
             ${stmts
               .map((st, idx) => {
                 const ans = typeof st.answer === 'boolean' ? st.answer : Boolean(st.isTrue);
                 return `
                   <div class="qr-sol-matrix-item">
                     <span class="qr-sol-matrix-tag ${ans ? 'is-true' : 'is-false'}">(${idx + 1}) ${esc(ans ? tr('common.trueLabel', 'Benar') : tr('common.falseLabel', 'Salah'))}</span>
                     <span class="qr-sol-matrix-desc">${formatCleanMultiline(st.explanation || st.text)}</span>
                   </div>`;
               })
               .join('')}
           </div>`
        : '';

    const pgKeyLineHtml = isMulti && multiKeys.length
      ? `<div class="qr-sol-key-box"><b>${esc(tr('common.answerKeyLabel', 'Kunci Jawaban'))} (${esc(multiKeys.map((i) => LETTERS[i] || i + 1).join(', '))}):</b><br>${multiKeys
          .map((i) => `(${LETTERS[i] || i + 1}) ${formatCleanMultiline(opts[i] || '')}`)
          .join('<br>')}</div>`
      : !isMatrix && !isMulti && opts[keyIdx]
        ? `<div class="qr-sol-key-box"><b>${esc(tr('common.answerKeyLabel', 'Kunci Jawaban'))} (${LETTERS[keyIdx] || keyIdx + 1}):</b> ${formatCleanMultiline(opts[keyIdx])}</div>`
        : '';

    return `
      <div class="qr-sol-block ${expanded ? 'is-open' : ''}">
        <div class="qr-sol-trigger-row">
          <button type="button" class="qr-sol-toggle-btn ${expanded ? 'is-open' : ''}" ${toggleAttr}="${esc(toggleValue)}" aria-expanded="${expanded ? 'true' : 'false'}">
            <span>${esc(expanded ? tr('common.hideSolution', 'Sembunyikan Solusi') : tr('common.showSolution', 'Tampilkan Solusi'))}</span>
            <i data-lucide="${expanded ? 'chevron-up' : 'chevron-down'}" class="ic-sm"></i>
          </button>
          ${extraActionsHtml}
        </div>
        ${
          expanded
            ? `<div class="qr-sol-panel">
                 <div class="qr-sol-heading">${esc(tr('common.solutionHeading', 'Solusi :'))}</div>
                 ${q.formulaHint ? `<div class="qr-sol-formula"><b>${esc(tr('common.formulaHintLabel', 'Rumus / Prinsip Kunci:'))}</b> ${formatCleanMultiline(q.formulaHint)}</div>` : ''}
                 ${solStepsHtml}
                 ${matrixBreakdownHtml}
                 ${pgKeyLineHtml}
               </div>`
            : ''
        }
      </div>`;
  }

  function renderLockedUnansweredBlock({
    workQuestionAttr = '',
    workQuestionValue = '',
    workQuestionLabel = 'Kerjakan Soal Ini',
  } = {}) {
    const workBtnHtml = workQuestionAttr
      ? `<button type="button" class="btn btn-primary btn-xs qr-locked-work-btn" ${workQuestionAttr}="${esc(workQuestionValue)}">
           <i data-lucide="pencil-line" class="ic-xs"></i><span>${esc(workQuestionLabel)}</span>
         </button>`
      : '';
    return `
      <div class="qr-locked-solution-box" data-qr-locked-unanswered="true">
        <div class="qr-locked-solution-msg">
          <i data-lucide="lock" class="ic-sm shrink-0"></i>
          <span>Soal ini belum dikerjakan. Jawab terlebih dahulu untuk membuka kunci jawaban &amp; pembahasan.</span>
        </div>
        ${workBtnHtml}
      </div>`;
  }

  /**
   * Kartu Soal Lengkap ala GO Expert (untuk Review Hasil Siswa & Bank Soal Kunci Guru).
   */
  function renderGoExpertQuestionCard(
    question,
    {
      mode = 'review', // 'review' | 'teacher_key' | 'locked_unanswered'
      number = 1,
      total = 1,
      selectedAnswer = null,
      evaluation = null,
      isBlank = false,
      isOk = false,
      flagged = false,
      solutionExpanded = false,
      toggleAttr = 'data-qr-toggle-sol',
      toggleValue = '',
      extraActionsHtml = '',
      cardId = '',
      workQuestionAttr = '',
      workQuestionValue = '',
      workQuestionLabel = 'Kerjakan Soal Ini',
    } = {}
  ) {
    const q = normalizeQuestionSafe(question);
    if (!q) return '';

    const isLockedBlank = mode === 'locked_unanswered' || (mode === 'review' && Boolean(isBlank));
    const effectiveMode = isLockedBlank ? 'locked_unanswered' : mode;
    const isMatrix = q.questionType === 'matrix_tf' || q.question_type === 'true_false_table';
    const isMulti = !isMatrix && isMultiSelectQuestion(q);
    const mediaHtml = renderQuestionMedia(q.media || q.stimulus_media);
    const starsHtml = renderDifficultyStars(q.difficulty || 3);
    const srcBadgeHtml = renderSourceBadge(q);
    const sourceLabel = q.sourceLabel || q.source_label || q.source_name || '';

    const statusBadgeHtml =
      mode === 'teacher_key'
        ? `<span class="qr-status-pill is-key">${esc(tr('common.answerKeyLabel', 'Kunci Guru'))}</span>`
        : isBlank || isLockedBlank
          ? `<span class="qr-status-pill is-blank">${esc(tr('qb.unanswered', 'Belum Dijawab'))}</span>`
          : isOk
            ? `<span class="qr-status-pill is-ok">✓ ${esc(tr('common.trueLabel', 'Benar'))}</span>`
            : `<span class="qr-status-pill is-err">✕ ${esc(tr('common.falseLabel', 'Salah'))}</span>`;

    const interactionHtml = isMatrix
      ? renderMatrixTrueFalse(q, {
          mode: effectiveMode,
          selections: isLockedBlank ? [] : (Array.isArray(selectedAnswer) ? selectedAnswer : []),
          evaluation: isLockedBlank ? null : evaluation,
          showConfirm: false,
        })
      : isMulti
        ? renderMultiSelectOptions(q, {
            mode: effectiveMode,
            selectedIndices: isLockedBlank ? [] : (Array.isArray(selectedAnswer) ? selectedAnswer : []),
            showConfirm: false,
          })
        : renderPgOptions(q, {
            mode: effectiveMode,
            selectedIndex: isLockedBlank ? null : selectedAnswer,
          });

    const solHtml = isLockedBlank
      ? renderLockedUnansweredBlock({
          workQuestionAttr,
          workQuestionValue: workQuestionValue !== '' ? workQuestionValue : String(number),
          workQuestionLabel,
        })
      : renderSolutionToggleBlock(q, {
          expanded: solutionExpanded,
          toggleAttr,
          toggleValue: toggleValue !== '' ? toggleValue : String(number),
          extraActionsHtml,
        });

    const cardTone =
      mode === 'teacher_key'
        ? 'is-teacher'
        : isBlank
          ? 'is-blank'
          : isOk
            ? 'is-ok'
            : 'is-err';

    return `
      <article class="qr-go-card ${cardTone}" ${cardId ? `id="${esc(cardId)}"` : ''} data-qr-card-num="${esc(number)}">
        <header class="qr-go-head">
          <div class="qr-go-head-left">
            ${starsHtml}
            ${srcBadgeHtml}
            ${q.chapter ? `<span class="qr-chap-pill">${esc(q.chapter)}</span>` : ''}
          </div>
          <div class="qr-go-head-right">
            <span class="qr-num-pill">No ${esc(number)}/${esc(total)}</span>
            ${flagged ? '<span class="qr-flag-pill">Ragu</span>' : ''}
            ${statusBadgeHtml}
          </div>
        </header>

        <div class="qr-go-stem">${formatCleanMultiline(q.prompt || q.stem || q.question_text)}</div>

        ${mediaHtml}

        ${sourceLabel ? `<div class="qr-go-source-line">${esc(tr('common.source', 'Sumber'))}: ${esc(sourceLabel)}</div>` : ''}

        <div class="qr-go-interaction">${interactionHtml}</div>

        ${solHtml}
      </article>`;
  }

  /**
   * Mengevaluasi jawaban pengguna untuk soal PG maupun Matriks Benar/Salah.
   */
  function evaluateQuestionAnswer(question, userAnswer) {
    if (!question || typeof question !== 'object') {
      return { isValid: false, isCorrect: false, scoreRatio: 0, summary: 'Soal tidak valid.' };
    }
    const qType =
      question.questionType === 'matrix_tf' || question.question_type === 'true_false_table'
        ? 'matrix_tf'
        : isMultiSelectQuestion(question)
          ? 'multi_select'
          : 'pg';

    if (qType === 'multi_select') {
      const expectedIndices = getMultiSelectKeys(question);
      const expectedSet = new Set(expectedIndices);
      const optsLen = (Array.isArray(question.options) ? question.options : (Array.isArray(question.opts) ? question.opts : [])).length || 5;
      const selectedIndices = Array.from(
        new Set(
          (Array.isArray(userAnswer) ? userAnswer : [])
            .filter((v) => v !== null && v !== undefined && v !== '' && typeof v !== 'boolean' && typeof v !== 'object')
            .map(Number)
            .filter((n) => Number.isInteger(n) && n >= 0 && n < optsLen)
        )
      ).sort((a, b) => a - b);
      const keyLabels = expectedIndices.map((i) => LETTERS[i] || String(i + 1));
      const keyText = keyLabels.join(', ');
      if (!selectedIndices.length) {
        return {
          isValid: false,
          isCorrect: false,
          scoreRatio: 0,
          selectedIndices: [],
          expectedIndices,
          keyLabels,
          keyText,
          summary: `Pilih minimal 1 opsi jawaban terlebih dahulu (kunci: ${expectedIndices.length} jawaban).`,
        };
      }
      let matched = 0;
      let wrongPicked = 0;
      for (const idx of selectedIndices) {
        if (expectedSet.has(idx)) matched += 1;
        else wrongPicked += 1;
      }
      const missed = expectedIndices.length - matched;
      const isCorrect = expectedIndices.length > 0 && matched === expectedIndices.length && wrongPicked === 0;
      const rawPartial = expectedIndices.length ? Math.max(0, (matched - wrongPicked * 0.5) / expectedIndices.length) : 0;
      const scoreRatio = isCorrect ? 1 : Math.round(rawPartial * 100) / 100;
      return {
        isValid: true,
        isCorrect,
        scoreRatio,
        matched,
        wrongPicked,
        missed,
        expectedCount: expectedIndices.length,
        selectedIndices,
        expectedIndices,
        keyLabels,
        keyText,
        summary: isCorrect
          ? `Tepat sekali! Seluruh jawaban benar (${keyText}) berhasil kamu pilih.`
          : `${matched}/${expectedIndices.length} jawaban benar dipilih (${wrongPicked} keliru, ${missed} terlewat) — Kunci Jawaban: ${keyText}.`,
      };
    }

    if (qType === 'matrix_tf') {
      const stmts = Array.isArray(question.statements) ? question.statements : [];
      const answers = Array.isArray(userAnswer) ? userAnswer : [];
      if (!stmts.length || answers.length !== stmts.length || answers.some((v) => typeof v !== 'boolean')) {
        return {
          isValid: false,
          isCorrect: false,
          correctCount: 0,
          totalCount: stmts.length,
          scoreRatio: 0,
          rows: [],
          summary: 'Lengkapi seluruh pilihan Benar/Salah terlebih dahulu.',
        };
      }
      let correctCount = 0;
      const rows = stmts.map((st, idx) => {
        const picked = Boolean(answers[idx]);
        const expected = typeof st.answer === 'boolean' ? st.answer : Boolean(st.isTrue);
        const ok = picked === expected;
        if (ok) correctCount += 1;
        return {
          index: idx,
          text: st.text,
          userAnswer: picked,
          correctAnswer: expected,
          isCorrect: ok,
          explanation: st.explanation || '',
        };
      });
      const isCorrect = correctCount === stmts.length;
      const scoreRatio = stmts.length ? correctCount / stmts.length : 0;
      return {
        isValid: true,
        isCorrect,
        correctCount,
        totalCount: stmts.length,
        scoreRatio,
        rows,
        summary: isCorrect
          ? `Sempurna! Semua ${correctCount}/${stmts.length} pernyataan dijawab benar.`
          : `${correctCount} dari ${stmts.length} pernyataan benar — seluruh baris harus tepat untuk lulus soal ini.`,
      };
    }

    /* Pilihan Ganda (pg) */
    if (
      userAnswer === null ||
      userAnswer === undefined ||
      userAnswer === '' ||
      Array.isArray(userAnswer) ||
      typeof userAnswer === 'object' ||
      typeof userAnswer === 'boolean'
    ) {
      return { isValid: false, isCorrect: false, scoreRatio: 0, summary: 'Pilih salah satu opsi A–E.' };
    }
    const selectedIndex = Number(userAnswer);
    if (!Number.isInteger(selectedIndex) || selectedIndex < 0) {
      return { isValid: false, isCorrect: false, scoreRatio: 0, summary: 'Pilih salah satu opsi A–E.' };
    }
    const expectedIndex =
      question.answerIndex !== undefined
        ? Number(question.answerIndex)
        : question.correctIndex !== undefined
          ? Number(question.correctIndex)
          : Number(question.correct_index);
    const isCorrect = selectedIndex === expectedIndex;
    return {
      isValid: true,
      isCorrect,
      scoreRatio: isCorrect ? 1 : 0,
      selectedIndex,
      expectedIndex,
      summary: isCorrect ? 'Jawaban tepat!' : 'Jawaban kurang tepat. Pelajari pembahasannya di bawah.',
    };
  }

  return Object.freeze({
    esc,
    safeImageUrl,
    formatCleanMultiline,
    renderSourceBadge,
    renderQuestionMedia,
    renderDifficultyStars,
    getMultiSelectKeys,
    isMultiSelectQuestion,
    renderPgOptions,
    renderMultiSelectOptions,
    renderMatrixTrueFalse,
    renderSolutionToggleBlock,
    renderLockedUnansweredBlock,
    renderGoExpertQuestionCard,
    evaluateQuestionAnswer,
  });
});
