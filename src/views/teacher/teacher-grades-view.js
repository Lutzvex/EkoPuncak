// Teacher portal grades, Exam Guard integrity monitoring & CSV export (#teacher-grades)
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;
EK.views = EK.views || {};

(function () {
  const EK = window.EK;

  function fmtDateTimeId(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'medium' });
  }

  function pillClassForIntegrity(key) {
    if (key === 'locked') return 'is-locked';
    if (key === 'warn') return 'is-warn';
    if (key === 'auto_submitted') return 'is-auto';
    if (key === 'clean') return 'is-clean';
    return 'is-muted';
  }

  EK.views.teacherGrades = function renderTeacherGrades(root) {
    const u = EK.u;
    const store = EK.store;
    const ts = EK.teacherService;
    const eg = EK.examGuard;
    const user = store.get().user || {};

    if (eg && typeof eg.ensureStyles === 'function') eg.ensureStyles();

    let classes = [];
    let activeClassId = '';
    let students = [];
    let assignments = [];
    let submissions = [];
    let examSessions = [];
    let loading = true;
    let loadError = '';
    let disposed = false;

    const openIntegrityModal = ({ student, assignment, session, submission }) => {
      if (!student || !assignment) return;
      const summary = eg
        ? eg.summarizeSessionIntegrity(session, assignment, submission)
        : {
            key: 'clean',
            label: 'Aman',
            violationCount: Number(session?.violation_count) || 0,
            effectiveMax: (Number(assignment.exam_guard_max_violations) || 3) + (Number(session?.extra_violations_granted) || 0),
            isLocked: session?.status === 'locked',
            canUnlock: session?.status === 'locked' || session?.status === 'kicked',
            events: Array.isArray(session?.violation_events) ? session.violation_events : [],
          };

      let extraViolations = 2;
      let extraMinutes = 0;
      let unlocking = false;

      const isExpired = session && session.expires_at ? Date.parse(session.expires_at) <= Date.now() : false;
      const remainingMin = session && session.expires_at
        ? Math.max(0, Math.ceil((Date.parse(session.expires_at) - Date.now()) / 60000))
        : 0;
      if (summary.canUnlock && isExpired) {
        extraMinutes = 10;
      }

      const renderModalBody = () => {
        const events = Array.isArray(summary.events) ? summary.events : [];
        return `
          <div class="modal-head">
            <div class="min-w-0 flex-1">
              <div class="t-xs fw-8 c-emerald">Log Integritas Mode Ujian Aman</div>
              <h3 class="h-card c-ink truncate" data-no-translate="true">${u.esc(student.full_name)}</h3>
              <div class="t-xs fw-6 c-muted truncate">${u.esc(assignment.title)}</div>
            </div>
            <button type="button" data-close class="icon-btn" aria-label="Tutup dialog"><i data-lucide="x"></i></button>
          </div>
          <div class="modal-body stack-4">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="eg-badge ${pillClassForIntegrity(summary.key)}">${u.esc(summary.label)}</span>
              ${
                session
                  ? `<span class="t-xs fw-7 c-muted tabular">Total keluar: <strong>${summary.violationCount}x</strong> / Batas efektif: <strong>${summary.effectiveMax}x</strong></span>`
                  : '<span class="t-xs fw-7 c-muted">Siswa belum memulai sesi Mode Ujian Aman.</span>'
              }
            </div>

            ${
              session
                ? `<div class="grid-2 gap-2">
                     <div class="tp-mini-stat" style="text-align:left">
                       <div class="t-xs fw-7 c-muted">Mulai Sesi</div>
                       <div class="t-xs fw-8 c-ink mt-1">${u.esc(fmtDateTimeId(session.started_at))}</div>
                     </div>
                     <div class="tp-mini-stat" style="text-align:left">
                       <div class="t-xs fw-7 c-muted">Batas Waktu Server</div>
                       <div class="t-xs fw-8 ${isExpired ? 'c-red' : 'c-ink'} mt-1">${u.esc(fmtDateTimeId(session.expires_at))} ${isExpired ? '(Habis)' : `(${remainingMin} mnt lagi)`}</div>
                     </div>
                   </div>`
                : ''
            }

            ${
              session && session.unlocked_at
                ? `<div class="eg-unlocked-note">
                     Pernah dibuka kuncinya pada ${u.esc(fmtDateTimeId(session.unlocked_at))} (tambahan kuota total: +${Number(session.extra_violations_granted) || 0}x). Riwayat keluar asli tetap dipertahankan untuk audit.
                   </div>`
                : ''
            }

            <div class="stack-2">
              <div class="fw-8 t-sm c-ink">Riwayat Peristiwa Keluar Layar (${events.length})</div>
              ${
                !events.length
                  ? '<div class="tp-empty-mini"><div class="t-xs fw-7 c-muted">Tidak ada catatan pelanggaran keluar layar pada sesi ini.</div></div>'
                  : `<div class="stack-2" style="max-height:220px;overflow-y:auto">
                       ${events
                         .map((ev, idx) => {
                           const reasonText = eg ? eg.formatViolationReason(ev.reason) : String(ev.reason || 'Meninggalkan layar ujian');
                           const plat = String(ev.platform || 'web').toUpperCase();
                           return `
                             <div class="eg-event-row">
                               <div class="min-w-0 flex-1">
                                 <div class="t-xs fw-8 c-ink">${idx + 1}. ${u.esc(reasonText)}</div>
                                 <div class="t-xs fw-6 c-muted">${u.esc(fmtDateTimeId(ev.at))}</div>
                               </div>
                               <span class="tp-chip-soft">${u.esc(plat)}</span>
                             </div>`;
                         })
                         .join('')}
                     </div>`
              }
            </div>

            ${
              summary.canUnlock && session
                ? `<div class="eg-config-card is-enabled stack-3">
                     <div>
                       <div class="fw-8 t-sm c-ink">Buka Kunci Sesi Ujian</div>
                       <div class="t-xs fw-6 c-muted mt-1">Berikan kuota tambahan agar siswa dapat melanjutkan pengerjaan tanpa menghapus riwayat pelanggaran sebelumnya.</div>
                     </div>
                     <div class="grid-2 gap-3">
                       <div>
                         <label class="auth-label" for="egUnlockExtraV">Tambahan Kesempatan Keluar</label>
                         <select id="egUnlockExtraV" class="input">
                           <option value="1" ${extraViolations === 1 ? 'selected' : ''}>+1 kesempatan</option>
                           <option value="2" ${extraViolations === 2 ? 'selected' : ''}>+2 kesempatan (Disarankan)</option>
                           <option value="3" ${extraViolations === 3 ? 'selected' : ''}>+3 kesempatan</option>
                           <option value="5" ${extraViolations === 5 ? 'selected' : ''}>+5 kesempatan</option>
                         </select>
                       </div>
                       <div>
                         <label class="auth-label" for="egUnlockExtraM">Tambahan Waktu (Menit, Opsional)</label>
                         <input id="egUnlockExtraM" class="input" type="number" min="0" max="180" value="${extraMinutes}" />
                         <div class="t-xs fw-6 c-muted mt-1">${isExpired ? 'Waktu sesi sudah habis; disarankan tambah minimal 10 menit.' : 'Isi 0 jika tidak menambah durasi.'}</div>
                       </div>
                     </div>
                     <div class="flex justify-end">
                       <button type="button" id="egConfirmUnlockBtn" class="btn btn-primary btn-sm" ${unlocking ? 'disabled' : ''}>
                         <i data-lucide="unlock" class="ic-xs"></i> ${unlocking ? 'Membuka Kunci...' : 'Buka Kunci Sekarang'}
                       </button>
                     </div>
                   </div>`
                : ''
            }
          </div>
          <div class="modal-foot flex justify-end">
            <button type="button" data-close class="btn btn-secondary btn-sm">Tutup</button>
          </div>`;
      };

      const modal = u.modal({
        size: 'md',
        dismissible: true,
        html: renderModalBody(),
      });

      const bindModalEvents = () => {
        u.$('#egUnlockExtraV', modal.el)?.addEventListener('change', (e) => {
          extraViolations = Math.max(1, Number(e.target.value) || 2);
        });
        u.$('#egUnlockExtraM', modal.el)?.addEventListener('input', (e) => {
          extraMinutes = Math.max(0, Math.min(180, Number(e.target.value) || 0));
        });
        u.$('#egConfirmUnlockBtn', modal.el)?.addEventListener('click', async () => {
          if (unlocking) return;
          unlocking = true;
          modal.setHTML(renderModalBody());
          bindModalEvents();
          const res = await ts.unlockExamSession({
            assignmentId: assignment.id,
            studentId: student.student_id,
            extraViolations,
            extraMinutes,
          });
          if (!res || !res.ok) {
            unlocking = false;
            u.toast((res && res.error) || 'Gagal membuka kunci ujian siswa.', { type: 'error' });
            modal.setHTML(renderModalBody());
            bindModalEvents();
            return;
          }
          u.toast(`Kunci ujian ${student.full_name} berhasil dibuka (+${extraViolations} kesempatan${extraMinutes > 0 ? `, +${extraMinutes} menit` : ''}).`, {
            type: 'success',
          });
          modal.close();
          await loadClassGrades();
        });
      };
      bindModalEvents();
    };

    const paint = () => {
      if (disposed || (root.dataset.routeKey && root.dataset.routeKey !== 'teacher-grades')) return;
      const clsObj = classes.find((c) => c.id === activeClassId) || classes[0] || null;
      const subMap = new Map();
      submissions.forEach((s) => subMap.set(`${s.assignment_id}::${s.student_id}`, s));
      const sessMap = new Map();
      examSessions.forEach((s) => sessMap.set(`${s.assignment_id}::${String(s.student_id)}`, s));

      const guardedAssignments = assignments.filter((a) => Boolean(a.exam_guard_enabled));
      const hasGuardedAssignments = guardedAssignments.length > 0;

      const avgKktp = assignments.length
        ? Math.round(assignments.reduce((acc, a) => acc + (Number(a.kktp_score) || 80), 0) / assignments.length)
        : 80;

      let tuntasCount = 0;
      let remedialCount = 0;
      let totalAvgSum = 0;
      let gradedStudents = 0;
      const lockedAlerts = [];

      const matrixRows = students.map((st) => {
        let sum = 0;
        let cnt = 0;
        let totalViolations = 0;
        let primaryFocusSession = null;
        let primaryFocusAssignment = null;
        let overallIntegrity = { key: 'regular', label: '-', violationCount: 0, isLocked: false, canUnlock: false };

        const cells = assignments.map((a) => {
          const sub = subMap.get(`${a.id}::${st.student_id}`);
          const sess = sessMap.get(`${a.id}::${String(st.student_id)}`) || null;
          const kktp = Number(a.kktp_score ?? 80);
          const integrity = eg
            ? eg.summarizeSessionIntegrity(sess, a, sub)
            : { key: 'regular', label: '-', violationCount: 0, isLocked: false, canUnlock: false };

          if (a.exam_guard_enabled) {
            totalViolations += integrity.violationCount;
            if (integrity.isLocked) {
              lockedAlerts.push({ student: st, assignment: a, session: sess, submission: sub });
            }
            // Prioritaskan sesi paling kritis (locked > auto_submitted > warn > clean > not_started)
            const rank = { locked: 5, auto_submitted: 4, warn: 3, clean: 2, not_started: 1, regular: 0 };
            if (!primaryFocusAssignment || (rank[integrity.key] || 0) > (rank[overallIntegrity.key] || 0)) {
              primaryFocusAssignment = a;
              primaryFocusSession = sess;
              overallIntegrity = { ...integrity };
            }
          }

          if (!sub) return { status: 'missing', score: null, kktp, assignment: a, session: sess, submission: null, integrity };
          const sc = Math.round(Number(sub.score) || 0);
          sum += sc;
          cnt += 1;
          return { status: sc >= kktp ? 'pass' : 'remedial', score: sc, kktp, assignment: a, session: sess, submission: sub, integrity };
        });

        if (hasGuardedAssignments && overallIntegrity.key === 'warn' && totalViolations > overallIntegrity.violationCount) {
          overallIntegrity = { ...overallIntegrity, label: `Keluar ${totalViolations}x`, violationCount: totalViolations };
        }

        const avg = cnt > 0 ? Math.round(sum / cnt) : null;
        const overallStatus = avg == null ? 'missing' : avg >= avgKktp ? 'pass' : 'remedial';
        if (overallStatus === 'pass') tuntasCount += 1;
        else if (overallStatus === 'remedial') remedialCount += 1;
        if (avg != null) {
          totalAvgSum += avg;
          gradedStudents += 1;
        }
        return {
          student: st,
          cells,
          avg,
          overallStatus,
          overallIntegrity,
          totalViolations,
          primaryFocusAssignment,
          primaryFocusSession,
        };
      });

      const classAvg = gradedStudents > 0 ? Math.round(totalAvgSum / gradedStudents) : 0;

      root.innerHTML = `
        <div class="tp-shell stack-5">
          <div class="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h2 class="h-section c-ink">Rekap &amp; Ekspor Nilai Kelas</h2>
              <p class="t-xs fw-6 c-muted">Matriks ketuntasan KKTP, pantauan integritas Mode Ujian Aman, dan ekspor CSV UTF-8 BOM untuk Excel / Google Sheets.</p>
            </div>
            <div class="flex items-center gap-2 flex-wrap">
              <select id="tpGradeClassSelect" class="input" aria-label="Pilih kelas" style="min-width:190px;height:38px;padding:6px 12px;font-size:13px">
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
              <button type="button" id="tpRefreshGradesBtn" class="btn btn-secondary btn-sm" ${loading ? 'disabled' : ''}>
                <i data-lucide="refresh-cw" class="ic-xs"></i> Segarkan
              </button>
              <button type="button" id="tpExportCsvBtn" class="btn btn-primary btn-sm" ${!clsObj ? 'disabled' : ''}>
                <i data-lucide="file-spreadsheet" class="ic-xs"></i> Ekspor CSV / Excel (.csv)
              </button>
            </div>
          </div>

          ${
            !loading && lockedAlerts.length > 0
              ? `<section class="card p-4 flex items-center justify-between gap-3 flex-wrap eg-locked-banner">
                   <div class="flex items-center gap-3 min-w-0 flex-1">
                     <span class="ico-box eg-locked-banner-ico"><i data-lucide="lock" class="ic-sm"></i></span>
                     <div class="min-w-0">
                       <div class="fw-8 t-sm eg-locked-banner-title">${lockedAlerts.length} sesi siswa sedang terkunci dan menunggu izin buka kunci</div>
                       <div class="t-xs fw-6 eg-locked-banner-sub">Periksa log pelanggaran siswa di tabel bawah lalu tekan tombol Buka Kunci bila kendala bersifat teknis.</div>
                     </div>
                   </div>
                   <button type="button" class="btn btn-danger btn-sm" id="tpInspectFirstLockedBtn">
                     <i data-lucide="unlock" class="ic-xs"></i> Tinjau &amp; Buka Kunci
                   </button>
                 </section>`
              : ''
          }

          <section class="tp-kpi-grid tp-kpi-grid-3">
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
              <div class="tp-kpi-hint">${assignments.length} tugas terbit${hasGuardedAssignments ? ` · ${guardedAssignments.length} Ujian Aman` : ''}</div>
            </div>
          </section>

          <section class="card p-5 stack-3">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <h3 class="h-card c-ink">Matriks Nilai${clsObj ? `: ${u.esc(clsObj.name)}` : ''}</h3>
              <div class="flex items-center gap-2 flex-wrap">
                <span class="tp-status-pill pass">Tuntas ≥ KKTP</span>
                <span class="tp-status-pill remedial">Remedial &lt; KKTP</span>
                <span class="tp-status-pill muted">Belum Mengumpulkan</span>
                ${hasGuardedAssignments ? '<span class="eg-badge is-guard">Klik lencana integritas untuk log &amp; Buka Kunci</span>' : ''}
              </div>
            </div>

            ${
              loadError
                ? `<div class="tp-empty-mini">
                     <div class="fw-8 t-sm c-red">Gagal memuat rekap nilai</div>
                     <p class="t-xs fw-6 c-muted mt-1">${u.esc(loadError)}</p>
                   </div>`
                : loading
                  ? '<div class="t-sm fw-7 c-muted p-4 text-center">Memuat matriks nilai dan status integritas...</div>'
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
                                     `<th style="text-align:center">
                                        <div>${u.esc(a.title)}</div>
                                        <div class="t-xs fw-6 c-muted">KKTP ${a.kktp_score ?? 80}${a.exam_guard_enabled ? ' · Ujian Aman' : ''}</div>
                                      </th>`
                                 )
                                 .join('')}
                               <th style="text-align:center">Rata-Rata</th>
                               <th style="text-align:center">Status KKTP</th>
                               <th style="text-align:center">Integritas Ujian</th>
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
                                       <div class="t-xs fw-6 c-muted">${u.num(r.student.xp, 0)} XP · ${r.student.mountainsConquered}/${(EK.mountainsExpedition && EK.mountainsExpedition.TOTAL_MOUNTAINS) || 57} Gunung</div>
                                     </td>
                                     ${r.cells
                                       .map((c) => {
                                         const scoreHtml = c.status === 'missing'
                                           ? '<span class="tp-status-pill muted">Belum</span>'
                                           : `<span class="tp-status-pill ${c.status}">${c.score}</span>`;
                                         const guardHtml = c.assignment.exam_guard_enabled
                                           ? `<div class="mt-1">
                                                <button
                                                  type="button"
                                                  class="eg-integrity-btn ${pillClassForIntegrity(c.integrity.key)}"
                                                  data-eg-inspect="${u.esc(c.assignment.id)}::${u.esc(r.student.student_id)}"
                                                  title="Lihat log integritas ujian"
                                                >
                                                  ${u.esc(c.integrity.label)}
                                                </button>
                                              </div>`
                                           : '';
                                         return `<td style="text-align:center">${scoreHtml}${guardHtml}</td>`;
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
                                     <td style="text-align:center">
                                       ${
                                         !hasGuardedAssignments
                                           ? '<span class="t-xs fw-6 c-muted">-</span>'
                                           : `<div class="flex flex-col items-center gap-1">
                                                <button
                                                  type="button"
                                                  class="eg-integrity-btn ${pillClassForIntegrity(r.overallIntegrity.key)}"
                                                  data-eg-inspect="${u.esc(r.primaryFocusAssignment?.id || '')}::${u.esc(r.student.student_id)}"
                                                >
                                                  ${u.esc(r.overallIntegrity.label)}
                                                </button>
                                                ${
                                                  r.overallIntegrity.canUnlock && r.primaryFocusAssignment
                                                    ? `<button
                                                         type="button"
                                                         class="btn btn-primary btn-xs"
                                                         data-eg-unlock="${u.esc(r.primaryFocusAssignment.id)}::${u.esc(r.student.student_id)}"
                                                       >
                                                         <i data-lucide="unlock" class="ic-xs"></i> Buka Kunci
                                                       </button>`
                                                    : ''
                                                }
                                              </div>`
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

      u.$('#tpRefreshGradesBtn', root)?.addEventListener('click', () => {
        loadClassGrades();
      });

      u.$('#tpInspectFirstLockedBtn', root)?.addEventListener('click', () => {
        if (lockedAlerts.length > 0) {
          openIntegrityModal(lockedAlerts[0]);
        }
      });

      const handleInspectKey = (pairKey) => {
        const [asgId, stuId] = String(pairKey || '').split('::');
        const assignment = assignments.find((a) => a.id === asgId);
        const student = students.find((s) => String(s.student_id) === String(stuId));
        if (!assignment || !student) return;
        const session = sessMap.get(`${assignment.id}::${String(student.student_id)}`) || null;
        const submission = subMap.get(`${assignment.id}::${student.student_id}`) || null;
        openIntegrityModal({ student, assignment, session, submission });
      };

      u.$$('[data-eg-inspect]', root).forEach((btn) => {
        btn.addEventListener('click', () => handleInspectKey(btn.getAttribute('data-eg-inspect')));
      });

      u.$$('[data-eg-unlock]', root).forEach((btn) => {
        btn.addEventListener('click', () => handleInspectKey(btn.getAttribute('data-eg-unlock')));
      });

      u.$('#tpExportCsvBtn', root)?.addEventListener('click', () => {
        if (!clsObj) return;
        const out = ts.exportGradesCsv({ classObj: clsObj, students, assignments, submissions, examSessions });
        u.toast(`Berhasil mengekspor ${out.filename}`, {
          type: 'success',
          sub: 'Format UTF-8 BOM dilengkapi kolom Status Integritas dan Jumlah Keluar.',
        });
      });

      u.icons(root);
    };

    const loadClassGrades = async () => {
      if (!activeClassId) {
        students = [];
        assignments = [];
        submissions = [];
        examSessions = [];
        loading = false;
        loadError = '';
        paint();
        return;
      }
      loading = true;
      loadError = '';
      paint();
      try {
        [students, assignments] = await Promise.all([
          ts.getClassStudentsWithProgress(activeClassId),
          ts.listClassAssignments({ classId: activeClassId }),
        ]);
        const asgIds = assignments.map((a) => a.id);
        const guardedIds = assignments.filter((a) => a.exam_guard_enabled).map((a) => a.id);
        [submissions, examSessions] = await Promise.all([
          ts.listAssignmentSubmissions(asgIds),
          guardedIds.length ? ts.listExamGuardSessions(guardedIds) : Promise.resolve([]),
        ]);
      } catch (err) {
        loadError = (err && err.message) || 'Terjadi kendala saat mengambil data dari server.';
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
      if (EK.onboarding && typeof EK.onboarding.completeTeacherStep === 'function') {
        EK.onboarding.completeTeacherStep('view_analytics', { classes });
      }
    };

    loadInit();
    return () => {
      disposed = true;
    };
  };
})();
