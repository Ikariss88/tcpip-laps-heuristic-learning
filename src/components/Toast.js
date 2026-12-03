/**
 * Toast Notification System
 * Zero emojis, vector SVG icons.
 */

import { createElement } from '../utils/dom.js';
import { renderIcon } from '../utils/icons.js';

const MAX_ACTIVE_TOASTS = 2;
const DEFAULT_TOAST_DURATION = 3500;
const REMOVE_ANIMATION_MS = 250;
const FAILSAFE_SWEEP_MS = 500;

let toastContainer = null;
let toastIdSeq = 0;
let failsafeIntervalId = null;
const activeToasts = [];

function stripDisallowedSymbols(text) {
  return String(text || '')
    .replace(/[\u2190-\u2199\u2794]/g, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .trim();
}

function normalizeMessage(message) {
  return stripDisallowedSymbols(message).replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Buat dan sediakan Toast Host di level Root Aplikasi (App.js)
 * agar tidak ikut ter-unmount saat berpindah rute antar Modul, Praktik, & CTF.
 */
export function createToastHost() {
  const existing = document.getElementById('xp-toast-stack');
  if (existing) {
    existing.classList.add('toast-container', 'xp-toast-stack');
    toastContainer = existing;
    return existing;
  }

  toastContainer = createElement('div', {
    id: 'xp-toast-stack',
    className: 'toast-container xp-toast-stack',
    attributes: { 'aria-live': 'polite', 'aria-atomic': 'true', role: 'status' }
  });
  return toastContainer;
}

export function getFloatingToastStack() {
  const host = createToastHost();
  if (!document.body.contains(host)) {
    const appRoot = document.querySelector('.app-root') || document.body;
    appRoot.appendChild(host);
  }
  return host;
}

function stopFailsafeIntervalIfIdle() {
  const host = toastContainer || document.getElementById('xp-toast-stack');
  const hasChildren = Boolean(host && host.children.length > 0);
  if (activeToasts.length === 0 && !hasChildren && failsafeIntervalId !== null) {
    clearInterval(failsafeIntervalId);
    failsafeIntervalId = null;
  }
}

function sweepExpiredToasts() {
  const now = Date.now();
  const snapshot = [...activeToasts];

  snapshot.forEach((item) => {
    if (!item.el || !item.el.isConnected) {
      item.cleanup(true);
      return;
    }
    if (item.expiresAt && now >= item.expiresAt) {
      const stuckRemoving = item.isRemoving && now >= item.expiresAt + REMOVE_ANIMATION_MS + 150;
      removeToastById(item.id, stuckRemoving);
    }
  });

  // Bersihkan elemen DOM yatim (jika ada kartu tersisa tanpa entri aktif) yang sudah melewati expiresAt
  const host = toastContainer || document.getElementById('xp-toast-stack');
  if (host) {
    Array.from(host.children).forEach((child) => {
      const tracked = activeToasts.some((t) => t.el === child);
      if (!tracked) {
        const rawExp = Number(child.getAttribute('data-expires-at') || 0);
        if (!rawExp || now >= rawExp) {
          child.remove();
        }
      }
    });
  }

  stopFailsafeIntervalIfIdle();
}

function ensureFailsafeInterval() {
  if (failsafeIntervalId === null) {
    failsafeIntervalId = setInterval(sweepExpiredToasts, FAILSAFE_SWEEP_MS);
  }
}

export function removeToastById(toastId, immediate = false) {
  const idx = activeToasts.findIndex((item) => item.id === toastId);
  if (idx === -1) return;
  const item = activeToasts[idx];
  item.remove(immediate);
}

export function removeToastElement(el, immediate = false) {
  if (!el) return;
  const toastId = el.getAttribute('data-toast-id');
  if (toastId) {
    const found = activeToasts.find((item) => item.id === toastId || item.el === el);
    if (found) {
      found.remove(immediate);
      return;
    }
  }
  const foundByEl = activeToasts.find((item) => item.el === el);
  if (foundByEl) {
    foundByEl.remove(immediate);
    return;
  }
  if (el.parentNode) {
    el.parentNode.removeChild(el);
  }
  stopFailsafeIntervalIfIdle();
}

/**
 * Komponen ToastItem mandiri dengan timer penghapus tersendiri per toast.id,
 * stempel waktu kedaluwarsa (expiresAt), dan pembersihan timer saat benar-benar dihapus.
 */
function createToastItem({
  el,
  type = 'info',
  eventType = null,
  message = '',
  duration = DEFAULT_TOAST_DURATION,
  showClass = 'toast-show',
  leavingClass = 'toast-hide'
}) {
  const id = `toast_${++toastIdSeq}`;
  const safeDuration = Number(duration) > 0 ? Number(duration) : 0;

  el.setAttribute('data-toast-id', id);

  const item = {
    id,
    type,
    eventType: eventType ? String(eventType).trim().toLowerCase() : null,
    normalizedMessage: normalizeMessage(message),
    el,
    timerId: null,
    removeTimerId: null,
    expiresAt: safeDuration > 0 ? Date.now() + safeDuration : null,
    isRemoving: false,
    showClass,
    leavingClass,

    startTimer(ms) {
      if (item.timerId !== null) {
        clearTimeout(item.timerId);
        item.timerId = null;
      }
      if (ms > 0) {
        item.expiresAt = Date.now() + ms;
        el.setAttribute('data-expires-at', String(item.expiresAt));
        item.timerId = setTimeout(() => {
          removeToastById(id, false);
        }, ms);
        ensureFailsafeInterval();
      } else {
        item.expiresAt = null;
        el.removeAttribute('data-expires-at');
      }
    },

    cleanup(removeDom = true) {
      if (item.timerId !== null) {
        clearTimeout(item.timerId);
        item.timerId = null;
      }
      if (item.removeTimerId !== null) {
        clearTimeout(item.removeTimerId);
        item.removeTimerId = null;
      }
      const idx = activeToasts.findIndex((t) => t.id === id);
      if (idx !== -1) {
        activeToasts.splice(idx, 1);
      }
      if (removeDom && el.parentNode) {
        el.parentNode.removeChild(el);
      }
      stopFailsafeIntervalIfIdle();
    },

    remove(immediate = false) {
      if (immediate) {
        item.cleanup(true);
        return;
      }
      if (item.isRemoving) return;
      item.isRemoving = true;

      if (item.timerId !== null) {
        clearTimeout(item.timerId);
        item.timerId = null;
      }

      if (showClass) el.classList.remove(showClass);
      if (leavingClass) el.classList.add(leavingClass);

      item.removeTimerId = setTimeout(() => {
        item.cleanup(true);
      }, REMOVE_ANIMATION_MS);
    }
  };

  item.startTimer(safeDuration);
  return item;
}

function pruneDetachedToasts() {
  for (let i = activeToasts.length - 1; i >= 0; i--) {
    if (!activeToasts[i].el || !activeToasts[i].el.isConnected) {
      activeToasts[i].cleanup(false);
    }
  }
}

function enforceToastQuota() {
  pruneDetachedToasts();
  const stack = getFloatingToastStack();
  while (activeToasts.length >= MAX_ACTIVE_TOASTS) {
    const oldest = activeToasts[0];
    oldest.remove(true);
  }
  while (stack.children.length >= MAX_ACTIVE_TOASTS) {
    stack.firstElementChild?.remove();
  }
}

function findMatchingActiveToast({ eventType = null, type = 'info', cleanMessage = '' }) {
  pruneDetachedToasts();
  const evtKey = eventType ? String(eventType).trim().toLowerCase() : null;
  const msgKey = normalizeMessage(cleanMessage);
  return activeToasts.find((item) => {
    if (item.isRemoving) return false;
    if (evtKey && item.eventType && item.eventType === evtKey) return true;
    if (msgKey && item.normalizedMessage && item.normalizedMessage === msgKey) {
      return !type || !item.type || item.type === type;
    }
    return false;
  });
}

export function enqueueFloatingToast({
  el,
  type = 'info',
  eventType = null,
  message = '',
  duration = DEFAULT_TOAST_DURATION,
  showClass = 'toast-show',
  leavingClass = 'toast-hide'
}) {
  if (typeof document === 'undefined' || !el) return null;
  const stack = getFloatingToastStack();

  // Deduplikasi XP atau notifikasi identik jika masih aktif
  const cleanMsg = stripDisallowedSymbols(message);
  const existing = findMatchingActiveToast({ eventType, type, cleanMessage: cleanMsg });
  if (existing && type === 'xp') {
    const resetMs = Number(duration) > 0 ? Number(duration) : 4000;
    existing.startTimer(resetMs);
    return existing;
  }

  enforceToastQuota();

  const item = createToastItem({
    el,
    type,
    eventType,
    message: cleanMsg,
    duration,
    showClass,
    leavingClass
  });

  activeToasts.push(item);
  stack.appendChild(el);

  if (showClass) {
    requestAnimationFrame(() => {
      el.classList.add(showClass);
    });
  }

  return item;
}

export function showToast({ type = 'info', message, duration = DEFAULT_TOAST_DURATION, eventType = null }) {
  if (typeof document === 'undefined') return null;
  const cleanMessage = stripDisallowedSymbols(message);
  if (!cleanMessage) return null;

  getFloatingToastStack();

  // Cegah duplikasi toast dengan tipe kejadian / pesan yang sama: cukup reset durasi tampilnya (3,5 detik)
  const existing = findMatchingActiveToast({ eventType, type, cleanMessage });
  if (existing) {
    const msgEl = existing.el.querySelector('.toast-message');
    if (msgEl && msgEl.textContent !== cleanMessage) {
      msgEl.textContent = cleanMessage;
      existing.normalizedMessage = normalizeMessage(cleanMessage);
    }
    const resetDuration = duration > 0 ? duration : DEFAULT_TOAST_DURATION;
    existing.startTimer(resetDuration);
    return existing.el;
  }

  const iconNameMap = {
    info: 'info',
    success: 'checkCircle',
    warning: 'alertTriangle',
    error: 'xCircle',
    danger: 'xCircle'
  };

  const iconName = iconNameMap[type] || 'info';
  const iconSvg = renderIcon(iconName, { size: 18 });

  const toast = createElement('div', {
    className: `toast toast-${type}`,
    attributes: {
      role: 'status',
      ...(eventType ? { 'data-toast-event': String(eventType).trim().toLowerCase() } : {})
    },
    children: [
      createElement('span', { className: 'toast-icon', html: iconSvg }),
      createElement('span', { className: 'toast-message', text: cleanMessage }),
      createElement('button', {
        className: 'toast-close',
        attributes: { type: 'button', 'aria-label': 'Tutup notifikasi' },
        html: renderIcon('x', { size: 14 }),
        events: {
          click: () => removeToastElement(toast, false)
        }
      })
    ]
  });

  enqueueFloatingToast({
    el: toast,
    type,
    eventType,
    message: cleanMessage,
    duration,
    showClass: 'toast-show',
    leavingClass: 'toast-hide'
  });

  return toast;
}

export default showToast;
