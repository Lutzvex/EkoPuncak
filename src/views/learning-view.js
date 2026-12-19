// Learning materials, textbooks, and video view (#learning)
window.EkoPuncak = window.EkoPuncak || {}; window.EK = window.EkoPuncak;
EK.views = EK.views || {};

(function () {
  const EK = window.EK;
  const u = EK.u;
  const ui = EK.ui;
  const store = EK.store;

  const GRADE_CURRICULUM_META = {
    10: {
      phase: 'Fase E',
      icon: 'chart-line',
      desc: 'Pengantar Ilmu Ekonomi, Kelangkaan, Skala Prioritas, Kegiatan Ekonomi, Pasar & Harga Keseimbangan, Lembaga Keuangan, Bank Sentral, Badan Usaha, Koperasi & Ekonomi Syariah',
    },
    11: {
      phase: 'Fase F1',
      icon: 'landmark',
      desc: 'Pendapatan Nasional, Pertumbuhan & Kemiskinan, Ekonomi Digital, Ketenagakerjaan, Indeks Harga & Inflasi, Kebijakan Moneter, APBN/APBD, Perpajakan, Kebijakan Fiskal & Pasar Modal',
    },
    12: {
      phase: 'Fase F2',
      icon: 'notebook-pen',
      desc: 'Ekonomi Internasional, Sistem Informasi & Persamaan Dasar Akuntansi, Siklus Akuntansi Jasa & Dagang Lengkap (Jurnal Khusus, HPP, Laporan Keuangan), Ekonomi Digital & Bedah TKA Ekonomi',
    },
  };

  EK.views.learning = function (root) {
    const t = (k, p) => (EK.t ? EK.t(k, p) : k);
    const getCurLang = () => (EK.i18n && EK.i18n.getLanguage ? EK.i18n.getLanguage() : ((store.get().prefs && store.get().prefs.language_code) || 'id'));
    const lc = (txt, itemId = null, autoQueue = false) => {
      const lang = getCurLang();
      if (!txt || lang === 'id') return txt || '';
      if (EK.contentTranslator && typeof EK.contentTranslator.getText === 'function') {
        return EK.contentTranslator.getText(itemId, txt, { lang, autoQueue });
      }
      return EK.i18n && EK.i18n.localizeContent ? EK.i18n.localizeContent(txt, itemId, { lang, autoQueue }) : txt;
    };
    const trAttr = (origTxt, extra = {}) => {
      const lang = getCurLang();
      if (lang === 'id' || extra.showOriginal || !EK.contentTranslator || typeof EK.contentTranslator.trAttrs !== 'function') return '';
      return EK.contentTranslator.trAttrs(origTxt, { lang, ...extra });
    };
    const locPhase = (phaseOrGrade) => (EK.i18n && EK.i18n.localizePhase ? EK.i18n.localizePhase(phaseOrGrade) : String(phaseOrGrade || ''));
    const locChTitle = (ch) => (EK.i18n && EK.i18n.localizeChapterTitle ? EK.i18n.localizeChapterTitle(ch) : (ch && ch.title) || '');
    const locChSub = (ch) => (EK.i18n && EK.i18n.localizeChapterSubtitle ? EK.i18n.localizeChapterSubtitle(ch) : (ch && ch.subtitle) || '');
    const locChPos = (ch) => (EK.i18n && EK.i18n.localizeChapterPosBadge ? EK.i18n.localizeChapterPosBadge(ch) : ((ch && ch.pos_label) || `Pos ${(ch && (ch.chapter_order || ch.no)) || 1}`));
    const locTb = (tb, field) => (EK.i18n && EK.i18n.localizeTextbookField ? EK.i18n.localizeTextbookField(tb, field) : (tb && tb[field]) || '');
    const trChapterMeta = (ch) => {
      const lang = getCurLang();
      if (!ch || lang === 'id') return ch;
      return {
        ...ch,
        title: locChTitle(ch),
        subtitle: locChSub(ch),
      };
    };
    const trChapterFull = (ch, showOrig = false) => {
      const lang = getCurLang();
      if (!ch || lang === 'id' || showOrig) return ch;
      if (EK.contentTranslator && typeof EK.contentTranslator.translateChapterFull === 'function') {
        return EK.contentTranslator.translateChapterFull(ch, { lang, showOriginal: false, autoQueue: false });
      }
      return trChapterMeta(ch);
    };
    const locVidCat = (v) => {
      if (!v) return t('learn.catConcept');
      if (v.category === 'praktik') return t('learn.catPractice');
      if (v.category === 'hots') return t('learn.catHots');
      return t('learn.catConcept');
    };
    const getGrade = () => (typeof store.userGrade === 'function' ? store.userGrade() : (Number(store.get().user.kelas || store.get().grade) || 11));
    const getTbLib = () => (EK.data && EK.data.textbookLibrary) || null;
    const getGradeChapters = () => (EK.data.curriculum && EK.data.curriculum.getChaptersByGrade)
      ? EK.data.curriculum.getChaptersByGrade(getGrade())
      : EK.data.chapters.filter((c) => Number(c.kelas || c.grade_level) === getGrade());
    const getGradeTextbooks = (g) => {
      const lib = getTbLib();
      return lib && typeof lib.getGradeTextbooks === 'function' ? lib.getGradeTextbooks(g) : [];
    };
    const getChapterTextbook = (ch) => {
      if (ch && ch.textbook) return ch.textbook;
      const lib = getTbLib();
      return lib && typeof lib.getTextbookForChapter === 'function' ? lib.getTextbookForChapter(ch && ch.id) : null;
    };
    const isPdfDone = (id) => Boolean(store.isPdfRead && store.isPdfRead(id));
    const buildSolunaDrillHref = (chObj) => {
      const baseTitle = String((chObj && chObj.title) || '').trim();
      const gradeNum = Number(chObj && (chObj.kelas || chObj.grade_level)) || getGrade();
      const topicStr = baseTitle ? `${baseTitle} (Ekonomi Kelas ${gradeNum})` : `Ekonomi Kelas ${gradeNum}`;
      return `/soluna?topic=${encodeURIComponent(topicStr)}&mode=drill`;
    };

    let tab = EK.selectedLearningTab === 'pdfs' ? 'pdfs' : 'curriculum'; // 'curriculum' | 'pdfs'
    let openChapterId = EK.selectedChapter || null;
    let activeVideoId = EK.selectedVideoItemId || null;
    let videoListFilter = 'all'; // 'all' | 'bookmarks'
    let pdfTypeFilter = 'all';   // 'all' | 'textbook' | 'cheatsheet'
    let searchQ = '';
    let showOriginalChapter = false;
    let destroyed = false;
    const OSN_VIDEO_PAGE_SIZE = 6;
    const OSN_TOPIC_SHORT_LABELS = {
      'Mikroekonomi Menengah': 'Mikroekonomi',
      'Makroekonomi & Kebijakan Moneter-Fiskal': 'Makro & Moneter',
      'Ekonomi Internasional & Kurs': 'Ekonomi Internasional',
      'Akuntansi & Analisis Keuangan': 'Akuntansi & Keuangan',
      'Literasi Keuangan, Pasar Modal & Risiko': 'Literasi Keuangan',
      'Strategi & Peta Jalan OSN': 'Strategi OSN',
    };
    let osnSubTab = 'syllabus'; // 'syllabus' | 'videos' | 'cases'
    let osnVideoLevel = 'all';  // 'all' | 'OSN-K' | 'OSN-P' | 'OSN-N'
    let osnVideoTopic = 'all';  // 'all' | topic string
    let osnVideoLimit = OSN_VIDEO_PAGE_SIZE;
    let osnOpenModules = new Set(['osn-mod-1']);
    let osnOpenCases = new Set();
    let activeOsnVideoModal = null;
    EK.selectedChapter = null;
    EK.selectedVideoRole = null;
    EK.selectedVideoItemId = null;
    EK.selectedLearningTab = null;

    const esc = (str) => (typeof u.escapeHtml === 'function' ? u.escapeHtml(str) : u.esc(str));
    const getOsnData = () => (EK.data && EK.data.osnEkonomi) || (typeof window !== 'undefined' && window.OSN_EKONOMI_DATA) || null;
    const isOsnEligible = (gradeNum) => {
      const osnData = getOsnData();
      if (!osnData || !Array.isArray(osnData.eligibleGrades)) return false;
      return osnData.eligibleGrades.map(Number).includes(Number(gradeNum));
    };
    const getOsnCaseStudies = (osnData) => {
      if (!osnData || !Array.isArray(osnData.syllabusModules)) return [];
      return osnData.syllabusModules.flatMap((mod) =>
        Array.isArray(mod.caseStudies)
          ? mod.caseStudies.map((cs) => ({ ...cs, moduleTitle: mod.title || '' }))
          : []
      );
    };
    const closeOsnVideoModal = () => {
      if (activeOsnVideoModal && typeof activeOsnVideoModal.close === 'function') {
        try { activeOsnVideoModal.close(); } catch (e) {}
      }
      activeOsnVideoModal = null;
    };
    const openExternalYoutube = (url) => {
      const safe = typeof u.safeUrl === 'function' ? u.safeUrl(url) : url;
      if (!safe) return;
      if (typeof window !== 'undefined' && window.EKOPUNCAK_DESKTOP && typeof window.EKOPUNCAK_DESKTOP.openExternal === 'function') {
        window.EKOPUNCAK_DESKTOP.openExternal(safe);
        return;
      }
      if (typeof window !== 'undefined' && typeof window.open === 'function') {
        window.open(safe, '_blank', 'noopener,noreferrer');
      }
    };
    const osnLevelPillClass = (lvl) => {
      if (lvl === 'OSN-N') return 'osn-pill-gold';
      if (lvl === 'OSN-P') return 'osn-pill-sky';
      return 'osn-pill-pine';
    };
    const openOsnVideoPlayer = (videoId) => {
      const osnData = getOsnData();
      if (!osnData || !Array.isArray(osnData.videos)) return;
      const vid = osnData.videos.find((v) => v && v.id === videoId);
      if (!vid) return;
      closeOsnVideoModal();
      const watchUrl = typeof u.safeUrl === 'function' ? u.safeUrl(vid.url || `https://www.youtube.com/watch?v=${vid.youtubeId}`) : '';
      const embedUrl = typeof u.safeUrl === 'function' ? u.safeUrl(vid.embedUrl || `https://www.youtube.com/embed/${vid.youtubeId}?rel=0&modestbranding=1`) : '';
      const modalHtml = `
        <div class="card card-pad stack-4" data-osn-video-modal="true">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0 flex-1">
              <div class="osn-pill-row">
                <span class="osn-pill ${osnLevelPillClass(vid.level)}">${esc(vid.level || 'OSN')}</span>
                <span class="osn-pill osn-pill-slate">${esc(vid.topic || 'OSN Ekonomi')}</span>
                <span class="osn-pill osn-pill-slate">${esc(vid.duration || '')}</span>
              </div>
              <h3 class="h-card c-ink mt-2">${esc(vid.title)}</h3>
              <p class="t-xs fw-7 c-muted mt-1">Channel: ${esc(vid.channel || 'YouTube')}</p>
            </div>
            <button type="button" class="osn-btn osn-btn-sm" data-close aria-label="Tutup pemutar video">
              <i data-lucide="x"></i><span>Tutup</span>
            </button>
          </div>
          <div class="osn-video-frame">
            ${embedUrl ? `<iframe src="${esc(embedUrl)}" title="${esc(vid.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>` : ''}
          </div>
          ${vid.focus ? `<p class="t-sm fw-6 c-muted">${esc(vid.focus)}</p>` : ''}
          <div class="flex items-center justify-between flex-wrap gap-3 pt-1">
            <p class="t-xs fw-6 c-muted">Jika video terbatasi di aplikasi desktop atau jaringan sekolah, gunakan tombol buka langsung di YouTube.</p>
            <div class="flex items-center gap-2 flex-wrap">
              ${watchUrl ? `<a href="${esc(watchUrl)}" target="_blank" rel="noopener noreferrer" data-osn-open-yt="${esc(watchUrl)}" class="osn-btn osn-btn-primary"><i data-lucide="external-link"></i><span>Buka di YouTube</span></a>` : ''}
              <button type="button" class="osn-btn" data-close>Selesai</button>
            </div>
          </div>
        </div>`;
      const modalHandle = u.modal({
        html: modalHtml,
        size: 'lg',
        dismissible: true,
        onClose: () => {
          activeOsnVideoModal = null;
        },
      });
      activeOsnVideoModal = modalHandle;
      if (modalHandle && modalHandle.el) {
        u.icons(modalHandle.el);
        const extLink = u.$('[data-osn-open-yt]', modalHandle.el);
        if (extLink) {
          extLink.addEventListener('click', (ev) => {
            if (typeof window !== 'undefined' && window.EKOPUNCAK_DESKTOP && typeof window.EKOPUNCAK_DESKTOP.openExternal === 'function') {
              ev.preventDefault();
              openExternalYoutube(extLink.getAttribute('data-osn-open-yt') || watchUrl);
            }
          });
        }
      }
    };

    const renderOsnSection = (myGrade) => {
      if (!isOsnEligible(myGrade)) return '';
      const osnData = getOsnData();
      if (!osnData) return '';
      const modules = Array.isArray(osnData.syllabusModules) ? osnData.syllabusModules : [];
      const videos = Array.isArray(osnData.videos) ? osnData.videos : [];
      const cases = getOsnCaseStudies(osnData);
      const qCount = Array.isArray(osnData.questions) ? osnData.questions.length : 0;

      const countByLevel = {
        'OSN-K': videos.filter((v) => v.level === 'OSN-K').length,
        'OSN-P': videos.filter((v) => v.level === 'OSN-P').length,
        'OSN-N': videos.filter((v) => v.level === 'OSN-N').length,
      };
      const levelVideos = osnVideoLevel === 'all'
        ? videos
        : videos.filter((v) => v.level === osnVideoLevel);
      const topicCountsMap = new Map();
      levelVideos.forEach((v) => {
        const tp = String(v.topic || '').trim();
        if (!tp) return;
        topicCountsMap.set(tp, (topicCountsMap.get(tp) || 0) + 1);
      });
      const availableTopics = Array.from(topicCountsMap.entries())
        .filter(([, cnt]) => cnt > 0)
        .map(([name, count]) => ({
          name,
          shortLabel: OSN_TOPIC_SHORT_LABELS[name] || name,
          count,
        }));
      if (osnVideoTopic !== 'all' && !topicCountsMap.has(osnVideoTopic)) {
        osnVideoTopic = 'all';
      }
      const filteredVideos = osnVideoTopic === 'all'
        ? levelVideos
        : levelVideos.filter((v) => v.topic === osnVideoTopic);
      const visibleVideos = filteredVideos.slice(0, osnVideoLimit);
      const remainingVideos = Math.max(0, filteredVideos.length - visibleVideos.length);

      let panelHtml = '';
      if (osnSubTab === 'syllabus') {
        panelHtml = `
          <div class="osn-acc-list" role="tabpanel" aria-label="Materi Silabus Puspresnas">
            ${modules.map((mod) => {
              const isOpen = osnOpenModules.has(mod.id);
              const sections = Array.isArray(mod.sections) ? mod.sections : [];
              const formulas = Array.isArray(mod.coreFormulas) ? mod.coreFormulas : [];
              const traps = Array.isArray(mod.commonTraps) ? mod.commonTraps : [];
              const examples = Array.isArray(mod.workedExamples) ? mod.workedExamples : [];
              return `
                <article class="osn-acc-card ${isOpen ? 'is-open' : ''}" data-osn-mod-card="${esc(mod.id)}">
                  <button type="button" class="osn-acc-head" data-osn-toggle-mod="${esc(mod.id)}" aria-expanded="${isOpen ? 'true' : 'false'}">
                    <div class="min-w-0 flex-1">
                      <div class="osn-pill-row">
                        <span class="osn-pill osn-pill-pine">Modul ${esc(String(mod.order || ''))}</span>
                        ${(mod.targetLevels || []).map((lv) => `<span class="osn-pill ${osnLevelPillClass(lv)}">${esc(lv)}</span>`).join('')}
                      </div>
                      <h3 class="h-card c-ink mt-2">${esc(mod.title)}</h3>
                      <p class="osn-sub">${esc(mod.subtitle)}</p>
                    </div>
                    <span class="osn-pill osn-pill-slate" aria-hidden="true">
                      <i data-lucide="${isOpen ? 'chevron-up' : 'chevron-down'}"></i>
                    </span>
                  </button>
                  ${isOpen ? `
                    <div class="osn-acc-body">
                      <p class="t-sm fw-6 c-ink pt-3" style="line-height:1.65">${esc(mod.summary)}</p>
                      ${sections.length ? `
                        <div class="stack-2">
                          <div class="t-xs fw-9 c-muted uppercase">Konsep Inti Silabus Puspresnas</div>
                          ${sections.map((sec) => `
                            <div class="osn-detail-block">
                              <div class="fw-8 t-sm c-ink">${esc(sec.h)}</div>
                              <p class="t-xs fw-6 c-muted mt-1" style="line-height:1.6">${esc(sec.p)}</p>
                            </div>`).join('')}
                        </div>` : ''}
                      ${formulas.length ? `
                        <div class="stack-2">
                          <div class="t-xs fw-9 c-muted uppercase">Rumus Kunci Olimpiade</div>
                          <div class="osn-formula-grid">
                            ${formulas.map((fm) => `
                              <div class="osn-formula-item">
                                <div class="t-xs fw-8 c-muted">${esc(fm.name)}</div>
                                <div class="osn-formula-expr">${esc(fm.f)}</div>
                                ${fm.note ? `<div class="t-xs fw-6 c-muted mt-1">${esc(fm.note)}</div>` : ''}
                              </div>`).join('')}
                          </div>
                        </div>` : ''}
                      ${traps.length ? `
                        <div class="osn-trap-block">
                          <div class="t-xs fw-9 uppercase">Jebakan Umum OSN yang Sering Muncul</div>
                          <ul class="osn-list-clean">
                            ${traps.map((tr) => `<li>${esc(tr)}</li>`).join('')}
                          </ul>
                        </div>` : ''}
                      ${examples.length ? `
                        <div class="stack-2">
                          <div class="t-xs fw-9 c-muted uppercase">Contoh Pembahasan Soal Resmi</div>
                          ${examples.map((ex) => `
                            <div class="osn-detail-block">
                              <div class="fw-8 t-sm c-ink">${esc(ex.title)}</div>
                              <p class="t-xs fw-6 c-muted mt-1" style="line-height:1.6">${esc(ex.summary)}</p>
                            </div>`).join('')}
                        </div>` : ''}
                    </div>` : ''}
                </article>`;
            }).join('')}
          </div>`;
      } else if (osnSubTab === 'videos') {
        panelHtml = `
          <div role="tabpanel" aria-label="Video Pembahasan OSN">
            <div class="osn-subtabs" role="group" aria-label="Filter tingkat video OSN">
              <button type="button" class="osn-btn osn-btn-sm ${osnVideoLevel === 'all' ? 'osn-btn-primary' : ''}" data-osn-vid-level="all" aria-pressed="${osnVideoLevel === 'all' ? 'true' : 'false'}">Semua (${videos.length})</button>
              <button type="button" class="osn-btn osn-btn-sm ${osnVideoLevel === 'OSN-K' ? 'osn-btn-primary' : ''}" data-osn-vid-level="OSN-K" aria-pressed="${osnVideoLevel === 'OSN-K' ? 'true' : 'false'}">OSN-K (${countByLevel['OSN-K']})</button>
              <button type="button" class="osn-btn osn-btn-sm ${osnVideoLevel === 'OSN-P' ? 'osn-btn-primary' : ''}" data-osn-vid-level="OSN-P" aria-pressed="${osnVideoLevel === 'OSN-P' ? 'true' : 'false'}">OSN-P (${countByLevel['OSN-P']})</button>
              <button type="button" class="osn-btn osn-btn-sm ${osnVideoLevel === 'OSN-N' ? 'osn-btn-primary' : ''}" data-osn-vid-level="OSN-N" aria-pressed="${osnVideoLevel === 'OSN-N' ? 'true' : 'false'}">OSN-N (${countByLevel['OSN-N']})</button>
            </div>
            ${availableTopics.length > 1 ? `
              <div class="osn-topic-bar" role="group" aria-label="Filter topik silabus video OSN" data-osn-vid-topic-bar="true">
                <button type="button" class="osn-topic-chip ${osnVideoTopic === 'all' ? 'is-active' : ''}" data-osn-vid-topic="all" aria-pressed="${osnVideoTopic === 'all' ? 'true' : 'false'}">Semua Topik (${levelVideos.length})</button>
                ${availableTopics.map((tp) => `
                  <button type="button" class="osn-topic-chip ${osnVideoTopic === tp.name ? 'is-active' : ''}" data-osn-vid-topic="${esc(tp.name)}" aria-pressed="${osnVideoTopic === tp.name ? 'true' : 'false'}">${esc(tp.shortLabel)} (${tp.count})</button>
                `).join('')}
              </div>` : ''}
            <div class="osn-video-grid" data-osn-video-grid="true">
              ${visibleVideos.map((v) => {
                const thumbUrl = typeof u.safeUrl === 'function' ? u.safeUrl(v.thumbnailUrl || `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`) : '';
                const ytUrl = typeof u.safeUrl === 'function' ? u.safeUrl(v.url || `https://www.youtube.com/watch?v=${v.youtubeId}`) : '';
                return `
                  <article class="osn-video-card" data-osn-video-card="${esc(v.id)}">
                    <div class="osn-video-thumb-wrap">
                      ${thumbUrl ? `<img class="osn-video-thumb" src="${esc(thumbUrl)}" alt="${esc(v.title)}" width="320" height="180" loading="lazy" />` : ''}
                      <span class="osn-video-dur">${esc(v.duration || '')}</span>
                    </div>
                    <div class="osn-video-body">
                      <div class="osn-pill-row">
                        <span class="osn-pill ${osnLevelPillClass(v.level)}">${esc(v.level || 'OSN')}</span>
                        <span class="osn-pill osn-pill-slate">${esc(OSN_TOPIC_SHORT_LABELS[v.topic] || v.topic || 'OSN Ekonomi')}</span>
                      </div>
                      <h4 class="h-card c-ink" style="font-size:15px;line-height:1.35">${esc(v.title)}</h4>
                      <p class="t-xs fw-7 c-muted">${esc(v.channel || '')}</p>
                      ${v.focus ? `<p class="t-xs fw-6 c-muted" style="line-height:1.5">${esc(v.focus)}</p>` : ''}
                      <div class="flex items-center gap-2 flex-wrap mt-auto pt-2">
                        <button type="button" class="osn-btn osn-btn-primary osn-btn-sm flex-1" data-osn-play-vid="${esc(v.id)}">
                          <i data-lucide="play-circle"></i><span>Putar Video</span>
                        </button>
                        ${ytUrl ? `<a href="${esc(ytUrl)}" target="_blank" rel="noopener noreferrer" data-osn-open-yt="${esc(ytUrl)}" class="osn-btn osn-btn-sm" aria-label="Buka di YouTube: ${esc(v.title)}"><i data-lucide="external-link"></i><span>YouTube</span></a>` : ''}
                      </div>
                    </div>
                  </article>`;
              }).join('')}
            </div>
            ${filteredVideos.length > OSN_VIDEO_PAGE_SIZE ? `
              <div class="flex items-center justify-center gap-2 flex-wrap mt-4" data-osn-vid-pagination="true">
                ${remainingVideos > 0 ? `
                  <button type="button" class="osn-btn osn-btn-sky" data-osn-vid-more>
                    <i data-lucide="chevron-down"></i><span>Tampilkan Lebih Banyak (sisa ${remainingVideos} video)</span>
                  </button>` : `
                  <button type="button" class="osn-btn" data-osn-vid-less>
                    <i data-lucide="chevron-up"></i><span>Tampilkan Lebih Sedikit</span>
                  </button>`}
              </div>` : ''}
          </div>`;
      } else {
        panelHtml = `
          <div class="osn-acc-list" role="tabpanel" aria-label="Studi Kasus Esai OSN-N">
            ${cases.map((cs) => {
              const isOpen = osnOpenCases.has(cs.id);
              const steps = Array.isArray(cs.solutionSteps) ? cs.solutionSteps : [];
              const keyLabel = cs.keySource === 'official_key' ? 'Kunci Resmi' : 'Terverifikasi Matematis';
              return `
                <article class="osn-acc-card ${isOpen ? 'is-open' : ''}" data-osn-case-card="${esc(cs.id)}">
                  <div class="p-4 stack-3">
                    <div class="osn-pill-row">
                      <span class="osn-pill osn-pill-gold">${esc(cs.level || 'OSN-N')} ${esc(String(cs.year || ''))}</span>
                      <span class="osn-pill osn-pill-pine">${esc(keyLabel)}</span>
                      <span class="osn-pill osn-pill-slate">${esc(cs.sourceName || 'Puspresnas')}</span>
                    </div>
                    <h3 class="h-card c-ink">${esc(cs.title)}</h3>
                    <p class="t-sm fw-6 c-ink" style="line-height:1.65;overflow-wrap:anywhere">${esc(cs.prompt)}</p>
                    <div>
                      <button type="button" class="osn-btn osn-btn-sky osn-btn-sm" data-osn-toggle-case="${esc(cs.id)}" aria-expanded="${isOpen ? 'true' : 'false'}">
                        <i data-lucide="${isOpen ? 'eye-off' : 'eye'}"></i>
                        <span>${isOpen ? 'Sembunyikan Pembahasan & Rubrik Resmi' : 'Lihat Pembahasan & Rubrik Resmi'}</span>
                      </button>
                    </div>
                    ${isOpen ? `
                      <div class="osn-solution-box" data-osn-case-solution="${esc(cs.id)}">
                        <div class="t-xs fw-9 uppercase">Pembahasan & Rubrik Resmi</div>
                        <ol class="osn-list-clean">
                          ${steps.map((st) => `<li>${esc(st)}</li>`).join('')}
                        </ol>
                      </div>` : ''}
                  </div>
                </article>`;
            }).join('')}
          </div>`;
      }

      return `
        <section id="osnLearningSection" data-osn-learning-section="true" class="osn-shell" aria-labelledby="osnLearningHeading">
          <div class="osn-header">
            <div class="osn-head-copy">
              <div class="osn-pill-row">
                <span class="osn-pill osn-pill-pine">KHUSUS KELAS 10 &amp; 11</span>
                <span class="osn-pill osn-pill-gold">SILABUS PUSPRESNAS</span>
                <span class="osn-pill osn-pill-sky">${modules.length} Modul · ${videos.length} Video · ${cases.length} Kasus OSN-N</span>
              </div>
              <h2 id="osnLearningHeading" class="osn-title">Persiapan OSN Ekonomi (OSN-K · OSN-P · OSN-N)</h2>
              <p class="osn-sub">Materi silabus Puspresnas, ${videos.length} video pembahasan terpilih, dan studi kasus esai resmi OSN-N untuk pendalaman olimpiade Kelas ${esc(String(myGrade))}.</p>
            </div>
            <div class="flex items-center gap-2 flex-wrap">
              <button type="button" class="osn-btn osn-btn-primary" data-osn-goto-bank>
                <i data-lucide="award"></i><span>Latihan ${qCount} Soal OSN</span>
              </button>
            </div>
          </div>

          <div class="osn-subtabs" role="tablist" aria-label="Sub-tab Persiapan OSN Ekonomi">
            <button type="button" role="tab" aria-selected="${osnSubTab === 'syllabus' ? 'true' : 'false'}" class="osn-subtab-btn ${osnSubTab === 'syllabus' ? 'is-active' : ''}" data-osn-subtab="syllabus">
              <i data-lucide="book-marked"></i><span>Materi Silabus Puspresnas (${modules.length})</span>
            </button>
            <button type="button" role="tab" aria-selected="${osnSubTab === 'videos' ? 'true' : 'false'}" class="osn-subtab-btn ${osnSubTab === 'videos' ? 'is-active' : ''}" data-osn-subtab="videos">
              <i data-lucide="youtube"></i><span>Video Pembahasan OSN (${videos.length})</span>
            </button>
            <button type="button" role="tab" aria-selected="${osnSubTab === 'cases' ? 'true' : 'false'}" class="osn-subtab-btn ${osnSubTab === 'cases' ? 'is-active' : ''}" data-osn-subtab="cases">
              <i data-lucide="file-text"></i><span>Studi Kasus Esai OSN-N (${cases.length})</span>
            </button>
          </div>

          ${panelHtml}
        </section>`;
    };

    const renderChapterReader = (rawCh) => {
      if (EK.onboarding && typeof EK.onboarding.completeMission === 'function') {
        EK.onboarding.completeMission('materi');
      }
      const curLang = getCurLang();
      const ch = trChapterFull(rawCh, showOriginalChapter);
      const st = store.chapter(ch.id);
      const prog = typeof store.computeProgress === 'function' ? store.computeProgress() : null;
      const chDet = prog && prog.chaptersById ? prog.chaptersById[ch.id] : null;
      const pct = chDet ? chDet.progress : store.chapterProgress(ch.id);
      const comp = chDet ? chDet.components : null;
      const gCls = u.gradeClass(ch.kelas);
      const chList = getGradeChapters();
      const idxInGrade = chList.findIndex((c) => c.id === ch.id);
      const prevCh = chList[idxInGrade - 1] || null;
      const nextChRaw = chList[idxInGrade + 1] || null;
      const nextCh = nextChRaw ? trChapterMeta(nextChRaw) : null;

      const chVideos = Array.isArray(ch.videos) && ch.videos.length ? ch.videos : [];
      const curVid = chVideos.find((v) => v.id === activeVideoId) || chVideos[0];
      if (curVid) activeVideoId = curVid.id;

      if (store.setTutorContext) {
        store.setTutorContext(ch.id, curVid ? curVid.category : 'primary');
      }

      const watchedCount = comp ? comp.video.done : chVideos.filter((v) => store.isVideoWatched && store.isVideoWatched(v.id)).length;
      const isCurWatched = curVid && store.isVideoWatched ? store.isVideoWatched(curVid.id) : false;
      const isBookmarked = curVid && store.isVideoBookmarked ? store.isVideoBookmarked(curVid.id) : false;
      const savedNote = curVid && store.getVideoNote ? store.getVideoNote(curVid.id) : '';
      const rawSubtopics = Array.isArray(rawCh.subtopics) && rawCh.subtopics.length ? rawCh.subtopics : (rawCh.tags || []);
      const subtopics = Array.isArray(ch.subtopics) && ch.subtopics.length ? ch.subtopics : (ch.tags || []);
      const mappedTb = getChapterTextbook(rawCh);
      const tbDone = mappedTb ? isPdfDone(mappedTb.id) : false;
      const csId = `${ch.id}-cheatsheet`;
      const csDone = isPdfDone(csId);
      const readPdfsCount = (tbDone ? 1 : 0) + (csDone ? 1 : 0);
      const totalChDocs = (mappedTb ? 1 : 0) + 1;
      const quizPassed = comp ? Boolean(comp.quizPos && comp.quizPos.quizPassed) : false;
      const readDone = Boolean(st.read);
      const rawVideos = Array.isArray(rawCh.videos) && rawCh.videos.length ? rawCh.videos : [];
      const curRawVid = rawVideos.find((v) => v.id === activeVideoId) || rawVideos[0];
      const solunaDrillHref = buildSolunaDrillHref(rawCh);

      root.innerHTML = `
        <div class="view-enter stack-6 ${gCls}">
          <!-- Breadcrumb & Navigasi Antar Bab -->
          <div class="flex items-center justify-between flex-wrap gap-3">
            <button data-close-reader class="btn btn-white btn-sm">
              <i data-lucide="chevron-left"></i><span>${u.esc(t('learn.backToChapters', { grade: ch.kelas }))}</span>
            </button>
            <div class="flex items-center gap-2 flex-wrap">
              ${curLang !== 'id' ? `<span class="badge badge-slate learn-tr-pill" data-learn-tr-pill data-no-translate="true" hidden><i data-lucide="loader-2" class="ic-xs learn-tr-spin"></i><span>${u.esc(t('common.translating'))}</span></span><button type="button" data-learn-toggle-orig class="btn btn-sm ${showOriginalChapter ? 'btn-amber' : 'btn-white'}"><i data-lucide="languages" class="ic-xs"></i><span>${u.esc(showOriginalChapter ? t('common.translatedView') : t('common.originalId'))}</span></button>` : ''}
              ${prevCh ? `<button data-open-ch="${prevCh.id}" class="btn btn-white btn-sm"><i data-lucide="chevron-left"></i>${u.esc(t('common.chapterWord'))} ${prevCh.no}</button>` : ''}
              ${nextCh ? `<button data-open-ch="${nextCh.id}" class="btn btn-tint btn-sm">${u.esc(nextCh.title)}<i data-lucide="chevron-right"></i></button>` : ''}
            </div>
          </div>

          <!-- Header Banner Bab -->
          <section class="card card-pad" style="border-color:var(--c);background:linear-gradient(180deg,var(--cs) 0%,var(--bg-card) 65%)">
            <div class="flex items-start justify-between flex-wrap gap-4">
              <div class="min-w-0 flex-1">
                <div class="flex items-center flex-wrap gap-2 mb-2">
                  <span class="badge badge-solid" data-i18n-static="true">${u.esc(t('common.gradeLabel', { grade: ch.kelas }).toUpperCase())} · ${u.esc(locChPos(rawCh).toUpperCase())} (${u.esc(locPhase(ch.phase || ch.kelas).toUpperCase())})</span>
                  <span class="badge badge-outline" data-i18n-static="true"><i data-lucide="clock"></i>${ch.minutes} ${u.esc(t('common.minutesShort'))}</span>
                  <span class="badge t-red" data-i18n-static="true"><i data-lucide="youtube"></i>${chVideos.length} ${u.esc(t('common.videos'))}</span>
                  ${mappedTb ? `<span class="badge t-gold" data-i18n-static="true"><i data-lucide="book-open"></i>${u.esc(locTb(mappedTb, 'bookPageRange'))}</span>` : ''}
                </div>
                <h2 class="h-page c-ink" data-i18n-static="true">${u.esc(showOriginalChapter ? rawCh.title : locChTitle(rawCh))}</h2>
                <p class="c-muted fw-7 t-md mt-1" data-i18n-static="true">${u.esc(showOriginalChapter ? rawCh.subtitle : locChSub(rawCh))}</p>
                <div class="flex flex-wrap gap-2 mt-3">
                  ${subtopics.map((stItem, si) => `<span class="tag"><i data-lucide="check" class="ic-xs"></i> <span${trAttr(rawSubtopics[si] || stItem, { showOriginal: showOriginalChapter })}>${u.esc(stItem)}</span></span>`).join('')}
                </div>
              </div>
              <div class="flex items-center gap-4 shrink-0" data-ch-prog-summary>
                ${ui.ring(pct, 78, 8, ch.kelas === 10 ? '#0EA5E9' : ch.kelas === 11 ? '#6366F1' : '#10B981')}
                <div>
                  <div class="eyebrow">${u.esc(t('learn.chapterMastery'))}</div>
                  <div class="fw-8 t-sm c-ink mt-1">${u.esc(readDone ? t('learn.articleRead') : t('learn.articleUnread'))}</div>
                  <div class="fw-7 t-xs c-muted mt-1">${u.esc(t('common.videos'))}: <b>${watchedCount}/${chVideos.length}</b></div>
                  <div class="fw-7 t-xs c-muted mt-1">PDF: <b>${readPdfsCount}/${totalChDocs}</b></div>
                  <div class="fw-7 t-xs c-muted mt-1">${u.esc(t('qb.scoreLabel'))}: <b>${st.quiz != null ? `${st.quiz}/${ch.quiz.length}` : '—'}</b></div>
                </div>
              </div>
            </div>
          </section>

          <div class="split">
            <div class="stack-6">
              <!-- Ruang Tonton 3-4 Video Terkategori + Bookmark + Catatan + EkoTutor -->
              ${curVid ? `
              <section class="card card-pad">
                <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
                  <div>
                    <div class="eyebrow">${u.esc(t('common.videos'))} · ${u.esc(t('common.chapterWord'))} ${ch.no}</div>
                    <h3 class="h-section c-ink mt-1">${u.esc(t('learn.catConcept'))}, ${u.esc(t('learn.catPractice'))} &amp; ${u.esc(t('learn.catHots'))}</h3>
                  </div>
                  <span class="badge t-green">${u.esc(t('learn.videosDoneBadge', { done: watchedCount, total: chVideos.length }))}</span>
                </div>

                <!-- Pilihan 3-4 Video Terkategori -->
                <div class="video-cat-grid mb-4">
                  ${chVideos.map((v, i) => {
                    const rawV = rawVideos[i] || v;
                    const isAct = v.id === curVid.id;
                    const vDone = store.isVideoWatched && store.isVideoWatched(v.id);
                    const vBm = store.isVideoBookmarked && store.isVideoBookmarked(v.id);
                    const vTitleDisp = showOriginalChapter ? rawV.title : lc(rawV.title, `vid:${v.id}:t`, false);
                    return `
                      <button type="button" data-pick-vid="${v.id}" class="vid-choice ${isAct ? 'active' : ''}">
                        <div class="flex items-center justify-between gap-2 w-full">
                          <span class="badge ${isAct ? 'badge-solid' : v.categoryTone}">${u.esc(locVidCat(v))}</span>
                          <span class="t-xs fw-8 c-muted">${u.esc(v.duration)} ${vBm ? '🔖' : ''} ${vDone ? '✓' : ''}</span>
                        </div>
                        <div class="fw-8 t-xs c-ink mt-1 text-left"${trAttr(rawV.title, { prefix: `${i + 1}. `, showOriginal: showOriginalChapter })}>${i + 1}. ${u.esc(vTitleDisp)}</div>
                      </button>`;
                  }).join('')}
                </div>

                <!-- Iframe Responsif 16:9 -->
                <div style="position:relative;width:100%;padding-bottom:56.25%;border-radius:16px;overflow:hidden;border:2px solid var(--line);background:#0F172A">
                  <iframe
                    src="${u.esc(curVid.embedUrl)}"
                    title="${u.esc(curVid.title)}"
                    style="position:absolute;top:0;left:0;width:100%;height:100%;border:0"
                    referrerpolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowfullscreen>
                  </iframe>
                </div>

                <!-- Metadata Video + Action Bar -->
                <div class="well p-4 mt-4 stack-3">
                  <div class="flex items-start justify-between flex-wrap gap-3">
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center flex-wrap gap-2 mb-1">
                        <span class="badge badge-solid">${u.esc(locVidCat(curVid))}</span>
                        <span class="badge t-indigo" data-no-translate="true"><i data-lucide="tv"></i>${u.esc(curVid.channel)}</span>
                        <span class="badge t-gold" data-no-translate="true"><i data-lucide="clock"></i>${u.esc(curVid.duration)}</span>
                      </div>
                      <h4 class="h-card c-ink"${trAttr(curRawVid ? curRawVid.title : curVid.title, { showOriginal: showOriginalChapter })}>${u.esc(showOriginalChapter ? (curRawVid ? curRawVid.title : curVid.title) : lc(curRawVid ? curRawVid.title : curVid.title, `vid:${curVid.id}:t`, false))}</h4>
                      ${curRawVid && curRawVid.focus ? `<p class="t-xs fw-6 c-muted mt-1"${trAttr(curRawVid.focus, { showOriginal: showOriginalChapter })}>${u.esc(showOriginalChapter ? curRawVid.focus : lc(curRawVid.focus, `vid:${curVid.id}:f`, false))}</p>` : ''}
                    </div>
                  </div>

                  <div class="flex items-center flex-wrap gap-2">
                    <button type="button" data-mark-vid="${curVid.id}" class="btn ${isCurWatched ? 'btn-white' : 'btn-primary'} btn-sm">
                      <i data-lucide="circle-check"></i>
                      <span>${u.esc(isCurWatched ? t('learn.watchedDone') : t('learn.markWatched'))}</span>
                    </button>
                    <button type="button" data-bookmark-vid="${curVid.id}" class="btn ${isBookmarked ? 'btn-gold' : 'btn-white'} btn-sm">
                      <i data-lucide="bookmark"></i>
                      <span>${u.esc(isBookmarked ? t('learn.bookmarked') : t('learn.saveBookmark'))}</span>
                    </button>
                    <button type="button" data-ask-tutor-vid="${curVid.id}" class="btn btn-indigo btn-sm">
                      <i data-lucide="bot"></i>
                      <span>${u.esc(t('learn.askTutorVideo'))}</span>
                    </button>
                    <a href="${u.esc(curVid.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-white btn-sm">
                      <i data-lucide="external-link"></i><span>YouTube</span>
                    </a>
                  </div>

                  <!-- Catatan Pribadi per Video -->
                  <div class="pt-3" style="border-top:2px dashed var(--line)">
                    <div class="flex items-center justify-between gap-2 mb-2">
                      <label class="t-xs fw-8 c-ink" for="vidNoteBox">${u.esc(t('learn.videoNoteLabel'))}</label>
                      <span class="t-xs fw-7 c-muted" data-note-status>${savedNote ? `✓ ${u.esc(t('common.saved'))}` : ''}</span>
                    </div>
                    <div class="flex gap-2 flex-wrap">
                      <textarea id="vidNoteBox" data-vid-note="${curVid.id}" class="input flex-1" rows="2" placeholder="${u.esc(t('learn.videoNotePlaceholder'))}" style="min-height:58px">${u.esc(savedNote)}</textarea>
                      <button type="button" data-save-vid-note="${curVid.id}" class="btn btn-tint btn-sm" style="align-self:flex-end">
                        <i data-lucide="save"></i><span>${u.esc(t('common.save'))}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>` : ''}

              <!-- Buku Paket Resmi (PDF Bab) & Cheat Sheet Bab Ini -->
              <section class="card card-pad">
                <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
                  <div>
                    <div class="eyebrow" data-i18n-static="true">${u.esc(mappedTb ? locTb(mappedTb, 'publisher') : 'Kemendikbudristek')} · ${u.esc(t('common.chapterWord'))} ${ch.no}</div>
                    <h3 class="h-section c-ink mt-1">${u.esc(t('learn.tabPdfs'))}</h3>
                  </div>
                  <span class="badge t-gold"><i data-lucide="zap"></i>+15 XP / PDF</span>
                </div>
                <div class="cols-2">
                  ${mappedTb ? `
                    <div class="well p-4 stack-2 flex flex-col" style="border:2px solid ${tbDone ? '#10B981' : 'var(--line)'}">
                      <div class="flex items-center justify-between gap-2 flex-wrap">
                        <span class="badge t-sky" data-i18n-static="true"><i data-lucide="book-open" class="ic-xs"></i>${u.esc(t('learn.textbookFilter'))} · ${u.esc(locTb(mappedTb, 'badge'))}</span>
                        ${tbDone ? `<span class="badge t-green">✓ ${u.esc(t('learn.pdfAlreadyRead'))}</span>` : `<span class="t-xs fw-8 c-muted" data-i18n-static="true">${u.esc(locTb(mappedTb, 'bookPageRange'))} · ${mappedTb.pageCount} ${u.esc(t('common.pagesShort'))} · ${u.esc(mappedTb.sizeLabel)}</span>`}
                      </div>
                      <div class="fw-8 t-sm c-ink" data-i18n-static="true">${u.esc(locTb(mappedTb, 'title'))}</div>
                      <p class="t-xs fw-6 c-muted" data-i18n-static="true">${u.esc(locTb(mappedTb, 'subtitle'))}</p>
                      <div class="flex items-center gap-2 mt-auto pt-2">
                        <button type="button" data-open-textbook="${mappedTb.id}" class="btn btn-tint btn-sm flex-1">
                          <i data-lucide="book-open" class="ic-xs"></i><span>${u.esc(t('learn.readChapterPdf'))}</span>
                        </button>
                        <button type="button" data-dl-textbook="${mappedTb.id}" class="btn btn-white btn-sm" title="${u.esc(t('common.download'))} ${u.esc(mappedTb.fileName)}">
                          <i data-lucide="download" class="ic-xs"></i><span>${u.esc(t('common.download'))}</span>
                        </button>
                      </div>
                    </div>` : ''}

                  <div class="well p-4 stack-2 flex flex-col" style="border:2px solid ${csDone ? '#10B981' : 'var(--line)'}">
                    <div class="flex items-center justify-between gap-2 flex-wrap">
                      <span class="badge t-gold"><i data-lucide="zap" class="ic-xs"></i>${u.esc(t('learn.cheatSheetFilter'))} EkoPuncak</span>
                      ${csDone ? `<span class="badge t-green">✓ ${u.esc(t('learn.pdfAlreadyRead'))}</span>` : `<span class="t-xs fw-8 c-muted">2 ${u.esc(t('common.pagesShort'))} · +15 XP</span>`}
                    </div>
                    <div class="fw-8 t-sm c-ink" data-i18n-static="true">${u.esc(t('learn.cheatSheetFilter'))} — ${u.esc(locChTitle(rawCh))}</div>
                    <p class="t-xs fw-6 c-muted">${u.esc(t('learn.cheatSheetDesc'))}</p>
                    <div class="flex items-center gap-2 mt-auto pt-2">
                      <button type="button" data-open-pdf="${ch.id}" data-pdf-type="cheatsheet" class="btn btn-tint btn-sm flex-1">
                        <i data-lucide="zap" class="ic-xs"></i><span>${u.esc(t('learn.openCheatSheet'))}</span>
                      </button>
                      <button type="button" data-dl-pdf="${ch.id}" data-pdf-type="cheatsheet" class="btn btn-white btn-sm">
                        <i data-lucide="download" class="ic-xs"></i><span>${u.esc(t('common.download'))}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              <!-- Artikel Materi Lengkap -->
              <article class="card card-pad reader" data-chapter-article="${u.esc(rawCh.id)}"${showOriginalChapter ? ' data-no-translate="true"' : ''}>
                ${ch.sections.map((s, i) => {
                  const rawSec = (rawCh.sections && rawCh.sections[i]) || s;
                  const plainP = s._plainP || (EK.contentTranslator && EK.contentTranslator.stripSimpleHtml ? EK.contentTranslator.stripSimpleHtml(rawSec.p || '') : String(rawSec.p || ''));
                  return `
                  <h3${trAttr(rawSec.h, { prefix: `${i + 1}. `, showOriginal: showOriginalChapter })}>${i + 1}. ${u.esc(s.h)}</h3>
                  ${s._plainTranslated ? `<p${trAttr(plainP, { mode: 'lines', showOriginal: showOriginalChapter })}>${u.esc(s.p).replace(/\n/g, '<br>')}</p>` : `<p${trAttr(plainP, { mode: 'lines', showOriginal: showOriginalChapter })}>${s.p}</p>`}`;
                }).join('')}

                <hr class="divider" />

                <div class="keypoints">
                  <div class="keypoints-title flex items-center gap-2 fw-9 t-md mb-2">
                    <i data-lucide="lightbulb"></i><span>${u.esc(t('learn.keyPointsTitle'))}</span>
                  </div>
                  <ul>
                    ${ch.keyPoints.map((kp, ki) => {
                      const rawKp = (rawCh.keyPoints && rawCh.keyPoints[ki]) || kp;
                      return `<li><i data-lucide="circle-check"></i><span${trAttr(rawKp, { showOriginal: showOriginalChapter })}>${u.esc(kp)}</span></li>`;
                    }).join('')}
                  </ul>
                </div>

                ${ch.formulas && ch.formulas.length ? `
                  <div class="mt-5 stack-3">
                    <div class="eyebrow">${u.esc(t('learn.formulasTitle'))}</div>
                    ${ch.formulas.map((f, fi) => {
                      const rawF = (rawCh.formulas && rawCh.formulas[fi]) || f;
                      return `
                      <div class="formula">
                        <div class="t-xs fw-8 uppercase c-indigo mb-1"${trAttr(rawF.name, { showOriginal: showOriginalChapter })}>${u.esc(f.name)}</div>
                        <code data-no-translate="true" dir="ltr">${u.esc(f.f)}</code>
                        ${f.note ? `<div class="t-xs fw-6 c-muted mt-1"${trAttr(rawF.note, { showOriginal: showOriginalChapter })}>${u.esc(f.note)}</div>` : ''}
                      </div>`;
                    }).join('')}
                  </div>` : ''}

                <div class="mt-6">
                  <div class="eyebrow mb-2">${u.esc(t('learn.exampleTitle'))}</div>
                  <div class="q-card mb-3">
                    <div class="t-xs fw-8 c-tint uppercase mb-1">${u.esc(t('learn.caseStudyLabel'))}</div>
                    <p class="fw-7 c-ink"${trAttr(rawCh.example && rawCh.example.q, { showOriginal: showOriginalChapter })}>${u.esc(ch.example.q)}</p>
                  </div>
                  <div class="steps">
                    ${ch.example.steps.map((stepTxt, si) => {
                      const rawStep = (rawCh.example && rawCh.example.steps && rawCh.example.steps[si]) || stepTxt;
                      return `<div class="step"><div class="step-body"${trAttr(rawStep, { showOriginal: showOriginalChapter })}>${u.esc(stepTxt)}</div></div>`;
                    }).join('')}
                  </div>
                  <div class="answer-box mt-3">
                    <i data-lucide="award"></i>
                    <span${trAttr(rawCh.example && rawCh.example.a, { prefix: `${t('learn.finalResultLabel')} `, showOriginal: showOriginalChapter })}>${u.esc(t('learn.finalResultLabel'))} ${u.esc(ch.example.a)}</span>
                  </div>
                </div>

                <div class="flex items-center justify-between flex-wrap gap-3 mt-6 pt-4" style="border-top:2px solid var(--line)">
                  <button data-mark-read="${ch.id}" class="btn ${st.read ? 'btn-white' : 'btn-primary'}">
                    <i data-lucide="circle-check"></i>
                    <span>${u.esc(st.read ? t('learn.articleMarkedDone') : t('learn.markArticleDone'))}</span>
                  </button>
                  <div class="flex items-center flex-wrap gap-2">
                    <a href="${u.esc(solunaDrillHref)}" class="btn btn-sky">
                      <i data-lucide="sun-moon"></i><span>${u.esc(t('learn.solunaDrillBtn'))}</span>
                    </a>
                    ${mappedTb ? `
                      <button type="button" data-open-textbook="${mappedTb.id}" class="btn btn-tint">
                        <i data-lucide="book-open"></i><span>${u.esc(t('learn.readChapterPdf'))}</span>
                      </button>` : ''}
                  </div>
                </div>
              </article>

              <!-- Kuis Evaluasi Bab -->
              <section class="card card-pad">
                <div class="card-head">
                  <div>
                    <div class="eyebrow">${u.esc(t('common.chapterWord'))} ${ch.no}</div>
                    <h3 class="h-section c-ink mt-1">${u.esc(t('learn.quizHeading'))}</h3>
                  </div>
                  <span class="badge t-gold"><i data-lucide="zap"></i>+25 XP</span>
                </div>
                <div data-chapter-quiz></div>
              </section>
            </div>

            <!-- Sidebar Kanan: Checklist Progres & Pintasan AI Tutor -->
            <div class="stack-5">
              <div class="card card-pad" data-ch-checklist-box>
                <div class="eyebrow">${u.esc(t('learn.chapterMastery'))} (≥ 80%)</div>
                <h3 class="h-card c-ink mt-1 mb-3">${u.esc(t('learn.checklistTitle'))}</h3>
                <ul class="checklist">
                  <li>
                    <span class="check-dot ${watchedCount >= chVideos.length && chVideos.length ? 'on' : ''}"><i data-lucide="check"></i></span>
                    <span>${u.esc(t('learn.chkVideo'))} (${watchedCount}/${chVideos.length} · +20 XP)</span>
                  </li>
                  <li>
                    <span class="check-dot ${readPdfsCount >= totalChDocs ? 'on' : ''}"><i data-lucide="check"></i></span>
                    <span>${u.esc(t('learn.chkPdf'))} (${readPdfsCount}/${totalChDocs} · +15 XP)</span>
                  </li>
                  <li>
                    <span class="check-dot ${readDone ? 'on' : ''}"><i data-lucide="check"></i></span>
                    <span>${u.esc(t('learn.chkArticle'))} · ${u.esc(readDone ? t('learn.articleRead') : t('learn.articleUnread'))}</span>
                  </li>
                  <li>
                    <span class="check-dot ${quizPassed ? 'on' : ''}"><i data-lucide="check"></i></span>
                    <span>${u.esc(t('learn.chkQuiz'))} (${st.quiz != null ? `${st.quiz}/${ch.quiz.length}` : '—'})</span>
                  </li>
                </ul>
              </div>

              <div class="card card-pad t-violet">
                <div class="flex items-center gap-3">
                  <div class="ic-box solid"><i data-lucide="bot"></i></div>
                  <div>
                    <div class="fw-8 c-ink">${u.esc(t('nav.tutor'))}</div>
                    <div class="t-xs fw-6 c-muted"><b>${u.esc(ch.title)}</b></div>
                  </div>
                </div>
                <button data-ask-tutor="Jelaskan konsep utama ${u.esc(rawCh.title)} (${u.esc((Array.isArray(rawCh.subtopics) && rawCh.subtopics.length ? rawCh.subtopics : rawCh.tags).join(', '))}) beserta 1 contoh soal latihan A–E" class="btn btn-tint btn-block mt-4">
                  <i data-lucide="message-circle"></i><span>${u.esc(t('common.askAi'))}</span>
                </button>
              </div>

              <div class="card card-pad t-sky">
                <div class="flex items-center gap-3">
                  <div class="ic-box solid"><i data-lucide="sun-moon"></i></div>
                  <div class="min-w-0">
                    <div class="fw-8 c-ink">${u.esc(t('learn.solunaCardTitle'))}</div>
                    <div class="t-xs fw-6 c-muted">${u.esc(t('learn.solunaCardSub'))}</div>
                  </div>
                </div>
                <a href="${u.esc(solunaDrillHref)}" class="btn btn-sky btn-block mt-4">
                  <i data-lucide="sun-moon"></i><span>${u.esc(t('learn.solunaDrillBtn'))}</span>
                </a>
              </div>
            </div>
          </div>
        </div>`;

      u.icons(root);
      const toggleOrigBtn = u.$('[data-learn-toggle-orig]', root);
      if (toggleOrigBtn) {
        toggleOrigBtn.addEventListener('click', () => {
          showOriginalChapter = !showOriginalChapter;
          renderChapterReader(rawCh);
        });
      }
      u.quiz(u.$('[data-chapter-quiz]', root), Array.isArray(rawCh.quiz) ? rawCh.quiz : [], {
        xpPer: 25,
        showOriginal: showOriginalChapter,
        onAnswer(ok, _, btn) {
          if (ok) { store.addXP(25, btn); store.bump('quizDay'); }
        },
        onFinish(score, total) {
          store.markRead(ch.id);
          store.setQuiz(ch.id, score);
          if (score === total) {
            u.confetti(120);
            u.toast(`"${locChTitle(rawCh)}" — 100%!`, { type: 'success' });
          }
        },
      });

      // Translate chapter summary on-demand and patch in-place so open cards stay expanded
      if (curLang !== 'id' && !showOriginalChapter && EK.contentTranslator && typeof EK.contentTranslator.translateChapterOnDemand === 'function') {
        const trPill = u.$('[data-learn-tr-pill]', root);
        EK.contentTranslator.translateChapterOnDemand(rawCh, root, {
          lang: curLang,
          scopeId: 'learning-chapter',
          onStatus: (stObj) => {
            if (destroyed || !trPill || !trPill.isConnected) return;
            trPill.hidden = !(stObj && stObj.translating);
          },
        }).catch(() => {
          if (trPill && trPill.isConnected) trPill.hidden = true;
        });
      }
    };

    const renderTextbookCard = (tb) => {
      const done = isPdfDone(tb.id);
      const hasCheat = Boolean(tb.primaryChapterId);
      const pageRangeDisp = locTb(tb, 'bookPageRange');
      return `
        <div class="card card-pad card-hover tb-slice-card flex flex-col gap-3" style="${done ? 'border-color:#10B981' : ''}">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="badge ${tb.section === 'review_utbk' ? 't-indigo' : 'badge-solid'}" data-i18n-static="true">${u.esc(locTb(tb, 'badge'))}</span>
            ${done
              ? `<span class="badge t-green"><i data-lucide="circle-check" class="ic-xs"></i>${u.esc(t('learn.pdfAlreadyRead'))}</span>`
              : `<span class="badge badge-outline" data-no-translate="true">${u.esc(tb.sizeLabel)}</span>`}
          </div>
          <div class="min-w-0">
            <div class="t-xs fw-8 c-tint" data-i18n-static="true">${u.esc(pageRangeDisp)} · ${tb.pageCount} ${u.esc(t('common.pagesShort'))} · ${u.esc(tb.sizeLabel)}</div>
            <h4 class="h-card c-ink mt-1 tb-slice-title" data-i18n-static="true">${u.esc(locTb(tb, 'title'))}</h4>
            <p class="t-xs fw-6 c-muted mt-1 tb-slice-sub" data-i18n-static="true">${u.esc(locTb(tb, 'subtitle'))}</p>
          </div>
          <div class="tb-card-actions mt-auto pt-2">
            <button type="button" data-open-textbook="${tb.id}" class="btn btn-tint btn-sm tb-card-primary-btn">
              <i data-lucide="book-open" class="ic-xs"></i><span>${u.esc(t('learn.readChapterPdf'))}</span>
            </button>
            <div class="tb-card-sub-actions ${hasCheat ? 'is-duo' : 'is-single'}">
              <button type="button" data-dl-textbook="${tb.id}" class="btn btn-white btn-sm tb-card-sec-btn" title="${u.esc(t('common.download'))} ${u.esc(tb.fileName)}">
                <i data-lucide="download" class="ic-xs"></i><span>${u.esc(t('common.download'))}</span>
              </button>
              ${hasCheat ? `
                <button type="button" data-open-pdf="${tb.primaryChapterId}" data-pdf-type="cheatsheet" class="btn btn-white btn-sm tb-card-sec-btn" title="${u.esc(t('learn.openCheatSheet'))}">
                  <i data-lucide="zap" class="ic-xs"></i><span>${u.esc(t('learn.cheatSheetFilter'))}</span>
                </button>` : ''}
            </div>
          </div>
        </div>`;
    };

    const renderPdfLibraryTab = (myGrade, gMeta) => {
      const lib = getTbLib();
      const officialBook = lib ? lib.getOfficialBook(myGrade) : null;
      const chapterSlices = lib ? lib.getChapterSlices(myGrade) : [];
      const reviewSlices = lib ? lib.getReviewUtbkSlices(myGrade) : [];
      const allGradeTbs = getGradeTextbooks(myGrade);
      const tbReadCount = allGradeTbs.filter((tb) => isPdfDone(tb.id)).length;
      const gradeChapters = getGradeChapters();

      const matchQuery = (txt) => !searchQ || String(txt || '').toLowerCase().includes(searchQ);

      const visibleChaptersSlices = chapterSlices.filter((tb) =>
        matchQuery(`${tb.badge} ${locTb(tb, 'badge')} ${tb.title} ${locTb(tb, 'title')} ${tb.subtitle} ${locTb(tb, 'subtitle')} ${tb.bookPageRange}`)
      );
      const visibleReviewSlices = reviewSlices.filter((tb) =>
        matchQuery(`${tb.badge} ${locTb(tb, 'badge')} ${tb.title} ${locTb(tb, 'title')} ${tb.subtitle} ${locTb(tb, 'subtitle')} ${tb.bookPageRange}`)
      );
      const visibleCheatSheets = gradeChapters.filter((ch) =>
        matchQuery(`${ch.title} ${locChTitle(ch)} ${ch.subtitle} ${locChSub(ch)} ${(ch.tags || []).join(' ')}`)
      );

      const showTextbooks = pdfTypeFilter === 'all' || pdfTypeFilter === 'textbook';
      const showCheatSheets = pdfTypeFilter === 'all' || pdfTypeFilter === 'cheatsheet';
      const bookIsRead = officialBook ? isPdfDone(officialBook.id) : false;

      return `
        <section class="stack-5 ${u.gradeClass(myGrade)}">
          <!-- Header Filter & Pencarian -->
          <div class="card card-pad-sm learn-filter-bar flex items-center justify-between flex-wrap gap-3">
            <div class="learn-filter-chips flex items-center flex-wrap gap-2">
              <button type="button" data-pdf-filter="all" class="btn ${pdfTypeFilter === 'all' ? 'btn-tint' : 'btn-white'} btn-sm">
                ${u.esc(t('qb.all'))} (${allGradeTbs.length + gradeChapters.length})
              </button>
              <button type="button" data-pdf-filter="textbook" class="btn ${pdfTypeFilter === 'textbook' ? 'btn-tint' : 'btn-white'} btn-sm">
                <i data-lucide="book-open" class="ic-xs"></i><span>${u.esc(t('learn.textbookFilter'))} (${chapterSlices.length + reviewSlices.length})</span>
              </button>
              <button type="button" data-pdf-filter="cheatsheet" class="btn ${pdfTypeFilter === 'cheatsheet' ? 'btn-tint' : 'btn-white'} btn-sm">
                <i data-lucide="zap" class="ic-xs"></i><span>${u.esc(t('learn.cheatSheetFilter'))} (${gradeChapters.length})</span>
              </button>
              <span class="badge t-green">${u.esc(t('learn.pdfReadBadge', { done: tbReadCount, total: allGradeTbs.length }))}</span>
            </div>
            <div class="search learn-search-box">
              <i data-lucide="search"></i>
              <input data-search-ch value="${u.esc(searchQ)}" class="input" placeholder="${u.esc(t('learn.searchPlaceholder', { grade: myGrade }))}" />
            </div>
          </div>

          <!-- BANNER ATAS: BUKU PAKET RESMI KEMENDIKBUDRISTEK -->
          ${officialBook && showTextbooks ? `
            <div class="card card-pad tb-official-banner" style="border-color:var(--c);border-bottom-width:5px;background:linear-gradient(135deg,var(--cs) 0%,var(--bg-card) 72%)">
              <div class="flex items-start justify-between flex-wrap gap-5">
                <div class="flex items-start gap-4 min-w-0 flex-1">
                  <div class="ic-box lg solid tb-book-cover"><i data-lucide="book-marked"></i></div>
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center flex-wrap gap-2">
                      <span class="badge badge-solid" data-i18n-static="true">${u.esc(t('learn.textbookFilter').toUpperCase())} · ${u.esc(t('common.gradeLabel', { grade: myGrade }).toUpperCase())} (${u.esc(locPhase(myGrade).toUpperCase())})</span>
                      <span class="badge t-indigo" data-i18n-static="true">${u.esc(locTb(officialBook, 'publisher'))}</span>
                      ${bookIsRead ? `<span class="badge t-green"><i data-lucide="circle-check" class="ic-xs"></i>${u.esc(t('learn.pdfAlreadyRead'))}</span>` : '<span class="badge t-gold" data-no-translate="true">+15 XP</span>'}
                    </div>
                    <h2 class="h-section c-ink mt-2" data-i18n-static="true">${u.esc(locTb(officialBook, 'bookTitle'))}</h2>
                    <p class="t-sm fw-7 c-muted mt-1" data-i18n-static="true">${u.esc(locTb(officialBook, 'title'))}</p>
                    <div class="flex items-center flex-wrap gap-2 mt-2">
                      <span class="tag" data-i18n-static="true"><i data-lucide="calendar" class="ic-xs"></i>${u.esc(locTb(officialBook, 'edition'))}</span>
                      <span class="tag" data-no-translate="true"><i data-lucide="hash" class="ic-xs"></i>ISBN ${u.esc(officialBook.isbn)}</span>
                      <span class="tag" data-i18n-static="true"><i data-lucide="file-text" class="ic-xs"></i>${u.esc(locTb(officialBook, 'bookPageRange'))} · ${officialBook.pageCount} ${u.esc(t('common.pagesShort'))} · ${u.esc(officialBook.sizeLabel)}</span>
                    </div>
                    ${myGrade === 10 && officialBook.specialNote ? `
                      <div class="tb-k10-note mt-3" data-i18n-static="true">
                        <i data-lucide="sparkles" class="ic-xs"></i>
                        <span>${u.esc(locTb(officialBook, 'specialNote'))}</span>
                      </div>` : ''}
                  </div>
                </div>
                <div class="flex flex-col sm-row gap-2 tb-banner-actions">
                  <button type="button" data-open-textbook="${officialBook.id}" class="btn btn-primary">
                    <i data-lucide="book-open"></i><span>${u.esc(t('learn.readFullBook'))}</span>
                  </button>
                  <button type="button" data-dl-textbook="${officialBook.id}" class="btn btn-white">
                    <i data-lucide="download"></i><span>${u.esc(t('common.downloadPdf'))} (${u.esc(officialBook.sizeLabel)})</span>
                  </button>
                </div>
              </div>
            </div>` : ''}

          <!-- GRID POTONGAN PDF PER BAB -->
          ${showTextbooks ? `
            <div class="stack-3">
              <div class="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <div class="eyebrow">${u.esc(t('common.gradeLabel', { grade: myGrade }))}</div>
                  <h3 class="h-section c-ink mt-1" data-i18n-static="true">${u.esc(t('learn.textbookFilter'))} (${u.esc(officialBook ? locTb(officialBook, 'publisher') : 'Kemendikbudristek')})</h3>
                </div>
                <span class="t-xs fw-8 c-muted">${visibleChaptersSlices.length} PDF</span>
              </div>
              ${visibleChaptersSlices.length === 0 ? `
                <div class="card card-pad text-center">
                  <p class="fw-8 c-ink">"${u.esc(searchQ)}" — 0 PDF</p>
                </div>` : `
                <div class="cols-3 stagger">
                  ${visibleChaptersSlices.map(renderTextbookCard).join('')}
                </div>`}
            </div>` : ''}

          <!-- KHUSUS KELAS 12: LAMPIRAN REVIEW TKA & MANDIRI PTN (BUKU KELAS XII 2022) -->
          ${showTextbooks && myGrade === 12 && visibleReviewSlices.length > 0 ? `
            <div class="stack-3 pt-2">
              <div class="card card-pad-sm" style="border-style:dashed;border-color:var(--indigo);background:var(--bg-soft)">
                <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
                  <div>
                    <div class="eyebrow" style="color:var(--indigo)">TKA / MANDIRI PTN</div>
                    <h3 class="h-card c-ink mt-1">${u.esc(t('learn.utbkAppendixTitle'))}</h3>
                    <p class="t-xs fw-6 c-muted mt-1">${u.esc(t('learn.utbkAppendixSub'))}</p>
                  </div>
                  <span class="badge t-indigo">${visibleReviewSlices.length} PDF</span>
                </div>
                <div class="cols-2">
                  ${visibleReviewSlices.map(renderTextbookCard).join('')}
                </div>
              </div>
            </div>` : ''}

          <!-- RANGKUMAN CEPAT: CHEAT SHEET EKOPUNCAK -->
          ${showCheatSheets ? `
            <div class="stack-3 pt-2">
              <div class="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <div class="eyebrow">EkoPuncak · ${u.esc(t('common.gradeLabel', { grade: myGrade }))}</div>
                  <h3 class="h-section c-ink mt-1">${u.esc(t('learn.cheatSheetFilter'))} — ${u.esc(t('learn.tabPdfs'))}</h3>
                </div>
                <span class="t-xs fw-8 c-muted">${visibleCheatSheets.length} ${u.esc(t('learn.cheatSheetFilter'))}</span>
              </div>
              ${visibleCheatSheets.length === 0 ? `
                <div class="card card-pad text-center">
                  <p class="fw-8 c-ink">"${u.esc(searchQ)}" — 0 ${u.esc(t('learn.cheatSheetFilter'))}</p>
                </div>` : `
                <div class="cols-3 stagger">
                  ${visibleCheatSheets.map((rawCh) => {
                    const ch = trChapterMeta(rawCh);
                    const csId = `${ch.id}-cheatsheet`;
                    const csDone = isPdfDone(csId);
                    const shortTitle = String(ch.title || '').replace(/^(?:Bab|Chapter|Kapitel|Chapitre|Capítulo|第\s*\d+\s*章|제\s*\d+\s*장|บทที่\s*\d+|Chương\s*\d+|Kabanata\s*\d+|अध्याय\s*\d+|الفصل\s*\d+|Hoofdstuk|Rozdział|Bölüm|Глава|Upoko)\s*\d*\s*[:.\-–—：]?\s*/i, '').trim() || ch.title;
                    return `
                      <div class="card card-pad card-hover flex flex-col gap-3" style="${csDone ? 'border-color:#10B981' : ''}">
                        <div class="flex items-center justify-between gap-2">
                          <span class="badge t-gold"><i data-lucide="zap" class="ic-xs"></i>${u.esc(t('learn.cheatSheetFilter'))} · ${u.esc(t('common.chapterWord'))} ${ch.no}</span>
                          ${csDone ? `<span class="badge t-green">✓ ${u.esc(t('learn.pdfAlreadyRead'))}</span>` : `<span class="t-xs fw-8 c-muted">2 ${u.esc(t('common.pagesShort'))} · +15 XP</span>`}
                        </div>
                        <div>
                          <h4 class="h-card c-ink">${u.esc(shortTitle)}</h4>
                          <p class="t-xs fw-6 c-muted mt-1">${u.esc(ch.subtitle)}</p>
                        </div>
                        <div class="flex items-center gap-2 mt-auto pt-2">
                          <button type="button" data-open-pdf="${ch.id}" data-pdf-type="cheatsheet" class="btn btn-tint btn-sm flex-1">
                            <i data-lucide="zap" class="ic-xs"></i><span>${u.esc(t('learn.readSummary'))}</span>
                          </button>
                          <button type="button" data-dl-pdf="${ch.id}" data-pdf-type="cheatsheet" class="btn btn-white btn-sm">
                            <i data-lucide="download" class="ic-xs"></i><span>${u.esc(t('common.download'))}</span>
                          </button>
                        </div>
                      </div>`;
                  }).join('')}
                </div>`}
            </div>` : ''}
        </section>`;
    };

    const render = () => {
      const myGrade = getGrade();
      const gMeta = GRADE_CURRICULUM_META[myGrade] || GRADE_CURRICULUM_META[11];

      if (openChapterId) {
        const ch = EK.data.chapters.find((c) => c.id === openChapterId && Number(c.kelas || c.grade_level) === myGrade);
        if (ch) { renderChapterReader(ch); return; }
        openChapterId = null;
      }

      const prog = typeof store.computeProgress === 'function' ? store.computeProgress() : null;
      const allGradeChapters = getGradeChapters();
      const allGradeVideos = allGradeChapters.flatMap((c) => c.videos || []);
      const allGradeTextbooks = getGradeTextbooks(myGrade);
      const watchedTotal = prog ? prog.videosWatchedGrade : allGradeVideos.filter((v) => store.isVideoWatched && store.isVideoWatched(v.id)).length;
      const bookmarkedVideos = allGradeVideos.filter((v) => store.isVideoBookmarked && store.isVideoBookmarked(v.id));
      const tbReadTotal = allGradeTextbooks.filter((tb) => isPdfDone(tb.id)).length;
      const tbTotal = allGradeTextbooks.length;
      const gradePct = prog ? prog.classMasteryPct : store.gradeProgress(myGrade);

      const chapters = allGradeChapters.filter((c) => {
        if (!searchQ) return true;
        return c.title.toLowerCase().includes(searchQ) ||
          locChTitle(c).toLowerCase().includes(searchQ) ||
          c.subtitle.toLowerCase().includes(searchQ) ||
          locChSub(c).toLowerCase().includes(searchQ) ||
          (c.tags || []).some((tg) => tg.toLowerCase().includes(searchQ)) ||
          (c.videos || []).some((v) => v.title.toLowerCase().includes(searchQ) || v.channel.toLowerCase().includes(searchQ));
      });

      root.innerHTML = `
        <div class="view-enter stack-6">
          <!-- Top Bar: 2 Tab Utama yang Bersih & Fokus -->
          <div class="card card-pad-sm learn-top-bar flex items-center justify-between flex-wrap gap-3">
            <div class="tabs learn-main-tabs" style="border-bottom:0">
              <button type="button" data-tab="curriculum" class="t-sky ${tab === 'curriculum' ? 'active' : ''}">
                <i data-lucide="play-circle"></i>
                <span class="learn-tab-lbl-desk">${u.esc(t('learn.tabCurriculum'))} · ${u.esc(t('common.gradeLabel', { grade: myGrade }))}</span>
                <span class="learn-tab-lbl-mob" aria-hidden="true">${u.esc(t('learn.tabCurriculum'))}</span>
              </button>
              <button type="button" data-tab="pdfs" class="t-gold ${tab === 'pdfs' ? 'active' : ''}">
                <i data-lucide="book-open"></i>
                <span class="learn-tab-lbl-desk">${u.esc(t('learn.tabPdfs'))} (${tbTotal} PDF)</span>
                <span class="learn-tab-lbl-mob" aria-hidden="true">${u.esc(t('learn.tabPdfs'))}</span>
              </button>
            </div>
            <div class="learn-top-badges flex items-center gap-2 flex-wrap">
              ${tab === 'curriculum' && isOsnEligible(myGrade) ? `
                <button type="button" class="osn-btn osn-btn-gold osn-btn-sm" data-osn-scroll-section>
                  <i data-lucide="award"></i><span>Persiapan OSN</span>
                </button>` : ''}
              <span class="badge t-green">${u.esc(t('learn.pdfReadBadge', { done: tbReadTotal, total: tbTotal }))}</span>
              <span class="badge t-sky">${u.esc(t('learn.masteredPct', { pct: gradePct }))}</span>
            </div>
          </div>

          ${tab === 'curriculum' ? `
            <!-- Kurikulum & Video Khusus 1 Kelas Aktif -->
            <section class="stack-4 ${u.gradeClass(myGrade)}">
              <div class="card card-pad" style="border-color:var(--c);border-bottom-width:5px;background:linear-gradient(180deg,var(--cs) 0%,var(--bg-card) 75%)">
                <div class="flex items-center justify-between flex-wrap gap-4">
                  <div class="flex items-start gap-3 min-w-0 flex-1">
                    <div class="ic-box solid"><i data-lucide="${gMeta.icon}"></i></div>
                    <div class="min-w-0">
                      <div class="flex items-center flex-wrap gap-2">
                        <span class="badge badge-solid">${u.esc(t('common.gradeLabel', { grade: myGrade }).toUpperCase())} · ${u.esc(locPhase(myGrade).toUpperCase())}</span>
                        <span class="badge t-green">${u.esc(t('learn.videosDoneBadge', { done: watchedTotal, total: allGradeVideos.length }))}</span>
                        <span class="badge t-gold">${u.esc(t('learn.pdfReadBadge', { done: tbReadTotal, total: tbTotal }))}</span>
                        <span class="badge t-sky">${u.esc(t('learn.masteredPct', { pct: gradePct }))}</span>
                      </div>
                      <h2 class="h-section c-ink mt-2">${u.esc(t('learn.curriculumTitle', { grade: myGrade }))} — ${allGradeChapters.length} ${u.esc(t('common.chapterWord'))} &amp; ${allGradeVideos.length} ${u.esc(t('common.videos'))}</h2>
                      <p class="t-xs fw-7 c-muted mt-1">${u.esc(t(`learn.gradeDesc${myGrade}`))}</p>
                    </div>
                  </div>
                  <div class="search learn-search-box">
                    <i data-lucide="search"></i>
                    <input data-search-ch value="${u.esc(searchQ)}" class="input" placeholder="${u.esc(t('learn.searchPlaceholder', { grade: myGrade }))}" />
                  </div>
                </div>

                <!-- Filter Semua Bab vs Video Bookmark + Pintasan Buku Paket -->
                <div class="flex items-center flex-wrap gap-2 mt-4">
                  <button type="button" data-vfilter="all" class="btn ${videoListFilter === 'all' ? 'btn-tint' : 'btn-white'} btn-sm">
                    <i data-lucide="layers"></i><span>${allGradeChapters.length} ${u.esc(t('common.chapterWord'))} · ${allGradeVideos.length} ${u.esc(t('common.videos'))}</span>
                  </button>
                  <button type="button" data-vfilter="bookmarks" class="btn ${videoListFilter === 'bookmarks' ? 'btn-gold' : 'btn-white'} btn-sm">
                    <i data-lucide="bookmark"></i><span>${u.esc(t('learn.tabBookmarkCount', { count: bookmarkedVideos.length }))}</span>
                  </button>
                  <button type="button" data-tab="pdfs" class="btn btn-white btn-sm">
                    <i data-lucide="book-open"></i><span>${u.esc(t('learn.tabPdfs'))} (${tbTotal} PDF)</span>
                  </button>
                </div>
              </div>

              ${videoListFilter === 'bookmarks' ? (
                bookmarkedVideos.length === 0 ? `
                  <div class="card card-pad text-center">
                    <p class="fw-8 c-ink">${u.esc(t('learn.noBookmarks', { grade: myGrade }))}</p>
                  </div>` : `
                  <div class="cols-3 stagger">
                    ${bookmarkedVideos.map((v) => {
                      const vDone = store.isVideoWatched && store.isVideoWatched(v.id);
                      const vNote = store.getVideoNote ? store.getVideoNote(v.id) : '';
                      return `
                        <div class="card card-pad card-hover flex flex-col gap-3">
                          <div class="flex items-center justify-between gap-2">
                            <span class="badge ${v.categoryTone}">${u.esc(locVidCat(v))}</span>
                            <span class="t-xs fw-8 ${vDone ? 'c-green' : 'c-muted'}">${u.esc(v.duration)} ${vDone ? '✓' : ''}</span>
                          </div>
                          <div>
                            <div class="t-xs fw-8 c-tint" data-i18n-static="true">${u.esc(locChTitle({ id: v.chapterId, title: v.chapterTitle }))}</div>
                            <h4 class="h-card c-ink mt-1"${trAttr(v.title)}>${u.esc(lc(v.title, `vid:${v.id}:t`, false))}</h4>
                            <p class="t-xs fw-6 c-muted mt-1" data-no-translate="true">${u.esc(v.channel)}${vNote ? ` · "${u.esc(vNote.slice(0, 60))}"` : ''}</p>
                          </div>
                          <div class="flex items-center gap-2 mt-auto pt-2">
                            <button type="button" data-open-ch="${v.chapterId}" data-vid-id="${v.id}" class="btn btn-tint btn-sm flex-1">
                              <i data-lucide="play-circle"></i><span>${u.esc(t('common.open'))}</span>
                            </button>
                            <button type="button" data-bookmark-vid="${v.id}" class="btn btn-white btn-sm" title="${u.esc(t('common.close'))}">
                              <i data-lucide="bookmark-x"></i>
                            </button>
                          </div>
                        </div>`;
                    }).join('')}
                  </div>`
              ) : (
                chapters.length === 0 ? `
                  <div class="card card-pad text-center">
                    <p class="fw-8 c-ink">"${u.esc(searchQ)}" — 0</p>
                  </div>
                ` : `
                  <div class="cols-3 stagger">
                    ${chapters.map((rawCh) => {
                      const ch = trChapterMeta(rawCh);
                      const chDet = prog && prog.chaptersById ? prog.chaptersById[ch.id] : null;
                      const pct = chDet ? chDet.progress : store.chapterProgress(ch.id);
                      const isMastered = chDet ? chDet.isMastered : pct >= 80;
                      const st = store.chapter(ch.id);
                      const chVids = ch.videos || [];
                      const doneV = chDet ? chDet.components.video.done : chVids.filter((v) => store.isVideoWatched && store.isVideoWatched(v.id)).length;
                      const mappedTb = getChapterTextbook(ch);
                      const tbDone = mappedTb ? isPdfDone(mappedTb.id) : false;
                      return `
                        <div class="card chapter-card card-hover ${u.gradeClass(ch.kelas)}">
                          <div class="chapter-band"></div>
                          <div class="chapter-body">
                            <div class="flex items-center justify-between gap-2">
                              <span class="badge badge-solid" data-i18n-static="true">${u.esc(locChPos(rawCh))} · ${u.esc(t('common.gradeLabel', { grade: ch.kelas }).toUpperCase())}</span>
                              ${isMastered ? `<span class="badge t-green"><i data-lucide="circle-check"></i>${u.esc(t('common.done'))}</span>` : `<span class="t-xs fw-8 c-tint">${pct}%</span>`}
                            </div>
                            <div class="flex items-start gap-3">
                              <div class="ic-box sm solid"><i data-lucide="${ch.icon}"></i></div>
                              <div class="min-w-0">
                                <h4 class="h-card c-ink" data-i18n-static="true">${u.esc(ch.title)}</h4>
                                <p class="t-xs fw-6 c-muted mt-1" data-i18n-static="true">${u.esc(ch.subtitle)}</p>
                              </div>
                            </div>

                            <!-- Ringkasan 3–4 Video Terkategori -->
                            <div class="well p-3 stack-1" style="font-size:11.5px">
                              ${chVids.slice(0, 3).map((v) => {
                                const w = store.isVideoWatched && store.isVideoWatched(v.id);
                                return `
                                  <div class="flex items-center justify-between gap-2">
                                    <span class="fw-7 c-ink truncate" data-i18n-static="true">${u.esc(locVidCat(v))}</span>
                                    <span class="badge ${w ? 't-green' : ''}" data-no-translate="true">${u.esc(v.duration)} ${w ? '✓' : ''}</span>
                                  </div>`;
                              }).join('')}
                              ${chVids.length > 3 ? `<div class="t-xs fw-8 c-tint" data-i18n-static="true">+ ${chVids.length - 3} ${u.esc(t('learn.catHots'))}</div>` : ''}
                            </div>

                            <!-- Pintasan Buku Paket (PDF Bab) + Cheat Sheet -->
                            <div class="flex items-center gap-1 flex-wrap">
                              ${mappedTb ? `
                                <button type="button" data-open-textbook="${mappedTb.id}" class="btn ${tbDone ? 'btn-tint' : 'btn-white'} btn-sm" style="padding:5px 9px;font-size:11px" title="${u.esc(locTb(mappedTb, 'title'))} (${u.esc(locTb(mappedTb, 'bookPageRange'))})">
                                  <i data-lucide="book-open" class="ic-xs"></i><span>${u.esc(t('learn.textbookFilter'))}${tbDone ? ' ✓' : ''}</span>
                                </button>` : ''}
                              <button type="button" data-open-pdf="${ch.id}" data-pdf-type="cheatsheet" class="btn btn-white btn-sm" style="padding:5px 9px;font-size:11px">
                                <i data-lucide="zap" class="ic-xs"></i><span>${u.esc(t('learn.cheatSheetFilter'))}</span>
                              </button>
                            </div>

                            <div class="chapter-meta mt-auto pt-2" data-i18n-static="true">
                              <span><i data-lucide="youtube"></i>${doneV}/${chVids.length} ${u.esc(t('common.videos'))}</span>
                              <span><i data-lucide="list-checks"></i>${st.quiz != null ? `${st.quiz}/${ch.quiz.length}` : `${ch.quiz.length}`}</span>
                              <span><i data-lucide="book-open"></i>${mappedTb ? u.esc(locTb(mappedTb, 'bookPageRange')) : 'PDF'}</span>
                            </div>
                            <div class="prog sm"><span style="width:${pct}%"></span></div>
                            <div class="flex items-center gap-2 pt-1 flex-wrap">
                              <button data-open-ch="${ch.id}" class="btn btn-tint btn-sm flex-1">
                                <i data-lucide="play-circle"></i><span>${u.esc(t('learn.openMaterialVideos', { count: chVids.length }))}</span>
                              </button>
                              <a href="${u.esc(buildSolunaDrillHref(rawCh))}" class="btn btn-white btn-sm" title="${u.esc(t('learn.solunaDrillBtn'))}" aria-label="${u.esc(t('learn.solunaDrillBtn'))}">
                                <i data-lucide="sun-moon" class="ic-xs"></i><span>Soluna</span>
                              </a>
                            </div>
                          </div>
                        </div>`;
                    }).join('')}
                  </div>`
              )}
            </section>
            ${renderOsnSection(myGrade)}
          ` : renderPdfLibraryTab(myGrade, gMeta)}
        </div>`;

      u.icons(root);
      if (EK.i18n && typeof EK.i18n.applyDom === 'function') {
        EK.i18n.applyDom(root);
      }
      // Avoid queueing background translations for collapsed chapter cards
      if (EK.contentTranslator && typeof EK.contentTranslator.bindExplicitElements === 'function') {
        EK.contentTranslator.bindExplicitElements(root);
      }

      const sInput = u.$('[data-search-ch]', root);
      if (sInput) {
        sInput.addEventListener('input', (e) => {
          searchQ = e.target.value.trim().toLowerCase();
          render();
          const again = u.$('[data-search-ch]', root);
          if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
        });
      }
    };

    render();

    u.on(root, 'click', '[data-tab]', (_, b) => {
      tab = b.dataset.tab === 'pdfs' ? 'pdfs' : 'curriculum';
      openChapterId = null;
      render();
    });

    u.on(root, 'click', '[data-vfilter]', (_, b) => {
      videoListFilter = b.dataset.vfilter || 'all';
      render();
    });

    u.on(root, 'click', '[data-pdf-filter]', (_, b) => {
      pdfTypeFilter = b.dataset.pdfFilter || 'all';
      render();
    });

    u.on(root, 'click', '[data-open-ch]', (_, b) => {
      openChapterId = b.dataset.openCh;
      activeVideoId = b.dataset.vidId || null;
      showOriginalChapter = false;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    u.on(root, 'click', '[data-pick-vid]', (_, b) => {
      activeVideoId = b.dataset.pickVid;
      render();
    });

    u.on(root, 'click', '[data-mark-vid]', (_, b) => {
      if (!openChapterId) return;
      const vidId = b.dataset.markVid;
      const added = store.watchVideoItem
        ? store.watchVideoItem(vidId, openChapterId, b)
        : store.watchYoutubeVideo(openChapterId, 'primary', b);
      if (!added) {
        u.toast('Video ini sudah ditandai selesai ditonton!', { type: 'info', sub: 'XP dan progres belajarmu sudah tercatat di akun.' });
      }
      render();
    });

    u.on(root, 'click', '[data-bookmark-vid]', (_, b) => {
      const vidId = b.dataset.bookmarkVid;
      if (store.toggleVideoBookmark) {
        const added = store.toggleVideoBookmark(vidId);
        u.toast(added ? 'Video disimpan ke daftar Bookmark!' : 'Video dihapus dari Bookmark.', { type: 'info' });
        render();
      }
    });

    u.on(root, 'click', '[data-save-vid-note]', (_, b) => {
      const vidId = b.dataset.saveVidNote;
      const ta = u.$(`[data-vid-note="${vidId}"]`, root);
      if (ta && store.saveVideoNote) {
        store.saveVideoNote(vidId, ta.value);
        const stEl = u.$('[data-note-status]', root);
        if (stEl) stEl.textContent = '✓ Tersimpan ke akun!';
        u.toast('Catatan video tersimpan & tersinkron!', { type: 'success' });
      }
    });

    u.on(root, 'click', '[data-ask-tutor-vid]', (_, b) => {
      const vidId = b.dataset.askTutorVid;
      const vid = EK.data.curriculum && EK.data.curriculum.getVideoById(vidId);
      if (openChapterId && store.setTutorContext) {
        store.setTutorContext(openChapterId, vid ? vid.category : 'primary');
      }
      EK.pendingPrompt = vid
        ? `Saya sedang menonton video "${vid.title}" (${vid.categoryLabel}) pada ${vid.chapterTitle}. Tolong bedah konsep intinya, jelaskan jebakan soal HOTS yang sering muncul, dan berikan 1 contoh soal latihan A–E!`
        : 'Jelaskan konsep inti bab yang sedang saya pelajari beserta 1 soal HOTS!';
      location.hash = '#tutor';
    });

    u.on(root, 'click', '[data-open-textbook]', (_, b) => {
      if (EK.onboarding && typeof EK.onboarding.completeMission === 'function') {
        EK.onboarding.completeMission('materi');
      }
      if (EK.pdf && typeof EK.pdf.openTextbookReader === 'function') {
        EK.pdf.openTextbookReader(b.dataset.openTextbook, {
          onRead: () => render(),
        });
      }
    });

    u.on(root, 'click', '[data-dl-textbook]', (_, b) => {
      if (EK.pdf && typeof EK.pdf.downloadTextbookPdf === 'function') {
        EK.pdf.downloadTextbookPdf(b.dataset.dlTextbook);
      }
    });

    u.on(root, 'click', '[data-open-pdf]', (_, b) => {
      if (EK.onboarding && typeof EK.onboarding.completeMission === 'function') {
        EK.onboarding.completeMission('materi');
      }
      if (EK.pdf && typeof EK.pdf.openReader === 'function') {
        EK.pdf.openReader(b.dataset.openPdf, b.dataset.pdfType || 'cheatsheet', {
          onRead: () => render(),
        });
      }
    });

    u.on(root, 'click', '[data-dl-pdf]', (_, b) => {
      if (EK.pdf && typeof EK.pdf.downloadPdf === 'function') {
        EK.pdf.downloadPdf(b.dataset.dlPdf, b.dataset.pdfType || 'cheatsheet');
      }
    });

    u.on(root, 'click', '[data-close-reader]', () => {
      if (EK.contentTranslator && typeof EK.contentTranslator.cancelScope === 'function') {
        EK.contentTranslator.cancelScope('learning-chapter');
      }
      openChapterId = null;
      activeVideoId = null;
      render();
    });

    u.on(root, 'click', '[data-mark-read]', (_, b) => {
      const id = b.dataset.markRead;
      if (!store.chapter(id).read) {
        store.markRead(id);
        store.addXP(30, b, 'Menuntaskan bacaan bab');
      }
      render();
    });

    u.on(root, 'click', '[data-ask-tutor]', (_, b) => {
      if (openChapterId && store.setTutorContext) {
        store.setTutorContext(openChapterId, 'primary');
      }
      EK.pendingPrompt = b.dataset.askTutor;
      location.hash = '#tutor';
    });

    const syncOpenChapterProgressDom = () => {
      if (!openChapterId) return;
      const ch = EK.data.chapters.find((c) => c.id === openChapterId);
      if (!ch) return;
      const prog = typeof store.computeProgress === 'function' ? store.computeProgress() : null;
      const chDet = prog && prog.chaptersById ? prog.chaptersById[ch.id] : null;
      const pct = chDet ? chDet.progress : store.chapterProgress(ch.id);
      const comp = chDet ? chDet.components : null;
      const st = store.chapter(ch.id);
      const chVideos = Array.isArray(ch.videos) ? ch.videos : [];
      const watchedCount = comp ? comp.video.done : 0;
      const mappedTb = getChapterTextbook(ch);
      const tbDone = mappedTb ? isPdfDone(mappedTb.id) : false;
      const csDone = isPdfDone(`${ch.id}-cheatsheet`);
      const readPdfsCount = (tbDone ? 1 : 0) + (csDone ? 1 : 0);
      const totalChDocs = (mappedTb ? 1 : 0) + 1;
      const readDone = Boolean(st.read);
      const quizPassed = comp ? Boolean(comp.quizPos && comp.quizPos.quizPassed) : false;

      const summaryEl = u.$('[data-ch-prog-summary]', root);
      if (summaryEl) {
        summaryEl.innerHTML = `
          ${ui.ring(pct, 78, 8, ch.kelas === 10 ? '#0EA5E9' : ch.kelas === 11 ? '#6366F1' : '#10B981')}
          <div>
            <div class="eyebrow">${u.esc(t('learn.chapterMastery'))}</div>
            <div class="fw-8 t-sm c-ink mt-1">${u.esc(readDone ? t('learn.articleRead') : t('learn.articleUnread'))}</div>
            <div class="fw-7 t-xs c-muted mt-1">${u.esc(t('common.videos'))}: <b>${watchedCount}/${chVideos.length}</b></div>
            <div class="fw-7 t-xs c-muted mt-1">PDF: <b>${readPdfsCount}/${totalChDocs}</b></div>
            <div class="fw-7 t-xs c-muted mt-1">${u.esc(t('qb.scoreLabel'))}: <b>${st.quiz != null ? `${st.quiz}/${ch.quiz.length}` : '—'}</b></div>
          </div>`;
      }
      const checkEl = u.$('[data-ch-checklist-box]', root);
      if (checkEl) {
        checkEl.innerHTML = `
          <div class="eyebrow">${u.esc(t('learn.chapterMastery'))} (≥ 80%)</div>
          <h3 class="h-card c-ink mt-1 mb-3">${u.esc(t('learn.checklistTitle'))}</h3>
          <ul class="checklist">
            <li>
              <span class="check-dot ${watchedCount >= chVideos.length && chVideos.length ? 'on' : ''}"><i data-lucide="check"></i></span>
              <span>${u.esc(t('learn.chkVideo'))} (${watchedCount}/${chVideos.length} · +20 XP)</span>
            </li>
            <li>
              <span class="check-dot ${readPdfsCount >= totalChDocs ? 'on' : ''}"><i data-lucide="check"></i></span>
              <span>${u.esc(t('learn.chkPdf'))} (${readPdfsCount}/${totalChDocs} · +15 XP)</span>
            </li>
            <li>
              <span class="check-dot ${readDone ? 'on' : ''}"><i data-lucide="check"></i></span>
              <span>${u.esc(t('learn.chkArticle'))} · ${u.esc(readDone ? t('learn.articleRead') : t('learn.articleUnread'))}</span>
            </li>
            <li>
              <span class="check-dot ${quizPassed ? 'on' : ''}"><i data-lucide="check"></i></span>
              <span>${u.esc(t('learn.chkQuiz'))} (${st.quiz != null ? `${st.quiz}/${ch.quiz.length}` : '—'})</span>
            </li>
          </ul>`;
        u.icons(checkEl);
      }
    };

    const onProgressUpdated = () => {
      if (!openChapterId) render();
      else syncOpenChapterProgressDom();
    };
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('eko:progress-updated', onProgressUpdated);
    }

    u.on(root, 'click', '[data-osn-scroll-section]', () => {
      const sec = u.$('#osnLearningSection', root);
      if (sec && typeof sec.scrollIntoView === 'function') {
        sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    u.on(root, 'click', '[data-osn-goto-bank]', () => {
      EK.openOsnBankRequested = true;
      location.hash = '#question-bank';
    });

    u.on(root, 'click', '[data-osn-subtab]', (_, b) => {
      const next = b.getAttribute('data-osn-subtab') || 'syllabus';
      osnSubTab = ['syllabus', 'videos', 'cases'].includes(next) ? next : 'syllabus';
      render();
    });

    u.on(root, 'click', '[data-osn-toggle-mod]', (_, b) => {
      const id = b.getAttribute('data-osn-toggle-mod');
      if (!id) return;
      if (osnOpenModules.has(id)) osnOpenModules.delete(id);
      else osnOpenModules.add(id);
      render();
    });

    u.on(root, 'click', '[data-osn-vid-level]', (_, b) => {
      const lvl = b.getAttribute('data-osn-vid-level') || 'all';
      osnVideoLevel = ['all', 'OSN-K', 'OSN-P', 'OSN-N'].includes(lvl) ? lvl : 'all';
      osnVideoLimit = OSN_VIDEO_PAGE_SIZE;
      const osnData = getOsnData();
      const vids = osnData && Array.isArray(osnData.videos) ? osnData.videos : [];
      const inLvl = osnVideoLevel === 'all' ? vids : vids.filter((v) => v.level === osnVideoLevel);
      if (osnVideoTopic !== 'all' && !inLvl.some((v) => v.topic === osnVideoTopic)) {
        osnVideoTopic = 'all';
      }
      render();
    });

    u.on(root, 'click', '[data-osn-vid-topic]', (_, b) => {
      osnVideoTopic = b.getAttribute('data-osn-vid-topic') || 'all';
      osnVideoLimit = OSN_VIDEO_PAGE_SIZE;
      render();
    });

    u.on(root, 'click', '[data-osn-vid-more]', () => {
      osnVideoLimit += OSN_VIDEO_PAGE_SIZE;
      render();
    });

    u.on(root, 'click', '[data-osn-vid-less]', () => {
      osnVideoLimit = OSN_VIDEO_PAGE_SIZE;
      render();
    });

    u.on(root, 'click', '[data-osn-play-vid]', (_, b) => {
      const vidId = b.getAttribute('data-osn-play-vid');
      if (vidId) openOsnVideoPlayer(vidId);
    });

    u.on(root, 'click', '[data-osn-open-yt]', (ev, b) => {
      if (typeof window !== 'undefined' && window.EKOPUNCAK_DESKTOP && typeof window.EKOPUNCAK_DESKTOP.openExternal === 'function') {
        ev.preventDefault();
        openExternalYoutube(b.getAttribute('data-osn-open-yt') || b.getAttribute('href') || '');
      }
    });

    u.on(root, 'click', '[data-osn-toggle-case]', (_, b) => {
      const id = b.getAttribute('data-osn-toggle-case');
      if (!id) return;
      if (osnOpenCases.has(id)) osnOpenCases.delete(id);
      else osnOpenCases.add(id);
      render();
    });

    const unsubGrade = store.on('grade', () => {
      closeOsnVideoModal();
      openChapterId = null;
      activeVideoId = null;
      searchQ = '';
      showOriginalChapter = false;
      osnSubTab = 'syllabus';
      osnVideoLevel = 'all';
      osnVideoTopic = 'all';
      osnVideoLimit = OSN_VIDEO_PAGE_SIZE;
      osnOpenModules = new Set(['osn-mod-1']);
      osnOpenCases = new Set();
      render();
    });

    const unsubLang = store.on('language', () => {
      if (!destroyed) render();
    });

    // Async translations patch DOM in-place; do not trigger a full re-render
    return () => {
      destroyed = true;
      closeOsnVideoModal();
      if (EK.contentTranslator && typeof EK.contentTranslator.cancelScope === 'function') {
        EK.contentTranslator.cancelScope('learning-chapter');
      }
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('eko:progress-updated', onProgressUpdated);
      }
      unsubGrade();
      unsubLang();
    };
  };
})();
