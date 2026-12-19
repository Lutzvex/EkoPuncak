// Teacher portal assignments & quiz builder (#teacher-assignments)
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.views = EK.views || {};

(function () {
  const EK = window.EK;

  function toLocalDateTimeInput(isoStr) {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  EK.views.teacherAssignments = function renderTeacherAssignments(root) {
    const u = EK.u;
    const store = EK.store;
    const ts = EK.teacherService;
    const eg = EK.examGuard;
    const user = store.get().user || {};

    if (eg && typeof eg.ensureStyles === 'function') eg.ensureStyles();

    let classes = [];
    let assignments = [];
    let submissions = [];
    let wizardOpen = false;
    let editingAssignmentId = null;
    let wizardSourceTab = 'hots'; // 'hots' | 'custom'
    let saving = false;
    let disposed = false;

    /* State Form Tugas */
    let formTitle = '';
    let formDesc = '';
    let formClassId = '';
    let formDueAt = '';
    let formDuration = 45;
    let formKktp = 80;

    /* State Konfigurasi Mode Ujian Aman (default mati untuk kompatibilitas mundur PR biasa) */
    let egEnabled = false;
    let egMaxViolations = 3;
    let egLockAction = 'lock'; // 'lock' | 'auto_submit'
    let egRequireApp = false;
    let egShuffleQuestions = false;
    let egShuffleOptions = false;

    /* State Picker Bank Soal HOTS */
    let filterGrade = 11;
    let filterDiff = 'all';
    let filterSource = 'all';
    let filterSearch = '';
    const selectedHotsIds = new Set();

    /* State Soal Mandiri Guru */
    let customQuestions = [];
    let cqType = 'mcq'; // 'mcq' | 'true_false_table'
    let cqText = '';
    let cqImageUrl = '';
    let cqOpts = ['', '', '', '', ''];
    let cqAnswerIdx = 0;
    let cqStatements = [
      { text: '', is_true: true },
      { text: '', is_true: false },
      { text: '', is_true: true },
    ];
    let cqExp = '';

    const getHotsCatalog = (grade) => {
      const g = Number(grade) || 11;
      const out = [];
      const seen = new Set();
      const pushQ = (q, keyOverride) => {
        if (!q || typeof q !== 'object') return;
        const stableId = String(keyOverride || (q.subchapter_code && q.question_index ? `${q.subchapter_code}::${q.question_index}` : (q.id || '')));
        if (!stableId || seen.has(stableId)) return;
        seen.add(stableId);
        out.push({
          ...q,
          id: stableId,
          question_text: q.question_text || q.prompt || q.q || '',
          subchapter_title: q.subchapter_title || q.subchapterTitle || q.subchapter_code || '',
          source_type: q.source_type || (q.sourceType === 'textbook' ? 'textbook' : q.sourceType === 'internet_archive' ? 'internet' : 'ai'),
        });
      };

      const merger = EK.core && EK.core.hotsMerger;
      if (merger && typeof merger.buildMergedTryoutPool === 'function') {
        try {
          ['textbook', 'internet_archive', 'ai_generated'].forEach((src) => {
            const pool = merger.buildMergedTryoutPool(g, { count: 25, sourceFilter: src, difficultyFilter: 'all' }) || [];
            pool.forEach((item) => {
              const sc = item.subchapterCode || item.subchapter_code || '';
              const qi = item.questionIndex || item.question_index || '';
              pushQ(item, sc && qi ? `${sc}::${qi}` : item.id);
            });
          });
        } catch (e) {}
      }

      const tbList = Array.isArray(EK.data && EK.data.hotsTextbookQuestions) ? EK.data.hotsTextbookQuestions : [];
      tbList.filter((q) => Number(q.grade) === g).forEach((q) => pushQ({ ...q, source_type: 'textbook' }, q.id));
      const netList = Array.isArray(EK.data && EK.data.hotsInternetQuestions) ? EK.data.hotsInternetQuestions : [];
      netList.filter((q) => Number(q.grade) === g).forEach((q) => pushQ({ ...q, source_type: 'internet' }, q.id));

      return out;
    };

    const getFilteredHots = () => {
      const all = getHotsCatalog(filterGrade);
      const q = filterSearch.trim().toLowerCase();
      return all.filter((item) => {
        if (filterDiff !== 'all' && String(item.difficulty || '').toLowerCase() !== filterDiff) return false;
        if (filterSource !== 'all') {
          const st = String(item.source_type || 'ai').toLowerCase();
          if (filterSource === 'textbook' && st !== 'textbook') return false;
          if (filterSource === 'internet' && st !== 'internet') return false;
          if (filterSource === 'ai' && st !== 'ai' && st !== 'parametric') return false;
        }
        if (q) {
          const hay = `${item.question_text || ''} ${item.subchapter_title || ''} ${item.chapter_code || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    };

    const resetWizard = () => {
      editingAssignmentId = null;
      formTitle = '';
      formDesc = '';
      formClassId = classes[0]?.id || '';
      formDueAt = '';
      formDuration = 45;
      formKktp = 80;
      egEnabled = false;
      egMaxViolations = 3;
      egLockAction = 'lock';
      egRequireApp = false;
      egShuffleQuestions = false;
      egShuffleOptions = false;
      selectedHotsIds.clear();
      customQuestions = [];
      cqType = 'mcq';
      cqText = '';
      cqImageUrl = '';
      cqOpts = ['', '', '', '', ''];
      cqAnswerIdx = 0;
      cqStatements = [
        { text: '', is_true: true },
        { text: '', is_true: false },
        { text: '', is_true: true },
      ];
      cqExp = '';
    };

    const openEditWizard = (asg) => {
      if (!asg) return;
      editingAssignmentId = asg.id;
      formTitle = asg.title || '';
      formDesc = asg.description || '';
      formClassId = asg.class_id || classes[0]?.id || '';
      formDueAt = toLocalDateTimeInput(asg.due_at);
      formDuration = Number(asg.duration_minutes) > 0 ? Number(asg.duration_minutes) : 45;
      formKktp = Number(asg.kktp_score ?? 80);

      const cfg = eg ? eg.normalizeConfig(asg) : {
        enabled: Boolean(asg.exam_guard_enabled),
        maxViolations: Number(asg.exam_guard_max_violations) || 3,
        lockAction: asg.exam_guard_lock_action === 'auto_submit' ? 'auto_submit' : 'lock',
        requireApp: Boolean(asg.exam_guard_require_app),
        shuffleQuestions: Boolean(asg.exam_guard_shuffle_questions),
        shuffleOptions: Boolean(asg.exam_guard_shuffle_options),
      };
      egEnabled = cfg.enabled;
      egMaxViolations = cfg.maxViolations;
      egLockAction = cfg.lockAction;
      egRequireApp = cfg.requireApp;
      egShuffleQuestions = cfg.shuffleQuestions;
      egShuffleOptions = cfg.shuffleOptions;

      selectedHotsIds.clear();
      (Array.isArray(asg.question_ids) ? asg.question_ids : []).forEach((id) => {
        if (id) selectedHotsIds.add(String(id));
      });
      customQuestions = Array.isArray(asg.custom_questions)
        ? asg.custom_questions.map((cq) => ({ ...cq }))
        : [];
      const targetClass = classes.find((c) => c.id === formClassId);
      if (targetClass) filterGrade = Number(targetClass.grade) || 11;
      wizardSourceTab = customQuestions.length > 0 && selectedHotsIds.size === 0 ? 'custom' : 'hots';
      wizardOpen = true;
      paint();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const paint = () => {
      if (disposed || (root.dataset.routeKey && root.dataset.routeKey !== 'teacher-assignments')) return;
      const classMap = new Map(classes.map((c) => [c.id, c]));
      const filteredHots = wizardOpen && wizardSourceTab === 'hots' ? getFilteredHots().slice(0, 40) : [];
      const totalSelectedQ = selectedHotsIds.size + customQuestions.length;
      const durationInvalid = egEnabled && (!Number.isFinite(Number(formDuration)) || Number(formDuration) <= 0);

      root.innerHTML = `
        <div class="tp-shell stack-5">
          <div class="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h2 class="h-section c-ink">Tugas &amp; Ujian Kuis</h2>
              <p class="t-xs fw-6 c-muted">Pilih soal dari Bank Soal HOTS EkoPuncak atau susun soal mandiri lengkap dengan KKTP, timer, dan Mode Ujian Aman.</p>
            </div>
            <button type="button" id="tpToggleWizardBtn" class="btn ${wizardOpen ? 'btn-secondary' : 'btn-primary'} btn-sm">
              <i data-lucide="${wizardOpen ? 'x' : 'plus'}" class="ic-xs"></i> ${wizardOpen ? 'Tutup Form Tugas' : 'Buat Tugas / Kuis Baru'}
            </button>
          </div>

          ${
            wizardOpen
              ? `<section class="card p-5 stack-4">
                   <div class="flex items-center justify-between gap-2 flex-wrap">
                     <h3 class="h-card c-ink">${editingAssignmentId ? 'Edit Tugas &amp; Ujian' : 'Wizard Pembuatan Tugas &amp; Ujian'}</h3>
                     ${editingAssignmentId ? '<span class="eg-badge is-app">Sedang Mengedit Tugas</span>' : ''}
                   </div>

                   <div class="grid-2 gap-3">
                     <div>
                       <label class="auth-label" for="tpAsgTitle">Judul Tugas / Ulangan</label>
                       <input id="tpAsgTitle" class="input" type="text" value="${u.esc(formTitle)}" placeholder="Contoh: UH 2 Kebijakan Moneter dan Inflasi" />
                     </div>
                     <div>
                       <label class="auth-label" for="tpAsgClass">Target Kelas</label>
                       <select id="tpAsgClass" class="input">
                         ${
                           classes.length
                             ? classes
                                 .map(
                                   (c) =>
                                     `<option value="${u.esc(c.id)}" ${formClassId === c.id ? 'selected' : ''}>${u.esc(c.name)} (Kelas ${c.grade})</option>`
                                 )
                                 .join('')
                             : '<option value="">Buat kelas terlebih dahulu di menu Kelola Kelas</option>'
                         }
                       </select>
                     </div>
                   </div>

                   <div>
                     <label class="auth-label" for="tpAsgDesc">Instruksi Singkat untuk Siswa (Opsional)</label>
                     <input id="tpAsgDesc" class="input" type="text" value="${u.esc(formDesc)}" placeholder="Kerjakan secara mandiri sebelum batas waktu." />
                   </div>

                   <div class="grid-3 gap-3">
                     <div>
                       <label class="auth-label" for="tpAsgDue">Tenggat Waktu (Deadline)</label>
                       <input id="tpAsgDue" class="input" type="datetime-local" value="${u.esc(formDueAt)}" />
                     </div>
                     <div>
                       <label class="auth-label" for="tpAsgDuration">Batas Durasi (Menit) ${egEnabled ? '<span class="c-red">*</span>' : ''}</label>
                       <input id="tpAsgDuration" class="input" type="number" min="1" max="360" value="${formDuration}" aria-invalid="${durationInvalid ? 'true' : 'false'}" />
                       ${durationInvalid ? '<div class="t-xs fw-7 c-red mt-1">Batas durasi wajib diisi lebih dari 0 menit saat Mode Ujian Aman aktif.</div>' : ''}
                     </div>
                     <div>
                       <label class="auth-label" for="tpAsgKktp">Batas Tuntas / KKTP</label>
                       <input id="tpAsgKktp" class="input" type="number" min="0" max="100" value="${formKktp}" />
                     </div>
                   </div>

                   <!-- Panel Mode Ujian Aman (Anti-Curang ala GO Expert) -->
                   <div class="eg-config-card ${egEnabled ? 'is-enabled' : ''}" id="tpExamGuardPanel">
                     <div class="eg-config-head">
                       <div class="flex items-start gap-3 min-w-0 flex-1">
                         <span class="ico-box ${egEnabled ? 'emerald' : 'slate'}"><i data-lucide="shield-check" class="ic-sm"></i></span>
                         <div class="min-w-0">
                           <div class="fw-8 t-sm c-ink">Mode Ujian Aman (Anti-Curang)</div>
                           <div class="t-xs fw-6 c-muted">Sembunyikan soal otomatis saat siswa pindah tab, minimize, atau keluar layar penuh dengan timer berbasis jam server.</div>
                         </div>
                       </div>
                       <label class="eg-switch-label" for="tpEgEnabled">
                         <input id="tpEgEnabled" class="eg-switch-input" type="checkbox" ${egEnabled ? 'checked' : ''} />
                         <span class="t-xs fw-8 ${egEnabled ? 'c-emerald' : 'c-muted'}">${egEnabled ? 'Aktif' : 'Nonaktif'}</span>
                       </label>
                     </div>

                     ${
                       egEnabled
                         ? `<div class="eg-config-body">
                              <div class="stack-2">
                                <div class="t-xs fw-8 c-ink">Batas Toleransi Keluar Layar</div>
                                <div class="eg-choice-grid" role="radiogroup" aria-label="Batas toleransi keluar layar">
                                  ${[
                                    { v: 1, title: 'Ketat (1x keluar)', sub: 'Pelanggaran pertama langsung ditindak.' },
                                    { v: 3, title: 'Standar GO (3x keluar)', sub: '2x peringatan, keluar ke-3 ditindak.' },
                                    { v: 5, title: 'Longgar (5x keluar)', sub: 'Toleransi lebih longgar untuk perangkat sensitif.' },
                                  ]
                                    .map(
                                      (opt) => `
                                        <button
                                          type="button"
                                          class="eg-choice-btn ${egMaxViolations === opt.v ? 'is-selected' : ''}"
                                          role="radio"
                                          aria-checked="${egMaxViolations === opt.v ? 'true' : 'false'}"
                                          data-eg-max="${opt.v}"
                                        >
                                          <span class="eg-choice-title">${opt.title}</span>
                                          <span class="eg-choice-sub">${opt.sub}</span>
                                        </button>`
                                    )
                                    .join('')}
                                </div>
                              </div>

                              <div class="stack-2">
                                <div class="t-xs fw-8 c-ink">Tindakan Saat Batas Tercapai</div>
                                <div class="eg-choice-grid cols-2" role="radiogroup" aria-label="Tindakan saat batas pelanggaran tercapai">
                                  <button
                                    type="button"
                                    class="eg-choice-btn ${egLockAction === 'lock' ? 'is-selected' : ''}"
                                    role="radio"
                                    aria-checked="${egLockAction === 'lock' ? 'true' : 'false'}"
                                    data-eg-action="lock"
                                  >
                                    <span class="eg-choice-title">Kunci Ujian (Tunggu Izin Guru)</span>
                                    <span class="eg-choice-sub">Siswa tertahan di layar terkunci hingga guru menekan Buka Kunci di menu Rekap Nilai.</span>
                                  </button>
                                  <button
                                    type="button"
                                    class="eg-choice-btn ${egLockAction === 'auto_submit' ? 'is-selected' : ''}"
                                    role="radio"
                                    aria-checked="${egLockAction === 'auto_submit' ? 'true' : 'false'}"
                                    data-eg-action="auto_submit"
                                  >
                                    <span class="eg-choice-title">Kumpulkan Otomatis (Auto-Submit)</span>
                                    <span class="eg-choice-sub">Jawaban sementara langsung dinilai dan dikirim permanen ke rekap nilai.</span>
                                  </button>
                                </div>
                              </div>

                              <div class="stack-2">
                                <div class="eg-toggle-row">
                                  <div class="min-w-0">
                                    <label class="fw-8 t-xs c-ink block" for="tpEgRequireApp">Wajib Aplikasi EkoPuncak (Android / Desktop)</label>
                                    <div class="t-xs fw-6 c-muted">Siswa di browser Web akan diarahkan untuk mengerjakan lewat aplikasi resmi EkoPuncak.</div>
                                  </div>
                                  <input id="tpEgRequireApp" class="eg-switch-input" type="checkbox" ${egRequireApp ? 'checked' : ''} />
                                </div>

                                ${
                                  egRequireApp
                                    ? `<div class="eg-note-box">
                                         <i data-lucide="smartphone" class="ic-sm shrink-0"></i>
                                         <span>Blokir tangkapan layar (screenshot) dan rekam layar tingkat sistem operasi hanya bekerja penuh di aplikasi EkoPuncak Android dan Desktop. Opsi ini tidak membatasi guru saat membuat atau mengedit tugas di Web.</span>
                                       </div>`
                                    : ''
                                }

                                <div class="grid-2 gap-2">
                                  <div class="eg-toggle-row">
                                    <div class="min-w-0">
                                      <label class="fw-8 t-xs c-ink block" for="tpEgShuffleQ">Acak Urutan Soal</label>
                                      <div class="t-xs fw-6 c-muted">Urutan unik dan konsisten per siswa.</div>
                                    </div>
                                    <input id="tpEgShuffleQ" class="eg-switch-input" type="checkbox" ${egShuffleQuestions ? 'checked' : ''} />
                                  </div>

                                  <div class="eg-toggle-row">
                                    <div class="min-w-0">
                                      <label class="fw-8 t-xs c-ink block" for="tpEgShuffleOpt">Acak Opsi Jawaban</label>
                                      <div class="t-xs fw-6 c-muted">Pemetaan kunci otomatis akurat; kolom Benar/Salah tetap.</div>
                                    </div>
                                    <input id="tpEgShuffleOpt" class="eg-switch-input" type="checkbox" ${egShuffleOptions ? 'checked' : ''} />
                                  </div>
                                </div>
                              </div>
                            </div>`
                         : ''
                     }
                   </div>

                   <!-- Switch 2 Mode Sumber Soal -->
                   <div class="tp-seg-bar">
                     <button type="button" class="tp-seg-btn ${wizardSourceTab === 'hots' ? 'active' : ''}" data-src-tab="hots">
                       <i data-lucide="library" class="ic-xs"></i> Ambil dari Bank Soal HOTS (${selectedHotsIds.size} dipilih)
                     </button>
                     <button type="button" class="tp-seg-btn ${wizardSourceTab === 'custom' ? 'active' : ''}" data-src-tab="custom">
                       <i data-lucide="pen-tool" class="ic-xs"></i> Tambah Soal Mandiri Guru (${customQuestions.length} dibuat)
                     </button>
                   </div>

                   ${
                     wizardSourceTab === 'hots'
                       ? `<div class="stack-3">
                            <div class="tp-filter-strip">
                              <select id="tpHotsGrade" class="input" aria-label="Filter kelas bank soal" style="width:130px;height:36px;padding:4px 10px;font-size:12.5px">
                                <option value="10" ${filterGrade === 10 ? 'selected' : ''}>${u.esc(EK.t ? EK.t('common.gradeLabel', { grade: 10 }) : 'Kelas 10')}</option>
                                <option value="11" ${filterGrade === 11 ? 'selected' : ''}>${u.esc(EK.t ? EK.t('common.gradeLabel', { grade: 11 }) : 'Kelas 11')}</option>
                                <option value="12" ${filterGrade === 12 ? 'selected' : ''}>${u.esc(EK.t ? EK.t('common.gradeLabel', { grade: 12 }) : 'Kelas 12')}</option>
                              </select>
                              <select id="tpHotsDiff" class="input" aria-label="Filter tingkat kesulitan" style="width:140px;height:36px;padding:4px 10px;font-size:12.5px">
                                <option value="all" ${filterDiff === 'all' ? 'selected' : ''}>Semua Tingkat</option>
                                <option value="standar" ${filterDiff === 'standar' ? 'selected' : ''}>Standar</option>
                                <option value="menengah" ${filterDiff === 'menengah' ? 'selected' : ''}>Menengah</option>
                                <option value="ekstrem" ${filterDiff === 'ekstrem' ? 'selected' : ''}>Ekstrem</option>
                              </select>
                              <select id="tpHotsSource" class="input" aria-label="Filter sumber soal" style="width:165px;height:36px;padding:4px 10px;font-size:12.5px">
                                <option value="all" ${filterSource === 'all' ? 'selected' : ''}>Semua 3 Sumber</option>
                                <option value="textbook" ${filterSource === 'textbook' ? 'selected' : ''}>Buku Paket Resmi</option>
                                <option value="internet" ${filterSource === 'internet' ? 'selected' : ''}>Arsip Internet</option>
                                <option value="ai" ${filterSource === 'ai' ? 'selected' : ''}>Soal AI</option>
                              </select>
                              <input id="tpHotsSearch" class="input flex-1" aria-label="Cari kata kunci soal" style="min-width:160px;height:36px;padding:4px 10px;font-size:12.5px" type="text" value="${u.esc(filterSearch)}" placeholder="Cari bab atau kata kunci soal..." />
                            </div>

                            <div class="tp-hots-pick-list">
                              ${
                                !filteredHots.length
                                  ? '<div class="t-xs fw-7 c-muted p-4 text-center">Tidak ada soal HOTS yang cocok dengan filter ini.</div>'
                                  : filteredHots
                                      .map((q) => {
                                        const checked = selectedHotsIds.has(String(q.id));
                                        const srcTag =
                                          q.source_type === 'textbook'
                                            ? 'Buku Paket'
                                            : q.source_type === 'internet'
                                              ? 'Arsip Internet'
                                              : 'Soal AI';
                                        return `
                                          <label class="tp-hots-pick-item ${checked ? 'checked' : ''}">
                                            <input type="checkbox" data-pick-hots="${u.esc(q.id)}" ${checked ? 'checked' : ''} />
                                            <div class="min-w-0 flex-1">
                                              <div class="flex items-center gap-2 flex-wrap mb-1">
                                                <span class="tp-chip-soft">${u.esc(srcTag)}</span>
                                                <span class="tp-chip-soft">${u.esc(q.difficulty || 'menengah')}</span>
                                                <span class="tp-chip-soft">${u.esc(q.question_type || 'mcq')}</span>
                                                <span class="t-xs fw-7 c-muted truncate">${u.esc(String(q.subchapter_title || q.chapter_code || '').replace(/^UTBK\./i, 'TKA.'))}</span>
                                              </div>
                                              <div class="t-xs fw-7 c-ink" style="line-height:1.45">${u.esc(String(q.question_text || '').slice(0, 200))}</div>
                                            </div>
                                          </label>`;
                                      })
                                      .join('')
                              }
                            </div>
                          </div>`
                       : `<div class="stack-3">
                            <div class="tp-custom-q-box stack-3">
                              <div class="flex items-center justify-between gap-2 flex-wrap">
                                <div class="fw-8 t-sm c-ink">Tambah Soal Mandiri Baru</div>
                                <div class="flex gap-2">
                                  <button type="button" class="btn btn-xs ${cqType === 'mcq' ? 'btn-primary' : 'btn-secondary'}" data-cq-type="mcq">Pilihan Ganda (A-E)</button>
                                  <button type="button" class="btn btn-xs ${cqType === 'true_false_table' ? 'btn-primary' : 'btn-secondary'}" data-cq-type="true_false_table">Tabel Benar / Salah</button>
                                </div>
                              </div>

                              <div>
                                <label class="auth-label" for="tpCqText">Teks Pertanyaan / Stimulus</label>
                                <textarea id="tpCqText" class="input" rows="2" style="height:auto;padding:10px" placeholder="Tulis pertanyaan HOTS Ekonomi di sini...">${u.esc(cqText)}</textarea>
                              </div>

                              <div>
                                <label class="auth-label" for="tpCqImgUrl">Lampiran Gambar Soal (URL atau Unggah File Opsional)</label>
                                <div class="flex gap-2 flex-wrap">
                                  <input id="tpCqImgUrl" class="input flex-1" type="text" value="${u.esc(cqImageUrl)}" placeholder="https://... (opsional)" />
                                  <input id="tpCqImgFile" type="file" accept="image/jpeg,image/png,image/webp" style="display:none" />
                                  <button type="button" id="tpCqImgUploadBtn" class="btn btn-secondary btn-sm">Unggah Gambar</button>
                                </div>
                              </div>

                              ${
                                cqType === 'mcq'
                                  ? `<div class="stack-2">
                                       <div class="t-xs fw-8 c-muted">Opsi Jawaban (A-E) &amp; Kunci Jawaban</div>
                                       ${['A', 'B', 'C', 'D', 'E']
                                         .map(
                                           (ltr, i) => `
                                             <div class="flex items-center gap-2">
                                               <input type="radio" name="tpCqKey" value="${i}" aria-label="Pilih ${ltr} sebagai kunci jawaban" ${cqAnswerIdx === i ? 'checked' : ''} />
                                               <span class="fw-8 t-xs c-emerald" style="width:18px">${ltr}.</span>
                                               <input class="input flex-1" style="height:36px;font-size:13px" data-cq-opt="${i}" value="${u.esc(cqOpts[i] || '')}" placeholder="Isi opsi ${ltr}..." />
                                             </div>`
                                         )
                                         .join('')}
                                     </div>`
                                  : `<div class="stack-2">
                                       <div class="t-xs fw-8 c-muted">Daftar Pernyataan Tabel Benar / Salah</div>
                                       ${cqStatements
                                         .map(
                                           (st, idx) => `
                                             <div class="flex items-center gap-2 flex-wrap">
                                               <input class="input flex-1" style="height:36px;font-size:13px;min-width:160px" data-cq-st-txt="${idx}" value="${u.esc(st.text)}" placeholder="Pernyataan ${idx + 1}..." />
                                               <select class="input" aria-label="Kunci pernyataan ${idx + 1}" style="width:110px;height:36px;padding:4px 8px;font-size:12.5px" data-cq-st-val="${idx}">
                                                 <option value="true" ${st.is_true ? 'selected' : ''}>Benar</option>
                                                 <option value="false" ${!st.is_true ? 'selected' : ''}>Salah</option>
                                               </select>
                                             </div>`
                                         )
                                         .join('')}
                                     </div>`
                              }

                              <div>
                                <label class="auth-label" for="tpCqExp">Pembahasan Singkat</label>
                                <input id="tpCqExp" class="input" type="text" value="${u.esc(cqExp)}" placeholder="Jelaskan konsep atau rumus singkat di balik kunci jawaban..." />
                              </div>

                              <div class="flex justify-end">
                                <button type="button" id="tpAddCustomQBtn" class="btn btn-indigo btn-sm">+ Tambahkan ke Daftar Soal</button>
                              </div>
                            </div>

                            ${
                              customQuestions.length
                                ? `<div class="stack-2">
                                     <div class="fw-8 t-xs c-emerald">Soal Mandiri Terpasang (${customQuestions.length})</div>
                                     ${customQuestions
                                       .map(
                                         (cq, idx) => `
                                           <div class="flex items-center justify-between gap-2 p-3 rounded-xl" style="background:var(--surface-soft,#F8FAFC);border:1px solid var(--border,#E2E8F0)">
                                             <div class="min-w-0 flex-1">
                                               <span class="tp-chip-soft">${cq.question_type === 'true_false_table' ? 'Tabel Benar/Salah' : 'Pilihan Ganda A-E'}</span>
                                               <div class="t-xs fw-7 c-ink mt-1 truncate">${idx + 1}. ${u.esc(cq.question_text)}</div>
                                             </div>
                                             <button type="button" class="btn btn-xs" style="color:#DC2626" data-del-cq="${idx}">Hapus</button>
                                           </div>`
                                       )
                                       .join('')}
                                   </div>`
                                : ''
                            }
                          </div>`
                   }

                   <div class="flex items-center justify-between gap-3 pt-3 flex-wrap" style="border-top:1px solid var(--border,#E2E8F0)">
                     <div class="t-sm fw-8 c-ink">
                       Total Soal Terpilih: <span class="c-emerald">${totalSelectedQ} Soal</span>
                       <span class="t-xs fw-6 c-muted">(${selectedHotsIds.size} Bank Soal HOTS · ${customQuestions.length} Soal Mandiri)</span>
                     </div>
                     <div class="flex items-center gap-2 flex-wrap">
                       ${editingAssignmentId ? '<button type="button" id="tpCancelEditBtn" class="btn btn-secondary btn-sm">Batal Edit</button>' : ''}
                       <button type="button" id="tpPublishAsgBtn" class="btn btn-primary" ${saving ? 'disabled' : ''}>
                         <i data-lucide="${editingAssignmentId ? 'save' : 'send'}" class="ic-sm"></i>
                         ${saving ? 'Menyimpan...' : (editingAssignmentId ? 'Simpan Perubahan Tugas' : 'Terbitkan Tugas ke Kelas')}
                       </button>
                     </div>
                   </div>
                 </section>`
              : ''
          }

          <!-- Daftar Tugas Terpublikasi -->
          <section class="stack-3">
            <h3 class="h-card c-ink">Daftar Tugas &amp; Kuis (${assignments.length})</h3>
            ${
              !assignments.length
                ? `<div class="card p-6 text-center">
                     <div class="fw-8 t-sm c-ink">Belum ada tugas yang diterbitkan</div>
                     <p class="t-xs fw-6 c-muted mt-1">Klik tombol <strong>Buat Tugas / Kuis Baru</strong> di kanan atas untuk memilih soal HOTS atau membuat soal mandiri.</p>
                   </div>`
                : assignments
                    .map((a) => {
                      const cls = classMap.get(a.class_id);
                      const subs = submissions.filter((s) => s.assignment_id === a.id);
                      const qTotal = (Array.isArray(a.question_ids) ? a.question_ids.length : 0) + (Array.isArray(a.custom_questions) ? a.custom_questions.length : 0);
                      const avgScore = subs.length
                        ? Math.round(subs.reduce((acc, s) => acc + (Number(s.score) || 0), 0) / subs.length)
                        : null;
                      const cfg = eg ? eg.normalizeConfig(a) : { enabled: Boolean(a.exam_guard_enabled), requireApp: Boolean(a.exam_guard_require_app), maxViolations: Number(a.exam_guard_max_violations) || 3, lockAction: a.exam_guard_lock_action || 'lock' };
                      return `
                        <div class="card p-4 flex items-center justify-between gap-3 flex-wrap">
                          <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-2 flex-wrap mb-1">
                              <span class="tp-grade-chip">${u.esc(cls?.name || 'Kelas')}</span>
                              <span class="tp-chip-soft">${qTotal} Soal · ${a.duration_minutes || 45} mnt · KKTP ${a.kktp_score ?? 80}</span>
                              ${
                                cfg.enabled
                                  ? `<span class="eg-badge is-guard"><i data-lucide="shield-check" class="ic-xs"></i> Mode Ujian Aman (${cfg.maxViolations}x · ${cfg.lockAction === 'auto_submit' ? 'Auto-Submit' : 'Kunci Guru'})</span>`
                                  : ''
                              }
                              ${
                                cfg.enabled && cfg.requireApp
                                  ? '<span class="eg-badge is-app"><i data-lucide="smartphone" class="ic-xs"></i> Wajib Aplikasi</span>'
                                  : ''
                              }
                              ${a.due_at ? `<span class="t-xs fw-7 c-muted">Tenggat: ${new Date(a.due_at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</span>` : ''}
                            </div>
                            <div class="fw-8 t-md c-ink">${u.esc(a.title)}</div>
                            ${a.description ? `<div class="t-xs fw-6 c-muted mt-1">${u.esc(a.description)}</div>` : ''}
                          </div>
                          <div class="flex items-center gap-2">
                            <div class="text-right" style="margin-right:4px">
                              <div class="fw-8 t-sm c-emerald tabular">${subs.length} Mengumpulkan</div>
                              <div class="t-xs fw-6 c-muted">${avgScore != null ? `Rata-rata: ${avgScore}` : 'Belum ada nilai'}</div>
                            </div>
                            <button type="button" class="icon-btn" data-edit-asg="${u.esc(a.id)}" title="Edit Tugas &amp; Pengaturan Ujian" aria-label="Edit Tugas ${u.esc(a.title)}">
                              <i data-lucide="pencil" class="ic-sm"></i>
                            </button>
                            <button type="button" class="icon-btn" data-del-asg="${u.esc(a.id)}" title="Hapus Tugas" aria-label="Hapus Tugas ${u.esc(a.title)}" style="color:#DC2626">
                              <i data-lucide="trash-2" class="ic-sm"></i>
                            </button>
                          </div>
                        </div>`;
                    })
                    .join('')
            }
          </section>
        </div>`;

      /* Bind Events */
      u.$('#tpToggleWizardBtn', root)?.addEventListener('click', () => {
        if (wizardOpen) {
          wizardOpen = false;
          resetWizard();
        } else {
          resetWizard();
          wizardOpen = true;
          if (!formClassId && classes.length) formClassId = classes[0].id;
        }
        paint();
      });

      u.$('#tpCancelEditBtn', root)?.addEventListener('click', () => {
        resetWizard();
        wizardOpen = false;
        paint();
      });

      u.$('#tpAsgTitle', root)?.addEventListener('input', (e) => { formTitle = e.target.value; });
      u.$('#tpAsgClass', root)?.addEventListener('change', (e) => {
        formClassId = e.target.value;
        const c = classes.find((x) => x.id === formClassId);
        if (c) filterGrade = Number(c.grade) || 11;
      });
      u.$('#tpAsgDesc', root)?.addEventListener('input', (e) => { formDesc = e.target.value; });
      u.$('#tpAsgDue', root)?.addEventListener('input', (e) => { formDueAt = e.target.value; });
      u.$('#tpAsgDuration', root)?.addEventListener('input', (e) => {
        const raw = e.target.value;
        formDuration = raw === '' ? 0 : Number(raw);
      });
      u.$('#tpAsgKktp', root)?.addEventListener('input', (e) => { formKktp = Number(e.target.value) || 0; });

      /* Bind Mode Ujian Aman Controls */
      u.$('#tpEgEnabled', root)?.addEventListener('change', (e) => {
        egEnabled = Boolean(e.target.checked);
        if (egEnabled && (!Number.isFinite(Number(formDuration)) || Number(formDuration) <= 0)) {
          formDuration = 45;
        }
        paint();
      });
      u.$$('[data-eg-max]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          egMaxViolations = Number(btn.getAttribute('data-eg-max')) || 3;
          paint();
        });
      });
      u.$$('[data-eg-action]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          egLockAction = btn.getAttribute('data-eg-action') === 'auto_submit' ? 'auto_submit' : 'lock';
          paint();
        });
      });
      u.$('#tpEgRequireApp', root)?.addEventListener('change', (e) => {
        egRequireApp = Boolean(e.target.checked);
        paint();
      });
      u.$('#tpEgShuffleQ', root)?.addEventListener('change', (e) => {
        egShuffleQuestions = Boolean(e.target.checked);
      });
      u.$('#tpEgShuffleOpt', root)?.addEventListener('change', (e) => {
        egShuffleOptions = Boolean(e.target.checked);
      });

      u.$$('[data-src-tab]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          wizardSourceTab = btn.getAttribute('data-src-tab');
          paint();
        });
      });

      u.$('#tpHotsGrade', root)?.addEventListener('change', (e) => { filterGrade = Number(e.target.value) || 11; paint(); });
      u.$('#tpHotsDiff', root)?.addEventListener('change', (e) => { filterDiff = e.target.value; paint(); });
      u.$('#tpHotsSource', root)?.addEventListener('change', (e) => { filterSource = e.target.value; paint(); });
      u.$('#tpHotsSearch', root)?.addEventListener('input', (e) => { filterSearch = e.target.value; paint(); });

      u.$$('[data-pick-hots]', root).forEach((cb) => {
        cb.addEventListener('change', () => {
          const id = cb.getAttribute('data-pick-hots');
          if (cb.checked) selectedHotsIds.add(id);
          else selectedHotsIds.delete(id);
          paint();
        });
      });

      u.$$('[data-cq-type]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          cqType = btn.getAttribute('data-cq-type');
          paint();
        });
      });

      u.$('#tpCqText', root)?.addEventListener('input', (e) => { cqText = e.target.value; });
      u.$('#tpCqImgUrl', root)?.addEventListener('input', (e) => { cqImageUrl = e.target.value; });
      u.$('#tpCqImgUploadBtn', root)?.addEventListener('click', () => u.$('#tpCqImgFile', root)?.click());
      u.$('#tpCqImgFile', root)?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const up = await ts.uploadClassMaterial(formClassId || 'quiz_img', file);
        if (up.ok) {
          cqImageUrl = up.url;
          u.toast('Gambar soal terunggah.', { type: 'success' });
          paint();
        } else {
          u.toast(up.error || 'Gagal mengunggah gambar.', { type: 'error' });
        }
      });

      u.$$('[data-cq-opt]', root).forEach((inp) => {
        inp.addEventListener('input', () => {
          cqOpts[Number(inp.getAttribute('data-cq-opt'))] = inp.value;
        });
      });
      u.$$('input[name="tpCqKey"]', root).forEach((rad) => {
        rad.addEventListener('change', () => { cqAnswerIdx = Number(rad.value) || 0; });
      });
      u.$$('[data-cq-st-txt]', root).forEach((inp) => {
        inp.addEventListener('input', () => {
          cqStatements[Number(inp.getAttribute('data-cq-st-txt'))].text = inp.value;
        });
      });
      u.$$('[data-cq-st-val]', root).forEach((sel) => {
        sel.addEventListener('change', () => {
          cqStatements[Number(sel.getAttribute('data-cq-st-val'))].is_true = sel.value === 'true';
        });
      });
      u.$('#tpCqExp', root)?.addEventListener('input', (e) => { cqExp = e.target.value; });

      u.$('#tpAddCustomQBtn', root)?.addEventListener('click', () => {
        if (!cqText.trim()) {
          u.toast('Isi teks pertanyaan terlebih dahulu.', { type: 'error' });
          return;
        }
        if (cqType === 'mcq') {
          const cleanOpts = cqOpts.map((o) => String(o || '').trim()).filter(Boolean);
          if (cleanOpts.length < 4) {
            u.toast('Isi minimal 4 opsi jawaban (A-D/E).', { type: 'error' });
            return;
          }
          customQuestions.push({
            id: `cq_${Date.now()}`,
            question_type: 'mcq',
            question_text: cqText.trim(),
            image_url: cqImageUrl.trim(),
            options: cqOpts.map((o) => String(o || '').trim()),
            answer_index: cqAnswerIdx,
            explanation: cqExp.trim(),
          });
        } else {
          const cleanSt = cqStatements.filter((s) => String(s.text || '').trim());
          if (cleanSt.length < 2) {
            u.toast('Isi minimal 2 pernyataan Benar/Salah.', { type: 'error' });
            return;
          }
          customQuestions.push({
            id: `cq_${Date.now()}`,
            question_type: 'true_false_table',
            question_text: cqText.trim(),
            image_url: cqImageUrl.trim(),
            statements: cleanSt.map((s) => ({ text: s.text.trim(), is_true: Boolean(s.is_true) })),
            explanation: cqExp.trim(),
          });
        }
        cqText = '';
        cqImageUrl = '';
        cqOpts = ['', '', '', '', ''];
        cqAnswerIdx = 0;
        cqStatements = [
          { text: '', is_true: true },
          { text: '', is_true: false },
          { text: '', is_true: true },
        ];
        cqExp = '';
        u.toast('Soal mandiri ditambahkan.', { type: 'success' });
        paint();
      });

      u.$$('[data-del-cq]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          customQuestions.splice(Number(btn.getAttribute('data-del-cq')), 1);
          paint();
        });
      });

      u.$('#tpPublishAsgBtn', root)?.addEventListener('click', async () => {
        if (saving) return;
        if (!formClassId) {
          u.toast('Buat dan pilih kelas target terlebih dahulu.', { type: 'error' });
          return;
        }
        if (!formTitle.trim()) {
          u.toast('Judul tugas wajib diisi.', { type: 'error' });
          return;
        }
        if (egEnabled && (!Number.isFinite(Number(formDuration)) || Number(formDuration) <= 0)) {
          u.toast('Batas durasi wajib lebih dari 0 menit saat Mode Ujian Aman aktif.', { type: 'error' });
          paint();
          return;
        }
        if (selectedHotsIds.size === 0 && customQuestions.length === 0) {
          u.toast('Pilih minimal 1 soal dari Bank Soal HOTS atau buat soal mandiri.', { type: 'error' });
          return;
        }
        const assignmentType = customQuestions.length > 0 && selectedHotsIds.size === 0 ? 'custom_quiz' : 'quiz_hots';
        const payload = {
          class_id: formClassId,
          teacher_id: user.id,
          title: formTitle.trim(),
          description: formDesc.trim(),
          assignment_type: assignmentType,
          question_ids: Array.from(selectedHotsIds),
          custom_questions: customQuestions,
          due_at: formDueAt ? new Date(formDueAt).toISOString() : null,
          duration_minutes: Number(formDuration) > 0 ? Math.round(Number(formDuration)) : 45,
          kktp_score: formKktp,
          is_published: true,
          exam_guard_enabled: egEnabled,
          exam_guard_max_violations: egMaxViolations,
          exam_guard_lock_action: egLockAction,
          exam_guard_require_app: egEnabled ? egRequireApp : false,
          exam_guard_shuffle_questions: egEnabled ? egShuffleQuestions : false,
          exam_guard_shuffle_options: egEnabled ? egShuffleOptions : false,
        };

        saving = true;
        paint();
        let res;
        try {
          res = editingAssignmentId
            ? await ts.updateAssignment(editingAssignmentId, user.id, payload)
            : await ts.createAssignment(payload);
        } finally {
          saving = false;
        }
        if (!res || !res.ok) {
          u.toast((res && res.error) || 'Gagal menyimpan tugas.', { type: 'error' });
          paint();
          return;
        }
        u.toast(
          editingAssignmentId
            ? `Tugas "${res.data.title}" berhasil diperbarui.`
            : `Tugas "${res.data.title}" berhasil diterbitkan.`,
          { type: 'success' }
        );
        if (!editingAssignmentId && EK.onboarding && typeof EK.onboarding.completeTeacherStep === 'function') {
          EK.onboarding.completeTeacherStep('assign_task');
        }
        resetWizard();
        wizardOpen = false;
        await loadAll();
      });

      u.$$('[data-edit-asg]', root).forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-edit-asg');
          const found = assignments.find((a) => a.id === id);
          if (found) openEditWizard(found);
        });
      });

      u.$$('[data-del-asg]', root).forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-del-asg');
          if (!window.confirm('Hapus tugas ini beserta data pengumpulannya?')) return;
          await ts.deleteAssignment(id, user.id);
          u.toast('Tugas dihapus.', { type: 'info' });
          await loadAll();
        });
      });

      u.icons(root);
    };

    const loadAll = async () => {
      paint();
      classes = await ts.listTeacherClasses(user.id);
      if (disposed) return;
      if (!formClassId && classes.length) {
        formClassId = classes[0].id;
        filterGrade = Number(classes[0].grade) || 11;
      }
      assignments = await ts.listClassAssignments({ teacherId: user.id });
      if (disposed) return;
      submissions = await ts.listAssignmentSubmissions(assignments.map((a) => a.id));
      if (EK.onboarding && typeof EK.onboarding.syncTeacherContext === 'function') {
        EK.onboarding.syncTeacherContext({ classes, assignments, submissions });
      }
      if (EK.teacherOnboardingOpenCreateAssignment) {
        EK.teacherOnboardingOpenCreateAssignment = false;
        if (classes.length > 0) wizardOpen = true;
      }
      paint();
    };

    loadAll();
    return () => {
      disposed = true;
    };
  };
})();
