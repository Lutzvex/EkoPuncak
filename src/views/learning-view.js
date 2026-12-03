// Module 2 — Belajar & Materi (Grade-Locked 100%)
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
      desc: 'Ekonomi Internasional, Sistem Informasi & Persamaan Dasar Akuntansi, Siklus Akuntansi Jasa & Dagang Lengkap (Jurnal Khusus, HPP, Laporan Keuangan), Ekonomi Digital & Bedah UTBK-SNBT',
    },
  };

  EK.views.learning = function (root) {
    const t = (k, p) => (EK.t ? EK.t(k, p) : k);
    const lc = (txt) => (EK.i18n && EK.i18n.localizeContent ? EK.i18n.localizeContent(txt) : txt);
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

    let tab = EK.selectedLearningTab === 'pdfs' ? 'pdfs' : 'curriculum'; // 'curriculum' | 'pdfs'
    let openChapterId = EK.selectedChapter || null;
    let activeVideoId = EK.selectedVideoItemId || null;
    let videoListFilter = 'all'; // 'all' | 'bookmarks'
    let pdfTypeFilter = 'all';   // 'all' | 'textbook' | 'cheatsheet'
    let searchQ = '';
    EK.selectedChapter = null;
    EK.selectedVideoRole = null;
    EK.selectedVideoItemId = null;
    EK.selectedLearningTab = null;

    const renderChapterReader = (ch) => {
      const st = store.chapter(ch.id);
      const prog = typeof store.computeProgress === 'function' ? store.computeProgress() : null;
      const chDet = prog && prog.chaptersById ? prog.chaptersById[ch.id] : null;
      const pct = chDet ? chDet.progress : store.chapterProgress(ch.id);
      const comp = chDet ? chDet.components : null;
      const gCls = u.gradeClass(ch.kelas);
      const chList = getGradeChapters();
      const idxInGrade = chList.findIndex((c) => c.id === ch.id);
      const prevCh = chList[idxInGrade - 1] || null;
      const nextCh = chList[idxInGrade + 1] || null;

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
      const subtopics = Array.isArray(ch.subtopics) && ch.subtopics.length ? ch.subtopics : ch.tags;
      const mappedTb = getChapterTextbook(ch);
      const tbDone = mappedTb ? isPdfDone(mappedTb.id) : false;
      const csId = `${ch.id}-cheatsheet`;
      const csDone = isPdfDone(csId);
      const readPdfsCount = (tbDone ? 1 : 0) + (csDone ? 1 : 0);
      const totalChDocs = (mappedTb ? 1 : 0) + 1;
      const quizPassed = comp ? Boolean(comp.quizPos && comp.quizPos.quizPassed) : false;
      const readDone = Boolean(st.read);

      root.innerHTML = `
        <div class="view-enter stack-6 ${gCls}">
          <!-- Breadcrumb & Navigasi Antar Bab -->
          <div class="flex items-center justify-between flex-wrap gap-3">
            <button data-close-reader class="btn btn-white btn-sm">
              <i data-lucide="chevron-left"></i><span>Kembali ke Daftar Bab Kelas ${ch.kelas}</span>
            </button>
            <div class="flex items-center gap-2 flex-wrap">
              ${prevCh ? `<button data-open-ch="${prevCh.id}" class="btn btn-white btn-sm"><i data-lucide="chevron-left"></i>Bab ${prevCh.no}</button>` : ''}
              ${nextCh ? `<button data-open-ch="${nextCh.id}" class="btn btn-tint btn-sm">${u.esc(nextCh.title)}<i data-lucide="chevron-right"></i></button>` : ''}
            </div>
          </div>

          <!-- Header Banner Bab -->
          <section class="card card-pad" style="border-color:var(--c);background:linear-gradient(180deg,var(--cs) 0%,var(--bg-card) 65%)">
            <div class="flex items-start justify-between flex-wrap gap-4">
              <div class="min-w-0 flex-1">
                <div class="flex items-center flex-wrap gap-2 mb-2">
                  <span class="badge badge-solid">${u.esc(t('common.gradeLabel', { grade: ch.kelas }).toUpperCase())} · ${u.esc(ch.pos_label || `POS ${ch.chapter_order || ch.no}`)} (${u.esc(ch.phase || 'FASE E')})</span>
                  <span class="badge badge-outline"><i data-lucide="clock"></i>${ch.minutes}m</span>
                  <span class="badge t-red"><i data-lucide="youtube"></i>${chVideos.length} ${u.esc(t('common.videos'))}</span>
                  ${mappedTb ? `<span class="badge t-gold"><i data-lucide="book-open"></i>${u.esc(mappedTb.bookPageRange)}</span>` : ''}
                </div>
                <h2 class="h-page c-ink">${u.esc(lc(ch.title))}</h2>
                <p class="c-muted fw-7 t-md mt-1">${u.esc(lc(ch.subtitle))}</p>
                <div class="flex flex-wrap gap-2 mt-3">
                  ${subtopics.map((stItem) => `<span class="tag"><i data-lucide="check" class="ic-xs"></i> ${u.esc(stItem)}</span>`).join('')}
                </div>
              </div>
              <div class="flex items-center gap-4 shrink-0" data-ch-prog-summary>
                ${ui.ring(pct, 78, 8, ch.kelas === 10 ? '#0EA5E9' : ch.kelas === 11 ? '#6366F1' : '#10B981')}
                <div>
                  <div class="eyebrow">Penguasaan Bab</div>
                  <div class="fw-8 t-sm c-ink mt-1">${readDone ? '✓ Materi dibaca' : '○ Materi belum selesai'}</div>
                  <div class="fw-7 t-xs c-muted mt-1">Video: <b>${watchedCount}/${chVideos.length} ditonton</b></div>
                  <div class="fw-7 t-xs c-muted mt-1">Buku &amp; Rangkuman: <b>${readPdfsCount}/${totalChDocs} dibaca</b></div>
                  <div class="fw-7 t-xs c-muted mt-1">Kuis: <b>${st.quiz != null ? `${st.quiz}/${ch.quiz.length}` : 'Belum dikerjakan'}</b></div>
                </div>
              </div>
            </div>
          </section>

          <div class="split">
            <div class="stack-6">
              <!-- ============ RUANG TONTON 3–4 VIDEO TERKATEGORI + BOOKMARK + CATATAN + EKOTUTOR ============ -->
              ${curVid ? `
              <section class="card card-pad">
                <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
                  <div>
                    <div class="eyebrow">Video Pembelajaran 3 Kategori · Bab ${ch.no}</div>
                    <h3 class="h-section c-ink mt-1">Konsep Inti, Simulasi Hitungan/Kurva &amp; Soal HOTS</h3>
                  </div>
                  <span class="badge t-green">${watchedCount}/${chVideos.length} Video Selesai</span>
                </div>

                <!-- Pilihan 3-4 Video Terkategori -->
                <div class="video-cat-grid mb-4">
                  ${chVideos.map((v, i) => {
                    const isAct = v.id === curVid.id;
                    const vDone = store.isVideoWatched && store.isVideoWatched(v.id);
                    const vBm = store.isVideoBookmarked && store.isVideoBookmarked(v.id);
                    return `
                      <button type="button" data-pick-vid="${v.id}" class="vid-choice ${isAct ? 'active' : ''}">
                        <div class="flex items-center justify-between gap-2 w-full">
                          <span class="badge ${isAct ? 'badge-solid' : v.categoryTone}">${u.esc(v.categoryPill)}</span>
                          <span class="t-xs fw-8 c-muted">${u.esc(v.duration)} ${vBm ? '🔖' : ''} ${vDone ? '✓' : ''}</span>
                        </div>
                        <div class="fw-8 t-xs c-ink mt-1 text-left">${i + 1}. ${u.esc(v.title)}</div>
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
                        <span class="badge badge-solid">${u.esc(curVid.categoryBadge)}</span>
                        <span class="badge t-indigo"><i data-lucide="tv"></i>${u.esc(curVid.channel)}</span>
                        <span class="badge t-gold"><i data-lucide="clock"></i>${u.esc(curVid.duration)}</span>
                      </div>
                      <h4 class="h-card c-ink">${u.esc(curVid.title)}</h4>
                      ${curVid.focus ? `<p class="t-xs fw-6 c-muted mt-1">🎯 Fokus video: ${u.esc(curVid.focus)}</p>` : ''}
                    </div>
                  </div>

                  <div class="flex items-center flex-wrap gap-2">
                    <button type="button" data-mark-vid="${curVid.id}" class="btn ${isCurWatched ? 'btn-white' : 'btn-primary'} btn-sm">
                      <i data-lucide="circle-check"></i>
                      <span>${isCurWatched ? '✓ Selesai Ditonton (+20 XP Diterima)' : 'Selesai Ditonton (+20 XP)'}</span>
                    </button>
                    <button type="button" data-bookmark-vid="${curVid.id}" class="btn ${isBookmarked ? 'btn-gold' : 'btn-white'} btn-sm">
                      <i data-lucide="bookmark"></i>
                      <span>${isBookmarked ? 'Tersimpan di Bookmark' : 'Simpan Bookmark'}</span>
                    </button>
                    <button type="button" data-ask-tutor-vid="${curVid.id}" class="btn btn-indigo btn-sm">
                      <i data-lucide="bot"></i>
                      <span>Tanya Video Ini ke EkoTutor AI</span>
                    </button>
                    <a href="${u.esc(curVid.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-white btn-sm">
                      <i data-lucide="external-link"></i><span>YouTube</span>
                    </a>
                  </div>

                  <!-- Catatan Pribadi per Video -->
                  <div class="pt-3" style="border-top:2px dashed var(--line)">
                    <div class="flex items-center justify-between gap-2 mb-2">
                      <label class="t-xs fw-8 c-ink" for="vidNoteBox">📝 Catatan Pribadi Video Ini</label>
                      <span class="t-xs fw-7 c-muted" data-note-status>${savedNote ? '✓ Tersimpan' : 'Tulis rumus / poin penting versimu'}</span>
                    </div>
                    <div class="flex gap-2 flex-wrap">
                      <textarea id="vidNoteBox" data-vid-note="${curVid.id}" class="input flex-1" rows="2" placeholder="Catat rumus penting, definisi, atau pertanyaan dari video ini…" style="min-height:58px">${u.esc(savedNote)}</textarea>
                      <button type="button" data-save-vid-note="${curVid.id}" class="btn btn-tint btn-sm" style="align-self:flex-end">
                        <i data-lucide="save"></i><span>Simpan Catatan</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>` : ''}

              <!-- ============ BUKU PAKET RESMI (PDF BAB) & CHEAT SHEET BAB INI ============ -->
              <section class="card card-pad">
                <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
                  <div>
                    <div class="eyebrow">Rujukan Resmi Kemendikbudristek · Bab ${ch.no}</div>
                    <h3 class="h-section c-ink mt-1">Buku Paket (PDF Bab) &amp; Cheat Sheet Rumus</h3>
                  </div>
                  <span class="badge t-gold"><i data-lucide="zap"></i>+15 XP / dokumen dibaca</span>
                </div>
                <div class="cols-2">
                  ${mappedTb ? `
                    <div class="well p-4 stack-2 flex flex-col" style="border:2px solid ${tbDone ? '#10B981' : 'var(--line)'}">
                      <div class="flex items-center justify-between gap-2 flex-wrap">
                        <span class="badge t-sky"><i data-lucide="book-open" class="ic-xs"></i>Buku Paket · ${u.esc(mappedTb.badge)}</span>
                        ${tbDone ? '<span class="badge t-green">✓ Sudah Dibaca</span>' : `<span class="t-xs fw-8 c-muted">${u.esc(mappedTb.bookPageRange)} · ${mappedTb.pageCount} hlm · ${u.esc(mappedTb.sizeLabel)}</span>`}
                      </div>
                      <div class="fw-8 t-sm c-ink">${u.esc(mappedTb.title)}</div>
                      <p class="t-xs fw-6 c-muted">${u.esc(mappedTb.subtitle)}</p>
                      <div class="flex items-center gap-2 mt-auto pt-2">
                        <button type="button" data-open-textbook="${mappedTb.id}" class="btn btn-tint btn-sm flex-1">
                          <i data-lucide="book-open" class="ic-xs"></i><span>Baca Bab Ini</span>
                        </button>
                        <button type="button" data-dl-textbook="${mappedTb.id}" class="btn btn-white btn-sm" title="Unduh ${u.esc(mappedTb.fileName)}">
                          <i data-lucide="download" class="ic-xs"></i><span>Unduh</span>
                        </button>
                      </div>
                    </div>` : ''}

                  <div class="well p-4 stack-2 flex flex-col" style="border:2px solid ${csDone ? '#10B981' : 'var(--line)'}">
                    <div class="flex items-center justify-between gap-2 flex-wrap">
                      <span class="badge t-gold"><i data-lucide="zap" class="ic-xs"></i>Cheat Sheet EkoPuncak</span>
                      ${csDone ? '<span class="badge t-green">✓ Sudah Dibaca</span>' : '<span class="t-xs fw-8 c-muted">2 hal · Ringkas</span>'}
                    </div>
                    <div class="fw-8 t-sm c-ink">Cheat Sheet Rumus &amp; Poin Inti — Bab ${ch.no}</div>
                    <p class="t-xs fw-6 c-muted">Ringkasan cepat rumus inti, kata kunci pembeda, dan trik anti-jebakan ujian HOTS.</p>
                    <div class="flex items-center gap-2 mt-auto pt-2">
                      <button type="button" data-open-pdf="${ch.id}" data-pdf-type="cheatsheet" class="btn btn-tint btn-sm flex-1">
                        <i data-lucide="zap" class="ic-xs"></i><span>Buka Cheat Sheet</span>
                      </button>
                      <button type="button" data-dl-pdf="${ch.id}" data-pdf-type="cheatsheet" class="btn btn-white btn-sm">
                        <i data-lucide="download" class="ic-xs"></i><span>Unduh</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              <!-- Artikel Materi Lengkap -->
              <article class="card card-pad reader">
                ${ch.sections.map((s, i) => `
                  <h3>${i + 1}. ${u.esc(s.h)}</h3>
                  <p>${s.p}</p>`).join('')}

                <hr class="divider" />

                <div class="keypoints">
                  <div class="flex items-center gap-2 fw-9 t-md mb-2" style="color:#78350F">
                    <i data-lucide="lightbulb"></i><span>Rangkuman Konsep Kunci (Wajib Ingat!)</span>
                  </div>
                  <ul>
                    ${ch.keyPoints.map((kp) => `<li><i data-lucide="circle-check"></i><span>${u.esc(kp)}</span></li>`).join('')}
                  </ul>
                </div>

                ${ch.formulas && ch.formulas.length ? `
                  <div class="mt-5 stack-3">
                    <div class="eyebrow">Rumus Penting Bab Ini</div>
                    ${ch.formulas.map((f) => `
                      <div class="formula">
                        <div class="t-xs fw-8 uppercase c-indigo mb-1">${u.esc(f.name)}</div>
                        <code>${u.esc(f.f)}</code>
                        ${f.note ? `<div class="t-xs fw-6 c-muted mt-1">${u.esc(f.note)}</div>` : ''}
                      </div>`).join('')}
                  </div>` : ''}

                <div class="mt-6">
                  <div class="eyebrow mb-2">Contoh Soal &amp; Bedah Langkah-demi-Langkah</div>
                  <div class="q-card mb-3">
                    <div class="t-xs fw-8 c-tint uppercase mb-1">Studi Kasus Ekonomi</div>
                    <p class="fw-7 c-ink">${u.esc(ch.example.q)}</p>
                  </div>
                  <div class="steps">
                    ${ch.example.steps.map((s) => `<div class="step"><div class="step-body">${u.esc(s)}</div></div>`).join('')}
                  </div>
                  <div class="answer-box mt-3">
                    <i data-lucide="award"></i>
                    <span>Hasil Akhir: ${u.esc(ch.example.a)}</span>
                  </div>
                </div>

                <div class="flex items-center justify-between flex-wrap gap-3 mt-6 pt-4" style="border-top:2px solid var(--line)">
                  <button data-mark-read="${ch.id}" class="btn ${st.read ? 'btn-white' : 'btn-primary'}">
                    <i data-lucide="circle-check"></i>
                    <span>${st.read ? 'Materi Sudah Ditandai Selesai' : 'Tandai Selesai Dibaca (+30 XP)'}</span>
                  </button>
                  ${mappedTb ? `
                    <button type="button" data-open-textbook="${mappedTb.id}" class="btn btn-tint">
                      <i data-lucide="book-open"></i><span>Buka PDF Buku Paket Bab Ini</span>
                    </button>` : ''}
                </div>
              </article>

              <!-- Kuis Evaluasi Bab -->
              <section class="card card-pad">
                <div class="card-head">
                  <div>
                    <div class="eyebrow">Uji Pemahaman Bab ${ch.no}</div>
                    <h3 class="h-section c-ink mt-1">Latihan Soal Pilihan Ganda (A–E)</h3>
                  </div>
                  <span class="badge t-gold"><i data-lucide="zap"></i>+25 XP / jawaban benar</span>
                </div>
                <div data-chapter-quiz></div>
              </section>
            </div>

            <!-- Sidebar Kanan: Checklist Progres & Pintasan AI Tutor -->
            <div class="stack-5">
              <div class="card card-pad" data-ch-checklist-box>
                <div class="eyebrow">Target Tuntas Bab (≥ 80% = Tuntas)</div>
                <h3 class="h-card c-ink mt-1 mb-3">Checklist Penguasaan (4 Komponen)</h3>
                <ul class="checklist">
                  <li>
                    <span class="check-dot ${watchedCount >= chVideos.length && chVideos.length ? 'on' : ''}"><i data-lucide="check"></i></span>
                    <span>Video Materi 40% (${watchedCount}/${chVideos.length} · +20 XP/video)</span>
                  </li>
                  <li>
                    <span class="check-dot ${readPdfsCount >= totalChDocs ? 'on' : ''}"><i data-lucide="check"></i></span>
                    <span>Buku Paket &amp; Cheat Sheet 25% (${readPdfsCount}/${totalChDocs} · +15 XP)</span>
                  </li>
                  <li>
                    <span class="check-dot ${readDone ? 'on' : ''}"><i data-lucide="check"></i></span>
                    <span>Bacaan Artikel Materi 10% (${readDone ? 'Selesai' : 'Belum dibaca'})</span>
                  </li>
                  <li>
                    <span class="check-dot ${quizPassed ? 'on' : ''}"><i data-lucide="check"></i></span>
                    <span>Kuis Evaluasi Bab 25% (${st.quiz != null ? `${st.quiz}/${ch.quiz.length}` : 'Belum dikerjakan'})</span>
                  </li>
                </ul>
              </div>

              <div class="card card-pad t-violet">
                <div class="flex items-center gap-3">
                  <div class="ic-box solid"><i data-lucide="bot"></i></div>
                  <div>
                    <div class="fw-8 c-ink">Konteks Bab Tersinkron ke EkoTutor AI</div>
                    <div class="t-xs fw-6 c-muted">EkoTutor AI memuat judul, rumus &amp; sub-materi <b>${u.esc(ch.title)}</b> untuk membahas video maupun latihan soalmu.</div>
                  </div>
                </div>
                <button data-ask-tutor="Jelaskan konsep utama ${u.esc(ch.title)} (${u.esc(subtopics.join(', '))}) beserta 1 contoh soal latihan A–E" class="btn btn-tint btn-block mt-4">
                  <i data-lucide="message-circle"></i><span>Diskusikan &amp; Minta Kuis di EkoTutor AI</span>
                </button>
              </div>
            </div>
          </div>
        </div>`;

      u.icons(root);
      u.quiz(u.$('[data-chapter-quiz]', root), ch.quiz, {
        xpPer: 25,
        onAnswer(ok, _, btn) {
          if (ok) { store.addXP(25, btn); store.bump('quizDay'); }
        },
        onFinish(score, total) {
          store.markRead(ch.id);
          store.setQuiz(ch.id, score);
          if (score === total) {
            u.confetti(120);
            u.toast(`Bab "${ch.title}" dikuasai 100%!`, { type: 'success' });
          }
        },
      });
    };

    const renderTextbookCard = (tb) => {
      const done = isPdfDone(tb.id);
      const hasCheat = Boolean(tb.primaryChapterId);
      return `
        <div class="card card-pad card-hover tb-slice-card flex flex-col gap-3" style="${done ? 'border-color:#10B981' : ''}">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="badge ${tb.section === 'review_utbk' ? 't-indigo' : 'badge-solid'}">${u.esc(tb.badge)}</span>
            ${done
              ? '<span class="badge t-green"><i data-lucide="circle-check" class="ic-xs"></i>Sudah Dibaca</span>'
              : `<span class="badge badge-outline">${u.esc(tb.sizeLabel)}</span>`}
          </div>
          <div class="min-w-0">
            <div class="t-xs fw-8 c-tint">${u.esc(tb.bookPageRange)} · ${tb.pageCount} hlm · ${u.esc(tb.sizeLabel)}</div>
            <h4 class="h-card c-ink mt-1 tb-slice-title">${u.esc(tb.title)}</h4>
            <p class="t-xs fw-6 c-muted mt-1 tb-slice-sub">${u.esc(tb.subtitle)}</p>
          </div>
          <div class="tb-card-actions mt-auto pt-2">
            <button type="button" data-open-textbook="${tb.id}" class="btn btn-tint btn-sm tb-card-primary-btn">
              <i data-lucide="book-open" class="ic-xs"></i><span>Baca Bab Ini</span>
            </button>
            <div class="tb-card-sub-actions ${hasCheat ? 'is-duo' : 'is-single'}">
              <button type="button" data-dl-textbook="${tb.id}" class="btn btn-white btn-sm tb-card-sec-btn" title="Unduh ${u.esc(tb.fileName)}">
                <i data-lucide="download" class="ic-xs"></i><span>Unduh</span>
              </button>
              ${hasCheat ? `
                <button type="button" data-open-pdf="${tb.primaryChapterId}" data-pdf-type="cheatsheet" class="btn btn-white btn-sm tb-card-sec-btn" title="Buka Rangkuman Cheat Sheet">
                  <i data-lucide="zap" class="ic-xs"></i><span>Cheat Sheet</span>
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
        matchQuery(`${tb.badge} ${tb.title} ${tb.subtitle} ${tb.bookPageRange}`)
      );
      const visibleReviewSlices = reviewSlices.filter((tb) =>
        matchQuery(`${tb.badge} ${tb.title} ${tb.subtitle} ${tb.bookPageRange}`)
      );
      const visibleCheatSheets = gradeChapters.filter((ch) =>
        matchQuery(`${ch.title} ${ch.subtitle} ${(ch.tags || []).join(' ')}`)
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
                Semua (${allGradeTbs.length + gradeChapters.length})
              </button>
              <button type="button" data-pdf-filter="textbook" class="btn ${pdfTypeFilter === 'textbook' ? 'btn-tint' : 'btn-white'} btn-sm">
                <i data-lucide="book-open" class="ic-xs"></i><span>Buku Paket (${chapterSlices.length + reviewSlices.length})</span>
              </button>
              <button type="button" data-pdf-filter="cheatsheet" class="btn ${pdfTypeFilter === 'cheatsheet' ? 'btn-tint' : 'btn-white'} btn-sm">
                <i data-lucide="zap" class="ic-xs"></i><span>Cheat Sheet (${gradeChapters.length})</span>
              </button>
              <span class="badge t-green">${tbReadCount}/${allGradeTbs.length} PDF Dibaca</span>
            </div>
            <div class="search learn-search-box">
              <i data-lucide="search"></i>
              <input data-search-ch value="${u.esc(searchQ)}" class="input" placeholder="Cari bab buku paket / cheat sheet Kelas ${myGrade}…" />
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
                      <span class="badge badge-solid">BUKU PAKET RESMI · KELAS ${myGrade} (${gMeta.phase.toUpperCase()})</span>
                      <span class="badge t-indigo">${u.esc(officialBook.publisher)}</span>
                      ${bookIsRead ? '<span class="badge t-green"><i data-lucide="circle-check" class="ic-xs"></i>Sudah Dibaca</span>' : '<span class="badge t-gold">+15 XP</span>'}
                    </div>
                    <h2 class="h-section c-ink mt-2">${u.esc(officialBook.bookTitle)}</h2>
                    <p class="t-sm fw-7 c-muted mt-1">${u.esc(officialBook.title)}</p>
                    <div class="flex items-center flex-wrap gap-2 mt-2">
                      <span class="tag"><i data-lucide="calendar" class="ic-xs"></i>${u.esc(officialBook.edition)}</span>
                      <span class="tag"><i data-lucide="hash" class="ic-xs"></i>ISBN ${u.esc(officialBook.isbn)}</span>
                      <span class="tag"><i data-lucide="file-text" class="ic-xs"></i>${u.esc(officialBook.bookPageRange)} · ${officialBook.pageCount} hlm · ${u.esc(officialBook.sizeLabel)}</span>
                    </div>
                    ${myGrade === 10 ? `
                      <div class="tb-k10-note mt-3">
                        <i data-lucide="sparkles" class="ic-xs"></i>
                        <span><strong>${u.esc(officialBook.specialNote)}</strong> — Hanya mengambil Tema Ilmu Ekonomi tanpa Sejarah, Sosiologi &amp; Geografi sehingga sangat ringan dibuka.</span>
                      </div>` : ''}
                  </div>
                </div>
                <div class="flex flex-col sm-row gap-2 tb-banner-actions">
                  <button type="button" data-open-textbook="${officialBook.id}" class="btn btn-primary">
                    <i data-lucide="book-open"></i><span>Baca Buku Utuh</span>
                  </button>
                  <button type="button" data-dl-textbook="${officialBook.id}" class="btn btn-white">
                    <i data-lucide="download"></i><span>Unduh PDF Utuh (${u.esc(officialBook.sizeLabel)})</span>
                  </button>
                </div>
              </div>
            </div>` : ''}

          <!-- GRID POTONGAN PDF PER BAB -->
          ${showTextbooks ? `
            <div class="stack-3">
              <div class="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <div class="eyebrow">Potongan Ringan per Bab · Kelas ${myGrade}</div>
                  <h3 class="h-section c-ink mt-1">Buku Paket per Bab (PDF Resmi Kemendikbudristek)</h3>
                </div>
                <span class="t-xs fw-8 c-muted">${visibleChaptersSlices.length} file PDF bab siap baca langsung</span>
              </div>
              ${visibleChaptersSlices.length === 0 ? `
                <div class="card card-pad text-center">
                  <p class="fw-8 c-ink">Potongan buku "${u.esc(searchQ)}" tidak ditemukan di Kelas ${myGrade}.</p>
                </div>` : `
                <div class="cols-3 stagger">
                  ${visibleChaptersSlices.map(renderTextbookCard).join('')}
                </div>`}
            </div>` : ''}

          <!-- KHUSUS KELAS 12: LAMPIRAN REVIEW UTBK (BUKU KELAS XII 2022) -->
          ${showTextbooks && myGrade === 12 && visibleReviewSlices.length > 0 ? `
            <div class="stack-3 pt-2">
              <div class="card card-pad-sm" style="border-style:dashed;border-color:var(--indigo);background:var(--bg-soft)">
                <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
                  <div>
                    <div class="eyebrow" style="color:var(--indigo)">Pengayaan Persiapan SNBT / TKA</div>
                    <h3 class="h-card c-ink mt-1">Lampiran Review UTBK (Buku Kelas XII 2022)</h3>
                    <p class="t-xs fw-6 c-muted mt-1">Potongan bab Pembangunan Ekonomi &amp; APBN/APBD dari buku Kelas XII 2022 untuk pemantapan UTBK tanpa mengganggu urutan bab utama Akuntansi &amp; Ekonomi Internasional.</p>
                  </div>
                  <span class="badge t-indigo">${visibleReviewSlices.length} Lampiran PDF</span>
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
                  <div class="eyebrow">Rangkuman Kilat EkoPuncak · Kelas ${myGrade}</div>
                  <h3 class="h-section c-ink mt-1">Cheat Sheet Rumus &amp; Poin Inti per Bab</h3>
                </div>
                <span class="t-xs fw-8 c-muted">${visibleCheatSheets.length} Cheat Sheet siap cetak/unduh</span>
              </div>
              ${visibleCheatSheets.length === 0 ? `
                <div class="card card-pad text-center">
                  <p class="fw-8 c-ink">Cheat Sheet "${u.esc(searchQ)}" tidak ditemukan di Kelas ${myGrade}.</p>
                </div>` : `
                <div class="cols-3 stagger">
                  ${visibleCheatSheets.map((ch) => {
                    const csId = `${ch.id}-cheatsheet`;
                    const csDone = isPdfDone(csId);
                    const shortTitle = String(ch.title || '').replace(/^Bab\s+\d+\s*:\s*/i, '').trim();
                    return `
                      <div class="card card-pad card-hover flex flex-col gap-3" style="${csDone ? 'border-color:#10B981' : ''}">
                        <div class="flex items-center justify-between gap-2">
                          <span class="badge t-gold"><i data-lucide="zap" class="ic-xs"></i>Cheat Sheet · Bab ${ch.no}</span>
                          ${csDone ? '<span class="badge t-green">✓ Sudah Dibaca</span>' : '<span class="t-xs fw-8 c-muted">2 hlm · +15 XP</span>'}
                        </div>
                        <div>
                          <h4 class="h-card c-ink">${u.esc(shortTitle)}</h4>
                          <p class="t-xs fw-6 c-muted mt-1">${u.esc(lc(ch.subtitle))}</p>
                        </div>
                        <div class="flex items-center gap-2 mt-auto pt-2">
                          <button type="button" data-open-pdf="${ch.id}" data-pdf-type="cheatsheet" class="btn btn-tint btn-sm flex-1">
                            <i data-lucide="zap" class="ic-xs"></i><span>Baca Ringkasan</span>
                          </button>
                          <button type="button" data-dl-pdf="${ch.id}" data-pdf-type="cheatsheet" class="btn btn-white btn-sm">
                            <i data-lucide="download" class="ic-xs"></i><span>Unduh</span>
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
          c.subtitle.toLowerCase().includes(searchQ) ||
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
                <span class="learn-tab-lbl-desk">${u.esc(EK.t ? EK.t('learn.tabCurriculum') : 'Kurikulum & Video')} · ${u.esc(EK.t ? EK.t('common.gradeLabel', { grade: myGrade }) : `Kelas ${myGrade}`)}</span>
                <span class="learn-tab-lbl-mob" aria-hidden="true">Kurikulum &amp; Video</span>
              </button>
              <button type="button" data-tab="pdfs" class="t-gold ${tab === 'pdfs' ? 'active' : ''}">
                <i data-lucide="book-open"></i>
                <span class="learn-tab-lbl-desk">${u.esc(EK.t ? EK.t('learn.tabPdfs') : 'Buku Paket & Rangkuman')} (${tbTotal} PDF)</span>
                <span class="learn-tab-lbl-mob" aria-hidden="true">Buku Paket &amp; PDF</span>
              </button>
            </div>
            <div class="learn-top-badges flex items-center gap-2 flex-wrap">
              <span class="badge t-green">${tbReadTotal}/${tbTotal} PDF Dibaca</span>
              <span class="badge t-sky">${gradePct}% Tuntas</span>
            </div>
          </div>

          ${tab === 'curriculum' ? `
            <!-- ============ KURIKULUM & VIDEO KHUSUS 1 KELAS AKTIF ============ -->
            <section class="stack-4 ${u.gradeClass(myGrade)}">
              <div class="card card-pad" style="border-color:var(--c);border-bottom-width:5px;background:linear-gradient(180deg,var(--cs) 0%,var(--bg-card) 75%)">
                <div class="flex items-center justify-between flex-wrap gap-4">
                  <div class="flex items-start gap-3 min-w-0 flex-1">
                    <div class="ic-box solid"><i data-lucide="${gMeta.icon}"></i></div>
                    <div class="min-w-0">
                      <div class="flex items-center flex-wrap gap-2">
                        <span class="badge badge-solid">KELAS ${myGrade} · ${gMeta.phase.toUpperCase()}</span>
                        <span class="badge t-green">${watchedTotal}/${allGradeVideos.length} Video Selesai</span>
                        <span class="badge t-gold">${tbReadTotal}/${tbTotal} PDF Dibaca</span>
                        <span class="badge t-sky">${gradePct}% Tuntas</span>
                      </div>
                      <h2 class="h-section c-ink mt-2">${u.esc(t('learn.curriculumTitle', { grade: myGrade }))} — ${allGradeChapters.length} ${u.esc(t('common.chapterWord'))} &amp; ${allGradeVideos.length} ${u.esc(t('common.videos'))}</h2>
                      <p class="t-xs fw-7 c-muted mt-1">${u.esc(lc(gMeta.desc))}</p>
                    </div>
                  </div>
                  <div class="search learn-search-box">
                    <i data-lucide="search"></i>
                    <input data-search-ch value="${u.esc(searchQ)}" class="input" placeholder="Cari bab atau video Kelas ${myGrade}…" />
                  </div>
                </div>

                <!-- Filter Semua Bab vs Video Bookmark + Pintasan Buku Paket -->
                <div class="flex items-center flex-wrap gap-2 mt-4">
                  <button type="button" data-vfilter="all" class="btn ${videoListFilter === 'all' ? 'btn-tint' : 'btn-white'} btn-sm">
                    <i data-lucide="layers"></i><span>${allGradeChapters.length} ${u.esc(t('common.chapterWord'))} · ${allGradeVideos.length} ${u.esc(t('common.videos'))}</span>
                  </button>
                  <button type="button" data-vfilter="bookmarks" class="btn ${videoListFilter === 'bookmarks' ? 'btn-gold' : 'btn-white'} btn-sm">
                    <i data-lucide="bookmark"></i><span>Bookmark (${bookmarkedVideos.length})</span>
                  </button>
                  <button type="button" data-tab="pdfs" class="btn btn-white btn-sm">
                    <i data-lucide="book-open"></i><span>Buku Paket &amp; Rangkuman (${tbTotal} PDF)</span>
                  </button>
                </div>
              </div>

              ${videoListFilter === 'bookmarks' ? (
                bookmarkedVideos.length === 0 ? `
                  <div class="card card-pad text-center">
                    <p class="fw-8 c-ink">Belum ada video yang di-bookmark di Kelas ${myGrade}.</p>
                    <p class="t-xs fw-6 c-muted mt-1">Buka salah satu bab lalu klik tombol "Simpan Bookmark" pada video favoritmu agar mudah ditemukan kembali!</p>
                  </div>` : `
                  <div class="cols-3 stagger">
                    ${bookmarkedVideos.map((v) => {
                      const vDone = store.isVideoWatched && store.isVideoWatched(v.id);
                      const vNote = store.getVideoNote ? store.getVideoNote(v.id) : '';
                      return `
                        <div class="card card-pad card-hover flex flex-col gap-3">
                          <div class="flex items-center justify-between gap-2">
                            <span class="badge ${v.categoryTone}">${u.esc(v.categoryPill)}</span>
                            <span class="t-xs fw-8 ${vDone ? 'c-green' : 'c-muted'}">${u.esc(v.duration)} ${vDone ? '✓' : ''}</span>
                          </div>
                          <div>
                            <div class="t-xs fw-8 c-tint">${u.esc(v.chapterTitle)}</div>
                            <h4 class="h-card c-ink mt-1">${u.esc(v.title)}</h4>
                            <p class="t-xs fw-6 c-muted mt-1">${u.esc(v.channel)}${vNote ? ` · 📝 "${u.esc(vNote.slice(0, 60))}"` : ''}</p>
                          </div>
                          <div class="flex items-center gap-2 mt-auto pt-2">
                            <button type="button" data-open-ch="${v.chapterId}" data-vid-id="${v.id}" class="btn btn-tint btn-sm flex-1">
                              <i data-lucide="play-circle"></i><span>Putar Video</span>
                            </button>
                            <button type="button" data-bookmark-vid="${v.id}" class="btn btn-white btn-sm" title="Hapus Bookmark">
                              <i data-lucide="bookmark-x"></i>
                            </button>
                          </div>
                        </div>`;
                    }).join('')}
                  </div>`
              ) : (
                chapters.length === 0 ? `
                  <div class="card card-pad text-center">
                    <p class="fw-8 c-ink">Topik "${u.esc(searchQ)}" tidak ditemukan di Kurikulum Kelas ${myGrade}.</p>
                    <p class="t-xs fw-6 c-muted mt-1">Coba kata kunci lain sesuai materi Ekonomi Kelas ${myGrade}.</p>
                  </div>
                ` : `
                  <div class="cols-3 stagger">
                    ${chapters.map((ch) => {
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
                              <span class="badge badge-solid">${u.esc(ch.pos_label || `Pos ${ch.chapter_order || ch.no}`)} · KELAS ${ch.kelas}</span>
                              ${isMastered ? '<span class="badge t-green"><i data-lucide="circle-check"></i>Tuntas</span>' : `<span class="t-xs fw-8 c-tint">${pct}%</span>`}
                            </div>
                            <div class="flex items-start gap-3">
                              <div class="ic-box sm solid"><i data-lucide="${ch.icon}"></i></div>
                              <div class="min-w-0">
                                <h4 class="h-card c-ink">${u.esc(lc(ch.title))}</h4>
                                <p class="t-xs fw-6 c-muted mt-1">${u.esc(lc(ch.subtitle))}</p>
                              </div>
                            </div>

                            <!-- Ringkasan 3–4 Video Terkategori -->
                            <div class="well p-3 stack-1" style="font-size:11.5px">
                              ${chVids.slice(0, 3).map((v) => {
                                const w = store.isVideoWatched && store.isVideoWatched(v.id);
                                return `
                                  <div class="flex items-center justify-between gap-2">
                                    <span class="fw-7 c-ink truncate">${u.esc(locVidCat(v))}</span>
                                    <span class="badge ${w ? 't-green' : ''}">${u.esc(v.duration)} ${w ? '✓' : ''}</span>
                                  </div>`;
                              }).join('')}
                              ${chVids.length > 3 ? `<div class="t-xs fw-8 c-tint">+ ${chVids.length - 3} ${u.esc(t('learn.catHots'))}</div>` : ''}
                            </div>

                            <!-- Pintasan Buku Paket (PDF Bab) + Cheat Sheet -->
                            <div class="flex items-center gap-1 flex-wrap">
                              ${mappedTb ? `
                                <button type="button" data-open-textbook="${mappedTb.id}" class="btn ${tbDone ? 'btn-tint' : 'btn-white'} btn-sm" style="padding:5px 9px;font-size:11px" title="${u.esc(mappedTb.title)} (${u.esc(mappedTb.bookPageRange)})">
                                  <i data-lucide="book-open" class="ic-xs"></i><span>Buku Paket (PDF Bab)${tbDone ? ' ✓' : ''}</span>
                                </button>` : ''}
                              <button type="button" data-open-pdf="${ch.id}" data-pdf-type="cheatsheet" class="btn btn-white btn-sm" style="padding:5px 9px;font-size:11px">
                                <i data-lucide="zap" class="ic-xs"></i><span>Cheat Sheet</span>
                              </button>
                            </div>

                            <div class="chapter-meta mt-auto pt-2">
                              <span><i data-lucide="youtube"></i>${doneV}/${chVids.length} ${u.esc(t('common.videos'))}</span>
                              <span><i data-lucide="list-checks"></i>${st.quiz != null ? `${st.quiz}/${ch.quiz.length}` : `${ch.quiz.length}`}</span>
                              <span><i data-lucide="book-open"></i>${mappedTb ? u.esc(mappedTb.bookPageRange) : 'PDF'}</span>
                            </div>
                            <div class="prog sm"><span style="width:${pct}%"></span></div>
                            <div class="flex items-center gap-2 pt-1">
                              <button data-open-ch="${ch.id}" class="btn btn-tint btn-sm flex-1">
                                <i data-lucide="play-circle"></i><span>${u.esc(t('learn.openMaterialVideos', { count: chVids.length }))}</span>
                              </button>
                            </div>
                          </div>
                        </div>`;
                    }).join('')}
                  </div>`
              )}
            </section>
          ` : renderPdfLibraryTab(myGrade, gMeta)}
        </div>`;

      u.icons(root);
      if (EK.i18n && typeof EK.i18n.applyDom === 'function') {
        EK.i18n.applyDom(root);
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
            <div class="eyebrow">Penguasaan Bab</div>
            <div class="fw-8 t-sm c-ink mt-1">${readDone ? '✓ Materi dibaca' : '○ Materi belum selesai'}</div>
            <div class="fw-7 t-xs c-muted mt-1">Video: <b>${watchedCount}/${chVideos.length} ditonton</b></div>
            <div class="fw-7 t-xs c-muted mt-1">Buku &amp; Rangkuman: <b>${readPdfsCount}/${totalChDocs} dibaca</b></div>
            <div class="fw-7 t-xs c-muted mt-1">Kuis: <b>${st.quiz != null ? `${st.quiz}/${ch.quiz.length}` : 'Belum dikerjakan'}</b></div>
          </div>`;
      }
      const checkEl = u.$('[data-ch-checklist-box]', root);
      if (checkEl) {
        checkEl.innerHTML = `
          <div class="eyebrow">Target Tuntas Bab (≥ 80% = Tuntas)</div>
          <h3 class="h-card c-ink mt-1 mb-3">Checklist Penguasaan (4 Komponen)</h3>
          <ul class="checklist">
            <li>
              <span class="check-dot ${watchedCount >= chVideos.length && chVideos.length ? 'on' : ''}"><i data-lucide="check"></i></span>
              <span>Video Materi 40% (${watchedCount}/${chVideos.length} · +20 XP/video)</span>
            </li>
            <li>
              <span class="check-dot ${readPdfsCount >= totalChDocs ? 'on' : ''}"><i data-lucide="check"></i></span>
              <span>Buku Paket &amp; Cheat Sheet 25% (${readPdfsCount}/${totalChDocs} · +15 XP)</span>
            </li>
            <li>
              <span class="check-dot ${readDone ? 'on' : ''}"><i data-lucide="check"></i></span>
              <span>Bacaan Artikel Materi 10% (${readDone ? 'Selesai' : 'Belum dibaca'})</span>
            </li>
            <li>
              <span class="check-dot ${quizPassed ? 'on' : ''}"><i data-lucide="check"></i></span>
              <span>Kuis Evaluasi Bab 25% (${st.quiz != null ? `${st.quiz}/${ch.quiz.length}` : 'Belum dikerjakan'})</span>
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

    const unsubGrade = store.on('grade', () => {
      openChapterId = null;
      activeVideoId = null;
      searchQ = '';
      render();
    });

    return () => {
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('eko:progress-updated', onProgressUpdated);
      }
      unsubGrade();
    };
  };
})();
