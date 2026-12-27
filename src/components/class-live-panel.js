// Reusable Real-Time Class Live & Auto-Attendance Panel (v1.5.1)
// Mounted inside Kelola Kelas & Rombel (Guru) and Ruang Belajar (Siswa).
window.EkoPuncak = window.EkoPuncak || {};
window.EK = window.EkoPuncak;

(function () {
  const EK = window.EK;

  function tr(key, params, fallback) {
    if (EK.t) {
      const val = EK.t(key, params);
      if (val && val !== key) return val;
    }
    if (!fallback) return key;
    if (!params || typeof params !== 'object') return fallback;
    return String(fallback).replace(/\{(\w+)\}/g, (_, k) =>
      params[k] !== undefined && params[k] !== null ? String(params[k]) : `{${k}}`
    );
  }

  function formatDurationClock(startedAtIso) {
    if (!startedAtIso) return '00:00:00';
    const startMs = Date.parse(startedAtIso);
    if (!Number.isFinite(startMs)) return '00:00:00';
    const totalSec = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function formatClockHm(iso) {
    if (!iso) return '--:--';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '--:--';
    const locale = (EK.i18n && typeof EK.i18n.getLanguage === 'function' && EK.i18n.getLanguage()) || 'id-ID';
    try {
      return d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false });
    } catch (e) {
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }
  }

  function formatSessionDateRange(startedIso, endedIso) {
    if (!startedIso) return '-';
    const s = new Date(startedIso);
    if (Number.isNaN(s.getTime())) return '-';
    const locale = (EK.i18n && typeof EK.i18n.getLanguage === 'function' && EK.i18n.getLanguage()) || 'id-ID';
    let dateStr = '';
    try {
      dateStr = s.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
      dateStr = s.toISOString().slice(0, 10);
    }
    const startHm = formatClockHm(startedIso);
    const endHm = endedIso ? formatClockHm(endedIso) : '';
    return endHm ? `${dateStr} · ${startHm}–${endHm}` : `${dateStr} · ${startHm}`;
  }

  function confirmEndLiveModal(u, sessionTitle) {
    return new Promise((resolve) => {
      if (!u || typeof u.modal !== 'function') {
        resolve(
          window.confirm(
            tr(
              'classLive.endConfirmMsg',
              { title: sessionTitle || '' },
              `Akhiri sesi Kelas Live "${sessionTitle || ''}"? Siswa tidak lagi melihat banner live aktif.`
            )
          )
        );
        return;
      }
      let settled = false;
      const settle = (val) => {
        if (settled) return;
        settled = true;
        resolve(val);
      };
      const m = u.modal({
        size: 'sm',
        onClose: () => settle(false),
        html: `
          <div class="p-6">
            <div class="flex items-center gap-3 mb-3">
              <span class="ico-box rose"><i data-lucide="radio" class="ic-md"></i></span>
              <h3 class="h-card c-ink">${u.esc(tr('classLive.endConfirmTitle', null, 'Akhiri Kelas Live?'))}</h3>
            </div>
            <p class="t-sm fw-6 c-muted" style="line-height:1.55">
              ${u.esc(
                tr(
                  'classLive.endConfirmMsg',
                  { title: sessionTitle || '' },
                  `Sesi "${sessionTitle || ''}" akan dipindahkan ke riwayat sesi dan banner live di layar siswa akan segera ditutup.`
                )
              )}
            </p>
            <div class="flex justify-end gap-2 mt-5">
              <button type="button" data-cl-end-cancel class="btn btn-secondary btn-sm">${u.esc(tr('common.cancel', null, 'Batal'))}</button>
              <button type="button" data-cl-end-ok class="btn btn-danger btn-sm">${u.esc(tr('classLive.endBtn', null, 'Akhiri Kelas Live'))}</button>
            </div>
          </div>`,
      });
      u.$('[data-cl-end-cancel]', m.el)?.addEventListener('click', () => {
        settle(false);
        m.close();
      });
      u.$('[data-cl-end-ok]', m.el)?.addEventListener('click', () => {
        settle(true);
        m.close();
      });
    });
  }

  function openHistoryAttendanceModal({ u, svc, classObj, session, roster }) {
    if (!u || !svc || !session) return;
    const prov = svc.getProviderMeta(session.provider);
    const m = u.modal({
      size: 'md',
      html: `
        <div class="modal-head">
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2 flex-wrap mb-1">
              <span class="cl-prov-badge ${u.esc(prov.badgeClass)}">${u.esc(prov.name)}</span>
              <span class="t-xs fw-7 c-muted">${u.esc(formatSessionDateRange(session.started_at, session.ended_at))}</span>
            </div>
            <h3 class="h-card c-ink truncate">${u.esc(session.title)}</h3>
          </div>
          <button type="button" data-close class="icon-btn"><i data-lucide="x"></i></button>
        </div>
        <div class="modal-body stack-3" data-cl-hist-modal-body>
          <div class="t-sm fw-7 c-muted text-center p-4">${u.esc(tr('classLive.loadingAttendance', null, 'Memuat daftar hadir…'))}</div>
        </div>
        <div class="modal-foot flex items-center justify-between gap-2 flex-wrap">
          <button type="button" class="btn btn-primary btn-sm" data-cl-hist-modal-csv disabled>
            <i data-lucide="download" class="ic-xs"></i>
            <span>${u.esc(tr('classLive.exportCsvBtn', null, 'Unduh CSV Absensi'))}</span>
          </button>
          <button type="button" data-close class="btn btn-secondary btn-sm">${u.esc(tr('common.close', null, 'Tutup'))}</button>
        </div>`,
    });

    const bodyEl = u.$('[data-cl-hist-modal-body]', m.el);
    const csvBtn = u.$('[data-cl-hist-modal-csv]', m.el);
    let loadedRows = [];

    svc.fetchSessionAttendance(session.id, roster).then((res) => {
      if (!bodyEl || !document.body.contains(bodyEl)) return;
      loadedRows = res && res.ok && Array.isArray(res.attendance) ? res.attendance : [];
      if (csvBtn) csvBtn.disabled = false;

      const totalRoster = Array.isArray(roster) ? roster.length : 0;
      const summaryLabel =
        totalRoster > 0
          ? tr(
              'classLive.attendanceCountOfTotal',
              { present: loadedRows.length, total: totalRoster },
              `${loadedRows.length} / ${totalRoster} Siswa Hadir`
            )
          : tr('classLive.attendanceCount', { present: loadedRows.length }, `${loadedRows.length} Siswa Hadir`);

      bodyEl.innerHTML = `
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <span class="badge badge-emerald">${u.esc(summaryLabel)}</span>
          <span class="t-xs fw-6 c-muted">${u.esc(classObj.name || '')}</span>
        </div>
        ${
          loadedRows.length
            ? `<div class="cl-att-list" style="max-height:320px">
                 ${loadedRows
                   .map(
                     (a) => `
                       <div class="cl-att-row">
                         <div class="flex items-center gap-2 min-w-0 flex-1">
                           ${u.renderUserAvatar({ name: a.full_name, avatarUrl: a.avatar_url, avatarConfig: a.avatar_config }, 32)}
                           <div class="min-w-0 flex-1">
                             <div class="t-sm fw-8 c-ink truncate" data-no-translate="true">${u.esc(a.full_name)}</div>
                             <div class="t-xs fw-6 c-muted">${u.esc(tr('classLive.joinedAtLabel', { time: formatClockHm(a.joined_at) }, `Masuk pukul ${formatClockHm(a.joined_at)}`))}</div>
                           </div>
                         </div>
                         <span class="cl-att-pill">${u.esc(tr('classLive.presentShort', null, 'Hadir'))}</span>
                       </div>`
                   )
                   .join('')}
               </div>`
            : `<div class="cl-empty-mini">${u.esc(tr('classLive.noAttendanceRecorded', null, 'Belum ada siswa tercatat hadir pada sesi ini.'))}</div>`
        }`;
      u.icons(bodyEl);
    });

    csvBtn?.addEventListener('click', () => {
      svc.exportAttendanceCsv({ classObj, session, attendance: loadedRows, roster });
      u.toast(tr('classLive.csvExportedToast', null, 'Rekap absensi CSV berhasil diunduh!'), { type: 'success' });
    });
  }

  /**
   * Merender Banner Kelas Live real-time di bagian atas Detail Kelas Siswa (`room-view.js`).
   * Mengembalikan fungsi cleanup untuk menghentikan timer durasi live.
   */
  function renderStudentLiveBanner(containerEl, options = {}) {
    const u = EK.u;
    const svc = EK.classLiveService;
    if (!containerEl || !u || !svc) return { destroy() {} };

    const session = options.session || null;
    const classObj = options.classObj || {};
    const user = options.user || (EK.store && EK.store.get().user) || {};
    const myAttendance = options.myAttendance || null;
    const onAttendanceRecorded = typeof options.onAttendanceRecorded === 'function' ? options.onAttendanceRecorded : null;

    let timerId = null;
    let destroyed = false;

    const stopTimer = () => {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    };

    if (!session || session.status !== 'live') {
      containerEl.innerHTML = '';
      containerEl.classList.add('hidden');
      return { destroy: stopTimer };
    }

    const prov = svc.getProviderMeta(session.provider);
    const hasJoined = Boolean(myAttendance && myAttendance.joined_at);
    const joinedHm = hasJoined ? formatClockHm(myAttendance.joined_at) : '';

    containerEl.classList.remove('hidden');
    containerEl.innerHTML = `
      <div class="cl-student-banner" data-cl-student-banner data-session-id="${u.esc(session.id)}">
        <div class="cl-student-banner-left">
          <div class="flex items-center gap-2 flex-wrap mb-1">
            <span class="cl-live-pill"><span class="cl-live-pulse"></span> LIVE</span>
            <span class="cl-prov-badge ${u.esc(prov.badgeClass)}">${u.esc(prov.name)}</span>
            <span class="cl-timer-chip tabular" data-cl-banner-timer>${u.esc(formatDurationClock(session.started_at))}</span>
            ${
              hasJoined
                ? `<span class="cl-joined-badge" data-cl-banner-joined>
                     <i data-lucide="check-circle-2" class="ic-xs"></i>
                     <span>${u.esc(tr('classLive.attendanceRecordedAt', { time: joinedHm }, `Hadir tercatat • ${joinedHm}`))}</span>
                   </span>`
                : ''
            }
          </div>
          <div class="fw-9 t-md c-ink">${u.esc(session.title)}</div>
          <div class="t-xs fw-6 c-muted mt-1">
            ${u.esc(tr('classLive.bannerTeacherSub', { teacher: classObj.teacher_name || tr('common.teacher', null, 'Guru') }, `Kelas Live bersama ${classObj.teacher_name || 'Guru'} sedang berlangsung.`))}
          </div>
        </div>
        <div class="cl-student-banner-actions">
          <button type="button" class="btn btn-primary btn-sm cl-join-btn" data-cl-banner-join>
            <i data-lucide="video" class="ic-sm"></i>
            <span>${u.esc(
              hasJoined
                ? tr('classLive.rejoinBtn', null, 'Gabung Ulang Kelas Live')
                : tr('classLive.joinBtn', null, 'Gabung Kelas Live')
            )}</span>
          </button>
        </div>
      </div>`;

    u.icons(containerEl);

    timerId = setInterval(() => {
      if (destroyed) {
        stopTimer();
        return;
      }
      const el = u.$('[data-cl-banner-timer]', containerEl);
      if (el) el.textContent = formatDurationClock(session.started_at);
    }, 1000);

    const joinBtn = u.$('[data-cl-banner-join]', containerEl);
    joinBtn?.addEventListener('click', async () => {
      const openRes = svc.openMeetingUrl(session.meeting_url);
      if (!openRes.ok) {
        u.toast(openRes.error || tr('classLive.invalidUrl', null, 'Tautan rapat tidak valid.'), { type: 'error' });
        return;
      }
      const rec = await svc.recordAttendance({
        sessionId: session.id,
        classId: classObj.id || session.class_id,
        studentId: user.id,
      });
      if (destroyed) return;
      if (rec && rec.ok && rec.attendance) {
        const hm = formatClockHm(rec.attendance.joined_at);
        u.toast(tr('classLive.attendanceRecordedAt', { time: hm }, `Hadir tercatat • ${hm}`), {
          type: 'success',
          sub: tr('classLive.openingMeetingToast', { provider: prov.name }, `Membuka ruang ${prov.name} di jendela baru.`),
        });
        if (onAttendanceRecorded) {
          try {
            onAttendanceRecorded(rec.attendance);
          } catch (e) {}
        }
      } else if (rec && rec.error) {
        u.toast(rec.error, { type: 'error' });
      }
    });

    return {
      destroy() {
        destroyed = true;
        stopTimer();
      },
    };
  }

  /**
   * Mount panel penuh Kelas Live (untuk tab Kelas Live di sisi Guru maupun Siswa).
   */
  function mount(containerEl, options = {}) {
    const u = EK.u;
    const svc = EK.classLiveService;
    if (!containerEl || !u || !svc || !options.classObj) {
      return { destroy() {} };
    }

    const classObj = { ...options.classObj };
    const user = options.user || (EK.store && EK.store.get().user) || {};
    const myUserId = String(user.id || '');
    const classId = String(classObj.id || '');
    const teacherId = String(classObj.teacher_id || '');
    const isClassTeacher = Boolean(
      myUserId && (myUserId === teacherId || (user.role === 'teacher' && !teacherId))
    );
    const roster = Array.isArray(options.roster) ? options.roster : [];
    const onSessionStateChanged =
      typeof options.onSessionStateChanged === 'function' ? options.onSessionStateChanged : null;

    let destroyed = false;
    let loading = true;
    let migrationRequired = false;
    let errorBanner = '';
    let activeSession = null;
    let liveAttendance = [];
    let myAttendance = null;
    let historySessions = [];
    let submitting = false;
    let ending = false;
    let rtStatus = 'connecting';

    // Form state khusus Guru
    let draftTitle = '';
    let draftUrl = '';
    let draftProvider = 'gmeet';
    let detectedProvider = null;
    let urlValidationError = '';

    let durationTimer = null;
    let unsubRt = null;

    const stopDurationTimer = () => {
      if (durationTimer) {
        clearInterval(durationTimer);
        durationTimer = null;
      }
    };

    const startDurationTimer = () => {
      stopDurationTimer();
      if (!activeSession || activeSession.status !== 'live') return;
      durationTimer = setInterval(() => {
        if (destroyed || !activeSession || activeSession.status !== 'live') {
          stopDurationTimer();
          return;
        }
        const el = u.$('[data-cl-live-timer]', containerEl);
        if (el) el.textContent = formatDurationClock(activeSession.started_at);
      }, 1000);
    };

    const notifyParentSessionState = () => {
      if (onSessionStateChanged) {
        try {
          onSessionStateChanged(activeSession, myAttendance);
        } catch (e) {}
      }
    };

    const refreshAttendanceForActive = async () => {
      if (destroyed || !activeSession) return;
      if (isClassTeacher) {
        const res = await svc.fetchSessionAttendance(activeSession.id, roster);
        if (destroyed) return;
        if (res.ok) {
          liveAttendance = res.attendance || [];
          renderAttendanceSectionOnly();
        }
      } else if (myUserId) {
        const res = await svc.fetchMyAttendance(activeSession.id, myUserId);
        if (destroyed) return;
        if (res.ok) {
          myAttendance = res.attendance || null;
          notifyParentSessionState();
          render();
        }
      }
    };

    const loadAllData = async () => {
      if (destroyed) return;
      loading = true;
      errorBanner = '';
      migrationRequired = false;
      render();

      const [actRes, histRes] = await Promise.all([
        svc.fetchActiveSession(classId),
        svc.fetchSessionHistory(classId, { limit: svc.HISTORY_LIMIT, includeCounts: isClassTeacher }),
      ]);
      if (destroyed) return;

      if (!actRes.ok && actRes.errorCode === 'MIGRATION_REQUIRED') {
        loading = false;
        migrationRequired = true;
        errorBanner = actRes.error || '';
        render();
        return;
      }

      if (!actRes.ok) {
        errorBanner = actRes.error || '';
      }

      activeSession = actRes.ok ? actRes.session : null;
      historySessions = histRes && histRes.ok ? histRes.sessions || [] : [];

      if (activeSession) {
        if (isClassTeacher) {
          const attRes = await svc.fetchSessionAttendance(activeSession.id, roster);
          if (destroyed) return;
          liveAttendance = attRes && attRes.ok ? attRes.attendance || [] : [];
        } else {
          const myRes = await svc.fetchMyAttendance(activeSession.id, myUserId);
          if (destroyed) return;
          myAttendance = myRes && myRes.ok ? myRes.attendance || null : null;
        }
      } else {
        liveAttendance = [];
        myAttendance = null;
      }

      loading = false;
      notifyParentSessionState();
      render();
      startDurationTimer();
    };

    const renderAttendanceSectionOnly = () => {
      if (destroyed || !isClassTeacher || !activeSession) return;
      const attHost = u.$('[data-cl-attendance-host]', containerEl);
      if (!attHost) {
        render();
        return;
      }
      const totalStudents = roster.length;
      const countText =
        totalStudents > 0
          ? tr(
              'classLive.attendanceCountOfTotal',
              { present: liveAttendance.length, total: totalStudents },
              `${liveAttendance.length} / ${totalStudents} Siswa Hadir`
            )
          : tr('classLive.attendanceCount', { present: liveAttendance.length }, `${liveAttendance.length} Siswa Hadir`);

      attHost.innerHTML = `
        <div class="cl-att-head">
          <div class="flex items-center gap-2 flex-wrap">
            <i data-lucide="user-check" class="ic-sm c-emerald"></i>
            <span class="fw-8 t-sm c-ink">${u.esc(tr('classLive.liveAttendanceTitle', null, 'Daftar Hadir Real-Time'))}</span>
            <span class="badge badge-emerald tabular" data-cl-att-counter>${u.esc(countText)}</span>
          </div>
          <button type="button" class="btn btn-secondary btn-xs" data-cl-export-active-csv>
            <i data-lucide="download" class="ic-xs"></i>
            <span>${u.esc(tr('classLive.exportCsvBtn', null, 'Unduh CSV Absensi'))}</span>
          </button>
        </div>
        ${
          liveAttendance.length
            ? `<div class="cl-att-list">
                 ${liveAttendance
                   .map(
                     (a) => `
                       <div class="cl-att-row" data-cl-att-student="${u.esc(a.student_id)}">
                         <div class="flex items-center gap-2 min-w-0 flex-1">
                           ${u.renderUserAvatar({ name: a.full_name, avatarUrl: a.avatar_url, avatarConfig: a.avatar_config }, 32)}
                           <div class="min-w-0 flex-1">
                             <div class="t-sm fw-8 c-ink truncate" data-no-translate="true">${u.esc(a.full_name)}</div>
                             <div class="t-xs fw-6 c-muted">
                               ${u.esc(tr('classLive.joinedAtLabel', { time: formatClockHm(a.joined_at) }, `Masuk pukul ${formatClockHm(a.joined_at)}`))}
                             </div>
                           </div>
                         </div>
                         <span class="cl-att-pill">${u.esc(tr('classLive.presentShort', null, 'Hadir'))}</span>
                       </div>`
                   )
                   .join('')}
               </div>`
            : `<div class="cl-empty-mini">
                 ${u.esc(tr('classLive.waitingStudents', null, 'Menunggu siswa menekan tombol "Gabung Kelas Live". Nama & jam masuk muncul otomatis di sini.'))}
               </div>`
        }`;
      u.icons(attHost);
    };

    const renderHistoryHtml = () => {
      if (!isClassTeacher && !historySessions.length) return '';
      return `
        <section class="cl-history-card stack-3">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h4 class="h-card c-ink">${u.esc(tr('classLive.historyTitle', null, 'Riwayat Sesi & Rekap Absen'))}</h4>
              <p class="t-xs fw-6 c-muted">${u.esc(tr('classLive.historySub', null, 'Menampilkan maksimal 10 sesi Kelas Live terakhir yang telah selesai.'))}</p>
            </div>
            <span class="badge badge-outline tabular">${historySessions.length}</span>
          </div>
          ${
            !historySessions.length
              ? `<div class="cl-empty-mini">${u.esc(tr('classLive.historyEmpty', null, 'Belum ada riwayat sesi Kelas Live yang selesai di kelas ini.'))}</div>`
              : `<div class="cl-history-list">
                   ${historySessions
                     .map((s) => {
                       const prov = svc.getProviderMeta(s.provider);
                       return `
                         <div class="cl-history-row" data-cl-history-id="${u.esc(s.id)}">
                           <div class="min-w-0 flex-1">
                             <div class="flex items-center gap-2 flex-wrap mb-1">
                               <span class="cl-prov-badge ${u.esc(prov.badgeClass)}">${u.esc(prov.name)}</span>
                               <span class="t-xs fw-6 c-muted">${u.esc(formatSessionDateRange(s.started_at, s.ended_at))}</span>
                             </div>
                             <div class="fw-8 t-sm c-ink truncate">${u.esc(s.title)}</div>
                           </div>
                           ${
                             isClassTeacher
                               ? `<div class="flex items-center gap-2 flex-wrap">
                                    <span class="badge badge-emerald tabular">
                                      ${u.esc(tr('classLive.attendanceCount', { present: s.attendance_count || 0 }, `${s.attendance_count || 0} Siswa Hadir`))}
                                    </span>
                                    <button type="button" class="btn btn-secondary btn-xs" data-cl-view-history="${u.esc(s.id)}">
                                      <i data-lucide="users" class="ic-xs"></i>
                                      <span>${u.esc(tr('classLive.viewDetailBtn', null, 'Detail Hadir'))}</span>
                                    </button>
                                    <button type="button" class="btn btn-secondary btn-xs" data-cl-csv-history="${u.esc(s.id)}">
                                      <i data-lucide="download" class="ic-xs"></i>
                                      <span>${u.esc(tr('classLive.csvShortBtn', null, 'CSV'))}</span>
                                    </button>
                                  </div>`
                               : `<span class="badge badge-outline">${u.esc(tr('classLive.endedBadge', null, 'Selesai'))}</span>`
                           }
                         </div>`;
                     })
                     .join('')}
                 </div>`
          }
        </section>`;
    };

    const render = () => {
      if (destroyed) return;

      const rtClass = rtStatus === 'live' ? 'is-live' : rtStatus === 'offline' ? 'is-offline' : 'is-connecting';
      const rtLabel =
        rtStatus === 'live'
          ? tr('classChat.realtimeLive', null, 'Real-Time')
          : rtStatus === 'offline'
            ? tr('classChat.realtimeOffline', null, 'Offline')
            : tr('classChat.realtimeConnecting', null, 'Menyambung…');

      if (migrationRequired) {
        containerEl.innerHTML = `
          <div class="cl-shell p-6 text-center stack-3">
            <span class="cc-empty-ico is-warn mx-auto"><i data-lucide="database" class="ic-lg"></i></span>
            <div class="fw-8 t-sm c-ink">${u.esc(tr('classLive.migrationTitle', null, 'Database Kelas Live Belum Diaktifkan'))}</div>
            <p class="t-xs fw-6 c-muted mx-auto" style="max-width:440px;line-height:1.55">
              ${u.esc(errorBanner || tr('classLive.migrationHint', null, 'Layanan Kelas Live & Absensi Otomatis sedang dalam penyiapan server cloud. Hubungi administrator sekolah atau coba muat ulang beberapa saat lagi.'))}
            </p>
            <div>
              <button type="button" class="btn btn-secondary btn-xs" data-cl-retry>
                <i data-lucide="refresh-cw" class="ic-xs"></i> ${u.esc(tr('common.retry', null, 'Coba Lagi'))}
              </button>
            </div>
          </div>`;
        u.icons(containerEl);
        return;
      }

      if (loading) {
        containerEl.innerHTML = `
          <div class="cl-shell p-6 text-center">
            <div class="t-sm fw-7 c-muted">${u.esc(tr('classLive.loading', null, 'Memuat status Kelas Live…'))}</div>
          </div>`;
        return;
      }

      let mainHtml = '';

      if (activeSession && activeSession.status === 'live') {
        const prov = svc.getProviderMeta(activeSession.provider);
        if (isClassTeacher) {
          mainHtml = `
            <section class="cl-live-hero" data-cl-active-session="${u.esc(activeSession.id)}">
              <div class="flex items-start justify-between gap-3 flex-wrap">
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-2 flex-wrap mb-2">
                    <span class="cl-live-pill"><span class="cl-live-pulse"></span> LIVE</span>
                    <span class="cl-prov-badge ${u.esc(prov.badgeClass)}">${u.esc(prov.name)}</span>
                    <span class="cl-timer-chip tabular" data-cl-live-timer>${u.esc(formatDurationClock(activeSession.started_at))}</span>
                  </div>
                  <h4 class="h-section c-ink">${u.esc(activeSession.title)}</h4>
                  <div class="t-xs fw-6 c-muted mt-1">
                    ${u.esc(tr('classLive.startedAtLabel', { time: formatClockHm(activeSession.started_at) }, `Dimulai pukul ${formatClockHm(activeSession.started_at)}`))}
                  </div>
                </div>
                <span class="cc-rt-pill ${rtClass}">
                  <span class="cc-rt-dot"></span>
                  <span>${u.esc(rtLabel)}</span>
                </span>
              </div>

              <div class="cl-live-actions mt-4">
                <button type="button" class="btn btn-primary btn-sm" data-cl-open-meeting>
                  <i data-lucide="external-link" class="ic-xs"></i>
                  <span>${u.esc(tr('classLive.openMeetingBtn', null, 'Buka Rapat'))}</span>
                </button>
                <button type="button" class="btn btn-secondary btn-sm" data-cl-copy-url>
                  <i data-lucide="copy" class="ic-xs"></i>
                  <span>${u.esc(tr('classLive.copyLinkBtn', null, 'Salin Link'))}</span>
                </button>
                <button type="button" class="btn btn-danger btn-sm ml-auto" data-cl-end-btn ${ending ? 'disabled' : ''}>
                  <i data-lucide="square" class="ic-xs"></i>
                  <span>${u.esc(ending ? tr('classLive.ending', null, 'Mengakhiri…') : tr('classLive.endBtn', null, 'Akhiri Kelas Live'))}</span>
                </button>
              </div>
            </section>

            <section class="cl-att-card stack-3" data-cl-attendance-host></section>`;
        } else {
          const hasJoined = Boolean(myAttendance && myAttendance.joined_at);
          const joinedHm = hasJoined ? formatClockHm(myAttendance.joined_at) : '';
          mainHtml = `
            <section class="cl-live-hero" data-cl-active-session="${u.esc(activeSession.id)}">
              <div class="flex items-start justify-between gap-3 flex-wrap">
                <div class="min-w-0 flex-1">
                  <div class="flex items-center gap-2 flex-wrap mb-2">
                    <span class="cl-live-pill"><span class="cl-live-pulse"></span> LIVE</span>
                    <span class="cl-prov-badge ${u.esc(prov.badgeClass)}">${u.esc(prov.name)}</span>
                    <span class="cl-timer-chip tabular" data-cl-live-timer>${u.esc(formatDurationClock(activeSession.started_at))}</span>
                    ${
                      hasJoined
                        ? `<span class="cl-joined-badge" data-cl-student-joined>
                             <i data-lucide="check-circle-2" class="ic-xs"></i>
                             <span>${u.esc(tr('classLive.attendanceRecordedAt', { time: joinedHm }, `Hadir tercatat • ${joinedHm}`))}</span>
                           </span>`
                        : ''
                    }
                  </div>
                  <h4 class="h-section c-ink">${u.esc(activeSession.title)}</h4>
                  <div class="t-xs fw-6 c-muted mt-1">
                    ${u.esc(tr('classLive.bannerTeacherSub', { teacher: classObj.teacher_name || tr('common.teacher', null, 'Guru') }, `Kelas Live bersama ${classObj.teacher_name || 'Guru'} sedang berlangsung.`))}
                  </div>
                </div>
                <span class="cc-rt-pill ${rtClass}">
                  <span class="cc-rt-dot"></span>
                  <span>${u.esc(rtLabel)}</span>
                </span>
              </div>

              <div class="cl-live-actions mt-4">
                <button type="button" class="btn btn-primary" data-cl-student-join>
                  <i data-lucide="video" class="ic-sm"></i>
                  <span>${u.esc(
                    hasJoined
                      ? tr('classLive.rejoinBtn', null, 'Gabung Ulang Kelas Live')
                      : tr('classLive.joinBtn', null, 'Gabung Kelas Live')
                  )}</span>
                </button>
              </div>
            </section>`;
        }
      } else if (isClassTeacher) {
        mainHtml = `
          <section class="cl-start-card stack-4">
            <div class="flex items-start justify-between gap-3 flex-wrap">
              <div class="flex items-center gap-3 min-w-0">
                <span class="cl-start-ico"><i data-lucide="video" class="ic-md"></i></span>
                <div class="min-w-0">
                  <h4 class="h-card c-ink">${u.esc(tr('classLive.startCardTitle', null, 'Mulai Kelas Live'))}</h4>
                  <p class="t-xs fw-6 c-muted">${u.esc(tr('classLive.startCardSub', null, 'Tempel tautan Google Meet, Zoom, atau Microsoft Teams. Kehadiran siswa tercatat otomatis saat klik Gabung.'))}</p>
                </div>
              </div>
              <span class="cc-rt-pill ${rtClass}">
                <span class="cc-rt-dot"></span>
                <span>${u.esc(rtLabel)}</span>
              </span>
            </div>

            <form class="stack-3" data-cl-start-form>
              <div>
                <label class="label" for="clTitleInput">${u.esc(tr('classLive.titleLabel', null, 'Judul Pertemuan'))}</label>
                <input
                  id="clTitleInput"
                  type="text"
                  class="input"
                  data-cl-title-input
                  maxlength="${svc.MAX_TITLE_CHARS}"
                  required
                  value="${u.esc(draftTitle)}"
                  placeholder="${u.esc(tr('classLive.titlePlaceholder', null, 'Contoh: Pembahasan Jurnal Penyesuaian'))}"
                />
              </div>

              <div class="cl-form-row">
                <div class="min-w-0 flex-1">
                  <label class="label" for="clUrlInput">${u.esc(tr('classLive.urlLabel', null, 'Link Rapat (HTTPS)'))}</label>
                  <input
                    id="clUrlInput"
                    type="url"
                    class="input"
                    data-cl-url-input
                    maxlength="${svc.MAX_URL_CHARS}"
                    required
                    value="${u.esc(draftUrl)}"
                    placeholder="${u.esc(tr('classLive.urlPlaceholder', null, 'https://meet.google.com/abc-defg-hij atau https://zoom.us/j/...'))}"
                  />
                  <div class="cl-url-hint ${urlValidationError ? 'is-error' : detectedProvider ? 'is-ok' : ''}" data-cl-url-hint>
                    ${
                      urlValidationError
                        ? u.esc(urlValidationError)
                        : detectedProvider
                          ? u.esc(
                              tr(
                                'classLive.detectedProvider',
                                { provider: svc.getProviderMeta(detectedProvider).name },
                                `✓ Platform terdeteksi otomatis: ${svc.getProviderMeta(detectedProvider).name}`
                              )
                            )
                          : u.esc(tr('classLive.urlAllowedHint', null, 'Mendukung meet.google.com, *.zoom.us, teams.microsoft.com, teams.live.com, dan LiveKit.'))
                    }
                  </div>
                </div>

                <div class="cl-provider-col">
                  <label class="label" for="clProvSelect">${u.esc(tr('classLive.providerLabel', null, 'Platform Rapat'))}</label>
                  <select id="clProvSelect" class="input" data-cl-provider-select>
                    <option value="gmeet" ${draftProvider === 'gmeet' ? 'selected' : ''}>Google Meet</option>
                    <option value="zoom" ${draftProvider === 'zoom' ? 'selected' : ''}>Zoom</option>
                    <option value="teams" ${draftProvider === 'teams' ? 'selected' : ''}>Microsoft Teams</option>
                    <option value="livekit" ${draftProvider === 'livekit' ? 'selected' : ''}>LiveKit</option>
                  </select>
                </div>
              </div>

              <div class="flex justify-end pt-1">
                <button type="submit" class="btn btn-primary" data-cl-start-btn ${submitting ? 'disabled' : ''}>
                  <i data-lucide="radio" class="ic-sm"></i>
                  <span>${u.esc(submitting ? tr('classLive.starting', null, 'Memulai…') : tr('classLive.startBtn', null, 'Mulai Kelas Live'))}</span>
                </button>
              </div>
            </form>
          </section>`;
      } else {
        mainHtml = `
          <section class="cl-empty-card text-center stack-3">
            <span class="cc-empty-ico mx-auto"><i data-lucide="video-off" class="ic-lg"></i></span>
            <h4 class="h-card c-ink">${u.esc(tr('classLive.studentIdleTitle', null, 'Belum Ada Sesi Kelas Live Aktif'))}</h4>
            <p class="t-xs fw-6 c-muted mx-auto" style="max-width:440px;line-height:1.6">
              ${u.esc(tr('classLive.studentIdleSub', null, 'Ketika Guru memulai sesi Google Meet, Zoom, atau MS Teams untuk kelas ini, banner Kelas Live dan tombol Gabung akan muncul otomatis di sini secara real-time.'))}
            </p>
            <div>
              <span class="cc-rt-pill ${rtClass}">
                <span class="cc-rt-dot"></span>
                <span>${u.esc(rtLabel)}</span>
              </span>
            </div>
          </section>`;
      }

      containerEl.innerHTML = `<div class="cl-shell stack-4" data-cl-shell>${mainHtml}${renderHistoryHtml()}</div>`;
      u.icons(containerEl);

      if (isClassTeacher && activeSession && activeSession.status === 'live') {
        renderAttendanceSectionOnly();
      }
    };

    // Event delegation di dalam containerEl
    u.on(containerEl, 'input', '[data-cl-title-input]', (_, inp) => {
      draftTitle = inp.value || '';
    });

    u.on(containerEl, 'input', '[data-cl-url-input]', (_, inp) => {
      draftUrl = inp.value || '';
      const trimmed = draftUrl.trim();
      const hintEl = u.$('[data-cl-url-hint]', containerEl);
      const selEl = u.$('[data-cl-provider-select]', containerEl);

      if (!trimmed) {
        detectedProvider = null;
        urlValidationError = '';
      } else {
        const check = svc.validateMeetingUrl(trimmed);
        if (check.ok) {
          detectedProvider = check.provider;
          draftProvider = check.provider;
          urlValidationError = '';
          if (selEl) selEl.value = check.provider;
        } else {
          detectedProvider = null;
          urlValidationError = check.error;
        }
      }

      if (hintEl) {
        hintEl.className = `cl-url-hint ${urlValidationError ? 'is-error' : detectedProvider ? 'is-ok' : ''}`;
        hintEl.textContent = urlValidationError
          ? urlValidationError
          : detectedProvider
            ? tr(
                'classLive.detectedProvider',
                { provider: svc.getProviderMeta(detectedProvider).name },
                `✓ Platform terdeteksi otomatis: ${svc.getProviderMeta(detectedProvider).name}`
              )
            : tr('classLive.urlAllowedHint', null, 'Mendukung meet.google.com, *.zoom.us, teams.microsoft.com, teams.live.com, dan LiveKit.');
      }
    });

    u.on(containerEl, 'change', '[data-cl-provider-select]', (_, sel) => {
      draftProvider = sel.value || 'gmeet';
    });

    u.on(containerEl, 'submit', '[data-cl-start-form]', async (e) => {
      e.preventDefault();
      if (destroyed || submitting || !isClassTeacher) return;

      const titleVal = String(u.$('[data-cl-title-input]', containerEl)?.value || draftTitle).trim();
      const urlVal = String(u.$('[data-cl-url-input]', containerEl)?.value || draftUrl).trim();
      const provVal = String(u.$('[data-cl-provider-select]', containerEl)?.value || draftProvider);

      const urlCheck = svc.validateMeetingUrl(urlVal);
      if (!urlCheck.ok) {
        urlValidationError = urlCheck.error;
        const hintEl = u.$('[data-cl-url-hint]', containerEl);
        if (hintEl) {
          hintEl.className = 'cl-url-hint is-error';
          hintEl.textContent = urlCheck.error;
        }
        u.toast(urlCheck.error, { type: 'error' });
        return;
      }

      submitting = true;
      const btn = u.$('[data-cl-start-btn]', containerEl);
      if (btn) btn.disabled = true;

      const res = await svc.startLiveSession({
        classId,
        teacherId: myUserId,
        title: titleVal,
        provider: provVal,
        meetingUrl: urlCheck.url,
      });

      if (destroyed) return;
      submitting = false;

      if (!res.ok) {
        if (btn) btn.disabled = false;
        if (res.errorCode === 'MIGRATION_REQUIRED') {
          migrationRequired = true;
          errorBanner = res.error;
          render();
          return;
        }
        u.toast(res.error || tr('classLive.startFailed', null, 'Gagal memulai Kelas Live.'), { type: 'error' });
        return;
      }

      draftTitle = '';
      draftUrl = '';
      detectedProvider = null;
      urlValidationError = '';
      activeSession = res.session;
      liveAttendance = [];
      notifyParentSessionState();
      render();
      startDurationTimer();
      u.toast(tr('classLive.startedToast', null, 'Kelas Live dimulai! Banner otomatis tampil di layar siswa.'), {
        type: 'success',
      });
    });

    u.on(containerEl, 'click', '[data-cl-open-meeting]', () => {
      if (!activeSession) return;
      const res = svc.openMeetingUrl(activeSession.meeting_url);
      if (!res.ok) {
        u.toast(res.error || tr('classLive.invalidUrl', null, 'Tautan rapat tidak valid.'), { type: 'error' });
      }
    });

    u.on(containerEl, 'click', '[data-cl-copy-url]', async () => {
      if (!activeSession || !activeSession.meeting_url) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(activeSession.meeting_url);
        }
        u.toast(tr('classLive.linkCopiedToast', null, 'Tautan rapat berhasil disalin!'), { type: 'success' });
      } catch (e) {
        u.toast(activeSession.meeting_url, { type: 'info' });
      }
    });

    u.on(containerEl, 'click', '[data-cl-end-btn]', async () => {
      if (destroyed || ending || !isClassTeacher || !activeSession) return;
      const ok = await confirmEndLiveModal(u, activeSession.title);
      if (!ok || destroyed || !activeSession) return;

      ending = true;
      render();

      const endedId = activeSession.id;
      const res = await svc.endLiveSession(endedId, myUserId);
      if (destroyed) return;
      ending = false;

      if (!res.ok) {
        u.toast(res.error || tr('classLive.endFailed', null, 'Gagal mengakhiri Kelas Live.'), { type: 'error' });
        render();
        return;
      }

      stopDurationTimer();
      const finishedCount = liveAttendance.length;
      const finishedSession = { ...(res.session || activeSession), status: 'ended', attendance_count: finishedCount };
      activeSession = null;
      liveAttendance = [];
      historySessions = [finishedSession, ...historySessions.filter((h) => h.id !== finishedSession.id)].slice(
        0,
        svc.HISTORY_LIMIT
      );
      notifyParentSessionState();
      render();
      u.toast(tr('classLive.endedToast', null, 'Kelas Live telah diakhiri dan tersimpan di riwayat.'), {
        type: 'info',
      });
    });

    u.on(containerEl, 'click', '[data-cl-student-join]', async () => {
      if (destroyed || !activeSession || activeSession.status !== 'live') return;
      const prov = svc.getProviderMeta(activeSession.provider);
      const openRes = svc.openMeetingUrl(activeSession.meeting_url);
      if (!openRes.ok) {
        u.toast(openRes.error || tr('classLive.invalidUrl', null, 'Tautan rapat tidak valid.'), { type: 'error' });
        return;
      }
      const rec = await svc.recordAttendance({
        sessionId: activeSession.id,
        classId,
        studentId: myUserId,
      });
      if (destroyed) return;
      if (rec && rec.ok && rec.attendance) {
        myAttendance = rec.attendance;
        render();
        notifyParentSessionState();
        const hm = formatClockHm(rec.attendance.joined_at);
        u.toast(tr('classLive.attendanceRecordedAt', { time: hm }, `Hadir tercatat • ${hm}`), {
          type: 'success',
          sub: tr('classLive.openingMeetingToast', { provider: prov.name }, `Membuka ruang ${prov.name} di jendela baru.`),
        });
      } else if (rec && rec.error) {
        u.toast(rec.error, { type: 'error' });
      }
    });

    u.on(containerEl, 'click', '[data-cl-export-active-csv]', () => {
      if (!activeSession) return;
      svc.exportAttendanceCsv({
        classObj,
        session: activeSession,
        attendance: liveAttendance,
        roster,
      });
      u.toast(tr('classLive.csvExportedToast', null, 'Rekap absensi CSV berhasil diunduh!'), { type: 'success' });
    });

    u.on(containerEl, 'click', '[data-cl-view-history]', (_, btn) => {
      const sid = btn.getAttribute('data-cl-view-history');
      const sess = historySessions.find((s) => s.id === sid);
      if (sess) openHistoryAttendanceModal({ u, svc, classObj, session: sess, roster });
    });

    u.on(containerEl, 'click', '[data-cl-csv-history]', async (_, btn) => {
      const sid = btn.getAttribute('data-cl-csv-history');
      const sess = historySessions.find((s) => s.id === sid);
      if (!sess) return;
      btn.disabled = true;
      try {
        const res = await svc.fetchSessionAttendance(sess.id, roster);
        if (destroyed) return;
        const rows = res && res.ok ? res.attendance || [] : [];
        svc.exportAttendanceCsv({ classObj, session: sess, attendance: rows, roster });
        u.toast(tr('classLive.csvExportedToast', null, 'Rekap absensi CSV berhasil diunduh!'), { type: 'success' });
      } finally {
        if (!destroyed && btn) btn.disabled = false;
      }
    });

    u.on(containerEl, 'click', '[data-cl-retry]', () => {
      boot();
    });

    const handleSessionRealtime = async (payload) => {
      if (destroyed || !payload) return;
      const evt = payload.eventType;
      const nextRow = payload.new || null;
      const oldRow = payload.old || null;

      if (evt === 'DELETE' && oldRow && activeSession && oldRow.id === activeSession.id) {
        stopDurationTimer();
        activeSession = null;
        liveAttendance = [];
        myAttendance = null;
        notifyParentSessionState();
        render();
        return;
      }

      if (nextRow && String(nextRow.class_id || '') === classId) {
        if (nextRow.status === 'live') {
          const isNew = !activeSession || activeSession.id !== nextRow.id;
          activeSession = nextRow;
          if (isNew) {
            liveAttendance = [];
            myAttendance = null;
          }
          notifyParentSessionState();
          render();
          startDurationTimer();
          if (isNew) {
            await refreshAttendanceForActive();
          }
        } else if (nextRow.status === 'ended') {
          if (activeSession && activeSession.id === nextRow.id) {
            stopDurationTimer();
            const countSnap = liveAttendance.length;
            activeSession = null;
            liveAttendance = [];
            myAttendance = null;
            historySessions = [
              { ...nextRow, attendance_count: countSnap },
              ...historySessions.filter((h) => h.id !== nextRow.id),
            ].slice(0, svc.HISTORY_LIMIT);
            notifyParentSessionState();
            render();
            if (!isClassTeacher) {
              u.toast(tr('classLive.endedByTeacherToast', null, 'Sesi Kelas Live telah diakhiri oleh Guru.'), {
                type: 'info',
              });
            }
          } else {
            const histRes = await svc.fetchSessionHistory(classId, {
              limit: svc.HISTORY_LIMIT,
              includeCounts: isClassTeacher,
            });
            if (!destroyed && histRes.ok) {
              historySessions = histRes.sessions || [];
              render();
            }
          }
        }
      }
    };

    const handleAttendanceRealtime = async (payload) => {
      if (destroyed || !payload || !activeSession) return;
      const row = payload.new || payload.old || null;
      if (!row || String(row.session_id || '') !== String(activeSession.id)) return;
      if (isClassTeacher) {
        await refreshAttendanceForActive();
      } else if (String(row.student_id || '') === myUserId && payload.new) {
        myAttendance = payload.new;
        render();
      }
    };

    const boot = async () => {
      if (destroyed) return;
      if (unsubRt) {
        try { unsubRt(); } catch (e) {}
        unsubRt = null;
      }
      unsubRt = svc.subscribeClassLive(classId, {
        onSessionChange: handleSessionRealtime,
        onAttendanceChange: handleAttendanceRealtime,
        onStatus: (st) => {
          if (destroyed) return;
          const next =
            st === 'SUBSCRIBED'
              ? 'live'
              : st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED'
                ? 'offline'
                : 'connecting';
          if (next !== rtStatus) {
            rtStatus = next;
            const rtEl = u.$('.cc-rt-pill', containerEl);
            if (rtEl) {
              rtEl.className = `cc-rt-pill ${next === 'live' ? 'is-live' : next === 'offline' ? 'is-offline' : 'is-connecting'}`;
              const span = rtEl.querySelector('span:last-child');
              if (span) {
                span.textContent =
                  next === 'live'
                    ? tr('classChat.realtimeLive', null, 'Real-Time')
                    : next === 'offline'
                      ? tr('classChat.realtimeOffline', null, 'Offline')
                      : tr('classChat.realtimeConnecting', null, 'Menyambung…');
              }
            }
          }
        },
      });
      await loadAllData();
    };

    boot();

    return {
      destroy() {
        if (destroyed) return;
        destroyed = true;
        stopDurationTimer();
        if (unsubRt) {
          try { unsubRt(); } catch (e) {}
          unsubRt = null;
        }
      },
      syncExternalAttendance(att) {
        if (destroyed || !att) return;
        myAttendance = att;
        render();
      },
    };
  }

  EK.classLivePanel = {
    mount,
    renderStudentLiveBanner,
    formatDurationClock,
    formatClockHm,
  };
})();
