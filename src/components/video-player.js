/* =========================================================
   EkoPuncak — AI Video / 3D Animation Engine (Light Mode Player)
   Setiap video = fungsi render(t) murni (bisa di-seek),
   dibungkus player dengan timeline, caption, transkrip & narasi TTS.
   ========================================================= */
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
(function () {
  const EK = window.EK;
  const u = EK.u;
  const registry = {};

  /* ---------- Helpers untuk scene ---------- */
  const H = {
    k: (root, key) => root.querySelector(`[data-k="${key}"]`),
    kk: (root, key) => Array.from(root.querySelectorAll(`[data-k="${key}"]`)),
    attr(el, o) { if (!el) return; for (const k in o) el.setAttribute(k, o[k]); },
    op(el, v) { if (el) el.style.opacity = u.clamp(v, 0, 1); },
    show(el, t, a, b = a + 0.6, c = Infinity, d = c + 0.6) {
      if (!el) return 0;
      const v = u.seg(t, a, b) * (1 - u.seg(t, c, d));
      el.style.opacity = v;
      el.style.transform = `translateY(${(1 - u.seg(t, a, b)) * 14}px)`;
      return v;
    },
    draw(el, p) {
      if (!el) return;
      if (!el._len) { el._len = el.getTotalLength ? el.getTotalLength() : 1000; el.style.strokeDasharray = el._len; }
      el.style.strokeDashoffset = el._len * (1 - u.clamp(p, 0, 1));
    },
    titleCard(title, sub, color = '#34d399') {
      return `<g data-k="title" style="transition:none">
        <rect x="0" y="0" width="1600" height="900" fill="#05070c" opacity=".55"/>
        <text x="800" y="380" text-anchor="middle" fill="${color}" font-size="22" font-weight="800" letter-spacing="6">EKOPUNCAK · VIDEO AI</text>
        <text x="800" y="460" text-anchor="middle" fill="#fff" font-size="58" font-weight="800">${title}</text>
        <text x="800" y="520" text-anchor="middle" fill="#94a3b8" font-size="28" font-weight="600">${sub}</text>
        <rect x="700" y="560" width="200" height="6" rx="3" fill="${color}"/>
      </g>`;
    },
    grid(color = 'rgba(255,255,255,0.05)') {
      let g = '';
      for (let x = 0; x <= 1600; x += 80) g += `<line x1="${x}" y1="0" x2="${x}" y2="900" stroke="${color}"/>`;
      for (let y = 0; y <= 900; y += 80) g += `<line x1="0" y1="${y}" x2="1600" y2="${y}" stroke="${color}"/>`;
      return `<g>${g}</g>`;
    },
    isoBox(cx, cy, a, h, top, left, right, key = '') {
      const p = (arr) => arr.map((q) => q.join(',')).join(' ');
      return `<g ${key ? `data-k="${key}"` : ''}>
        <polygon points="${p([[cx - a, cy - h], [cx, cy - h + a / 2], [cx, cy + a / 2], [cx - a, cy]])}" fill="${left}"/>
        <polygon points="${p([[cx, cy - h + a / 2], [cx + a, cy - h], [cx + a, cy], [cx, cy + a / 2]])}" fill="${right}"/>
        <polygon points="${p([[cx, cy - h - a / 2], [cx + a, cy - h], [cx, cy - h + a / 2], [cx - a, cy - h]])}" fill="${top}"/>
      </g>`;
    },
  };

  /* ---------- Player ---------- */
  function createPlayer(container, id, opts = {}) {
    const def = registry[id];
    if (!def) {
      container.innerHTML = '<div class="empty">Video tidak ditemukan.</div>';
      return null;
    }
    let t = 0, playing = false, raf = null, last = 0, speed = 1, narrate = !!opts.narrate, lastCap = -1, ended = false;

    container.innerHTML = `
      <div class="vp">
        <div class="vp-stage" data-vp="stage">
          <div class="scene-3d"><div class="plane" data-vp="plane"></div></div>
          <div class="vp-badge"><i data-lucide="sparkles"></i><span>Studio AI · ${def.style || '3D Animation'}</span></div>
          <div class="vp-caption" data-vp="cap"></div>
          <button data-vp="big" class="vp-big" aria-label="Putar video">
            <span><i data-lucide="play"></i></span>
          </button>
        </div>
        <div class="vp-bar">
          <div class="mb-2">
            <input type="range" min="0" max="1000" value="0" class="vp-range" data-vp="range" aria-label="Timeline video" />
            <div class="vp-marks">${def.captions.map((c) => `<span style="left:${(c[0] / def.duration) * 100}%"></span>`).join('')}</div>
          </div>
          <div class="flex items-center flex-wrap gap-2">
            <button data-vp="play" class="btn btn-primary btn-sm"><i data-lucide="play"></i><span data-vp="playLbl">Putar</span></button>
            <button data-vp="restart" class="btn btn-white btn-sm btn-icon" title="Ulang dari awal" aria-label="Ulang"><i data-lucide="rotate-ccw"></i></button>
            <span data-vp="time" class="tabular t-sm fw-8 c-muted ml-1">00:00 / ${u.fmtSec(def.duration)}</span>
            <div class="ml-auto flex items-center gap-2">
              <button data-vp="narr" class="btn ${narrate ? 'btn-sky' : 'btn-white'} btn-sm" title="Narasi suara AI">
                <i data-lucide="${narrate ? 'volume-2' : 'volume-x'}"></i>
                <span class="hide-mobile">Suara AI</span>
              </button>
              <button data-vp="speed" class="btn btn-white btn-sm tabular">1×</button>
              <button data-vp="fs" class="btn btn-white btn-sm btn-icon" aria-label="Layar penuh" title="Layar penuh"><i data-lucide="maximize-2"></i></button>
            </div>
          </div>
        </div>
      </div>`;

    const q = (k) => container.querySelector(`[data-vp="${k}"]`);
    const plane = q('plane'), cap = q('cap'), range = q('range'), time = q('time');
    const scene = def.build(plane, H);
    u.icons(container);

    const setPlayIcon = () => {
      q('play').innerHTML = `<i data-lucide="${playing ? 'pause' : 'play'}"></i><span>${playing ? 'Jeda' : 'Putar'}</span>`;
      q('big').style.opacity = playing ? 0 : 1;
      q('big').style.pointerEvents = playing ? 'none' : 'auto';
      u.icons(container);
    };

    const renderAt = (tt) => {
      t = u.clamp(tt, 0, def.duration);
      scene.render(t);
      range.value = Math.round((t / def.duration) * 1000);
      time.textContent = `${u.fmtSec(t)} / ${u.fmtSec(def.duration)}`;
      let ci = 0;
      def.captions.forEach((c, i) => { if (t >= c[0]) ci = i; });
      if (ci !== lastCap) {
        lastCap = ci;
        cap.textContent = def.captions[ci][1];
        if (narrate && playing) u.speak(def.captions[ci][1]);
        opts.onCaptionChange && opts.onCaptionChange(ci);
      }
    };

    const loop = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (playing) {
        renderAt(t + dt * speed);
        if (t >= def.duration) {
          pause();
          if (!ended) { ended = true; opts.onEnd && opts.onEnd(); }
          return;
        }
      }
      raf = requestAnimationFrame(loop);
    };

    const play = () => {
      if (t >= def.duration) { t = 0; lastCap = -1; }
      playing = true;
      last = performance.now();
      setPlayIcon();
      if (narrate) u.speak(def.captions[Math.max(0, lastCap)][1]);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    };

    const pause = () => {
      playing = false;
      setPlayIcon();
      u.stopSpeak();
      cancelAnimationFrame(raf);
    };

    const seek = (sec) => {
      lastCap = -1;
      renderAt(sec);
    };

    q('play').addEventListener('click', () => (playing ? pause() : play()));
    q('big').addEventListener('click', play);
    q('restart').addEventListener('click', () => { lastCap = -1; renderAt(0); play(); });
    range.addEventListener('input', () => { renderAt((range.value / 1000) * def.duration); });
    q('speed').addEventListener('click', () => {
      speed = speed === 1 ? 1.5 : speed === 1.5 ? 2 : speed === 2 ? 0.75 : 1;
      q('speed').textContent = `${speed}×`;
    });
    q('narr').addEventListener('click', () => {
      narrate = !narrate;
      q('narr').className = `btn ${narrate ? 'btn-sky' : 'btn-white'} btn-sm`;
      q('narr').innerHTML = `<i data-lucide="${narrate ? 'volume-2' : 'volume-x'}"></i><span class="hide-mobile">Suara AI</span>`;
      u.icons(container);
      if (!narrate) u.stopSpeak();
      else if (playing) u.speak(def.captions[lastCap][1]);
    });
    q('fs').addEventListener('click', () => {
      const st = q('stage');
      if (document.fullscreenElement) document.exitFullscreen();
      else st.requestFullscreen && st.requestFullscreen();
    });

    renderAt(0);
    if (opts.autoplay) setTimeout(play, 250);

    return {
      play, pause, seek,
      destroy() { pause(); cancelAnimationFrame(raf); },
      def,
    };
  }

  EK.videos = {
    registry, H,
    register(def) { registry[def.id] = def; },
    get: (id) => registry[id],
    list: () => Object.values(registry),
    player: createPlayer,
  };
})();
