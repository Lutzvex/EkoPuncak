/* ==========================================================================
   EkoPuncak — Cross-Media Visual Stimulus Renderer (Web HTML + SVG)
   File: src/components/question-media-renderer.js
   Merender stimulus_media JSONB secara tajam & adaptif Light/Dark mode:
     1. image   — Bingkai membulat, caption, + Zoom Lightbox modal
     2. table   — Header lembut, angka rata kanan tabular-nums, scroll horizontal
     3. chart   — SVG presisi: supply_demand, bar, line, pie, lorenz
     4. diagram — SVG alur: circular_flow, accounting_cycle, policy_flow
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.components = EK.components || {};

(function () {
  const EK = window.EK;

  function esc(str) {
    if (EK.utils && typeof EK.utils.escapeHtml === 'function') {
      return EK.utils.escapeHtml(String(str ?? ''));
    }
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ---------------- 1. IMAGE + LIGHTBOX ZOOM MODAL ---------------- */
  function renderImageBlock(item) {
    const src = String(item.src || '').trim();
    if (!src) return '';
    const alt = esc(item.alt || item.caption || 'Ilustrasi soal ekonomi');
    const caption = esc(item.caption || '');
    return `
      <figure class="qb-media-card is-image">
        <button type="button" class="qb-media-img-btn" data-qb-zoom-src="${esc(src)}" data-qb-zoom-caption="${caption}" aria-label="Perbesar gambar: ${alt}">
          <img src="${esc(src)}" alt="${alt}" class="qb-media-img" loading="lazy" />
          <span class="qb-media-zoom-pill">
            <i data-lucide="zoom-in"></i>
            <span>Ketuk untuk Perbesar</span>
          </span>
        </button>
        ${caption ? `<figcaption class="qb-media-caption">${caption}</figcaption>` : ''}
      </figure>
    `;
  }

  function openImageLightbox(src, caption = '') {
    const modalRoot = document.getElementById('modalRoot') || document.body;
    if (!modalRoot) return;
    const prev = modalRoot.querySelector('.qb-lightbox-overlay');
    if (prev) prev.remove();

    const wrap = document.createElement('div');
    wrap.className = 'qb-lightbox-overlay';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'Pratinjau gambar diperbesar');
    wrap.innerHTML = `
      <div class="qb-lightbox-box">
        <div class="qb-lightbox-head">
          <div class="qb-lightbox-title">${esc(caption || 'Pratinjau Gambar Soal')}</div>
          <div class="qb-lightbox-actions">
            <button type="button" class="btn btn-soft btn-sm" data-qb-lb-zoom="toggle">Perbesar 160%</button>
            <button type="button" class="btn btn-ghost btn-sm" data-qb-lb-close aria-label="Tutup pratinjau">✕ Tutup</button>
          </div>
        </div>
        <div class="qb-lightbox-stage">
          <img src="${esc(src)}" alt="${esc(caption || 'Gambar soal')}" class="qb-lightbox-img" data-qb-lb-img />
        </div>
      </div>
    `;
    modalRoot.appendChild(wrap);

    const close = () => {
      wrap.remove();
      document.removeEventListener('keydown', onKey);
    };
    const onKey = (ev) => {
      if (ev.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);

    wrap.addEventListener('click', (ev) => {
      if (ev.target === wrap || ev.target.closest('[data-qb-lb-close]')) {
        close();
        return;
      }
      const zoomBtn = ev.target.closest('[data-qb-lb-zoom]');
      if (zoomBtn) {
        const img = wrap.querySelector('[data-qb-lb-img]');
        if (img) {
          const zoomed = img.classList.toggle('is-zoomed');
          zoomBtn.textContent = zoomed ? 'Ukuran Normal' : 'Perbesar 160%';
        }
      }
    });
  }

  /* ---------------- 2. TABLE RENDERER ---------------- */
  function renderTableBlock(item) {
    const headers = Array.isArray(item.headers) ? item.headers : [];
    const rows = Array.isArray(item.rows) ? item.rows : [];
    const aligns = Array.isArray(item.align) ? item.align : [];
    if (!headers.length && !rows.length) return '';

    const colCls = (cIdx, val) => {
      if (aligns[cIdx] === 'right') return 'is-num';
      if (aligns[cIdx] === 'center') return 'is-center';
      if (aligns[cIdx] === 'left') return 'is-left';
      const s = String(val || '').trim();
      if (/^(Rp|US\$|[+\-−]?\d[\d.,]*%?$)/.test(s)) return 'is-num';
      return 'is-left';
    };

    return `
      <div class="qb-media-card is-table">
        ${item.title ? `<div class="qb-media-head"><span class="qb-media-kind">TABEL DATA</span><span class="qb-media-title">${esc(item.title)}</span></div>` : ''}
        <div class="qb-table-scroll">
          <table class="qb-data-table">
            ${headers.length ? `
              <thead>
                <tr>
                  ${headers.map((h, i) => `<th class="${aligns[i] === 'right' ? 'is-num' : aligns[i] === 'center' ? 'is-center' : 'is-left'}">${esc(h)}</th>`).join('')}
                </tr>
              </thead>
            ` : ''}
            <tbody>
              ${rows.map((r) => `
                <tr>
                  ${(Array.isArray(r) ? r : []).map((cell, ci) => `<td class="${colCls(ci, cell)}">${esc(cell)}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  /* ---------------- 3. SVG CHARTS (supply_demand, bar, line, pie, lorenz) ---------------- */
  function renderSupplyDemandSvg(cfg = {}) {
    const shift = cfg.shift || '';
    const policyLine = cfg.policyLine || '';
    const xLabel = esc(cfg.xLabel || 'Kuantitas (Q)');
    const yLabel = esc(cfg.yLabel || 'Harga (P)');
    const eq1Label = esc(cfg.eq1Label || 'E1');
    const eq2Label = esc(cfg.eq2Label || 'E2');
    const note = cfg.note ? esc(cfg.note) : '';

    // Base coordinate frame: X: 70..470, Y: 30..215
    // Base D1: (110, 48) -> (420, 198)  [slope +150/310]
    // Base S1: (110, 198) -> (420, 48)  [slope -150/310]
    // Intersection E1 = (265, 123)
    const parts = [];

    // Gridlines
    [60, 100, 140, 180].forEach((gy) => {
      parts.push(`<line x1="70" y1="${gy}" x2="470" y2="${gy}" stroke="var(--qb-chart-grid, rgba(148,163,184,0.22))" stroke-dasharray="3 4" />`);
    });

    // Axes
    parts.push(`<line x1="70" y1="24" x2="70" y2="218" stroke="var(--qb-chart-axis, #64748B)" stroke-width="2" />`);
    parts.push(`<line x1="70" y1="218" x2="480" y2="218" stroke="var(--qb-chart-axis, #64748B)" stroke-width="2" />`);
    parts.push(`<polygon points="70,18 65,28 75,28" fill="var(--qb-chart-axis, #64748B)" />`);
    parts.push(`<polygon points="486,218 476,213 476,223" fill="var(--qb-chart-axis, #64748B)" />`);
    parts.push(`<text x="64" y="20" text-anchor="end" class="qb-svg-axis-lbl">${yLabel}</text>`);
    parts.push(`<text x="480" y="238" text-anchor="end" class="qb-svg-axis-lbl">${xLabel}</text>`);
    parts.push(`<text x="60" y="232" text-anchor="end" class="qb-svg-tick">0</text>`);

    // Tax box shading (between S1 & S2 at Q_t = 225)
    if (cfg.taxBox && shift === 'supply_left') {
      parts.push(`<rect x="70" y="104" width="155" height="38" fill="rgba(245, 158, 11, 0.22)" stroke="#F59E0B" stroke-width="1" stroke-dasharray="3 2" />`);
      parts.push(`<text x="148" y="126" text-anchor="middle" class="qb-svg-anno" fill="#B45309">Penerimaan Pajak</text>`);
    }

    // D1 and S1 base curves
    parts.push(`<line x1="115" y1="48" x2="415" y2="198" stroke="#0EA5E9" stroke-width="3" stroke-linecap="round" />`);
    parts.push(`<text x="422" y="202" class="qb-svg-curve-lbl" fill="#0284C7">D1</text>`);

    parts.push(`<line x1="115" y1="198" x2="415" y2="48" stroke="#10B981" stroke-width="3" stroke-linecap="round" />`);
    parts.push(`<text x="422" y="52" class="qb-svg-curve-lbl" fill="#059669">S1</text>`);

    // Base equilibrium E1 (265, 123)
    parts.push(`<line x1="70" y1="123" x2="265" y2="123" stroke="var(--qb-chart-muted, #94A3B8)" stroke-dasharray="4 3" stroke-width="1.2" />`);
    parts.push(`<line x1="265" y1="123" x2="265" y2="218" stroke="var(--qb-chart-muted, #94A3B8)" stroke-dasharray="4 3" stroke-width="1.2" />`);
    parts.push(`<circle cx="265" cy="123" r="5" fill="#0F172A" stroke="#FFFFFF" stroke-width="2" />`);
    parts.push(`<text x="275" y="116" class="qb-svg-eq-lbl">${eq1Label}</text>`);
    parts.push(`<text x="64" y="127" text-anchor="end" class="qb-svg-tick">P1</text>`);
    parts.push(`<text x="265" y="233" text-anchor="middle" class="qb-svg-tick">Q1</text>`);

    // Shifted curve
    if (shift === 'demand_right') {
      parts.push(`<line x1="195" y1="48" x2="465" y2="183" stroke="#2563EB" stroke-width="3" stroke-dasharray="6 4" stroke-linecap="round" />`);
      parts.push(`<text x="468" y="187" class="qb-svg-curve-lbl" fill="#2563EB">D2</text>`);
      // New Eq E2 at (305, 103)
      parts.push(`<line x1="70" y1="103" x2="305" y2="103" stroke="#2563EB" stroke-dasharray="4 3" stroke-width="1.2" />`);
      parts.push(`<line x1="305" y1="103" x2="305" y2="218" stroke="#2563EB" stroke-dasharray="4 3" stroke-width="1.2" />`);
      parts.push(`<circle cx="305" cy="103" r="5.5" fill="#2563EB" stroke="#FFFFFF" stroke-width="2" />`);
      parts.push(`<text x="315" y="96" class="qb-svg-eq-lbl" fill="#2563EB">${eq2Label}</text>`);
      parts.push(`<text x="64" y="106" text-anchor="end" class="qb-svg-tick" fill="#2563EB">P2</text>`);
      parts.push(`<text x="305" y="233" text-anchor="middle" class="qb-svg-tick" fill="#2563EB">Q2</text>`);
      // Shift arrow
      parts.push(`<line x1="168" y1="74" x2="225" y2="74" stroke="#2563EB" stroke-width="2" />`);
      parts.push(`<polygon points="231,74 221,69 221,79" fill="#2563EB" />`);
    } else if (shift === 'supply_left') {
      parts.push(`<line x1="115" y1="158" x2="335" y2="48" stroke="#F59E0B" stroke-width="3" stroke-dasharray="6 4" stroke-linecap="round" />`);
      parts.push(`<text x="342" y="50" class="qb-svg-curve-lbl" fill="#D97706">S2</text>`);
      // New Eq E2 at (225, 103)
      parts.push(`<line x1="70" y1="103" x2="225" y2="103" stroke="#D97706" stroke-dasharray="4 3" stroke-width="1.2" />`);
      parts.push(`<line x1="225" y1="103" x2="225" y2="218" stroke="#D97706" stroke-dasharray="4 3" stroke-width="1.2" />`);
      parts.push(`<circle cx="225" cy="103" r="5.5" fill="#D97706" stroke="#FFFFFF" stroke-width="2" />`);
      parts.push(`<text x="200" y="92" class="qb-svg-eq-lbl" fill="#D97706">${eq2Label}</text>`);
      parts.push(`<text x="64" y="106" text-anchor="end" class="qb-svg-tick" fill="#D97706">P2</text>`);
      parts.push(`<text x="225" y="233" text-anchor="middle" class="qb-svg-tick" fill="#D97706">Q2</text>`);
      // Shift arrow left
      parts.push(`<line x1="358" y1="76" x2="306" y2="76" stroke="#D97706" stroke-width="2" />`);
      parts.push(`<polygon points="299,76 309,71 309,81" fill="#D97706" />`);
    } else if (shift === 'supply_right') {
      parts.push(`<line x1="185" y1="203" x2="455" y2="68" stroke="#059669" stroke-width="3" stroke-dasharray="6 4" stroke-linecap="round" />`);
      parts.push(`<text x="460" y="72" class="qb-svg-curve-lbl" fill="#059669">S2</text>`);
      parts.push(`<circle cx="305" cy="143" r="5.5" fill="#059669" stroke="#FFFFFF" stroke-width="2" />`);
      parts.push(`<text x="315" y="146" class="qb-svg-eq-lbl" fill="#059669">${eq2Label}</text>`);
    }

    // Ceiling / Floor policy line
    if (policyLine === 'ceiling') {
      const py = 158;
      parts.push(`<line x1="70" y1="${py}" x2="455" y2="${py}" stroke="#EF4444" stroke-width="2.4" stroke-dasharray="6 4" />`);
      parts.push(`<text x="458" y="${py + 4}" class="qb-svg-curve-lbl" fill="#DC2626">${esc(cfg.policyLabel || 'HET')}</text>`);
      // Shortage bracket between Qs=195 and Qd=335
      parts.push(`<rect x="195" y="${py - 7}" width="140" height="14" rx="4" fill="rgba(239,68,68,0.16)" stroke="#EF4444" stroke-width="1" />`);
      parts.push(`<text x="265" y="${py + 21}" text-anchor="middle" class="qb-svg-anno" fill="#DC2626">Shortage (Qd &gt; Qs)</text>`);
      parts.push(`<circle cx="195" cy="${py}" r="4" fill="#DC2626" />`);
      parts.push(`<circle cx="335" cy="${py}" r="4" fill="#DC2626" />`);
    } else if (policyLine === 'floor') {
      const py = 88;
      parts.push(`<line x1="70" y1="${py}" x2="455" y2="${py}" stroke="#F59E0B" stroke-width="2.4" stroke-dasharray="6 4" />`);
      parts.push(`<text x="458" y="${py + 4}" class="qb-svg-curve-lbl" fill="#D97706">${esc(cfg.policyLabel || 'Harga Dasar')}</text>`);
      parts.push(`<rect x="195" y="${py - 7}" width="140" height="14" rx="4" fill="rgba(245,158,11,0.18)" stroke="#F59E0B" stroke-width="1" />`);
      parts.push(`<text x="265" y="${py - 12}" text-anchor="middle" class="qb-svg-anno" fill="#B45309">Surplus (Qs &gt; Qd)</text>`);
    }

    return `
      <svg viewBox="0 0 520 250" class="qb-svg-chart" role="img" aria-label="${esc(cfg.title || 'Kurva Permintaan dan Penawaran')}">
        ${parts.join('')}
      </svg>
      ${note ? `<div class="qb-chart-note">${note}</div>` : ''}
    `;
  }

  function renderBarSvg(cfg = {}) {
    const bars = Array.isArray(cfg.bars) ? cfg.bars : [];
    if (!bars.length) return '';
    const unit = cfg.unit || '';
    const vals = bars.map((b) => Number(b.value) || 0);
    const maxV = Math.max(0, ...vals) * 1.18 || 1;
    const minV = Math.min(0, ...vals) * 1.25;
    const span = (maxV - minV) || 1;

    const left = 58, right = 492, top = 26, bottom = 204;
    const h = bottom - top;
    const yOf = (v) => top + ((maxV - v) / span) * h;
    const yZero = yOf(0);
    const slotW = (right - left) / bars.length;
    const barW = Math.min(54, slotW * 0.56);

    const parts = [];
    // Horizontal ticks
    for (let i = 0; i <= 4; i++) {
      const tv = minV + (span * i) / 4;
      const ty = yOf(tv);
      parts.push(`<line x1="${left}" y1="${ty.toFixed(1)}" x2="${right}" y2="${ty.toFixed(1)}" stroke="var(--qb-chart-grid, rgba(148,163,184,0.22))" stroke-dasharray="3 4" />`);
      parts.push(`<text x="${left - 8}" y="${(ty + 4).toFixed(1)}" text-anchor="end" class="qb-svg-tick">${Math.round(tv * 10) / 10}</text>`);
    }
    // Zero baseline
    parts.push(`<line x1="${left}" y1="${yZero.toFixed(1)}" x2="${right}" y2="${yZero.toFixed(1)}" stroke="var(--qb-chart-axis, #64748B)" stroke-width="1.8" />`);
    parts.push(`<line x1="${left}" y1="${top}" x2="${left}" y2="${bottom}" stroke="var(--qb-chart-axis, #64748B)" stroke-width="1.6" />`);

    bars.forEach((b, idx) => {
      const val = Number(b.value) || 0;
      const cx = left + slotW * idx + slotW / 2;
      const x = cx - barW / 2;
      const yVal = yOf(val);
      const rectY = Math.min(yVal, yZero);
      const rectH = Math.max(3, Math.abs(yVal - yZero));
      const fill = b.color || '#10B981';
      parts.push(`<rect x="${x.toFixed(1)}" y="${rectY.toFixed(1)}" width="${barW.toFixed(1)}" height="${rectH.toFixed(1)}" rx="6" fill="${fill}" />`);
      const lblY = val >= 0 ? rectY - 7 : rectY + rectH + 14;
      parts.push(`<text x="${cx.toFixed(1)}" y="${lblY.toFixed(1)}" text-anchor="middle" class="qb-svg-val-lbl">${esc(String(val).replace('.', ',') + unit)}</text>`);
      parts.push(`<text x="${cx.toFixed(1)}" y="${bottom + 20}" text-anchor="middle" class="qb-svg-tick">${esc(b.label)}</text>`);
    });

    if (cfg.yLabel) {
      parts.push(`<text x="${left}" y="14" class="qb-svg-axis-lbl">${esc(cfg.yLabel)}</text>`);
    }

    return `<svg viewBox="0 0 520 242" class="qb-svg-chart" role="img" aria-label="Grafik Batang">${parts.join('')}</svg>`;
  }

  function renderLineSvg(cfg = {}) {
    const labels = Array.isArray(cfg.labels) ? cfg.labels : [];
    const series = Array.isArray(cfg.series) ? cfg.series : [];
    if (!labels.length || !series.length) return '';

    const allVals = series.flatMap((s) => (Array.isArray(s.values) ? s.values.map(Number) : []));
    const rawMin = Math.min(...allVals);
    const rawMax = Math.max(...allVals);
    const pad = Math.max(1, (rawMax - rawMin) * 0.16);
    const minV = rawMin >= 0 ? Math.max(0, Math.floor((rawMin - pad) * 10) / 10) : rawMin - pad;
    const maxV = Math.ceil((rawMax + pad) * 10) / 10;
    const span = (maxV - minV) || 1;

    const left = 64, right = 486, top = 28, bottom = 198;
    const w = right - left, h = bottom - top;
    const xOf = (i) => left + (labels.length > 1 ? (w * i) / (labels.length - 1) : w / 2);
    const yOf = (v) => top + ((maxV - v) / span) * h;

    const parts = [];
    for (let i = 0; i <= 4; i++) {
      const tv = minV + (span * i) / 4;
      const ty = yOf(tv);
      parts.push(`<line x1="${left}" y1="${ty.toFixed(1)}" x2="${right}" y2="${ty.toFixed(1)}" stroke="var(--qb-chart-grid, rgba(148,163,184,0.22))" stroke-dasharray="3 4" />`);
      parts.push(`<text x="${left - 8}" y="${(ty + 4).toFixed(1)}" text-anchor="end" class="qb-svg-tick">${Math.round(tv * 10) / 10}</text>`);
    }
    parts.push(`<line x1="${left}" y1="${top}" x2="${left}" y2="${bottom}" stroke="var(--qb-chart-axis, #64748B)" stroke-width="1.8" />`);
    parts.push(`<line x1="${left}" y1="${bottom}" x2="${right}" y2="${bottom}" stroke="var(--qb-chart-axis, #64748B)" stroke-width="1.8" />`);

    labels.forEach((lbl, i) => {
      parts.push(`<text x="${xOf(i).toFixed(1)}" y="${bottom + 18}" text-anchor="middle" class="qb-svg-tick">${esc(lbl)}</text>`);
    });

    series.forEach((s) => {
      const col = s.color || '#0EA5E9';
      const pts = (s.values || []).map((v, i) => [xOf(i), yOf(Number(v) || 0), v]);
      if (!pts.length) return;
      const dPath = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
      const areaPath = `${dPath} L${pts[pts.length - 1][0].toFixed(1)},${bottom} L${pts[0][0].toFixed(1)},${bottom} Z`;
      parts.push(`<path d="${areaPath}" fill="${col}" fill-opacity="0.10" />`);
      parts.push(`<path d="${dPath}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />`);
      pts.forEach((p) => {
        parts.push(`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" fill="${col}" stroke="#FFFFFF" stroke-width="2" />`);
        parts.push(`<text x="${p[0].toFixed(1)}" y="${(p[1] - 9).toFixed(1)}" text-anchor="middle" class="qb-svg-val-lbl">${esc(String(p[2]).replace('.', ','))}</text>`);
      });
    });

    if (cfg.yLabel) parts.push(`<text x="${left}" y="14" class="qb-svg-axis-lbl">${esc(cfg.yLabel)}</text>`);
    if (cfg.xLabel) parts.push(`<text x="${right}" y="236" text-anchor="end" class="qb-svg-axis-lbl">${esc(cfg.xLabel)}</text>`);

    const legend = series.map((s) => `<span class="qb-chart-leg-item"><i style="background:${s.color || '#0EA5E9'}"></i>${esc(s.name)}</span>`).join('');
    return `
      <svg viewBox="0 0 520 244" class="qb-svg-chart" role="img" aria-label="Grafik Garis">${parts.join('')}</svg>
      ${legend ? `<div class="qb-chart-legend">${legend}</div>` : ''}
    `;
  }

  function renderPieSvg(cfg = {}) {
    const slices = Array.isArray(cfg.slices) ? cfg.slices : [];
    const total = slices.reduce((s, sl) => s + Math.max(0, Number(sl.value) || 0), 0) || 1;
    const cx = 135, cy = 115, r = 88, innerR = 42;
    let angle = -Math.PI / 2;
    const paths = [];

    slices.forEach((sl) => {
      const val = Math.max(0, Number(sl.value) || 0);
      const frac = val / total;
      const sweep = frac * Math.PI * 2;
      const a2 = angle + sweep;
      const x1 = cx + r * Math.cos(angle);
      const y1 = cy + r * Math.sin(angle);
      const x2 = cx + r * Math.cos(a2);
      const y2 = cy + r * Math.sin(a2);
      const ix2 = cx + innerR * Math.cos(a2);
      const iy2 = cy + innerR * Math.sin(a2);
      const ix1 = cx + innerR * Math.cos(angle);
      const iy1 = cy + innerR * Math.sin(angle);
      const large = sweep > Math.PI ? 1 : 0;
      const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${ix2.toFixed(1)} ${iy2.toFixed(1)} A ${innerR} ${innerR} 0 ${large} 0 ${ix1.toFixed(1)} ${iy1.toFixed(1)} Z`;
      paths.push(`<path d="${d}" fill="${sl.color || '#10B981'}" stroke="var(--card, #FFFFFF)" stroke-width="2" />`);
      const mid = angle + sweep / 2;
      const tx = cx + ((r + innerR) / 2) * Math.cos(mid);
      const ty = cy + ((r + innerR) / 2) * Math.sin(mid) + 4;
      if (frac >= 0.08) {
        paths.push(`<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" fill="#FFFFFF" font-size="12" font-weight="800">${Math.round(frac * 100)}%</text>`);
      }
      angle = a2;
    });

    const legendYStart = 55;
    slices.forEach((sl, idx) => {
      const ly = legendYStart + idx * 36;
      const pct = Math.round(((Number(sl.value) || 0) / total) * 100);
      paths.push(`<rect x="262" y="${ly - 10}" width="14" height="14" rx="4" fill="${sl.color || '#10B981'}" />`);
      paths.push(`<text x="284" y="${ly + 1}" class="qb-svg-eq-lbl">${esc(sl.label)} (${pct}%)</text>`);
    });

    return `<svg viewBox="0 0 500 230" class="qb-svg-chart" role="img" aria-label="Diagram Lingkaran">${paths.join('')}</svg>`;
  }

  function renderLorenzSvg(cfg = {}) {
    const curves = Array.isArray(cfg.curves) ? cfg.curves : [];
    const left = 72, top = 26, size = 190;
    const right = left + size, bottom = top + size;
    const xOf = (pct) => left + (pct / 100) * size;
    const yOf = (pct) => bottom - (pct / 100) * size;

    const parts = [];
    // Box & grid
    parts.push(`<rect x="${left}" y="${top}" width="${size}" height="${size}" fill="none" stroke="var(--qb-chart-axis, #64748B)" stroke-width="1.6" />`);
    [20, 40, 60, 80].forEach((p) => {
      parts.push(`<line x1="${xOf(p)}" y1="${top}" x2="${xOf(p)}" y2="${bottom}" stroke="var(--qb-chart-grid, rgba(148,163,184,0.2))" stroke-dasharray="3 3" />`);
      parts.push(`<line x1="${left}" y1="${yOf(p)}" x2="${right}" y2="${yOf(p)}" stroke="var(--qb-chart-grid, rgba(148,163,184,0.2))" stroke-dasharray="3 3" />`);
      parts.push(`<text x="${xOf(p)}" y="${bottom + 15}" text-anchor="middle" class="qb-svg-tick">${p}%</text>`);
      parts.push(`<text x="${left - 7}" y="${yOf(p) + 4}" text-anchor="end" class="qb-svg-tick">${p}%</text>`);
    });
    parts.push(`<text x="${left}" y="${bottom + 15}" text-anchor="middle" class="qb-svg-tick">0%</text>`);
    parts.push(`<text x="${right}" y="${bottom + 15}" text-anchor="middle" class="qb-svg-tick">100%</text>`);
    parts.push(`<text x="${left - 7}" y="${top + 4}" text-anchor="end" class="qb-svg-tick">100%</text>`);

    // 45° Line of perfect equality
    parts.push(`<line x1="${left}" y1="${bottom}" x2="${right}" y2="${top}" stroke="var(--qb-chart-axis, #64748B)" stroke-width="2" stroke-dasharray="6 4" />`);
    parts.push(`<text x="${left + 84}" y="${top + 88}" transform="rotate(-45 ${left + 84} ${top + 88})" class="qb-svg-anno">Pemerataan Sempurna (Gini = 0)</text>`);

    curves.forEach((cv, ci) => {
      const col = cv.color || (ci === 0 ? '#10B981' : '#F97316');
      const pts = (cv.points || []).map((pt) => [xOf(pt[0]), yOf(pt[1])]);
      if (pts.length < 2) return;
      const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
      const shade = `${d} L${left},${bottom} Z`;
      parts.push(`<path d="${shade}" fill="${col}" fill-opacity="0.09" />`);
      parts.push(`<path d="${d}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />`);
      // Legend on right side
      const ly = 72 + ci * 36;
      parts.push(`<line x1="296" y1="${ly}" x2="322" y2="${ly}" stroke="${col}" stroke-width="3.5" stroke-linecap="round" />`);
      parts.push(`<text x="330" y="${ly + 4}" class="qb-svg-eq-lbl">${esc(cv.name)}</text>`);
    });

    parts.push(`<line x1="296" y1="38" x2="322" y2="38" stroke="var(--qb-chart-axis, #64748B)" stroke-width="2" stroke-dasharray="5 3" />`);
    parts.push(`<text x="330" y="42" class="qb-svg-tick">Garis 45° Pemerataan Sempurna</text>`);
    parts.push(`<text x="${left + size / 2}" y="${bottom + 33}" text-anchor="middle" class="qb-svg-axis-lbl">${esc(cfg.xLabel || 'Kumulatif Penduduk (%)')}</text>`);
    parts.push(`<text x="16" y="${top + size / 2}" text-anchor="middle" transform="rotate(-90 16 ${top + size / 2})" class="qb-svg-axis-lbl">${esc(cfg.yLabel || 'Kumulatif Pendapatan (%)')}</text>`);

    return `<svg viewBox="0 0 510 258" class="qb-svg-chart" role="img" aria-label="Kurva Lorenz">${parts.join('')}</svg>`;
  }

  function renderChartBlock(item) {
    const kind = item.chartKind || 'bar';
    const cfg = item.config || {};
    let svgHtml = '';
    if (kind === 'supply_demand') svgHtml = renderSupplyDemandSvg({ ...cfg, title: item.title });
    else if (kind === 'line') svgHtml = renderLineSvg(cfg);
    else if (kind === 'pie') svgHtml = renderPieSvg(cfg);
    else if (kind === 'lorenz') svgHtml = renderLorenzSvg(cfg);
    else svgHtml = renderBarSvg(cfg);

    return `
      <div class="qb-media-card is-chart">
        ${item.title ? `<div class="qb-media-head"><span class="qb-media-kind">GRAFIK &amp; KURVA</span><span class="qb-media-title">${esc(item.title)}</span></div>` : ''}
        <div class="qb-chart-wrap">${svgHtml}</div>
      </div>
    `;
  }

  /* ---------------- 4. SVG DIAGRAMS (circular_flow, accounting_cycle, policy_flow) ---------------- */
  function renderCircularFlowSvg(item) {
    const nodes = Array.isArray(item.nodes) ? item.nodes : [];
    const edges = Array.isArray(item.edges) ? item.edges : [];
    const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
    const rtk = byId.rtk || nodes[0] || { label: 'RTK', sub: 'Konsumen' };
    const rtp = byId.rtp || nodes[1] || { label: 'RTP', sub: 'Produsen' };
    const gov = byId.gov || nodes[2] || { label: 'Pemerintah', sub: 'Fiskal' };
    const mln = byId.mln || nodes[3] || { label: 'Luar Negeri', sub: 'Ekspor/Impor' };

    return `
      <svg viewBox="0 0 560 250" class="qb-svg-chart" role="img" aria-label="${esc(item.title || 'Circular Flow Diagram')}">
        <defs>
          <marker id="qbArrSky" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="#0EA5E9" /></marker>
          <marker id="qbArrEm" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="#10B981" /></marker>
          <marker id="qbArrAmb" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="#F59E0B" /></marker>
          <marker id="qbArrInd" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="#6366F1" /></marker>
        </defs>
        <!-- Curved outer flows RTK <-> RTP -->
        <path d="M 150 96 Q 280 28 408 96" fill="none" stroke="#0EA5E9" stroke-width="2.4" marker-end="url(#qbArrSky)" />
        <text x="280" y="44" text-anchor="middle" class="qb-svg-anno" fill="#0284C7">${esc(edges[0]?.label || '(1) Faktor Produksi & Belanja')}</text>

        <path d="M 408 154 Q 280 220 150 154" fill="none" stroke="#10B981" stroke-width="2.4" marker-end="url(#qbArrEm)" />
        <text x="280" y="206" text-anchor="middle" class="qb-svg-anno" fill="#059669">${esc(edges[1]?.label || '(2) Balas Jasa & Barang/Jasa')}</text>

        <!-- Pemerintah <-> RTK/RTP -->
        <line x1="224" y1="125" x2="152" y2="125" stroke="#6366F1" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#qbArrInd)" />
        <line x1="336" y1="125" x2="406" y2="125" stroke="#6366F1" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#qbArrInd)" />

        <!-- MLN <-> RTP -->
        <line x1="472" y1="158" x2="472" y2="196" stroke="#F59E0B" stroke-width="2.2" marker-end="url(#qbArrAmb)" />
        <text x="380" y="238" text-anchor="middle" class="qb-svg-anno" fill="#B45309">${esc(edges[3]?.label || '(4) Ekspor Barang ↔ Devisa Masuk')}</text>

        <!-- Node Boxes -->
        <rect x="16" y="96" width="134" height="58" rx="12" fill="rgba(14,165,233,0.14)" stroke="#0EA5E9" stroke-width="2" />
        <text x="83" y="120" text-anchor="middle" class="qb-svg-node-t">${esc(rtk.label)}</text>
        <text x="83" y="138" text-anchor="middle" class="qb-svg-node-s">${esc(rtk.sub || '')}</text>

        <rect x="224" y="96" width="112" height="58" rx="12" fill="rgba(99,102,241,0.14)" stroke="#6366F1" stroke-width="2" />
        <text x="280" y="120" text-anchor="middle" class="qb-svg-node-t">${esc(gov.label)}</text>
        <text x="280" y="138" text-anchor="middle" class="qb-svg-node-s">${esc(gov.sub || '')}</text>

        <rect x="410" y="96" width="134" height="58" rx="12" fill="rgba(16,185,129,0.14)" stroke="#10B981" stroke-width="2" />
        <text x="477" y="120" text-anchor="middle" class="qb-svg-node-t">${esc(rtp.label)}</text>
        <text x="477" y="138" text-anchor="middle" class="qb-svg-node-s">${esc(rtp.sub || '')}</text>

        <rect x="398" y="198" width="148" height="44" rx="10" fill="rgba(245,158,11,0.16)" stroke="#F59E0B" stroke-width="2" />
        <text x="472" y="217" text-anchor="middle" class="qb-svg-node-t">${esc(mln.label)}</text>
        <text x="472" y="232" text-anchor="middle" class="qb-svg-node-s">${esc(mln.sub || '')}</text>
      </svg>
    `;
  }

  function renderStepFlowSvg(item) {
    const nodes = Array.isArray(item.nodes) ? item.nodes : [];
    const edges = Array.isArray(item.edges) ? item.edges : [];
    if (!nodes.length) return '';
    const palette = ['#0EA5E9', '#6366F1', '#F59E0B', '#10B981'];
    const n = nodes.length;
    const totalW = 560;
    const gap = 22;
    const boxW = Math.floor((totalW - 24 - gap * (n - 1)) / n);
    const parts = [
      `<defs><marker id="qbStepArr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L7,4 L0,7 Z" fill="var(--qb-chart-axis, #64748B)" /></marker></defs>`,
    ];

    nodes.forEach((nd, i) => {
      const x = 12 + i * (boxW + gap);
      const y = 32;
      const col = palette[i % palette.length];
      parts.push(`<rect x="${x}" y="${y}" width="${boxW}" height="74" rx="12" fill="${col}" fill-opacity="0.13" stroke="${col}" stroke-width="2" />`);
      parts.push(`<text x="${x + boxW / 2}" y="${y + 30}" text-anchor="middle" class="qb-svg-node-t">${esc(nd.label)}</text>`);
      if (nd.sub) {
        parts.push(`<text x="${x + boxW / 2}" y="${y + 52}" text-anchor="middle" class="qb-svg-node-s">${esc(nd.sub)}</text>`);
      }
      if (i < n - 1) {
        const ax1 = x + boxW + 2;
        const ax2 = x + boxW + gap - 3;
        parts.push(`<line x1="${ax1}" y1="${y + 37}" x2="${ax2}" y2="${y + 37}" stroke="var(--qb-chart-axis, #64748B)" stroke-width="2" marker-end="url(#qbStepArr)" />`);
        if (edges[i] && edges[i].label) {
          parts.push(`<text x="${(ax1 + ax2) / 2}" y="${y + 18}" text-anchor="middle" class="qb-svg-tick">${esc(edges[i].label)}</text>`);
        }
      }
    });

    return `<svg viewBox="0 0 560 124" class="qb-svg-chart" role="img" aria-label="${esc(item.title || 'Diagram Alur')}">${parts.join('')}</svg>`;
  }

  function renderDiagramBlock(item) {
    const kind = item.diagramKind || 'policy_flow';
    const svgHtml = kind === 'circular_flow' ? renderCircularFlowSvg(item) : renderStepFlowSvg(item);
    return `
      <div class="qb-media-card is-diagram">
        ${item.title ? `<div class="qb-media-head"><span class="qb-media-kind">DIAGRAM ALUR</span><span class="qb-media-title">${esc(item.title)}</span></div>` : ''}
        <div class="qb-chart-wrap">${svgHtml}</div>
      </div>
    `;
  }

  function renderMediaList(mediaList) {
    if (!Array.isArray(mediaList) || !mediaList.length) return '';
    const html = mediaList
      .map((m) => {
        if (!m || typeof m !== 'object') return '';
        if (m.type === 'image') return renderImageBlock(m);
        if (m.type === 'table') return renderTableBlock(m);
        if (m.type === 'chart') return renderChartBlock(m);
        if (m.type === 'diagram') return renderDiagramBlock(m);
        return '';
      })
      .filter(Boolean)
      .join('');
    return html ? `<div class="qb-stimulus-stack">${html}</div>` : '';
  }

  function bindMediaEvents(rootEl) {
    if (!rootEl || rootEl.__qbMediaBound) return;
    rootEl.__qbMediaBound = true;
    rootEl.addEventListener('click', (ev) => {
      const btn = ev.target && ev.target.closest ? ev.target.closest('[data-qb-zoom-src]') : null;
      if (!btn) return;
      ev.preventDefault();
      const src = btn.getAttribute('data-qb-zoom-src') || '';
      const caption = btn.getAttribute('data-qb-zoom-caption') || '';
      if (src) openImageLightbox(src, caption);
    });
  }

  EK.components.QuestionMediaRenderer = {
    renderMediaList,
    renderImageBlock,
    renderTableBlock,
    renderChartBlock,
    renderDiagramBlock,
    openImageLightbox,
    bindMediaEvents,
  };
})();
