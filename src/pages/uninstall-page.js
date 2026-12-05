// Client-side controller for the public EkoPuncak Desktop uninstall survey page.
// Handles safe query parsing (textContent only), dynamic textarea placeholders,
// honeypot submission, and transition to the thank-you card.
(function (root) {
  'use strict';

  var MAX_NOTE_LENGTH = 1000;
  var API_ENDPOINT = '/api/feedback';

  var REASON_PLACEHOLDERS = Object.freeze({
    bug_error: 'Bagian atau halaman mana yang mengalami bug/error? Ceritakan singkat agar segera kami perbaiki...',
    performance: 'Kapan aplikasi terasa lambat atau berat (misalnya saat membuka materi, kuis, atau EkoTutor)?',
    missing_feature: 'Fitur atau materi Ekonomi apa yang paling kamu butuhkan di EkoPuncak?',
    finished_exam: 'Selamat atas pencapaianmu! Ada pesan atau kesan selama belajar bersama EkoPuncak?',
    prefer_web_mobile: 'Apa yang membuat versi Web atau HP terasa lebih nyaman dibanding aplikasi Desktop?',
    other: 'Ceritakan sedikit masukanmu agar EkoPuncak bisa menjadi lebih baik...',
  });

  var PRIORITY_ORDER = Object.freeze([
    'bug_error',
    'performance',
    'missing_feature',
    'finished_exam',
    'prefer_web_mobile',
    'other',
  ]);

  var PLATFORM_LABELS = Object.freeze({
    windows: 'Windows',
    win32: 'Windows',
    macos: 'macOS',
    darwin: 'macOS',
    linux: 'Linux',
    desktop: 'Desktop',
  });

  function sanitizeVersionParam(raw) {
    var cleaned = String(raw || '')
      .trim()
      .replace(/[^A-Za-z0-9._+-]/g, '')
      .slice(0, 24);
    return cleaned;
  }

  function sanitizePlatformParam(raw) {
    var cleaned = String(raw || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '')
      .slice(0, 24);
    if (!cleaned) return '';
    return Object.prototype.hasOwnProperty.call(PLATFORM_LABELS, cleaned) ? cleaned : 'desktop';
  }

  function parseQueryMeta(searchStr) {
    var params = new URLSearchParams(String(searchStr || ''));
    var version = sanitizeVersionParam(params.get('v'));
    var platform = sanitizePlatformParam(params.get('platform'));
    var platformLabel = platform ? PLATFORM_LABELS[platform] || 'Desktop' : '';
    return {
      version: version,
      platform: platform || 'windows',
      platformLabel: platformLabel,
    };
  }

  function resolveDynamicPlaceholder(selectedReasons, lastCheckedReason) {
    var selected = Array.isArray(selectedReasons)
      ? selectedReasons.filter(function (code) {
          return Object.prototype.hasOwnProperty.call(REASON_PLACEHOLDERS, code);
        })
      : [];

    if (selected.length === 0) {
      return { reason: '', placeholder: REASON_PLACEHOLDERS.other };
    }

    if (
      lastCheckedReason &&
      selected.indexOf(lastCheckedReason) !== -1 &&
      Object.prototype.hasOwnProperty.call(REASON_PLACEHOLDERS, lastCheckedReason)
    ) {
      return {
        reason: lastCheckedReason,
        placeholder: REASON_PLACEHOLDERS[lastCheckedReason],
      };
    }

    for (var i = 0; i < PRIORITY_ORDER.length; i += 1) {
      var candidate = PRIORITY_ORDER[i];
      if (selected.indexOf(candidate) !== -1) {
        return {
          reason: candidate,
          placeholder: REASON_PLACEHOLDERS[candidate],
        };
      }
    }

    return { reason: selected[0], placeholder: REASON_PLACEHOLDERS.other };
  }

  function initUninstallPage(doc, win) {
    if (!doc) return null;

    var form = doc.getElementById('uninstallSurveyForm');
    var surveyStep = doc.getElementById('surveyStep');
    var thankYouStep = doc.getElementById('thankYouStep');
    var noteInput = doc.getElementById('uninstallNote');
    var noteCounter = doc.getElementById('noteCounter');
    var hpInput = doc.getElementById('hpWebsite');
    var feedbackEl = doc.getElementById('formFeedback');
    var submitBtn = doc.getElementById('submitSurveyBtn');
    var skipBtn = doc.getElementById('skipSurveyBtn');
    var envPill = doc.getElementById('envMetaPill');
    var thankYouBadge = doc.getElementById('thankYouBadge');
    var thankYouHeading = doc.getElementById('thankYouHeading');
    var thankYouCopy = doc.getElementById('thankYouCopy');

    if (!form || !surveyStep || !thankYouStep || !noteInput) {
      return null;
    }

    var checkboxes = Array.prototype.slice.call(
      form.querySelectorAll('input[type="checkbox"][name="reasons"]')
    );

    var queryMeta = parseQueryMeta(win && win.location ? win.location.search : '');
    if (envPill && (queryMeta.version || queryMeta.platformLabel)) {
      var parts = [];
      if (queryMeta.version) parts.push('v' + queryMeta.version);
      if (queryMeta.platformLabel) parts.push(queryMeta.platformLabel);
      if (parts.length > 0) {
        envPill.textContent = 'Desktop ' + parts.join(' \u00B7 ');
        envPill.hidden = false;
      }
    }

    var lastCheckedReason = '';
    var activePrimaryReason = '';
    var isSubmitting = false;

    function showFormError(message) {
      if (!feedbackEl) return;
      if (!message) {
        feedbackEl.textContent = '';
        feedbackEl.hidden = true;
        return;
      }
      feedbackEl.textContent = String(message);
      feedbackEl.hidden = false;
    }

    function getSelectedReasons() {
      var list = [];
      for (var i = 0; i < checkboxes.length; i += 1) {
        if (checkboxes[i].checked) {
          list.push(checkboxes[i].value);
        }
      }
      return list;
    }

    function syncOptionStylesAndPlaceholder() {
      for (var i = 0; i < checkboxes.length; i += 1) {
        var box = checkboxes[i];
        var card = box.closest ? box.closest('.reason-option') : box.parentElement;
        if (card && card.classList) {
          card.classList.toggle('is-checked', Boolean(box.checked));
        }
      }

      var selected = getSelectedReasons();
      if (selected.indexOf(lastCheckedReason) === -1) {
        lastCheckedReason = '';
      }

      var resolved = resolveDynamicPlaceholder(selected, lastCheckedReason);
      activePrimaryReason = resolved.reason;
      noteInput.placeholder = resolved.placeholder;

      if (selected.length > 0) {
        showFormError('');
      }
    }

    function syncNoteCounter() {
      if (noteInput.value.length > MAX_NOTE_LENGTH) {
        noteInput.value = noteInput.value.slice(0, MAX_NOTE_LENGTH);
      }
      var len = noteInput.value.length;
      if (noteCounter) {
        noteCounter.textContent = len + ' / ' + MAX_NOTE_LENGTH;
        if (noteCounter.classList) {
          noteCounter.classList.toggle('is-near-limit', len >= 900);
        }
      }
    }

    function showThankYou(submitted) {
      if (thankYouBadge) {
        thankYouBadge.textContent = submitted
          ? 'Masukanmu sudah kami terima'
          : 'Sampai jumpa di puncak berikutnya';
      }
      if (thankYouHeading) {
        thankYouHeading.textContent = submitted
          ? 'Terima kasih atas masukan berhargamu!'
          : 'Terima kasih dari hati untuk setiap langkah belajarmu!';
      }
      if (thankYouCopy) {
        thankYouCopy.textContent = submitted
          ? 'Masukanmu sudah terkirim ke Raka & tim EkoPuncak dan akan kami jadikan bahan evaluasi untuk membuat EkoPuncak jauh lebih baik. Semoga belajar dan ujian Ekonomimu berjalan lancar dan membuahkan hasil terbaik!'
          : 'Terima kasih banyak sudah meluangkan waktu belajar Ekonomi bersama EkoPuncak. Kami dari Raka & tim EkoPuncak mendoakan semoga perjalanan belajarmu, ulangan harian, hingga ujian Ekonomi berjalan lancar dan membuahkan hasil terbaik.';
      }

      surveyStep.hidden = true;
      thankYouStep.hidden = false;

      if (thankYouHeading && typeof thankYouHeading.focus === 'function') {
        thankYouHeading.setAttribute('tabindex', '-1');
        thankYouHeading.focus();
      }
    }

    function setLoadingState(loading) {
      isSubmitting = loading;
      if (submitBtn) {
        submitBtn.disabled = loading;
        submitBtn.textContent = loading ? 'Mengirim...' : 'Kirim Masukan';
      }
      if (skipBtn) {
        skipBtn.disabled = loading;
      }
    }

    for (var i = 0; i < checkboxes.length; i += 1) {
      checkboxes[i].addEventListener('change', function (evt) {
        var target = evt && evt.target ? evt.target : null;
        if (target && target.checked) {
          lastCheckedReason = target.value;
        } else if (target && lastCheckedReason === target.value) {
          lastCheckedReason = '';
        }
        syncOptionStylesAndPlaceholder();
      });
    }

    noteInput.addEventListener('input', syncNoteCounter);

    if (skipBtn) {
      skipBtn.addEventListener('click', function () {
        if (isSubmitting) return;
        showFormError('');
        showThankYou(false);
      });
    }

    form.addEventListener('submit', function (evt) {
      if (evt && typeof evt.preventDefault === 'function') {
        evt.preventDefault();
      }
      if (isSubmitting) return;

      var reasons = getSelectedReasons();
      if (reasons.length === 0) {
        showFormError('Pilih minimal satu alasan terlebih dahulu, atau klik Lewati jika tidak ingin mengisi survei.');
        if (checkboxes[0] && typeof checkboxes[0].focus === 'function') {
          checkboxes[0].focus();
        }
        return;
      }

      var noteValue = String(noteInput.value || '').trim().slice(0, MAX_NOTE_LENGTH);
      var hpValue = hpInput ? String(hpInput.value || '').trim() : '';

      var payload = {
        type: 'uninstall_survey',
        reasons: reasons,
        primaryReason: activePrimaryReason || reasons[0],
        note: noteValue,
        appVersion: queryMeta.version || 'unknown',
        platform: queryMeta.platform || 'windows',
        website: hpValue,
      };

      showFormError('');
      setLoadingState(true);

      var fetchFn = win && typeof win.fetch === 'function' ? win.fetch.bind(win) : null;
      if (!fetchFn) {
        setLoadingState(false);
        showFormError('Browser tidak mendukung pengiriman otomatis. Kamu tetap bisa klik Lewati.');
        return;
      }

      fetchFn(API_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      })
        .then(function (res) {
          return res
            .json()
            .catch(function () {
              return {};
            })
            .then(function (data) {
              return { ok: Boolean(res.ok), status: res.status, data: data };
            });
        })
        .then(function (result) {
          setLoadingState(false);
          if (result.ok && result.data && result.data.ok !== false) {
            showThankYou(true);
            return;
          }
          var errMsg =
            (result.data && result.data.error) ||
            (result.status === 429
              ? 'Terlalu banyak kiriman dari jaringan ini. Silakan coba lagi nanti atau klik Lewati.'
              : 'Gagal mengirim masukan saat ini. Kamu bisa mencoba lagi atau klik Lewati.');
          showFormError(errMsg);
        })
        .catch(function () {
          setLoadingState(false);
          showFormError('Koneksi sedang bermasalah. Silakan coba lagi atau klik Lewati.');
        });
    });

    if (win && typeof win.addEventListener === 'function') {
      win.addEventListener('storage', function (e) {
        if (!e || e.key !== 'ekopuncak_theme') return;
        var next = e.newValue === 'dark' ? 'dark' : 'light';
        var htmlEl = doc.documentElement;
        if (htmlEl) {
          htmlEl.setAttribute('data-theme', next);
          htmlEl.setAttribute('data-theme-mode', next);
          if (htmlEl.classList) htmlEl.classList.toggle('dark', next === 'dark');
          if (htmlEl.style) htmlEl.style.colorScheme = next;
        }
        var metaTheme = doc.querySelector ? doc.querySelector('meta[name="theme-color"]') : null;
        if (metaTheme) metaTheme.setAttribute('content', next === 'dark' ? '#0B1120' : '#059669');
      });
    }

    syncOptionStylesAndPlaceholder();
    syncNoteCounter();

    return {
      getSelectedReasons: getSelectedReasons,
      syncOptionStylesAndPlaceholder: syncOptionStylesAndPlaceholder,
      showThankYou: showThankYou,
      queryMeta: queryMeta,
    };
  }

  var api = {
    REASON_PLACEHOLDERS: REASON_PLACEHOLDERS,
    PRIORITY_ORDER: PRIORITY_ORDER,
    MAX_NOTE_LENGTH: MAX_NOTE_LENGTH,
    sanitizeVersionParam: sanitizeVersionParam,
    sanitizePlatformParam: sanitizePlatformParam,
    parseQueryMeta: parseQueryMeta,
    resolveDynamicPlaceholder: resolveDynamicPlaceholder,
    initUninstallPage: initUninstallPage,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.EkoPuncakUninstall = api;
    if (root.document) {
      if (root.document.readyState === 'loading') {
        root.document.addEventListener('DOMContentLoaded', function () {
          initUninstallPage(root.document, root);
        });
      } else {
        initUninstallPage(root.document, root);
      }
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
