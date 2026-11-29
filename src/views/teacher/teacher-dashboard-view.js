/* ==========================================================================
   EkoPuncak Portal Guru (Web) — Modul 1: Dasbor & Analitik Kelas
   File: src/views/teacher/teacher-dashboard-view.js
   - 4 Kartu KPI (Total Siswa, Kelas Aktif, Rata-Rata Penguasaan, Tugas Aktif)
   - Peta Kelemahan Bab (Heatmap / Bar Chart agregasi jawaban salah siswa)
   - Aktivitas Terbaru Siswa (Pos Gunung & Pengumpulan Tugas)
   ========================================================================== */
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

    let selectedClassId = 'all';
    let classes = [];
    let allStudents = [];
    let studentsByClass = new Map();
    let assignments = [];
    let submissions = [];
    let schoolOverview = null;
    let loading = true;

    const renderEmblem = (xp) => {
      if (EK.leagueEmblem && typeof EK.leagueEmblem.render === 'function') {
        const tier = u.getLeagueForXP ? u.getLeagueForXP(xp) : { id: 'bronze' };
        return EK.leagueEmblem.render(tier.id || 'bronze', { size: 22, showGlow: false });
      }
      return '';
    };

    const paint = () => {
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
            title: `${st.full_name} — ${st.mountainsConquered}/27 Gunung Tuntas`,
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
              <a href="#teacher-classes" class="btn btn-white btn-sm"><i data-lucide="plus" class="ic-xs"></i> Buat Kelas</a>
              <a href="#teacher-assignments" class="btn btn-white btn-sm"><i data-lucide="file-plus-2" class="ic-xs"></i> Buat Tugas</a>
              <a href="#teacher-grades" class="btn btn-white btn-sm"><i data-lucide="download" class="ic-xs"></i> Ekspor Nilai</a>
            </div>
          </section>

          <!-- Filter Kelas -->
          <div class="flex items-center justify-between gap-3 flex-wrap">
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
                                 <div class="t-xs fw-7 c-muted flex items-center gap-1">${renderEmblem(st.xp)} <span>${u.num(st.xp, 0)} XP · ${st.mountainsConquered}/27 Gunung</span></div>
                               </div>
                             </div>
                           </div>`
                       )
                       .join('')}
                   </div>
                 </section>`
              : ''
          }
        </div>`;

      u.$('#tpHeroAvatarBtn', root)?.addEventListener('click', () => {
        if (EK.teacherAvatar) EK.teacherAvatar.openModal({ user: store.get().user || user, onUpdated: () => paint() });
      });
      u.$('#tpDashClassFilter', root)?.addEventListener('change', (e) => {
        selectedClassId = e.target.value || 'all';
        paint();
      });
      u.$('#tpDashRefreshBtn', root)?.addEventListener('click', () => loadData());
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
        paint();
      }
    };

    loadData();
    return () => {};
  };
})();
