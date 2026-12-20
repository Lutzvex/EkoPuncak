// Teacher portal dashboard & class analytics (#teacher-dashboard)
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.views = EK.views || {};

(function () {
  const EK = window.EK;

  EK.views.teacherDashboard = function renderTeacherDashboard(root) {
    const u = EK.u;
    const store = EK.store;
    const ts = EK.teacherService;
    const S = store.get();
    const user = S.user || {};

    let activeMainTab = 'overview'; // 'overview' | 'question-bank'
    let selectedClassId = 'all';
    let classes = [];
    let allStudents = [];
    let studentsByClass = new Map();
    let assignments = [];
    let submissions = [];
    let schoolOverview = null;
    let loading = true;
    let disposed = false;

    // Teacher HOTS question bank & answer key tab state
    const tbState = {
      grade: 'all', // 'all' | '10' | '11' | '12'
      chapter: 'all',
      source: 'all', // 'all' | 'buku_paket' | 'arsip_internet' | 'adaptif_ai'
      format: 'all', // 'all' | 'pg' | 'matrix_tf' | 'table' | 'visual'
      difficulty: 'all', // 'all' | 'LOTS' | 'MOTS' | 'HOTS'
      search: '',
      page: 1,
      pageSize: 15,
      expandedSolIds: new Set(),
      allSolOpen: false,
    };

    const getTeacherUnifiedPool = () => {
      const mEngine = EK.mountainQuestionEngine || (EK.utils && EK.utils.mountainQuestionEngine);
      const qSchema = EK.questionSchema || (EK.utils && EK.utils.questionSchema);
      const all = [];
      const seen = new Set();
      [10, 11, 12].forEach((g) => {
        let items = [];
        if (mEngine && typeof mEngine.buildUnifiedGradePool === 'function') {
          items = mEngine.buildUnifiedGradePool(g);
        } else if (EK.data && EK.data.hotsBank && typeof EK.data.hotsBank.getCuratedPoolByGrade === 'function') {
          items = EK.data.hotsBank
            .getCuratedPoolByGrade(g)
            .map((raw) => (qSchema ? qSchema.normalizeQuestion(raw, { grade: g }) : raw))
            .filter(Boolean);
        }
        items.forEach((it) => {
          if (!it || !it.id || seen.has(it.id)) return;
          seen.add(it.id);
          all.push(it);
        });
      });
      return all;
    };

    const classifyTeacherFormat = (q) => {
      if (q.questionType === 'matrix_tf' || q.question_type === 'true_false_table') return 'matrix_tf';
      const mediaList = !q.media ? [] : (Array.isArray(q.media) ? q.media : [q.media]);
      const types = new Set(mediaList.map((m) => m && m.type).filter(Boolean));
      if (types.has('chart_line') || types.has('chart_bar') || types.has('curve_supply_demand') || types.has('diagram_flow') || types.has('image')) {
        return 'visual';
      }
      if (types.has('table')) return 'table';
      return 'pg';
    };

    const renderTeacherQuestionBankHtml = (allPool) => {
      const qRenderer = EK.questionRenderer || (EK.utils && EK.utils.questionRenderer);
      const qSchema = EK.questionSchema || (EK.utils && EK.utils.questionSchema);

      const gradeScoped = tbState.grade === 'all'
        ? allPool
        : allPool.filter((q) => String(q.grade) === String(tbState.grade));

      /* Daftar bab unik berdasarkan filter kelas */
      let chapterOptions = [];
      if (tbState.grade !== 'all' && qSchema && qSchema.CURRICULUM_CHAPTERS && qSchema.CURRICULUM_CHAPTERS[Number(tbState.grade)]) {
        chapterOptions = qSchema.CURRICULUM_CHAPTERS[Number(tbState.grade)].slice();
      } else {
        chapterOptions = Array.from(new Set(gradeScoped.map((q) => q.chapter).filter(Boolean)));
      }
      if (tbState.chapter !== 'all' && !chapterOptions.includes(tbState.chapter)) {
        tbState.chapter = 'all';
      }

      /* Ringkasan distribusi sumber Bank Soal (pada cakupan kelas aktif) */
      const distTotal = gradeScoped.length || 1;
      const cntBook = gradeScoped.filter((q) => q.sourceType === 'buku_paket').length;
      const cntArc = gradeScoped.filter((q) => q.sourceType === 'arsip_internet').length;
      const cntAi = gradeScoped.filter((q) => q.sourceType === 'adaptif_ai').length;
      const pctBook = Math.round((cntBook / distTotal) * 100);
      const pctArc = Math.round((cntArc / distTotal) * 100);
      const pctAi = Math.round((cntAi / distTotal) * 100);

      /* Terapkan 6 filter guru */
      const searchQ = String(tbState.search || '').trim().toLowerCase();
      const filtered = gradeScoped.filter((q) => {
        if (tbState.chapter !== 'all' && q.chapter !== tbState.chapter) return false;
        if (tbState.source !== 'all' && q.sourceType !== tbState.source) return false;
        if (tbState.difficulty !== 'all' && q.difficultyTier !== tbState.difficulty) return false;
        if (tbState.format !== 'all') {
          const fmt = classifyTeacherFormat(q);
          if (tbState.format === 'pg' && q.questionType !== 'pg') return false;
          if (tbState.format === 'matrix_tf' && fmt !== 'matrix_tf') return false;
          if (tbState.format === 'table' && fmt !== 'table') return false;
          if (tbState.format === 'visual' && fmt !== 'visual') return false;
        }
        if (searchQ) {
          const hay = [
            q.prompt,
            q.chapter,
            q.sourceLabel,
            Array.isArray(q.options) ? q.options.join(' ') : '',
            Array.isArray(q.statements) ? q.statements.map((s) => s.text).join(' ') : '',
            Array.isArray(q.solution) ? q.solution.join(' ') : q.solution,
          ].join(' ').toLowerCase();
          if (!hay.includes(searchQ)) return false;
        }
        return true;
      });

      const totalPages = Math.max(1, Math.ceil(filtered.length / tbState.pageSize));
      if (tbState.page > totalPages) tbState.page = totalPages;
      const startOffset = (tbState.page - 1) * tbState.pageSize;
      const pageItems = filtered.slice(startOffset, startOffset + tbState.pageSize);

      const cardsHtml = pageItems.length && qRenderer && typeof qRenderer.renderGoExpertQuestionCard === 'function'
        ? pageItems.map((q, idx) => {
            const globalNo = startOffset + idx + 1;
            const isOpen = tbState.allSolOpen || tbState.expandedSolIds.has(q.id);
            return qRenderer.renderGoExpertQuestionCard(q, {
              mode: 'teacher_key',
              number: globalNo,
              total: filtered.length,
              solutionExpanded: isOpen,
              toggleAttr: 'data-tp-qb-toggle-sol',
              toggleValue: q.id,
            });
          }).join('')
        : `<div class="card p-5 text-center c-muted fw-7 t-sm">Tidak ada soal yang cocok dengan kombinasi filter ini. Coba ubah kata kunci atau reset filter.</div>`;

      return `
        <section class="tp-qb-shell stack-4" data-teacher-question-bank>
          <!-- Ringkasan Distribusi Sumber Bank Soal untuk Pemantauan Guru -->
          <div class="card p-5 stack-3">
            <div class="flex items-center justify-between flex-wrap gap-2">
              <div>
                <div class="t-xs fw-9 c-emerald uppercase">MONITORING KOMPOSISI BANK SOAL</div>
                <h3 class="h-card c-ink mt-1">Distribusi Sumber Bank Soal ${tbState.grade === 'all' ? '(Kelas 10, 11 & 12)' : `(Kelas ${tbState.grade})`}</h3>
              </div>
              <span class="badge badge-indigo tabular">${gradeScoped.length} Soal Terkurasi</span>
            </div>

            <div class="tp-qb-dist-grid">
              <div class="tp-qb-dist-card is-book">
                <div class="flex items-center justify-between">
                  <span class="t-xs fw-8">Buku Paket</span>
                  <strong class="tabular">${cntBook} (${pctBook}%)</strong>
                </div>
                <div class="tp-qb-dist-bar"><span style="width:${pctBook}%"></span></div>
              </div>
              <div class="tp-qb-dist-card is-archive">
                <div class="flex items-center justify-between">
                  <span class="t-xs fw-8">Arsip Internet</span>
                  <strong class="tabular">${cntArc} (${pctArc}%)</strong>
                </div>
                <div class="tp-qb-dist-bar"><span style="width:${pctArc}%"></span></div>
              </div>
              <div class="tp-qb-dist-card is-ai">
                <div class="flex items-center justify-between">
                  <span class="t-xs fw-8">Adaptif AI</span>
                  <strong class="tabular">${cntAi} (${pctAi}%)</strong>
                </div>
                <div class="tp-qb-dist-bar"><span style="width:${pctAi}%"></span></div>
              </div>
            </div>
          </div>

          <!-- 6 Filter Lengkap Khusus Guru -->
          <div class="card p-4 stack-3">
            <div class="tp-qb-filter-grid">
              <div>
                <label class="label" for="tpQbGrade">Kelas</label>
                <select id="tpQbGrade" class="input tp-qb-select">
                  <option value="all" ${tbState.grade === 'all' ? 'selected' : ''}>Semua Kelas (10–12)</option>
                  <option value="10" ${tbState.grade === '10' ? 'selected' : ''}>${u.esc((EK.t ? EK.t('common.gradeLabel', { grade: 10 }) : 'Kelas 10'))} (${u.esc(EK.i18n && EK.i18n.localizePhase ? EK.i18n.localizePhase(10) : 'Fase E')})</option>
                  <option value="11" ${tbState.grade === '11' ? 'selected' : ''}>${u.esc((EK.t ? EK.t('common.gradeLabel', { grade: 11 }) : 'Kelas 11'))} (${u.esc(EK.i18n && EK.i18n.localizePhase ? EK.i18n.localizePhase(11) : 'Fase F1')})</option>
                  <option value="12" ${tbState.grade === '12' ? 'selected' : ''}>${u.esc((EK.t ? EK.t('common.gradeLabel', { grade: 12 }) : 'Kelas 12'))} (${u.esc(EK.i18n && EK.i18n.localizePhase ? EK.i18n.localizePhase(12) : 'Fase F2')})</option>
                </select>
              </div>
              <div>
                <label class="label" for="tpQbChapter">Bab Kurikulum</label>
                <select id="tpQbChapter" class="input tp-qb-select">
                  <option value="all" ${tbState.chapter === 'all' ? 'selected' : ''}>Semua Bab</option>
                  ${chapterOptions.map((ch) => `<option value="${u.esc(ch)}" ${tbState.chapter === ch ? 'selected' : ''}>${u.esc(ch)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="label" for="tpQbSource">Sumber Soal</label>
                <select id="tpQbSource" class="input tp-qb-select">
                  <option value="all" ${tbState.source === 'all' ? 'selected' : ''}>Semua Sumber</option>
                  <option value="buku_paket" ${tbState.source === 'buku_paket' ? 'selected' : ''}>Buku Paket</option>
                  <option value="arsip_internet" ${tbState.source === 'arsip_internet' ? 'selected' : ''}>Arsip Internet</option>
                  <option value="adaptif_ai" ${tbState.source === 'adaptif_ai' ? 'selected' : ''}>Adaptif AI</option>
                </select>
              </div>
              <div>
                <label class="label" for="tpQbFormat">Format &amp; Media</label>
                <select id="tpQbFormat" class="input tp-qb-select">
                  <option value="all" ${tbState.format === 'all' ? 'selected' : ''}>Semua Format</option>
                  <option value="pg" ${tbState.format === 'pg' ? 'selected' : ''}>Pilihan Ganda (A–E)</option>
                  <option value="matrix_tf" ${tbState.format === 'matrix_tf' ? 'selected' : ''}>Matriks Benar / Salah</option>
                  <option value="table" ${tbState.format === 'table' ? 'selected' : ''}>Bermedia Tabel</option>
                  <option value="visual" ${tbState.format === 'visual' ? 'selected' : ''}>Grafik, Diagram &amp; Gambar</option>
                </select>
              </div>
              <div>
                <label class="label" for="tpQbDiff">Tingkat Kesulitan</label>
                <select id="tpQbDiff" class="input tp-qb-select">
                  <option value="all" ${tbState.difficulty === 'all' ? 'selected' : ''}>Semua Kesulitan</option>
                  <option value="LOTS" ${tbState.difficulty === 'LOTS' ? 'selected' : ''}>LOTS (1–2 ★ Dasar)</option>
                  <option value="MOTS" ${tbState.difficulty === 'MOTS' ? 'selected' : ''}>MOTS (3 ★ Menengah)</option>
                  <option value="HOTS" ${tbState.difficulty === 'HOTS' ? 'selected' : ''}>HOTS (4–5 ★ Tinggi)</option>
                </select>
              </div>
              <div>
                <label class="label" for="tpQbSearch">Cari Kata Kunci</label>
                <div class="flex gap-2">
                  <input id="tpQbSearch" type="search" class="input tp-qb-select flex-1" placeholder="Cari topik, rumus, akun..." value="${u.esc(tbState.search)}" />
                  <button type="button" id="tpQbSearchBtn" class="btn btn-secondary btn-sm" title="Terapkan pencarian"><i data-lucide="search" class="ic-xs"></i></button>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-between flex-wrap gap-2 pt-2" style="border-top:1px solid var(--border-color,#E2E8F0)">
              <div class="t-xs fw-8 c-muted">
                Menampilkan <b class="c-ink">${pageItems.length}</b> dari <b class="c-ink">${filtered.length}</b> soal (Halaman ${tbState.page}/${totalPages}) — Mode Kunci Guru Langsung
              </div>
              <div class="flex items-center gap-2 flex-wrap">
                <button type="button" class="btn btn-secondary btn-xs" id="tpQbToggleAllSol">
                  <i data-lucide="${tbState.allSolOpen ? 'eye-off' : 'eye'}" class="ic-xs"></i>
                  <span>${tbState.allSolOpen ? 'Tutup Semua Solusi' : 'Buka Semua Solusi'}</span>
                </button>
                <button type="button" class="btn btn-white btn-xs" id="tpQbResetFilter">Reset Filter</button>
              </div>
            </div>
          </div>

          <!-- Daftar Soal Kunci & Pembahasan Guru (ala GO Expert) -->
          <div class="stack-4">${cardsHtml}</div>

          ${
            totalPages > 1
              ? `<div class="flex items-center justify-center gap-3 pt-2">
                   <button type="button" class="btn btn-white btn-sm" id="tpQbPrevPage" ${tbState.page <= 1 ? 'disabled' : ''}>← Sebelumnya</button>
                   <span class="t-xs fw-8 c-muted tabular">Halaman ${tbState.page} dari ${totalPages}</span>
                   <button type="button" class="btn btn-white btn-sm" id="tpQbNextPage" ${tbState.page >= totalPages ? 'disabled' : ''}>Berikutnya →</button>
                 </div>`
              : ''
          }
        </section>`;
    };

    const renderEmblem = (xp) => {
      if (EK.leagueEmblem && typeof EK.leagueEmblem.render === 'function') {
        const tier = u.getLeagueForXP ? u.getLeagueForXP(xp) : { id: 'bronze' };
        return EK.leagueEmblem.render(tier.id || 'bronze', { size: 22, showGlow: false });
      }
      return '';
    };

    const paint = () => {
      if (disposed || (root.dataset.routeKey && root.dataset.routeKey !== 'teacher-dashboard')) return;
      const visibleStudents =
        selectedClassId === 'all'
          ? allStudents
          : (studentsByClass.get(selectedClassId) || []);
      const visibleAssignments =
        selectedClassId === 'all'
          ? assignments
          : assignments.filter((a) => a.class_id === selectedClassId);
      const selectedClassObj = classes.find((c) => c.id === selectedClassId) || classes[0] || null;

      // Hitung KPI
      const uniqueIds = new Set(visibleStudents.map((s) => s.student_id));
      const totalStudents = uniqueIds.size;
      const schoolCounts = schoolOverview?.counts || { total: 0, grade10: 0, grade11: 0, grade12: 0 };
      const activeClassesCount = classes.length;
      const avgMastery = visibleStudents.length
        ? Math.round(visibleStudents.reduce((acc, s) => acc + (Number(s.masteryPct) || 0), 0) / visibleStudents.length)
        : 0;
      const activeAssignmentsCount = visibleAssignments.filter((a) => a.is_published !== false).length;

      // Peta Kelemahan Bab
      const weak = ts.computeWeakChaptersHeatmap(visibleStudents, selectedClassObj?.grade || 11);

      // Aktivitas Terbaru (gabungan pengumpulan tugas + aktivitas progres terakhir)
      const studentNameMap = new Map(allStudents.map((s) => [s.student_id, s]));
      const assignTitleMap = new Map(assignments.map((a) => [a.id, a]));
      const feed = [];

      submissions.slice(0, 12).forEach((sub) => {
        const st = studentNameMap.get(sub.student_id);
        const asg = assignTitleMap.get(sub.assignment_id);
        if (!asg) return;
        if (selectedClassId !== 'all' && asg.class_id !== selectedClassId) return;
        const kktp = Number(asg.kktp_score ?? 80);
        const passed = Number(sub.score) >= kktp;
        feed.push({
          ts: Date.parse(sub.submitted_at || '') || 0,
          icon: 'clipboard-check',
          tone: passed ? 'emerald' : 'rose',
          title: `${st?.full_name || 'Siswa'} mengumpulkan "${asg.title}"`,
          meta: `Skor ${Math.round(Number(sub.score) || 0)} (${passed ? 'Tuntas' : 'Remedial'}) · ${sub.correct_count}/${sub.total_questions} benar`,
        });
      });

      visibleStudents
        .filter((s) => s.mountainsConquered > 0 || s.xp > 0)
        .slice(0, 8)
        .forEach((st) => {
          feed.push({
            ts: Date.parse(st.updated_at || '') || 0,
            icon: 'mountain',
            tone: 'indigo',
            title: `${st.full_name} - ${st.mountainsConquered}/${(EK.mountainsExpedition && EK.mountainsExpedition.TOTAL_MOUNTAINS) || 57} Gunung Tuntas`,
            meta: `${u.num(st.xp, 0)} XP · Streak ${st.streak} hari · Penguasaan ${st.masteryPct}%`,
          });
        });

      feed.sort((a, b) => b.ts - a.ts);

      root.innerHTML = `
        <div class="tp-shell stack-5">
          ${ts && typeof ts.renderPendingVerificationBannerHtml === 'function' ? ts.renderPendingVerificationBannerHtml(store.get().user || user) : ''}

          <!-- Hero Header Portal Guru -->
          <section class="tp-hero-card">
            <div class="tp-hero-left">
              <div class="tp-hero-av" id="tpHeroAvatarBtn" role="button" tabindex="0" title="Ubah Avatar Guru">
                ${EK.teacherAvatar ? EK.teacherAvatar.render(store.get().user || user, 64, { showBadge: true }) : ''}
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <div class="tp-eyebrow">PORTAL GURU EKOPUNCAK · ${u.esc((store.get().user || user).subjectFocus || 'Ekonomi SMA')}</div>
                  ${ts && typeof ts.renderVerificationBadgeHtml === 'function' ? ts.renderVerificationBadgeHtml(store.get().user || user, { onDark: true, compact: true }) : ''}
                </div>
                <h2 class="tp-hero-title" data-no-translate="true">Selamat datang, ${u.esc((store.get().user || user).name || 'Guru Ekonomi')}</h2>
                <div class="tp-hero-sub">
                  <span data-no-translate="true">${u.esc((store.get().user || user).schoolName || (store.get().user || user).school || 'SMA Indonesia')}</span>
                  ${(store.get().user || user).nip ? ` · <span>NIP ${u.esc(ts.formatNip ? ts.formatNip((store.get().user || user).nip) : (store.get().user || user).nip)}</span>` : ''}
                  ${(store.get().user || user).nuptk ? ` · <span>NUPTK ${u.esc(ts.formatNuptk((store.get().user || user).nuptk))}</span>` : ''}
                </div>
              </div>
            </div>
            <div class="tp-hero-actions">
              <button type="button" class="btn btn-white btn-sm" data-open-guide aria-label="${u.esc(EK.t ? EK.t('guide.teacherTitle') : 'Panduan Pendidik')}"><i data-lucide="help-circle" class="ic-xs"></i> ${u.esc(EK.t ? EK.t('guide.btnShort') : 'Panduan')}</button>
              <button type="button" class="btn btn-white btn-sm" data-tp-switch-tab="question-bank"><i data-lucide="book-open-check" class="ic-xs"></i> Bank Soal &amp; Kunci</button>
              <a href="#teacher-classes" class="btn btn-white btn-sm"><i data-lucide="plus" class="ic-xs"></i> Buat Kelas</a>
              <a href="#teacher-assignments" class="btn btn-white btn-sm"><i data-lucide="file-plus-2" class="ic-xs"></i> Buat Tugas</a>
              <a href="#teacher-grades" class="btn btn-white btn-sm"><i data-lucide="download" class="ic-xs"></i> Ekspor Nilai</a>
            </div>
          </section>

          <!-- Kartu Mulai Cepat Pendidik (ditahan sampai syncWithCloud + metadata + kelas selesai dimuat agar 0 flicker) -->
          <div id="teacherOnboardingSlot"></div>

          <!-- Sub-Tab Portal Guru: Ringkasan Kelas | Bank Soal & Kunci (Khusus Guru) -->
          ${(() => {
            const teacherPool = getTeacherUnifiedPool();
            return `
              <div class="tp-subtab-bar" role="tablist" aria-label="Menu Portal Guru">
                <button type="button" class="tp-subtab-btn ${activeMainTab === 'overview' ? 'active' : ''}" data-tp-switch-tab="overview" role="tab" aria-selected="${activeMainTab === 'overview'}">
                  <i data-lucide="layout-dashboard" class="ic-xs"></i>
                  <span>Ringkasan Kelas</span>
                </button>
                <button type="button" class="tp-subtab-btn ${activeMainTab === 'question-bank' ? 'active' : ''}" data-tp-switch-tab="question-bank" role="tab" aria-selected="${activeMainTab === 'question-bank'}">
                  <i data-lucide="book-open-check" class="ic-xs"></i>
                  <span>Bank Soal &amp; Kunci</span>
                  <span class="tp-subtab-cnt tabular">${teacherPool.length}</span>
                </button>
              </div>
              ${activeMainTab === 'question-bank' ? renderTeacherQuestionBankHtml(teacherPool) : ''}
            `;
          })()}

          ${activeMainTab === 'overview' ? `
          <!-- Filter Kelas & Analitik Progres Siswa -->
          <div id="tpDashAnalyticsAnchor" class="flex items-center justify-between gap-3 flex-wrap tob-analytics-anchor">
            <div>
              <h3 class="h-section c-ink">Ringkasan Akademik Kelas</h3>
              <p class="t-xs fw-6 c-muted">Pantau keterlibatan, peta kelemahan bab, dan hasil tugas siswa secara real-time.</p>
            </div>
            <div class="flex items-center gap-2">
              <select id="tpDashClassFilter" class="input" style="min-width:200px;height:38px;padding:6px 12px;font-size:13px">
                <option value="all" ${selectedClassId === 'all' ? 'selected' : ''}>Semua Kelas (${classes.length})</option>
                ${classes
                  .map(
                    (c) =>
                      `<option value="${u.esc(c.id)}" ${selectedClassId === c.id ? 'selected' : ''}>${u.esc(c.name)} (Kelas ${c.grade} · ${u.esc(c.join_code)})</option>`
                  )
                  .join('')}
              </select>
              <button type="button" id="tpDashRefreshBtn" class="btn btn-secondary btn-sm">
                <i data-lucide="refresh-cw" class="ic-xs"></i> Segarkan
              </button>
            </div>
          </div>

          <!-- 4 Kartu KPI Utama -->
          <section class="tp-kpi-grid">
            <div class="tp-kpi-card">
              <div class="tp-kpi-top">
                <span class="tp-kpi-label">Siswa Satu Sekolah</span>
                <span class="tp-kpi-ico emerald"><i data-lucide="users" class="ic-sm"></i></span>
              </div>
              <div class="tp-kpi-val tabular">${loading ? '…' : schoolCounts.total}</div>
              <div class="tp-kpi-hint">Kls 10: ${schoolCounts.grade10} · Kls 11: ${schoolCounts.grade11} · Kls 12: ${schoolCounts.grade12}</div>
            </div>
            <div class="tp-kpi-card">
              <div class="tp-kpi-top">
                <span class="tp-kpi-label">Kelas &amp; Siswa Rombel</span>
                <span class="tp-kpi-ico blue"><i data-lucide="school" class="ic-sm"></i></span>
              </div>
              <div class="tp-kpi-val tabular">${loading ? '…' : `${activeClassesCount} Kelas`}</div>
              <div class="tp-kpi-hint">${loading ? 'Memuat rombel…' : `${totalStudents} siswa di rombel (kode 6 digit)`}</div>
            </div>
            <div class="tp-kpi-card">
              <div class="tp-kpi-top">
                <span class="tp-kpi-label">Rata-Rata Penguasaan Kelas</span>
                <span class="tp-kpi-ico amber"><i data-lucide="bar-chart-3" class="ic-sm"></i></span>
              </div>
              <div class="tp-kpi-val tabular">${loading ? '…' : `${avgMastery}%`}</div>
              <div class="tp-kpi-hint">Persentase bab tuntas ≥ 80%</div>
            </div>
            <div class="tp-kpi-card">
              <div class="tp-kpi-top">
                <span class="tp-kpi-label">Tugas &amp; Kuis Aktif</span>
                <span class="tp-kpi-ico violet"><i data-lucide="clipboard-list" class="ic-sm"></i></span>
              </div>
              <div class="tp-kpi-val tabular">${loading ? '…' : activeAssignmentsCount}</div>
              <div class="tp-kpi-hint">${submissions.length} pengumpulan tercatat</div>
            </div>
          </section>

          <!-- Panel Pantau Progres Siswa Satu Sekolah (Otomatis Kls 10, 11, 12) -->
          <section id="tpDashSchoolStudentsSlot"></section>

          <!-- Grid 2 Kolom: Peta Kelemahan Bab + Aktivitas Terbaru Siswa -->
          <section class="tp-main-grid">
            <div class="card p-5 stack-4">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <h3 class="h-card c-ink flex items-center gap-2">
                    <i data-lucide="flame" class="ic-sm c-rose"></i>
                    Peta Kelemahan Bab (Heatmap Topik Sulit)
                  </h3>
                  <p class="t-xs fw-6 c-muted mt-1">
                    ${
                      weak.hasData
                        ? 'Agregasi otomatis persentase jawaban keliru siswa — prioritas materi yang perlu diulang di kelas.'
                        : 'Belum ada riwayat kesalahan kuis siswa. Berikut daftar bab target yang akan dipantau otomatis.'
                    }
                  </p>
                </div>
                <span class="badge ${weak.hasData ? 'badge-rose' : 'badge-emerald'}">
                  ${weak.hasData ? 'Perlu Review' : 'Siap Pantau'}
                </span>
              </div>

              <div class="stack-3">
                ${weak.items
                  .map((item) => {
                    const tone = item.errorRate >= 50 ? '#DC2626' : item.errorRate >= 25 ? '#D97706' : '#059669';
                    const bgSoft = item.errorRate >= 50 ? '#FEF2F2' : item.errorRate >= 25 ? '#FFFBEB' : '#ECFDF5';
                    return `
                      <div class="tp-heat-row">
                        <div class="flex items-center justify-between gap-2 mb-1">
                          <span class="t-sm fw-8 c-ink truncate">${u.esc(item.title)}</span>
                          <span class="tp-heat-pill" style="background:${bgSoft};color:${tone}">
                            ${item.total > 0 ? `${item.errorRate}% salah (${item.wrong}/${item.total})` : 'Belum ada data'}
                          </span>
                        </div>
                        <div class="tp-heat-track">
                          <div class="tp-heat-fill" style="width:${Math.max(item.total > 0 ? 8 : 4, item.errorRate)}%;background:${tone}"></div>
                        </div>
                      </div>`;
                  })
                  .join('')}
              </div>
            </div>

            <div class="card p-5 stack-4">
              <div class="flex items-center justify-between gap-2">
                <div>
                  <h3 class="h-card c-ink">Aktivitas Terbaru Siswa</h3>
                  <p class="t-xs fw-6 c-muted mt-1">Pos gunung yang ditaklukkan &amp; pengumpulan tugas terbaru.</p>
                </div>
                <a href="#teacher-classes" class="t-xs fw-8 c-emerald">Lihat Semua →</a>
              </div>

              ${
                !feed.length
                  ? `<div class="tp-empty-mini">
                       <i data-lucide="compass" class="ic-md c-emerald"></i>
                       <div class="fw-8 t-sm c-ink mt-2">Belum Ada Aktivitas Siswa</div>
                       <p class="t-xs fw-6 c-muted mt-1">Buat kelas terlebih dahulu lalu bagikan kode 6 digit kepada siswa agar progres mereka langsung tampil di sini.</p>
                       <a href="#teacher-classes" class="btn btn-primary btn-sm mt-3">Kelola Kelas &amp; Kode Gabung</a>
                     </div>`
                  : `<div class="stack-2">
                      ${feed
                        .slice(0, 7)
                        .map(
                          (f) => `
                            <div class="tp-feed-item">
                              <span class="tp-feed-ico ${f.tone}"><i data-lucide="${f.icon}" class="ic-xs"></i></span>
                              <div class="min-w-0 flex-1">
                                <div class="t-sm fw-8 c-ink truncate">${u.esc(f.title)}</div>
                                <div class="t-xs fw-6 c-muted">${u.esc(f.meta)}</div>
                              </div>
                            </div>`
                        )
                        .join('')}
                    </div>`
              }
            </div>
          </section>

          <!-- Sorotan Peringkat Kelas -->
          ${
            visibleStudents.length > 0
              ? `<section class="card p-5 stack-3">
                   <div class="flex items-center justify-between gap-2">
                     <h3 class="h-card c-ink">Sorotan Progres Siswa Teraktif</h3>
                     <a href="#teacher-grades" class="btn btn-secondary btn-xs">Buka Rekap Nilai →</a>
                   </div>
                   <div class="tp-student-mini-grid">
                     ${visibleStudents
                       .slice(0, 6)
                       .map(
                         (st) => `
                           <div class="tp-student-mini-card">
                             <div class="flex items-center gap-2 min-w-0">
                               ${u.renderUserAvatar({ name: st.full_name, avatarInitials: st.avatar_initials, avatarUrl: st.avatar_url, avatarConfig: st.avatar_config }, 36)}
                               <div class="min-w-0 flex-1">
                                 <div class="t-sm fw-8 c-ink truncate" data-no-translate="true">${u.esc(st.full_name)}</div>
                                 <div class="t-xs fw-7 c-muted flex items-center gap-1">${renderEmblem(st.xp)} <span>${u.num(st.xp, 0)} XP · ${st.mountainsConquered}/${(EK.mountainsExpedition && EK.mountainsExpedition.TOTAL_MOUNTAINS) || 57} Gunung</span></div>
                               </div>
                             </div>
                           </div>`
                       )
                       .join('')}
                   </div>
                 </section>`
              : ''
          }
          ` : ''}
        </div>`;

      u.$$('[data-tp-switch-tab]', root).forEach((btn) =>
        btn.addEventListener('click', () => {
          const nextTab = btn.getAttribute('data-tp-switch-tab') || 'overview';
          if (activeMainTab !== nextTab) {
            activeMainTab = nextTab;
            paint();
          }
        })
      );

      if (activeMainTab === 'question-bank') {
        u.$('#tpQbGrade', root)?.addEventListener('change', (e) => {
          tbState.grade = e.target.value || 'all';
          tbState.chapter = 'all';
          tbState.page = 1;
          paint();
        });
        u.$('#tpQbChapter', root)?.addEventListener('change', (e) => {
          tbState.chapter = e.target.value || 'all';
          tbState.page = 1;
          paint();
        });
        u.$('#tpQbSource', root)?.addEventListener('change', (e) => {
          tbState.source = e.target.value || 'all';
          tbState.page = 1;
          paint();
        });
        u.$('#tpQbFormat', root)?.addEventListener('change', (e) => {
          tbState.format = e.target.value || 'all';
          tbState.page = 1;
          paint();
        });
        u.$('#tpQbDiff', root)?.addEventListener('change', (e) => {
          tbState.difficulty = e.target.value || 'all';
          tbState.page = 1;
          paint();
        });
        const applySearch = () => {
          const el = u.$('#tpQbSearch', root);
          tbState.search = el ? el.value : '';
          tbState.page = 1;
          paint();
        };
        u.$('#tpQbSearchBtn', root)?.addEventListener('click', applySearch);
        u.$('#tpQbSearch', root)?.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            applySearch();
          }
        });
        u.$('#tpQbToggleAllSol', root)?.addEventListener('click', () => {
          tbState.allSolOpen = !tbState.allSolOpen;
          if (!tbState.allSolOpen) tbState.expandedSolIds.clear();
          paint();
        });
        u.$('#tpQbResetFilter', root)?.addEventListener('click', () => {
          tbState.grade = 'all';
          tbState.chapter = 'all';
          tbState.source = 'all';
          tbState.format = 'all';
          tbState.difficulty = 'all';
          tbState.search = '';
          tbState.page = 1;
          paint();
        });
        u.$$('[data-tp-qb-toggle-sol]', root).forEach((btn) =>
          btn.addEventListener('click', () => {
            const qId = btn.getAttribute('data-tp-qb-toggle-sol') || '';
            if (!qId) return;
            if (tbState.allSolOpen) {
              tbState.allSolOpen = false;
              tbState.expandedSolIds.clear();
            } else if (tbState.expandedSolIds.has(qId)) {
              tbState.expandedSolIds.delete(qId);
            } else {
              tbState.expandedSolIds.add(qId);
            }
            paint();
          })
        );
        u.$('#tpQbPrevPage', root)?.addEventListener('click', () => {
          if (tbState.page > 1) {
            tbState.page -= 1;
            paint();
          }
        });
        u.$('#tpQbNextPage', root)?.addEventListener('click', () => {
          tbState.page += 1;
          paint();
        });
      }

      u.$('#tpHeroAvatarBtn', root)?.addEventListener('click', () => {
        if (EK.teacherAvatar) EK.teacherAvatar.openModal({ user: store.get().user || user, onUpdated: () => paint() });
      });
      u.$('[data-open-guide]', root)?.addEventListener('click', () => {
        if (EK.onboarding && typeof EK.onboarding.openGuideModal === 'function') {
          EK.onboarding.openGuideModal();
        }
      });
      u.$('#tpDashClassFilter', root)?.addEventListener('change', (e) => {
        selectedClassId = e.target.value || 'all';
        if (EK.onboarding && typeof EK.onboarding.completeTeacherStep === 'function') {
          EK.onboarding.completeTeacherStep('view_analytics');
        }
        paint();
      });
      u.$('#tpDashRefreshBtn', root)?.addEventListener('click', () => loadData());
      const tobSlot = u.$('#teacherOnboardingSlot', root);
      if (tobSlot && EK.onboarding && typeof EK.onboarding.renderTeacherQuickstartCard === 'function') {
        EK.onboarding.renderTeacherQuickstartCard(tobSlot);
      }
      const schoolSlot = u.$('#tpDashSchoolStudentsSlot', root);
      if (schoolSlot && ts && typeof ts.mountSchoolStudentsPanel === 'function') {
        const curUser = store.get().user || user;
        ts.mountSchoolStudentsPanel(schoolSlot, {
          preloaded: schoolOverview,
          schoolName: curUser.schoolName || curUser.school || '',
          onRefresh: () => loadData(),
        });
      }
      u.icons(root);
    };

    const loadData = async () => {
      loading = true;
      paint();
      try {
        const [clsList, schoolRes, asgList] = await Promise.all([
          ts.listTeacherClasses(user.id),
          typeof ts.getSchoolStudentsOverview === 'function' ? ts.getSchoolStudentsOverview(null) : Promise.resolve(null),
          ts.listClassAssignments({ teacherId: user.id }),
        ]);
        classes = clsList || [];
        schoolOverview = schoolRes;
        assignments = asgList || [];

        studentsByClass = new Map();
        const studentMap = new Map();
        const rosterArrays = await Promise.all(classes.map((c) => ts.getClassStudentsWithProgress(c.id)));
        classes.forEach((c, idx) => {
          const list = rosterArrays[idx] || [];
          studentsByClass.set(c.id, list);
          list.forEach((st) => {
            if (!studentMap.has(st.student_id)) studentMap.set(st.student_id, st);
          });
        });
        allStudents = Array.from(studentMap.values());
        submissions = await ts.listAssignmentSubmissions(assignments.map((a) => a.id));
      } catch (e) {
        console.warn('[TeacherDashboard] load error:', e);
      } finally {
        loading = false;
        if (EK.onboarding && typeof EK.onboarding.syncTeacherContext === 'function') {
          EK.onboarding.syncTeacherContext({ classes, assignments, submissions });
        }
        paint();
      }
    };

    loadData();
    return () => {
      disposed = true;
    };
  };
})();
