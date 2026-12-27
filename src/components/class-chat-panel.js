// Reusable Real-Time Class Chat Panel (Diskusi Kelas & Chat Privat Guru) — v1.5.0
// Mounted inside Ruang Belajar (Siswa) and Kelola Kelas & Rombel (Guru).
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

  function formatChatTimestamp(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const locale = (EK.i18n && typeof EK.i18n.getLanguage === 'function' && EK.i18n.getLanguage()) || 'id-ID';
    const now = new Date();
    const sameDay =
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate();

    const yest = new Date(now);
    yest.setDate(now.getDate() - 1);
    const isYesterday =
      d.getFullYear() === yest.getFullYear() &&
      d.getMonth() === yest.getMonth() &&
      d.getDate() === yest.getDate();

    let timeStr = '';
    try {
      timeStr = d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false });
    } catch (e) {
      timeStr = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }

    if (sameDay) return timeStr;
    if (isYesterday) {
      return `${tr('classChat.yesterday', null, 'Kemarin')} · ${timeStr}`;
    }
    try {
      const datePart = d.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
      return `${datePart} · ${timeStr}`;
    } catch (e) {
      return `${d.toISOString().slice(5, 10)} · ${timeStr}`;
    }
  }

  function confirmDeleteMessageModal(u) {
    return new Promise((resolve) => {
      if (!u || typeof u.modal !== 'function') {
        resolve(window.confirm(tr('classChat.deleteConfirmMsg', null, 'Hapus pesan ini secara permanen?')));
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
              <span class="ico-box rose"><i data-lucide="trash-2" class="ic-md"></i></span>
              <h3 class="h-card c-ink">${u.esc(tr('classChat.deleteConfirmTitle', null, 'Hapus Pesan?'))}</h3>
            </div>
            <p class="t-sm fw-6 c-muted" style="line-height:1.55">
              ${u.esc(tr('classChat.deleteConfirmMsg', null, 'Pesan yang dihapus tidak dapat dikembalikan dan akan hilang dari ruang chat ini.'))}
            </p>
            <div class="flex justify-end gap-2 mt-5">
              <button type="button" data-cc-del-cancel class="btn btn-secondary btn-sm">${u.esc(tr('common.cancel', null, 'Batal'))}</button>
              <button type="button" data-cc-del-ok class="btn btn-danger btn-sm">${u.esc(tr('classChat.deleteBtn', null, 'Hapus'))}</button>
            </div>
          </div>`,
      });
      u.$('[data-cc-del-cancel]', m.el)?.addEventListener('click', () => {
        settle(false);
        m.close();
      });
      u.$('[data-cc-del-ok]', m.el)?.addEventListener('click', () => {
        settle(true);
        m.close();
      });
    });
  }

  function renderParticipantAvatar(participant, size = 34) {
    const u = EK.u;
    if (!participant) {
      return u && u.renderUserAvatar ? u.renderUserAvatar({ name: '?' }, size) : '';
    }
    if (participant.is_class_teacher && EK.teacherAvatar && typeof EK.teacherAvatar.render === 'function') {
      return EK.teacherAvatar.render(
        {
          role: 'teacher',
          name: participant.full_name,
          teacherAvatarBg: participant.teacher_avatar_bg,
          avatarUrl: participant.avatar_url,
          avatarConfig: participant.avatar_config,
        },
        size,
        { showBadge: false }
      );
    }
    if (u && typeof u.renderUserAvatar === 'function') {
      return u.renderUserAvatar(
        {
          name: participant.full_name,
          avatarUrl: participant.avatar_url,
          avatarImage: participant.avatar_url,
          avatarConfig: participant.avatar_config,
        },
        size
      );
    }
    return '';
  }

  function mount(containerEl, options = {}) {
    const u = EK.u;
    const svc = EK.classChatService;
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
    const onLockChanged = typeof options.onLockChanged === 'function' ? options.onLockChanged : null;

    const MAX_CHARS = svc.MAX_CHARS || 1000;
    const COOLDOWN_MS = svc.SEND_COOLDOWN_MS || 2000;
    const PAGE_SIZE = svc.PAGE_SIZE || 50;

    let destroyed = false;
    let mode = options.initialMode === 'private' ? 'private' : 'group';
    let isChatLocked = Boolean(classObj.is_chat_locked);
    let participantsMap = new Map();
    let teacherInfo = null;
    let studentsList = [];
    let selectedStudentId = options.initialStudentId ? String(options.initialStudentId) : '';
    let studentSearch = '';

    let messages = [];
    let hasMore = false;
    let loadingInitial = true;
    let loadingOlder = false;
    let sending = false;
    let togglingLock = false;
    let deletingIds = new Set();
    let loadSeq = 0;
    let errorBanner = '';
    let migrationRequired = false;
    let rtStatus = 'connecting';
    let hasUnreadBelow = false;
    let hasUnreadGroup = false;
    let hasUnreadPrivate = false;
    const unreadStudentIds = new Set();

    let cooldownUntil = 0;
    let cooldownInterval = null;
    let unsubRt = null;
    let refreshingParticipants = false;

    const getPrivateTabLabel = () =>
      isClassTeacher
        ? tr('classChat.tabPrivateStudent', null, 'Chat Privat Siswa')
        : tr('classChat.tabPrivate', null, 'Chat Privat Guru');

    const getActivePeerId = () => {
      if (mode !== 'private') return '';
      if (isClassTeacher) return selectedStudentId;
      return teacherId || (teacherInfo && teacherInfo.id) || '';
    };

    const getActivePeerInfo = () => {
      const pid = getActivePeerId();
      if (!pid) return null;
      return participantsMap.get(pid) || (pid === teacherId ? teacherInfo : null);
    };

    const isStudentLockedOut = () => !isClassTeacher && mode === 'group' && isChatLocked;

    const clearCooldownTimer = () => {
      if (cooldownInterval) {
        clearInterval(cooldownInterval);
        cooldownInterval = null;
      }
    };

    const getCooldownRemainingMs = () => Math.max(0, cooldownUntil - Date.now());

    const startCooldown = () => {
      cooldownUntil = Date.now() + COOLDOWN_MS;
      clearCooldownTimer();
      syncComposerState();
      cooldownInterval = setInterval(() => {
        if (destroyed) {
          clearCooldownTimer();
          return;
        }
        syncComposerState();
        if (getCooldownRemainingMs() <= 0) {
          clearCooldownTimer();
        }
      }, 250);
    };

    const resolveSender = (senderId) => {
      const sid = String(senderId || '');
      const known = participantsMap.get(sid);
      if (known) return known;
      if (sid && sid === teacherId) {
        return {
          id: sid,
          full_name: classObj.teacher_name || tr('common.teacher', null, 'Guru'),
          role: 'teacher',
          is_class_teacher: true,
          avatar_url: classObj.teacher_avatar_url || '',
          avatar_config: classObj.teacher_avatar_config || {},
          teacher_avatar_bg: classObj.teacher_avatar_bg || 'blue',
        };
      }
      if (sid && sid === myUserId) {
        return {
          id: sid,
          full_name: user.name || tr('common.you', null, 'Kamu'),
          role: isClassTeacher ? 'teacher' : 'student',
          is_class_teacher: isClassTeacher,
          avatar_url: user.avatarUrl || user.avatarImage || '',
          avatar_config: user.avatarConfig || {},
          teacher_avatar_bg: user.teacherAvatarBg || 'blue',
        };
      }
      return {
        id: sid,
        full_name: tr('classChat.roleStudent', null, 'Siswa'),
        role: 'student',
        is_class_teacher: false,
        avatar_url: '',
        avatar_config: {},
      };
    };

    const messageMatchesActiveView = (row) => {
      if (!row || String(row.class_id || '') !== classId) return false;
      const isGroupRow = row.recipient_id === null || row.recipient_id === undefined || row.recipient_id === '';
      if (mode === 'group') return isGroupRow;
      if (isGroupRow) return false;
      const peerId = getActivePeerId();
      if (!peerId || !myUserId) return false;
      const sid = String(row.sender_id || '');
      const rid = String(row.recipient_id || '');
      return (sid === myUserId && rid === peerId) || (sid === peerId && rid === myUserId);
    };

    const refreshParticipantsSilently = async () => {
      if (destroyed || refreshingParticipants) return;
      refreshingParticipants = true;
      try {
        const res = await svc.fetchParticipants(classObj, options.roster || []);
        if (destroyed) return;
        participantsMap = res.map;
        teacherInfo = res.teacher;
        studentsList = res.students;
        const hadPeer = Boolean(selectedStudentId);
        if (isClassTeacher && !selectedStudentId && studentsList.length) {
          selectedStudentId = studentsList[0].id;
        }
        renderStudentPane();
        renderThreadHeader();
        if (mode === 'private' && isClassTeacher && !hadPeer && selectedStudentId) {
          loadActiveConversation();
        } else {
          renderLockBannerAndComposer();
          renderMessagesList({ preserveScroll: true });
        }
      } finally {
        refreshingParticipants = false;
      }
    };

    const buildShellHtml = () => `
      <div class="cc-shell" data-cc-shell>
        <div class="cc-head" data-cc-header></div>
        <div class="cc-body" data-cc-body>
          <aside class="cc-sidebar hidden" data-cc-student-pane></aside>
          <div class="cc-main">
            <div class="cc-thread-head" data-cc-thread-head></div>
            <div class="cc-feed-wrap">
              <div class="cc-feed" data-cc-feed role="log" aria-live="polite"></div>
              <button type="button" class="cc-new-pill hidden" data-cc-jump-bottom>
                <i data-lucide="arrow-down" class="ic-xs"></i>
                <span>${u.esc(tr('classChat.newMessages', null, 'Pesan baru'))}</span>
              </button>
            </div>
            <div class="cc-lock-banner hidden" data-cc-lock-banner></div>
            <form class="cc-composer" data-cc-form>
              <div class="cc-input-wrap">
                <textarea
                  class="cc-textarea"
                  data-cc-input
                  rows="1"
                  maxlength="${MAX_CHARS}"
                  placeholder="${u.esc(tr('classChat.placeholderGroup', null, 'Tulis pesan untuk diskusi kelas…'))}"
                ></textarea>
                <div class="cc-char-counter hidden" data-cc-counter>0 / ${MAX_CHARS}</div>
              </div>
              <button type="submit" class="btn btn-primary cc-send-btn" data-cc-send>
                <i data-lucide="send" class="ic-sm"></i>
                <span data-cc-send-label>${u.esc(tr('classChat.sendBtn', null, 'Kirim'))}</span>
              </button>
            </form>
          </div>
        </div>
      </div>`;

    const renderHeader = () => {
      if (destroyed) return;
      const headEl = u.$('[data-cc-header]', containerEl);
      if (!headEl) return;

      const rtBadgeClass =
        rtStatus === 'live' ? 'is-live' : rtStatus === 'offline' ? 'is-offline' : 'is-connecting';
      const rtLabel =
        rtStatus === 'live'
          ? tr('classChat.realtimeLive', null, 'Real-Time')
          : rtStatus === 'offline'
            ? tr('classChat.realtimeOffline', null, 'Offline')
            : tr('classChat.realtimeConnecting', null, 'Menyambung…');

      const lockBtnHtml =
        isClassTeacher && mode === 'group'
          ? `
            <button
              type="button"
              class="btn btn-xs ${isChatLocked ? 'btn-primary' : 'btn-secondary'} cc-lock-toggle-btn"
              data-cc-toggle-lock
              ${togglingLock ? 'disabled' : ''}
            >
              <i data-lucide="${isChatLocked ? 'unlock' : 'lock'}" class="ic-xs"></i>
              <span>${u.esc(
                isChatLocked
                  ? tr('classChat.unlockDiscussion', null, 'Buka Diskusi')
                  : tr('classChat.lockDiscussion', null, 'Kunci Diskusi')
              )}</span>
            </button>`
          : '';

      headEl.innerHTML = `
        <div class="cc-subtabs" role="tablist" aria-label="${u.esc(tr('classChat.tabTitle', null, 'Chat Kelas'))}">
          <button
            type="button"
            role="tab"
            aria-selected="${mode === 'group' ? 'true' : 'false'}"
            class="cc-subtab ${mode === 'group' ? 'active' : ''}"
            data-cc-mode="group"
          >
            <i data-lucide="messages-square" class="ic-xs"></i>
            <span>${u.esc(tr('classChat.tabGroup', null, 'Diskusi Kelas'))}</span>
            ${hasUnreadGroup && mode !== 'group' ? '<span class="cc-dot" aria-hidden="true"></span>' : ''}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected="${mode === 'private' ? 'true' : 'false'}"
            class="cc-subtab ${mode === 'private' ? 'active' : ''}"
            data-cc-mode="private"
          >
            <i data-lucide="message-circle" class="ic-xs"></i>
            <span>${u.esc(getPrivateTabLabel())}</span>
            ${
              (hasUnreadPrivate || unreadStudentIds.size > 0) && mode !== 'private'
                ? '<span class="cc-dot" aria-hidden="true"></span>'
                : ''
            }
          </button>
        </div>
        <div class="cc-head-right">
          ${lockBtnHtml}
          <span class="cc-rt-pill ${rtBadgeClass}" title="${u.esc(rtLabel)}">
            <span class="cc-rt-dot"></span>
            <span>${u.esc(rtLabel)}</span>
          </span>
        </div>`;

      u.icons(headEl);
    };

    const renderStudentPane = () => {
      if (destroyed) return;
      const bodyEl = u.$('[data-cc-body]', containerEl);
      const paneEl = u.$('[data-cc-student-pane]', containerEl);
      if (!paneEl || !bodyEl) return;

      const showTeacherSplit = isClassTeacher && mode === 'private';
      paneEl.classList.toggle('hidden', !showTeacherSplit);
      bodyEl.classList.toggle('has-sidebar', showTeacherSplit);
      if (!showTeacherSplit) {
        paneEl.innerHTML = '';
        return;
      }

      const q = String(studentSearch || '').trim().toLowerCase();
      const filtered = q
        ? studentsList.filter((s) => s.full_name.toLowerCase().includes(q))
        : studentsList;

      paneEl.innerHTML = `
        <div class="cc-sidebar-head">
          <div class="t-xs fw-9 c-ink">${u.esc(tr('classChat.studentListTitle', null, 'Daftar Siswa'))} (${studentsList.length})</div>
          ${
            studentsList.length > 5
              ? `<input
                   type="search"
                   class="input cc-student-search"
                   data-cc-student-search
                   value="${u.esc(studentSearch)}"
                   placeholder="${u.esc(tr('classChat.searchStudent', null, 'Cari siswa…'))}"
                 />`
              : ''
          }
        </div>

        ${
          studentsList.length
            ? `
              <div class="cc-student-select-mobile">
                <label class="t-xs fw-8 c-muted mb-1 block" for="ccMobStudentSel">${u.esc(tr('classChat.selectStudent', null, 'Pilih Siswa'))}</label>
                <select id="ccMobStudentSel" class="input" data-cc-student-select>
                  ${studentsList
                    .map(
                      (s) => `
                        <option value="${u.esc(s.id)}" ${s.id === selectedStudentId ? 'selected' : ''}>
                          ${u.esc(s.full_name)}${unreadStudentIds.has(s.id) ? ' •' : ''}
                        </option>`
                    )
                    .join('')}
                </select>
              </div>
              <div class="cc-student-list" data-cc-student-list>
                ${
                  filtered.length
                    ? filtered
                        .map((s) => {
                          const active = s.id === selectedStudentId;
                          const hasUnread = unreadStudentIds.has(s.id);
                          return `
                            <button
                              type="button"
                              class="cc-student-item ${active ? 'active' : ''}"
                              data-cc-pick-student="${u.esc(s.id)}"
                            >
                              ${renderParticipantAvatar(s, 32)}
                              <div class="min-w-0 flex-1 text-left">
                                <div class="t-xs fw-8 c-ink truncate" data-no-translate="true">${u.esc(s.full_name)}</div>
                                <div class="cc-student-sub">${u.esc(tr('classChat.roleStudent', null, 'Siswa'))}</div>
                              </div>
                              ${hasUnread ? '<span class="cc-dot" aria-hidden="true"></span>' : ''}
                            </button>`;
                        })
                        .join('')
                    : `<div class="t-xs fw-6 c-muted p-3 text-center">${u.esc(tr('classChat.noStudentMatch', null, 'Siswa tidak ditemukan.'))}</div>`
                }
              </div>`
            : `
              <div class="cc-sidebar-empty">
                <i data-lucide="users" class="ic-md c-muted"></i>
                <div class="t-xs fw-7 c-muted mt-2">${u.esc(tr('classChat.noStudentsInClass', null, 'Belum ada siswa di kelas ini.'))}</div>
              </div>`
        }`;

      u.icons(paneEl);
    };

    const renderThreadHeader = () => {
      if (destroyed) return;
      const thEl = u.$('[data-cc-thread-head]', containerEl);
      if (!thEl) return;

      if (mode === 'group') {
        const count = Math.max(participantsMap.size, studentsList.length + (teacherInfo ? 1 : 0));
        thEl.innerHTML = `
          <div class="flex items-center gap-3 min-w-0 flex-1">
            <span class="cc-thread-ico is-group"><i data-lucide="messages-square" class="ic-sm"></i></span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="fw-8 t-sm c-ink truncate">${u.esc(tr('classChat.tabGroup', null, 'Diskusi Kelas'))} · ${u.esc(classObj.name || '')}</span>
                ${
                  isChatLocked
                    ? `<span class="cc-status-badge is-locked"><i data-lucide="lock" class="ic-xs"></i> ${u.esc(tr('classChat.lockedShort', null, 'Terkunci'))}</span>`
                    : ''
                }
              </div>
              <div class="t-xs fw-6 c-muted truncate">
                ${u.esc(tr('classChat.groupDesc', { count }, `Ruang obrolan bersama Guru & seluruh siswa (${count} anggota)`))}
              </div>
            </div>
          </div>`;
      } else {
        const peer = getActivePeerInfo();
        if (peer) {
          thEl.innerHTML = `
            <div class="flex items-center gap-3 min-w-0 flex-1">
              ${renderParticipantAvatar(peer, 36)}
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="fw-8 t-sm c-ink truncate" data-no-translate="true">${u.esc(peer.full_name)}</span>
                  ${
                    peer.is_class_teacher
                      ? `<span class="cc-role-badge teacher">${u.esc(tr('classChat.roleTeacher', null, 'Guru'))}</span>`
                      : `<span class="cc-role-badge student">${u.esc(tr('classChat.roleStudent', null, 'Siswa'))}</span>`
                  }
                </div>
                <div class="t-xs fw-6 c-muted truncate">
                  ${u.esc(
                    isClassTeacher
                      ? tr('classChat.privateDescTeacher', null, 'Percakapan privat 1-on-1 dengan siswa kelas ini')
                      : tr('classChat.privateDescStudent', null, 'Obrolan privat 1-on-1 langsung dengan Guru pengampu kelas')
                  )}
                </div>
              </div>
            </div>`;
        } else {
          thEl.innerHTML = `
            <div class="flex items-center gap-3 min-w-0 flex-1">
              <span class="cc-thread-ico is-private"><i data-lucide="message-circle" class="ic-sm"></i></span>
              <div class="min-w-0 flex-1">
                <div class="fw-8 t-sm c-ink">${u.esc(getPrivateTabLabel())}</div>
                <div class="t-xs fw-6 c-muted">
                  ${u.esc(
                    isClassTeacher
                      ? tr('classChat.pickStudentHint', null, 'Pilih salah satu siswa untuk memulai chat privat.')
                      : tr('classChat.teacherUnavailable', null, 'Guru pengampu kelas belum ditemukan.')
                  )}
                </div>
              </div>
            </div>`;
        }
      }

      u.icons(thEl);
    };

    const renderLockBannerAndComposer = () => {
      if (destroyed) return;
      const lockEl = u.$('[data-cc-lock-banner]', containerEl);
      if (lockEl) {
        if (mode === 'group' && isChatLocked) {
          lockEl.classList.remove('hidden');
          if (isClassTeacher) {
            lockEl.className = 'cc-lock-banner is-teacher-info';
            lockEl.innerHTML = `
              <i data-lucide="lock" class="ic-sm shrink-0"></i>
              <span>${u.esc(tr('classChat.lockedTeacherBanner', null, 'Diskusi kelas sedang dikunci untuk siswa. Hanya Guru yang dapat mengirim pesan.'))}</span>`;
          } else {
            lockEl.className = 'cc-lock-banner is-student-locked';
            lockEl.innerHTML = `
              <i data-lucide="lock" class="ic-sm shrink-0"></i>
              <span>${u.esc(tr('classChat.lockedBanner', null, 'Diskusi kelas sedang dikunci oleh Guru'))}</span>`;
          }
          u.icons(lockEl);
        } else {
          lockEl.classList.add('hidden');
          lockEl.innerHTML = '';
        }
      }
      syncComposerState();
    };

    const syncComposerState = () => {
      if (destroyed) return;
      const inp = u.$('[data-cc-input]', containerEl);
      const btn = u.$('[data-cc-send]', containerEl);
      const btnLabel = u.$('[data-cc-send-label]', containerEl);
      const counter = u.$('[data-cc-counter]', containerEl);
      if (!inp || !btn) return;

      const noPeer = mode === 'private' && !getActivePeerId();
      const lockedOut = isStudentLockedOut();
      const remMs = getCooldownRemainingMs();
      const remSec = Math.ceil(remMs / 1000);
      const textVal = inp.value || '';
      const charLen = textVal.length;
      const hasText = textVal.trim().length > 0 && charLen <= MAX_CHARS;

      inp.disabled = lockedOut || noPeer || migrationRequired;
      inp.placeholder = lockedOut
        ? tr('classChat.lockedBanner', null, 'Diskusi kelas sedang dikunci oleh Guru')
        : noPeer
          ? tr('classChat.pickStudentHint', null, 'Pilih siswa terlebih dahulu…')
          : mode === 'group'
            ? tr('classChat.placeholderGroup', null, 'Tulis pesan untuk diskusi kelas…')
            : tr('classChat.placeholderPrivate', null, 'Tulis pesan privat…');

      btn.disabled = sending || lockedOut || noPeer || migrationRequired || remMs > 0 || !hasText;

      if (btnLabel) {
        if (sending) {
          btnLabel.textContent = tr('classChat.sending', null, 'Mengirim…');
        } else if (remMs > 0) {
          btnLabel.textContent = tr('classChat.cooldownWait', { sec: remSec }, `Tunggu ${remSec}d`);
        } else {
          btnLabel.textContent = tr('classChat.sendBtn', null, 'Kirim');
        }
      }

      if (counter) {
        const showCounter = charLen >= 800;
        counter.classList.toggle('hidden', !showCounter);
        counter.classList.toggle('is-warn', charLen >= 900 && charLen < 980);
        counter.classList.toggle('is-danger', charLen >= 980);
        if (showCounter) {
          counter.textContent = `${charLen} / ${MAX_CHARS}`;
        }
      }
    };

    const syncJumpPill = () => {
      const pill = u.$('[data-cc-jump-bottom]', containerEl);
      if (!pill) return;
      pill.classList.toggle('hidden', !hasUnreadBelow);
    };

    const renderMessagesList = ({ scrollToBottom = false, preserveScroll = false, prevScrollHeight = 0, prevScrollTop = 0 } = {}) => {
      if (destroyed) return;
      const feedEl = u.$('[data-cc-feed]', containerEl);
      if (!feedEl) return;

      const wasAtBottom = feedEl.scrollHeight - feedEl.scrollTop - feedEl.clientHeight < 80;
      const beforeHeight = prevScrollHeight || feedEl.scrollHeight;
      const beforeTop = prevScrollTop || feedEl.scrollTop;

      if (migrationRequired) {
        feedEl.innerHTML = `
          <div class="cc-empty-state">
            <span class="cc-empty-ico is-warn"><i data-lucide="database" class="ic-lg"></i></span>
            <div class="fw-8 t-sm c-ink mt-3">${u.esc(tr('classChat.migrationTitle', null, 'Database Chat Kelas Belum Diaktifkan'))}</div>
            <p class="t-xs fw-6 c-muted mt-1" style="max-width:420px;line-height:1.55">
              ${u.esc(errorBanner || tr('classChat.migrationHint', null, 'Layanan Chat Real-Time Kelas sedang dalam penyiapan server cloud. Hubungi administrator sekolah atau coba muat ulang beberapa saat lagi.'))}
            </p>
            <button type="button" class="btn btn-secondary btn-xs mt-3" data-cc-retry>
              <i data-lucide="refresh-cw" class="ic-xs"></i> ${u.esc(tr('common.retry', null, 'Coba Lagi'))}
            </button>
          </div>`;
        u.icons(feedEl);
        return;
      }

      if (mode === 'private' && !getActivePeerId()) {
        feedEl.innerHTML = `
          <div class="cc-empty-state">
            <span class="cc-empty-ico"><i data-lucide="message-circle" class="ic-lg"></i></span>
            <div class="fw-8 t-sm c-ink mt-3">${u.esc(
              isClassTeacher
                ? tr('classChat.noStudentsInClass', null, 'Belum ada siswa di kelas ini')
                : tr('classChat.teacherUnavailable', null, 'Guru pengampu kelas belum tersedia')
            )}</div>
            <p class="t-xs fw-6 c-muted mt-1" style="max-width:380px;line-height:1.55">
              ${u.esc(
                isClassTeacher
                  ? tr('classChat.shareCodeHint', { code: classObj.join_code || '' }, `Bagikan kode kelas ${classObj.join_code || ''} agar siswa dapat bergabung dan memulai chat privat.`)
                  : tr('classChat.privateEmptyStudent', null, 'Silakan coba muat ulang beberapa saat lagi.')
              )}
            </p>
          </div>`;
        u.icons(feedEl);
        return;
      }

      if (loadingInitial) {
        feedEl.innerHTML = `
          <div class="cc-empty-state">
            <div class="t-sm fw-7 c-muted">${u.esc(tr('classChat.loading', null, 'Memuat percakapan…'))}</div>
          </div>`;
        return;
      }

      if (errorBanner && !messages.length) {
        feedEl.innerHTML = `
          <div class="cc-empty-state">
            <span class="cc-empty-ico is-warn"><i data-lucide="wifi-off" class="ic-lg"></i></span>
            <div class="fw-8 t-sm c-ink mt-3">${u.esc(tr('classChat.loadErrorTitle', null, 'Gagal Memuat Pesan'))}</div>
            <p class="t-xs fw-6 c-muted mt-1" style="max-width:380px">${u.esc(errorBanner)}</p>
            <button type="button" class="btn btn-secondary btn-xs mt-3" data-cc-retry>
              <i data-lucide="refresh-cw" class="ic-xs"></i> ${u.esc(tr('common.retry', null, 'Coba Lagi'))}
            </button>
          </div>`;
        u.icons(feedEl);
        return;
      }

      if (!messages.length) {
        feedEl.innerHTML = `
          <div class="cc-empty-state">
            <span class="cc-empty-ico"><i data-lucide="${mode === 'group' ? 'messages-square' : 'message-circle'}" class="ic-lg"></i></span>
            <div class="fw-8 t-sm c-ink mt-3">${u.esc(
              mode === 'group'
                ? tr('classChat.emptyGroupTitle', null, 'Belum ada pesan di Diskusi Kelas')
                : tr('classChat.emptyPrivateTitle', null, 'Belum ada pesan privat')
            )}</div>
            <p class="t-xs fw-6 c-muted mt-1" style="max-width:380px;line-height:1.55">
              ${u.esc(
                mode === 'group'
                  ? tr('classChat.emptyGroupDesc', null, 'Mulai tanya jawab materi Ekonomi atau pengumuman ringan bersama anggota kelas ini.')
                  : isClassTeacher
                    ? tr('classChat.emptyPrivateDescTeacher', null, 'Kirim pesan bimbingan pribadi atau umpan balik langsung kepada siswa ini.')
                    : tr('classChat.emptyPrivateDescStudent', null, 'Tanyakan hal yang belum kamu pahami langsung ke Guru pengampu kelasmu secara privat.')
              )}
            </p>
          </div>`;
        u.icons(feedEl);
        return;
      }

      const loadMoreHtml = hasMore
        ? `
          <div class="cc-load-more-wrap">
            <button type="button" class="btn btn-secondary btn-xs cc-load-more-btn" data-cc-load-older ${loadingOlder ? 'disabled' : ''}>
              <i data-lucide="history" class="ic-xs"></i>
              <span>${u.esc(
                loadingOlder
                  ? tr('classChat.loadingOlder', null, 'Memuat pesan lama…')
                  : tr('classChat.loadOlder', null, 'Muat pesan lama')
              )}</span>
            </button>
          </div>`
        : '';

      const rowsHtml = messages
        .map((msg) => {
          const isMe = String(msg.sender_id) === myUserId;
          const sender = resolveSender(msg.sender_id);
          const isMsgTeacher = teacherId
            ? String(msg.sender_id) === String(teacherId)
            : Boolean(sender.is_class_teacher);
          const canDelete = isMe || isClassTeacher;
          const isDeleting = deletingIds.has(msg.id);
          const timeStr = formatChatTimestamp(msg.created_at);

          return `
            <div class="cc-msg ${isMe ? 'is-me' : ''} ${isMsgTeacher ? 'is-teacher' : ''}" data-cc-msg-id="${u.esc(msg.id)}">
              <div class="cc-msg-avatar">${renderParticipantAvatar(sender, 34)}</div>
              <div class="cc-msg-col">
                <div class="cc-msg-meta">
                  <span class="cc-msg-sender" data-no-translate="true">${u.esc(sender.full_name)}</span>
                  ${
                    isMsgTeacher
                      ? `<span class="cc-role-badge teacher">${u.esc(tr('classChat.roleTeacher', null, 'Guru'))}</span>`
                      : ''
                  }
                  <span class="cc-msg-time">${u.esc(timeStr)}</span>
                  ${
                    canDelete
                      ? `<button
                           type="button"
                           class="cc-msg-del-btn"
                           data-cc-delete="${u.esc(msg.id)}"
                           title="${u.esc(tr('classChat.deleteTooltip', null, 'Hapus pesan'))}"
                           aria-label="${u.esc(tr('classChat.deleteTooltip', null, 'Hapus pesan'))}"
                           ${isDeleting ? 'disabled' : ''}
                         >
                           <i data-lucide="trash-2" class="ic-xs"></i>
                         </button>`
                      : ''
                  }
                </div>
                <div class="cc-msg-bubble">
                  <div class="cc-msg-text" data-no-translate="true">${u.esc(msg.content)}</div>
                </div>
              </div>
            </div>`;
        })
        .join('');

      feedEl.innerHTML = `${loadMoreHtml}<div class="cc-msg-list">${rowsHtml}</div>`;
      u.icons(feedEl);

      if (scrollToBottom) {
        feedEl.scrollTop = feedEl.scrollHeight;
        hasUnreadBelow = false;
        syncJumpPill();
      } else if (preserveScroll) {
        const delta = feedEl.scrollHeight - beforeHeight;
        feedEl.scrollTop = beforeTop + Math.max(0, delta);
      } else if (wasAtBottom) {
        feedEl.scrollTop = feedEl.scrollHeight;
        hasUnreadBelow = false;
        syncJumpPill();
      }
    };

    const loadActiveConversation = async () => {
      const seq = ++loadSeq;
      loadingInitial = true;
      loadingOlder = false;
      hasMore = false;
      errorBanner = '';
      migrationRequired = false;
      hasUnreadBelow = false;
      messages = [];

      if (mode === 'group') hasUnreadGroup = false;
      else {
        const pid = getActivePeerId();
        if (pid) unreadStudentIds.delete(pid);
        if (unreadStudentIds.size === 0) hasUnreadPrivate = false;
      }

      renderHeader();
      renderStudentPane();
      renderThreadHeader();
      renderLockBannerAndComposer();
      renderMessagesList();
      syncJumpPill();

      if (mode === 'private' && !getActivePeerId()) {
        loadingInitial = false;
        renderMessagesList();
        return;
      }

      let res = null;
      try {
        res = await svc.fetchMessages({
          classId,
          mode,
          myUserId,
          peerId: getActivePeerId(),
          limit: PAGE_SIZE,
        });
      } catch (err) {
        res = {
          ok: false,
          messages: [],
          hasMore: false,
          error: (err && err.message) || tr('classChat.loadErrorTitle', null, 'Gagal memuat pesan.'),
        };
      }

      if (destroyed || seq !== loadSeq) return;
      loadingInitial = false;

      if (!res || !res.ok) {
        errorBanner = (res && res.error) || tr('classChat.loadErrorTitle', null, 'Gagal memuat pesan.');
        migrationRequired = Boolean(res && res.errorCode === 'MIGRATION_REQUIRED');
        renderLockBannerAndComposer();
        renderMessagesList();
        return;
      }

      messages = res.messages || [];
      hasMore = Boolean(res.hasMore);
      renderMessagesList({ scrollToBottom: true });

      // Jika ada pengirim yang belum ada di peta peserta, segarkan daftar peserta diam-diam
      const hasUnknownSender = messages.some((m) => m && m.sender_id && !participantsMap.has(String(m.sender_id)));
      if (hasUnknownSender) {
        refreshParticipantsSilently();
      }
    };

    const loadOlderMessages = async () => {
      if (destroyed || loadingOlder || !hasMore || !messages.length) return;
      const oldest = messages[0];
      if (!oldest || !oldest.created_at) return;

      const feedEl = u.$('[data-cc-feed]', containerEl);
      const prevHeight = feedEl ? feedEl.scrollHeight : 0;
      const prevTop = feedEl ? feedEl.scrollTop : 0;

      loadingOlder = true;
      const btn = u.$('[data-cc-load-older]', containerEl);
      if (btn) btn.disabled = true;

      const seq = loadSeq;
      const res = await svc.fetchMessages({
        classId,
        mode,
        myUserId,
        peerId: getActivePeerId(),
        beforeCreatedAt: oldest.created_at,
        limit: PAGE_SIZE,
      });

      if (destroyed || seq !== loadSeq) return;
      loadingOlder = false;

      if (!res.ok) {
        u.toast(res.error || tr('classChat.loadErrorTitle', null, 'Gagal memuat pesan lama.'), { type: 'error' });
        if (btn) btn.disabled = false;
        return;
      }

      const existingIds = new Set(messages.map((m) => m.id));
      const olderUnique = (res.messages || []).filter((m) => m && m.id && !existingIds.has(m.id));
      messages = [...olderUnique, ...messages];
      hasMore = Boolean(res.hasMore);
      renderMessagesList({
        preserveScroll: true,
        prevScrollHeight: prevHeight,
        prevScrollTop: prevTop,
      });
    };

    const handleRealtimeInsert = (row) => {
      if (destroyed || !row || !row.id) return;
      if (String(row.class_id || '') !== classId) return;

      const isGroupRow = row.recipient_id === null || row.recipient_id === undefined || row.recipient_id === '';
      const senderId = String(row.sender_id || '');
      const recipientId = String(row.recipient_id || '');

      if (messageMatchesActiveView(row)) {
        if (messages.some((m) => m.id === row.id)) return;
        const feedEl = u.$('[data-cc-feed]', containerEl);
        const atBottom = feedEl ? feedEl.scrollHeight - feedEl.scrollTop - feedEl.clientHeight < 80 : true;
        messages = [...messages, row];

        const shouldScroll = atBottom || senderId === myUserId;
        if (!shouldScroll) {
          hasUnreadBelow = true;
          syncJumpPill();
        }
        renderMessagesList({ scrollToBottom: shouldScroll });

        if (senderId && !participantsMap.has(senderId)) {
          refreshParticipantsSilently();
        }
        return;
      }

      // Pesan masuk untuk tab/siswa lain di kelas yang sama -> tampilkan indikator titik halus
      if (senderId === myUserId) return;
      if (isGroupRow) {
        hasUnreadGroup = true;
        renderHeader();
      } else if (recipientId === myUserId) {
        hasUnreadPrivate = true;
        if (isClassTeacher && senderId) {
          unreadStudentIds.add(senderId);
          renderStudentPane();
        }
        renderHeader();
      }
    };

    const handleRealtimeDelete = (oldRow) => {
      if (destroyed || !oldRow || !oldRow.id) return;
      const idx = messages.findIndex((m) => m.id === oldRow.id);
      if (idx === -1) return;
      const feedEl = u.$('[data-cc-feed]', containerEl);
      const prevTop = feedEl ? feedEl.scrollTop : 0;
      messages = messages.filter((m) => m.id !== oldRow.id);
      deletingIds.delete(oldRow.id);
      renderMessagesList();
      if (feedEl) feedEl.scrollTop = prevTop;
    };

    const handleRealtimeClassUpdate = (updatedClass) => {
      if (destroyed || !updatedClass || String(updatedClass.id) !== classId) return;
      if (typeof updatedClass.is_chat_locked === 'boolean' && updatedClass.is_chat_locked !== isChatLocked) {
        isChatLocked = updatedClass.is_chat_locked;
        classObj.is_chat_locked = isChatLocked;
        renderHeader();
        renderThreadHeader();
        renderLockBannerAndComposer();
        if (onLockChanged) {
          try { onLockChanged(isChatLocked); } catch (e) {}
        }
      }
    };

    const handleSend = async (e) => {
      if (e) e.preventDefault();
      if (destroyed || sending || isStudentLockedOut() || migrationRequired) return;
      if (getCooldownRemainingMs() > 0) return;

      const inp = u.$('[data-cc-input]', containerEl);
      if (!inp) return;
      const rawText = inp.value || '';
      const trimmed = rawText.trim();
      if (!trimmed) return;
      if (trimmed.length > MAX_CHARS) {
        u.toast(tr('classChat.tooLongError', { max: MAX_CHARS }, `Pesan maksimal ${MAX_CHARS} karakter.`), {
          type: 'error',
        });
        return;
      }

      const recipientId = mode === 'private' ? getActivePeerId() : null;
      if (mode === 'private' && !recipientId) return;

      sending = true;
      syncComposerState();

      const res = await svc.sendMessage({
        classId,
        senderId: myUserId,
        recipientId,
        content: trimmed,
      });

      if (destroyed) return;
      sending = false;

      if (!res.ok) {
        if (res.errorCode === 'MIGRATION_REQUIRED') {
          migrationRequired = true;
          errorBanner = res.error;
          renderMessagesList();
        } else {
          u.toast(res.error || tr('classChat.sendFailed', null, 'Gagal mengirim pesan.'), { type: 'error' });
          // Segarkan status kunci jika pengiriman ditolak RLS pada diskusi kelas
          if (res.errorCode === 'RLS_DENIED' && mode === 'group' && !isClassTeacher) {
            svc.fetchClassLockState(classId).then((lockRes) => {
              if (!destroyed && lockRes && lockRes.ok && lockRes.isChatLocked !== isChatLocked) {
                isChatLocked = lockRes.isChatLocked;
                renderHeader();
                renderThreadHeader();
                renderLockBannerAndComposer();
              }
            });
          }
        }
        syncComposerState();
        return;
      }

      inp.value = '';
      inp.style.height = 'auto';
      startCooldown();

      if (res.message && !messages.some((m) => m.id === res.message.id)) {
        messages = [...messages, res.message];
        renderMessagesList({ scrollToBottom: true });
      }
    };

    const handleToggleLock = async () => {
      if (destroyed || !isClassTeacher || togglingLock) return;
      const targetLocked = !isChatLocked;
      togglingLock = true;
      renderHeader();

      const res = await svc.setClassChatLocked(classId, targetLocked);
      if (destroyed) return;
      togglingLock = false;

      if (!res.ok) {
        u.toast(res.error || tr('classChat.lockToggleFailed', null, 'Gagal mengubah status kunci diskusi.'), {
          type: 'error',
        });
        renderHeader();
        return;
      }

      isChatLocked = res.isChatLocked;
      classObj.is_chat_locked = isChatLocked;
      renderHeader();
      renderThreadHeader();
      renderLockBannerAndComposer();
      if (onLockChanged) {
        try { onLockChanged(isChatLocked); } catch (e) {}
      }
      u.toast(
        isChatLocked
          ? tr('classChat.lockedToast', null, 'Diskusi kelas dikunci. Siswa tidak dapat mengirim pesan.')
          : tr('classChat.unlockedToast', null, 'Diskusi kelas dibuka kembali untuk semua siswa.'),
        { type: 'info' }
      );
    };

    const handleDeleteMessage = async (msgId) => {
      if (destroyed || !msgId || deletingIds.has(msgId)) return;
      const ok = await confirmDeleteMessageModal(u);
      if (!ok || destroyed) return;

      deletingIds.add(msgId);
      const delBtn = u.$(`[data-cc-delete="${msgId}"]`, containerEl);
      if (delBtn) delBtn.disabled = true;

      const res = await svc.deleteMessage(msgId);
      if (destroyed) return;
      deletingIds.delete(msgId);

      if (!res.ok) {
        if (delBtn) delBtn.disabled = false;
        u.toast(res.error || tr('classChat.deleteFailed', null, 'Gagal menghapus pesan.'), { type: 'error' });
        return;
      }

      messages = messages.filter((m) => m.id !== msgId);
      renderMessagesList({ preserveScroll: true });
      u.toast(tr('classChat.deletedToast', null, 'Pesan berhasil dihapus.'), { type: 'info' });
    };

    // Render shell awal & pasang event delegation (semua listener hidup di dalam containerEl)
    containerEl.innerHTML = buildShellHtml();
    u.icons(containerEl);

    u.on(containerEl, 'click', '[data-cc-mode]', (_, btn) => {
      const nextMode = btn.getAttribute('data-cc-mode');
      if ((nextMode === 'group' || nextMode === 'private') && nextMode !== mode) {
        mode = nextMode;
        if (mode === 'private' && isClassTeacher && !selectedStudentId && studentsList.length) {
          selectedStudentId = studentsList[0].id;
        }
        loadActiveConversation();
        if (mode === 'private' && isClassTeacher) {
          refreshParticipantsSilently();
        }
      }
    });

    u.on(containerEl, 'click', '[data-cc-toggle-lock]', () => {
      handleToggleLock();
    });

    u.on(containerEl, 'click', '[data-cc-pick-student]', (_, btn) => {
      const sid = btn.getAttribute('data-cc-pick-student') || '';
      if (sid && sid !== selectedStudentId) {
        selectedStudentId = sid;
        unreadStudentIds.delete(sid);
        loadActiveConversation();
      }
    });

    u.on(containerEl, 'change', '[data-cc-student-select]', (_, sel) => {
      const sid = sel.value || '';
      if (sid && sid !== selectedStudentId) {
        selectedStudentId = sid;
        unreadStudentIds.delete(sid);
        loadActiveConversation();
      }
    });

    u.on(containerEl, 'input', '[data-cc-student-search]', (_, inp) => {
      studentSearch = inp.value || '';
      const listEl = u.$('[data-cc-student-list]', containerEl);
      if (!listEl) return;
      const q = studentSearch.trim().toLowerCase();
      const filtered = q
        ? studentsList.filter((s) => s.full_name.toLowerCase().includes(q))
        : studentsList;
      listEl.innerHTML = filtered.length
        ? filtered
            .map((s) => {
              const active = s.id === selectedStudentId;
              const hasUnread = unreadStudentIds.has(s.id);
              return `
                <button
                  type="button"
                  class="cc-student-item ${active ? 'active' : ''}"
                  data-cc-pick-student="${u.esc(s.id)}"
                >
                  ${renderParticipantAvatar(s, 32)}
                  <div class="min-w-0 flex-1 text-left">
                    <div class="t-xs fw-8 c-ink truncate" data-no-translate="true">${u.esc(s.full_name)}</div>
                    <div class="cc-student-sub">${u.esc(tr('classChat.roleStudent', null, 'Siswa'))}</div>
                  </div>
                  ${hasUnread ? '<span class="cc-dot" aria-hidden="true"></span>' : ''}
                </button>`;
            })
            .join('')
        : `<div class="t-xs fw-6 c-muted p-3 text-center">${u.esc(tr('classChat.noStudentMatch', null, 'Siswa tidak ditemukan.'))}</div>`;
    });

    u.on(containerEl, 'click', '[data-cc-load-older]', () => {
      loadOlderMessages();
    });

    u.on(containerEl, 'click', '[data-cc-delete]', (_, btn) => {
      const mid = btn.getAttribute('data-cc-delete');
      if (mid) handleDeleteMessage(mid);
    });

    u.on(containerEl, 'click', '[data-cc-retry]', () => {
      boot();
    });

    u.on(containerEl, 'click', '[data-cc-jump-bottom]', () => {
      const feedEl = u.$('[data-cc-feed]', containerEl);
      if (feedEl) {
        feedEl.scrollTop = feedEl.scrollHeight;
      }
      hasUnreadBelow = false;
      syncJumpPill();
    });

    const feedElInit = u.$('[data-cc-feed]', containerEl);
    if (feedElInit) {
      feedElInit.addEventListener('scroll', () => {
        if (!hasUnreadBelow) return;
        const atBottom = feedElInit.scrollHeight - feedElInit.scrollTop - feedElInit.clientHeight < 60;
        if (atBottom) {
          hasUnreadBelow = false;
          syncJumpPill();
        }
      });
    }

    const formEl = u.$('[data-cc-form]', containerEl);
    if (formEl) {
      formEl.addEventListener('submit', handleSend);
    }

    const inputEl = u.$('[data-cc-input]', containerEl);
    if (inputEl) {
      inputEl.addEventListener('input', () => {
        inputEl.style.height = 'auto';
        inputEl.style.height = `${Math.min(110, Math.max(40, inputEl.scrollHeight))}px`;
        syncComposerState();
      });
      inputEl.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' && !ev.shiftKey) {
          ev.preventDefault();
          handleSend();
        }
      });
    }

    // Boot awal: muat peserta, status kunci terbaru, riwayat 50 pesan, lalu aktifkan Realtime
    const boot = async () => {
      if (destroyed) return;
      loadingInitial = true;
      renderHeader();
      renderStudentPane();
      renderThreadHeader();
      renderLockBannerAndComposer();
      renderMessagesList();

      let partRes = null;
      let lockRes = null;
      try {
        [partRes, lockRes] = await Promise.all([
          svc.fetchParticipants(classObj, options.roster || []).catch(() => null),
          svc.fetchClassLockState(classId).catch(() => null),
        ]);
      } catch (e) {}
      if (destroyed) return;

      if (partRes && partRes.map) {
        participantsMap = partRes.map;
        teacherInfo = partRes.teacher;
        studentsList = partRes.students || [];
      }
      if (isClassTeacher && !selectedStudentId && studentsList.length) {
        selectedStudentId = studentsList[0].id;
      }
      if (lockRes && lockRes.ok) {
        isChatLocked = lockRes.isChatLocked;
        classObj.is_chat_locked = isChatLocked;
      }

      if (unsubRt) {
        try { unsubRt(); } catch (e) {}
        unsubRt = null;
      }
      unsubRt = svc.subscribeClassChat(classId, {
        onInsert: handleRealtimeInsert,
        onDelete: handleRealtimeDelete,
        onClassUpdate: handleRealtimeClassUpdate,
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
            renderHeader();
          }
        },
      });

      await loadActiveConversation();
    };

    boot();

    return {
      destroy() {
        if (destroyed) return;
        destroyed = true;
        clearCooldownTimer();
        if (unsubRt) {
          try { unsubRt(); } catch (e) {}
          unsubRt = null;
        }
      },
      updateRoster(nextRoster = []) {
        if (destroyed) return;
        options.roster = Array.isArray(nextRoster) ? nextRoster : [];
        svc.fetchParticipants(classObj, options.roster).then((partRes) => {
          if (destroyed || !partRes || !partRes.map) return;
          participantsMap = partRes.map;
          teacherInfo = partRes.teacher;
          studentsList = partRes.students || [];
          const hadPeer = Boolean(selectedStudentId);
          if (isClassTeacher && !selectedStudentId && studentsList.length) {
            selectedStudentId = studentsList[0].id;
          }
          renderStudentPane();
          renderThreadHeader();
          if (mode === 'private' && isClassTeacher && !hadPeer && selectedStudentId) {
            loadActiveConversation();
          } else {
            renderLockBannerAndComposer();
          }
        }).catch(() => {});
      },
      openPrivateWithStudent(studentId) {
        if (destroyed || !isClassTeacher || !studentId) return;
        selectedStudentId = String(studentId);
        mode = 'private';
        unreadStudentIds.delete(selectedStudentId);
        loadActiveConversation();
      },
    };
  }

  EK.classChatPanel = {
    mount,
  };
})();
