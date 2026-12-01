/* ==========================================================================
   EkoPuncak Portal Guru (Web) — Modul 4: Rekap & Ekspor Nilai (KKTP + CSV)
   File: src/views/teacher/teacher-grades-view.js
   - Tabel matriks nilai per kelas & per tugas dengan penanda status KKTP:
     * Hijau `Tuntas` (>= KKTP)
     * Merah lembut `Remedial` (< KKTP)
     * Abu-abu `Belum Mengumpulkan`
   - Tombol `Ekspor CSV / Excel (.csv UTF-8 BOM)` siap buka di Excel & Sheets
   ========================================================================== */
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.views = EK.views || {};

(function () {
  const EK = window.EK;

  EK.views.teacherGrades = function renderTeacherGrades(root) {
    const u = EK.u;
    const store = EK.store;
    const ts = EK.teacherService;
    const user = store.get().user || {};

    let classes = [];
    let activeClassId = '';
    let students = [];
    let assignments = [];
    let submissions = [];
    let loading = true;
    let disposed = false;

    const paint = () => {
      if (disposed || (root.dataset.routeKey && root.dataset.routeKey !== 'teacher-grades')) return;
      const clsObj = classes.find((c) => c.id === activeClassId) || classes[0] || null;
      const subMap = new Map();
      submissions.forEach((s) => subMap.set(`${s.assignment_id}::${s.student_id}`, s));

      const avgKktp = assignments.length
        ? Math.round(assignments.reduce((acc, a) => acc + (Number(a.kktp_score) || 80), 0) / assignments.length)
        : 80;

      let tuntasCount = 0;
      let remedialCount = 0;
      let totalAvgSum = 0;
      let gradedStudents = 0;

      const matrixRows = students.map((st) => {
        let sum = 0;
        let cnt = 0;
        const cells = assignments.map((a) => {
          const sub = subMap.get(`${a.id}::${st.student_id}`);
          const kktp = Number(a.kktp_score ?? 80);
          if (!sub) return { status: 'missing', score: null, kktp };
          const sc = Math.round(Number(sub.score) || 0);
          sum += sc;
          cnt += 1;
          return { status: sc >= kktp ? 'pass' : 'remedial', score: sc, kktp };
        });
        const avg = cnt > 0 ? Math.round(sum / cnt) : null;
        const overallStatus = avg == null ? 'missing' : avg >= avgKktp ? 'pass' : 'remedial';
        if (overallStatus === 'pass') tuntasCount += 1;
        else if (overallStatus === 'remedial') remedialCount += 1;
        if (avg != null) {
          totalAvgSum += avg;
          gradedStudents += 1;
        }
        return { student: st, cells, avg, overallStatus };
      });

      const classAvg = gradedStudents > 0 ? Math.round(totalAvgSum / gradedStudents) : 0;

      root.innerHTML = `
        <div class="tp-shell stack-5">
          <div class="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h2 class="h-section c-ink">Rekap &amp; Ekspor Nilai Kelas</h2>
              <p class="t-xs fw-6 c-muted">Matriks ketuntasan KKTP per rombel dengan ekspor CSV UTF-8 BOM untuk Excel / Google Sheets.</p>
            </div>
            <div class="flex items-center gap-2 flex-wrap">
              <select id="tpGradeClassSelect" class="input" style="min-width:190px;height:38px;padding:6px 12px;font-size:13px">
                ${
                  classes.length
                    ? classes
                        .map(
                          (c) =>
                            `<option value="${u.esc(c.id)}" ${activeClassId === c.id ? 'selected' : ''}>${u.esc(c.name)} (Kelas ${c.grade})</option>`
                        )
                        .join('')
                    : '<option value="">Belum ada kelas</option>'
                }
              </select>
              <button type="button" id="tpExportCsvBtn" class="btn btn-primary btn-sm" ${!clsObj ? 'disabled' : ''}>
                <i data-lucide="file-spreadsheet" class="ic-xs"></i> Ekspor CSV / Excel (.csv)
              </button>
            </div>
          </div>

          <section class="tp-kpi-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">
            <div class="tp-kpi-card">
              <div class="tp-kpi-top">
                <span class="tp-kpi-label">Siswa Tuntas (≥ KKTP ${avgKktp})</span>
                <span class="tp-kpi-ico emerald"><i data-lucide="check-circle-2" class="ic-sm"></i></span>
              </div>
              <div class="tp-kpi-val tabular">${loading ? '…' : tuntasCount}</div>
              <div class="tp-kpi-hint">dari ${students.length} siswa terdaftar</div>
            </div>
            <div class="tp-kpi-card">
              <div class="tp-kpi-top">
                <span class="tp-kpi-label">Perlu Remedial (&lt; KKTP)</span>
                <span class="tp-kpi-ico rose"><i data-lucide="alert-circle" class="ic-sm"></i></span>
              </div>
              <div class="tp-kpi-val tabular">${loading ? '…' : remedialCount}</div>
              <div class="tp-kpi-hint">Disarankan latihan ulang sub-bab</div>
            </div>
            <div class="tp-kpi-card">
              <div class="tp-kpi-top">
                <span class="tp-kpi-label">Rata-Rata Nilai Kelas</span>
                <span class="tp-kpi-ico blue"><i data-lucide="award" class="ic-sm"></i></span>
              </div>
              <div class="tp-kpi-val tabular">${loading ? '…' : (gradedStudents ? classAvg : '-')}</div>
              <div class="tp-kpi-hint">${assignments.length} tugas terbit di kelas ini</div>
            </div>
          </section>

          <section class="card p-5 stack-3">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <h3 class="h-card c-ink">Matriks Nilai ${clsObj ? `— ${u.esc(clsObj.name)}` : ''}</h3>
              <div class="flex items-center gap-2">
                <span class="tp-status-pill pass">Tuntas ≥ KKTP</span>
                <span class="tp-status-pill remedial">Remedial &lt; KKTP</span>
                <span class="tp-status-pill muted">Belum Mengumpulkan</span>
              </div>
            </div>

            ${
              loading
                ? '<div class="t-sm fw-7 c-muted p-4 text-center">Memuat matriks nilai…</div>'
                : !students.length
                  ? `<div class="tp-empty-mini">
                       <div class="fw-8 t-sm c-ink">Belum ada siswa pada kelas ini</div>
                       <p class="t-xs fw-6 c-muted mt-1">Bagikan kode gabung kelas agar nilai tugas siswa terekap otomatis di sini.</p>
                     </div>`
                  : `<div class="tp-table-wrap">
                       <table class="tp-table">
                         <thead>
                           <tr>
                             <th style="width:44px">No</th>
                             <th>Nama Siswa</th>
                             ${assignments
                               .map(
                                 (a) =>
                                   `<th style="text-align:center">${u.esc(a.title)}<div class="t-xs fw-6 c-muted">KKTP ${a.kktp_score ?? 80}</div></th>`
                               )
                               .join('')}
                             <th style="text-align:center">Rata-Rata</th>
                             <th style="text-align:center">Status KKTP</th>
                           </tr>
                         </thead>
                         <tbody>
                           ${matrixRows
                             .map(
                               (r, idx) => `
                                 <tr>
                                   <td class="tabular fw-7 c-muted">${idx + 1}</td>
                                   <td>
                                     <div class="fw-8 t-sm c-ink" data-no-translate="true">${u.esc(r.student.full_name)}</div>
                                     <div class="t-xs fw-6 c-muted">${u.num(r.student.xp, 0)} XP · ${r.student.mountainsConquered}/27 Gunung</div>
                                   </td>
                                   ${r.cells
                                     .map((c) => {
                                       if (c.status === 'missing') {
                                         return '<td style="text-align:center"><span class="tp-status-pill muted">Belum</span></td>';
                                       }
                                       return `<td style="text-align:center"><span class="tp-status-pill ${c.status}">${c.score}</span></td>`;
                                     })
                                     .join('')}
                                   <td style="text-align:center" class="fw-9 t-sm tabular">${r.avg != null ? r.avg : '-'}</td>
                                   <td style="text-align:center">
                                     ${
                                       r.overallStatus === 'pass'
                                         ? '<span class="tp-status-pill pass">Tuntas</span>'
                                         : r.overallStatus === 'remedial'
                                           ? '<span class="tp-status-pill remedial">Remedial</span>'
                                           : '<span class="tp-status-pill muted">Belum Mengumpulkan</span>'
                                     }
                                   </td>
                                 </tr>`
                             )
                             .join('')}
                         </tbody>
                       </table>
                     </div>`
            }
          </section>
        </div>`;

      u.$('#tpGradeClassSelect', root)?.addEventListener('change', (e) => {
        activeClassId = e.target.value;
        loadClassGrades();
      });

      u.$('#tpExportCsvBtn', root)?.addEventListener('click', () => {
        if (!clsObj) return;
        const out = ts.exportGradesCsv({ classObj: clsObj, students, assignments, submissions });
        u.toast(`Berhasil mengekspor ${out.filename}`, {
          type: 'success',
          sub: 'Format UTF-8 BOM siap dibuka langsung di Microsoft Excel atau Google Sheets.',
        });
      });

      u.icons(root);
    };

    const loadClassGrades = async () => {
      if (!activeClassId) {
        students = [];
        assignments = [];
        submissions = [];
        loading = false;
        paint();
        return;
      }
      loading = true;
      paint();
      try {
        [students, assignments] = await Promise.all([
          ts.getClassStudentsWithProgress(activeClassId),
          ts.listClassAssignments({ classId: activeClassId }),
        ]);
        submissions = await ts.listAssignmentSubmissions(assignments.map((a) => a.id));
      } finally {
        loading = false;
        paint();
      }
    };

    const loadInit = async () => {
      loading = true;
      paint();
      classes = await ts.listTeacherClasses(user.id);
      if (classes.length) activeClassId = classes[0].id;
      await loadClassGrades();
    };

    loadInit();
    return () => {
      disposed = true;
    };
  };
})();
