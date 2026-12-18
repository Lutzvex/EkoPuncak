// Desktop Exam Guard helper: IPC sender verification, before-input-event shortcut filter,
// OS-adaptive fullscreen/alwaysOnTop/contentProtection lockdown, and idempotent fail-safe release.
'use strict';

const EXAM_GUARD_EVENT_CHANNEL = 'exam-guard:event';
const DEFAULT_APP_ORIGIN = 'app://ekopuncak';
const DEFAULT_TRANSITION_GRACE_MS = 500;

const AUTH_OR_RECOVERY_PATH_RE = /^\/(?:login|welcome|onboarding|offline)(?:\.html)?(?:\/|$)/i;

function safeCall(fn, fallback = false) {
  try {
    return fn();
  } catch (e) {
    return fallback;
  }
}

function isTrustedOriginUrl(rawUrl, appOrigin = DEFAULT_APP_ORIGIN) {
  const str = String(rawUrl || '').trim().toLowerCase();
  const base = String(appOrigin || DEFAULT_APP_ORIGIN).trim().toLowerCase().replace(/\/+$/, '');
  return str === base || str.startsWith(`${base}/`);
}

function isTrustedExamGuardSender(event, mainWindow, appOrigin = DEFAULT_APP_ORIGIN) {
  if (!event || !event.sender || !mainWindow) return false;
  if (typeof mainWindow.isDestroyed === 'function' && mainWindow.isDestroyed()) return false;
  if (event.sender !== mainWindow.webContents) return false;

  const senderUrl = safeCall(() => event.sender.getURL(), '');
  const frameUrl = (event.senderFrame && event.senderFrame.url) || '';
  if (!isTrustedOriginUrl(senderUrl, appOrigin)) return false;
  if (frameUrl && !isTrustedOriginUrl(frameUrl, appOrigin)) return false;
  return true;
}

function isAuthOrRecoveryNavigationUrl(rawUrl, appOrigin = DEFAULT_APP_ORIGIN) {
  if (!isTrustedOriginUrl(rawUrl, appOrigin)) return false;
  try {
    const parsed = new URL(String(rawUrl));
    return AUTH_OR_RECOVERY_PATH_RE.test(parsed.pathname || '/');
  } catch (e) {
    return false;
  }
}

/**
 * Pure shortcut filter for Electron webContents 'before-input-event'.
 * Blocks escape, reload, devtools, print, clipboard, history navigation, and capture shortcuts
 * ONLY while active === true, while preserving normal typing, Space, Enter, Tab, Backspace, and plain arrows.
 */
function shouldBlockInputEvent(input, opts = {}) {
  if (!opts || opts.active !== true || !input || typeof input !== 'object') {
    return { block: false, reason: '' };
  }

  const type = String(input.type || 'keyDown');
  const key = String(input.key || '').toLowerCase();
  const code = String(input.code || '');
  const ctrl = Boolean(input.control);
  const meta = Boolean(input.meta);
  const alt = Boolean(input.alt);
  const shift = Boolean(input.shift);
  const accel = ctrl || meta;

  // PrintScreen blocked on both keyDown and keyUp (Windows may trigger capture on either edge)
  if (key === 'printscreen' || code === 'PrintScreen') {
    return { block: true, reason: 'print_screen' };
  }

  if (type !== 'keyDown') {
    return { block: false, reason: '' };
  }

  // Function keys: F11 (fullscreen toggle), F12 (DevTools), F5 (reload)
  if (key === 'f11' || code === 'F11') return { block: true, reason: 'f11' };
  if (key === 'f12' || code === 'F12') return { block: true, reason: 'f12' };
  if (key === 'f5' || code === 'F5') return { block: true, reason: 'f5' };

  // Window close / quit shortcuts
  if (alt && (key === 'f4' || code === 'F4')) return { block: true, reason: 'alt_f4' };
  if (meta && (key === 'q' || code === 'KeyQ')) return { block: true, reason: 'cmd_q' };

  // Browser/history navigation shortcuts
  if (alt && (key === 'arrowleft' || key === 'arrowright' || code === 'ArrowLeft' || code === 'ArrowRight')) {
    return { block: true, reason: 'alt_nav' };
  }
  if (meta && (key === '[' || key === ']' || code === 'BracketLeft' || code === 'BracketRight')) {
    return { block: true, reason: 'cmd_history_nav' };
  }

  // DevTools shortcuts: Ctrl+Shift+I/J/C and macOS Cmd+Option+I/J/C (code check covers Option dead-keys)
  const isDevToolsKey =
    key === 'i' || key === 'j' || key === 'c' ||
    code === 'KeyI' || code === 'KeyJ' || code === 'KeyC';
  if (ctrl && shift && isDevToolsKey) {
    return { block: true, reason: 'devtools_ctrl_shift' };
  }
  if (meta && alt && isDevToolsKey) {
    return { block: true, reason: 'devtools_cmd_option' };
  }

  // Reload / Print / New Window / Close Window / View Source / Save
  if (accel && (key === 'r' || code === 'KeyR')) return { block: true, reason: 'reload' };
  if (accel && (key === 'p' || code === 'KeyP')) return { block: true, reason: 'print' };
  if (accel && (key === 'n' || code === 'KeyN')) return { block: true, reason: 'new_window' };
  if (accel && (key === 'w' || code === 'KeyW')) return { block: true, reason: 'close_window' };
  if (accel && (key === 'u' || code === 'KeyU')) return { block: true, reason: 'view_source' };
  if (accel && (key === 's' || code === 'KeyS') && !shift) return { block: true, reason: 'save' };

  // Clipboard & Select All (Ctrl/Cmd + C, V, X, A)
  if (accel && !alt && (key === 'c' || code === 'KeyC')) return { block: true, reason: 'copy' };
  if (accel && !alt && (key === 'v' || code === 'KeyV')) return { block: true, reason: 'paste' };
  if (accel && !alt && (key === 'x' || code === 'KeyX')) return { block: true, reason: 'cut' };
  if (accel && !alt && (key === 'a' || code === 'KeyA')) return { block: true, reason: 'select_all' };

  // OS screenshot combos (Win+Shift+S / macOS Cmd+Shift+3/4/5)
  if (meta && shift && (key === 's' || code === 'KeyS' || key === '3' || key === '4' || key === '5' || code === 'Digit3' || code === 'Digit4' || code === 'Digit5')) {
    return { block: true, reason: 'os_screenshot_combo' };
  }

  return { block: false, reason: '' };
}

function createExamGuardController(opts = {}) {
  const platform = String(opts.platform || process.platform);
  const transitionGraceMs = Math.max(0, Number(opts.transitionGraceMs ?? DEFAULT_TRANSITION_GRACE_MS));
  const nowFn = typeof opts.nowFn === 'function' ? opts.nowFn : () => Date.now();
  const logFn = typeof opts.logFn === 'function' ? opts.logFn : () => {};

  let active = false;
  let contentProtectionActive = false;
  let enteredAt = 0;
  let savedWindowState = null;

  function captureInitialWindowState(win) {
    return {
      wasFullScreen: safeCall(() => Boolean(win.isFullScreen()), false),
      wasSimpleFullScreen:
        platform === 'darwin' && typeof win.isSimpleFullScreen === 'function'
          ? safeCall(() => Boolean(win.isSimpleFullScreen()), false)
          : false,
      wasMaximized: safeCall(() => Boolean(win.isMaximized()), false),
      wasAlwaysOnTop: safeCall(() => Boolean(win.isAlwaysOnTop()), false),
      wasMenuBarVisible:
        typeof win.isMenuBarVisible === 'function'
          ? safeCall(() => Boolean(win.isMenuBarVisible()), false)
          : false,
    };
  }

  function applyWindowLockdown(win) {
    // 1. OS anti-screenshot & anti-screen-recording protection (Windows & macOS full; Linux safe fallback)
    let cpOk = false;
    try {
      if (typeof win.setContentProtection === 'function') {
        win.setContentProtection(true);
        cpOk = platform === 'win32' || platform === 'darwin';
      }
    } catch (err) {
      cpOk = false;
      logFn('WARN', 'setContentProtection(true) tidak didukung penuh pada platform ini', {
        platform,
        error: err && err.message,
      });
    }
    contentProtectionActive = cpOk;

    // 2. Force-close DevTools if open
    safeCall(() => {
      if (
        win.webContents &&
        typeof win.webContents.isDevToolsOpened === 'function' &&
        win.webContents.isDevToolsOpened()
      ) {
        win.webContents.closeDevTools();
      }
    });

    // 3. Hide menu bar
    safeCall(() => {
      if (typeof win.setMenuBarVisibility === 'function') {
        win.setMenuBarVisibility(false);
      }
    });

    // 4. Restore if minimized & bring visible before entering fullscreen
    safeCall(() => {
      if (typeof win.isMinimized === 'function' && win.isMinimized()) win.restore();
      if (typeof win.isVisible === 'function' && !win.isVisible()) win.show();
    });

    // 5. OS-adaptive fullscreen (macOS simpleFullScreen avoids Spaces animation clash)
    safeCall(() => {
      if (platform === 'darwin' && typeof win.setSimpleFullScreen === 'function') {
        if (!safeCall(() => Boolean(win.isSimpleFullScreen()), false)) {
          win.setSimpleFullScreen(true);
        }
      } else if (typeof win.setFullScreen === 'function') {
        if (!safeCall(() => Boolean(win.isFullScreen()), false)) {
          win.setFullScreen(true);
        }
      }
    });

    // 6. Always-on-top level per OS
    safeCall(() => {
      if (typeof win.setAlwaysOnTop === 'function') {
        win.setAlwaysOnTop(true, platform === 'darwin' ? 'floating' : 'screen-saver');
      }
    });

    safeCall(() => {
      if (typeof win.focus === 'function') win.focus();
    });
  }

  function enable(win, options = {}) {
    if (!win || (typeof win.isDestroyed === 'function' && win.isDestroyed())) {
      return {
        ok: false,
        active: false,
        contentProtectionActive: false,
        platform,
        error: 'Jendela utama tidak tersedia.',
      };
    }

    const wasActive = active;
    if (!wasActive) {
      savedWindowState = captureInitialWindowState(win);
    }

    // Set active & enteredAt BEFORE OS window transitions so initial blur/fullscreen animation falls in grace window
    active = true;
    enteredAt = nowFn();
    applyWindowLockdown(win);

    logFn('INFO', 'Exam Guard Desktop diaktifkan', {
      platform,
      contentProtectionActive,
      rearmed: wasActive,
      assignmentId: options && options.assignmentId ? String(options.assignmentId) : null,
    });

    return {
      ok: true,
      active: true,
      contentProtectionActive,
      platform,
    };
  }

  function release(win, reason = 'manual') {
    const wasActive = active;
    const prev = savedWindowState;

    // Reset state first for guaranteed idempotency even if window methods throw
    active = false;
    contentProtectionActive = false;
    enteredAt = 0;
    savedWindowState = null;

    if (!win || (typeof win.isDestroyed === 'function' && win.isDestroyed())) {
      return {
        ok: true,
        active: false,
        contentProtectionActive: false,
        platform,
        released: wasActive,
      };
    }

    // Always clear content protection defensively even if called redundantly
    safeCall(() => {
      if (typeof win.setContentProtection === 'function') {
        win.setContentProtection(false);
      }
    });

    if (wasActive || prev) {
      safeCall(() => {
        if (typeof win.setAlwaysOnTop === 'function') {
          win.setAlwaysOnTop(Boolean(prev && prev.wasAlwaysOnTop));
        }
      });

      safeCall(() => {
        if (platform === 'darwin' && typeof win.setSimpleFullScreen === 'function') {
          const targetSimple = Boolean(prev && prev.wasSimpleFullScreen);
          if (safeCall(() => Boolean(win.isSimpleFullScreen()), false) !== targetSimple) {
            win.setSimpleFullScreen(targetSimple);
          }
        }
        if (typeof win.setFullScreen === 'function') {
          const targetFs = Boolean(prev && prev.wasFullScreen);
          if (safeCall(() => Boolean(win.isFullScreen()), false) !== targetFs) {
            win.setFullScreen(targetFs);
          }
        }
      });

      safeCall(() => {
        if (
          prev &&
          prev.wasMaximized &&
          !prev.wasFullScreen &&
          !prev.wasSimpleFullScreen &&
          typeof win.maximize === 'function'
        ) {
          win.maximize();
        }
      });

      safeCall(() => {
        if (typeof win.setMenuBarVisibility === 'function') {
          win.setMenuBarVisibility(Boolean(prev && prev.wasMenuBarVisible));
        }
      });

      logFn('INFO', 'Exam Guard Desktop dilepaskan', { platform, reason });
    }

    return {
      ok: true,
      active: false,
      contentProtectionActive: false,
      platform,
      released: wasActive,
    };
  }

  function shouldEmitEvent(eventType, nowMs = nowFn()) {
    if (!active) return false;
    if (eventType === 'close_attempt') return true;
    return nowMs - enteredAt >= transitionGraceMs;
  }

  function emitEvent(win, eventType, extra = {}) {
    const nowMs = nowFn();
    if (!shouldEmitEvent(eventType, nowMs)) return false;
    if (!win || (typeof win.isDestroyed === 'function' && win.isDestroyed())) return false;
    if (!win.webContents || typeof win.webContents.send !== 'function') return false;
    try {
      win.webContents.send(EXAM_GUARD_EVENT_CHANNEL, {
        type: String(eventType),
        platform,
        at: nowMs,
        ...extra,
      });
      return true;
    } catch (e) {
      return false;
    }
  }

  function getStatus() {
    return {
      ok: true,
      active,
      contentProtectionActive,
      platform,
    };
  }

  function getSavedWindowState() {
    return savedWindowState ? { ...savedWindowState } : null;
  }

  return {
    enable,
    release,
    isActive: () => active,
    isContentProtectionActive: () => contentProtectionActive,
    shouldEmitEvent,
    emitEvent,
    getStatus,
    getSavedWindowState,
  };
}

module.exports = {
  EXAM_GUARD_EVENT_CHANNEL,
  DEFAULT_APP_ORIGIN,
  DEFAULT_TRANSITION_GRACE_MS,
  isTrustedOriginUrl,
  isTrustedExamGuardSender,
  isAuthOrRecoveryNavigationUrl,
  shouldBlockInputEvent,
  createExamGuardController,
};
