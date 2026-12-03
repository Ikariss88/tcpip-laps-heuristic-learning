/**
 * Comprehensive Anti-Cheating, Tab-Switch Telemetry, & Deterministic Randomization Utility
 * Dirancang berdasarkan studi pendahuluan SMK Negeri 4 Kota Bandung (Kelas X TJKT 2):
 * 1. Blokir Copy, Cut, Paste, Klik Kanan, dan Seleksi Teks pada halaman Pretest, Posttest, dan Kuis Modul.
 * 2. Blokir Paste & Deteksi Ketikan Berulang/Gibberish pada kolom LAPS Reasoning Log.
 * 3. Deteksi Pindah Tab / Window (visibilitychange & blur) dengan modal peringatan langsung
 *    serta pencatatan ke backend MySQL (cheat_events) dan telemetri lokal untuk dipantau guru.
 * 4. Pengacakan deterministik per akun siswa untuk urutan soal, variasi soal, dan urutan opsi jawaban (A-E / A-D).
 */

import { createElement } from './dom.js';
import { api } from '../api/client.js';
import { showToast } from '../components/Toast.js';

const STORAGE_CHEAT_LOGS = 'tcpip_cheat_events_v1';
const STORAGE_SESSION = 'tcpip_session_user';
const CHEAT_LOG_COOLDOWN_MS = 2500;
const lastCheatLogByKey = new Map();

function canRecordCheatWithCooldown(cooldownKey, cooldownMs = CHEAT_LOG_COOLDOWN_MS) {
  const now = Date.now();
  const prevTs = lastCheatLogByKey.get(cooldownKey) || 0;
  if (now - prevTs < cooldownMs) {
    return false;
  }
  lastCheatLogByKey.set(cooldownKey, now);
  return true;
}

export function getActiveStudentIdentity() {
  try {
    const raw = localStorage.getItem(STORAGE_SESSION);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.username) {
        return {
          id: parsed.id || 0,
          username: String(parsed.username),
          displayName: parsed.displayName || parsed.display_name || parsed.username,
          kelas: parsed.kelas || 'X TJKT 2'
        };
      }
    }
  } catch (e) {}
  return {
    id: 0,
    username: 'siswa_default',
    displayName: 'Siswa',
    kelas: 'X TJKT 2'
  };
}

/**
 * Mengecek apakah pengguna saat ini adalah akun khusus audit ('Tzuii' / 'siswa_tzuii')
 * yang bebas 100% dari deteksi anti-cheating (bebas pindah tab, inspect element, copy-paste).
 */
export function isAuditExemptUser(customUser = null) {
  const identity = customUser || getActiveStudentIdentity();
  const role = String(identity?.role || '').trim().toLowerCase();
  const uname = String(identity?.username || '').trim().toLowerCase();
  const dname = String(identity?.displayName || identity?.display_name || '').trim().toLowerCase();
  return (
    role === 'audit' ||
    uname === 'tzuii' ||
    uname === 'siswa_tzuii' ||
    dname === 'tzuii' ||
    dname === '/tzuii'
  );
}

/**
 * Hash string menjadi integer 32-bit positif (FNV-1a)
 */
export function hashSeed(str) {
  let h = 2166136261 >>> 0;
  const s = String(str || 'siswa_default');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * PRNG deterministik Mulberry32
 */
export function createSeededRandom(seedString) {
  let a = hashSeed(seedString) || 123456789;
  return function nextRand() {
    let t = (a += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Acak array secara deterministik berdasarkan identitas siswa + konteks
 */
export function deterministicShuffle(items, contextKey = 'default', customUsername = null) {
  const arr = Array.isArray(items) ? [...items] : [];
  if (arr.length <= 1) return arr;
  const user = customUsername || getActiveStudentIdentity().username;
  const rand = createSeededRandom(`${user}::${contextKey}`);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Pilih indeks varian secara deterministik per siswa (0 .. count-1)
 */
export function getDeterministicVariantIndex(count, contextKey = 'variant', customUsername = null) {
  if (!count || count <= 1) return 0;
  const user = customUsername || getActiveStudentIdentity().username;
  // Untuk akun pratinjau Tzuii, gunakan indeks 0 secara konsisten agar mudah diuji, kecuali diminta spesifik
  if (String(user).toLowerCase().includes('tzuii')) {
    return 0;
  }
  const h = hashSeed(`${user}::${contextKey}`);
  return h % count;
}

/**
 * Pilih indeks kasus unik simulator secara deterministik berdasarkan user.id / username + idSimulator.
 * Memastikan setiap akun siswa mendapat soal konsisten saat refresh namun berbeda dari siswa lain.
 */
export function getDeterministicSimulatorCaseIndex(count, simulatorId = 'sim', customIdentity = null) {
  if (!count || count <= 1) return 0;
  const identity = customIdentity || getActiveStudentIdentity();
  if (isAuditExemptUser(identity)) {
    return 0;
  }
  const uidPart = identity?.id ? `id:${identity.id}` : '';
  const unamePart = String(identity?.username || 'siswa_default').trim().toLowerCase();
  const seedKey = `${uidPart}::${unamePart}::${simulatorId}`;
  return hashSeed(seedKey) % count;
}

/**
 * Ambil seluruh catatan pelanggaran anti-cheating dari localStorage
 */
export function getLocalCheatEvents(usernameFilter = null) {
  try {
    const raw = localStorage.getItem(STORAGE_CHEAT_LOGS);
    const all = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(all)) return [];
    const filtered = all.filter((e) => !isAuditExemptUser(e));
    if (usernameFilter) {
      return filtered.filter((e) => e.username === usernameFilter);
    }
    return filtered;
  } catch (e) {
    return [];
  }
}

/**
 * Catat pelanggaran anti-cheating (pindah tab, blur window, percobaan paste, inspect/contextmenu)
 */
export function recordCheatEvent(eventType, context = {}) {
  // Akun khusus audit (Tzuii) tidak pernah dicatat sebagai pelanggaran cheating
  if (isAuditExemptUser()) {
    return null;
  }
  const identity = getActiveStudentIdentity();
  const entry = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    userId: identity.id,
    username: identity.username,
    displayName: identity.displayName,
    kelas: identity.kelas || 'X TJKT 2',
    eventType: String(eventType || 'tab_switch'),
    pageContext: String(context.pageContext || window.location.pathname || '/'),
    details: String(context.details || ''),
    tabSwitchCount: Number(context.tabSwitchCount || 1),
    timestamp: new Date().toISOString()
  };

  try {
    const existing = getLocalCheatEvents();
    existing.push(entry);
    localStorage.setItem(STORAGE_CHEAT_LOGS, JSON.stringify(existing.slice(-300)));
  } catch (e) {}

  try {
    if (typeof api.logCheatEvent === 'function') {
      api.logCheatEvent(entry).catch(() => {});
    }
  } catch (e) {}

  return entry;
}

/**
 * Deteksi teks mengetik berulang (repetitive words) atau gibberish (ketikan asal-asalan)
 * pada kolom LAPS Reasoning Log.
 */
export function detectGibberishOrRepetitiveText(rawText) {
  const text = String(rawText || '').trim().toLowerCase();
  if (!text) return { isInvalid: false, reason: '' };

  // 1. Karakter tunggal berulang ekstrem (misal: "aaaaaaa", "1111111")
  if (/(.)\1{5,}/.test(text)) {
    return {
      isInvalid: true,
      reason: 'Terdeteksi pengulangan huruf/karakter yang tidak wajar. Tuliskan kalimat penalaran yang jelas.'
    };
  }

  const words = text.split(/\s+/).filter(Boolean);
  if (words.length >= 5) {
    // 2. Rasio kata unik terlalu rendah (mengulang-ulang kata yang sama untuk memenuhi batas minimal kata)
    const cleanWords = words.map((w) => w.replace(/[^a-z0-9]/g, '')).filter(Boolean);
    const uniqueWords = new Set(cleanWords);
    if (cleanWords.length >= 6 && uniqueWords.size / cleanWords.length < 0.42) {
      return {
        isInvalid: true,
        reason: 'Terdeteksi pengulangan kata yang sama secara berulang-ulang. Gunakan kalimat analisis yang runtut dan bermakna.'
      };
    }

    // 3. Kata yang sama diulang 3 kali berturut-turut
    for (let i = 0; i < cleanWords.length - 2; i++) {
      if (
        cleanWords[i] &&
        cleanWords[i].length > 1 &&
        cleanWords[i] === cleanWords[i + 1] &&
        cleanWords[i] === cleanWords[i + 2]
      ) {
        return {
          isInvalid: true,
          reason: `Kata "${cleanWords[i]}" diulang berturut-turut. Tuliskan uraian analisis secara wajar.`
        };
      }
    }

    // 4. Deteksi gibberish / ketikan acak keyboard (kata panjang tanpa vokal sama sekali, kecuali istilah teknis sah)
    const allowedTechTokens = new Set(['tcp', 'udp', 'http', 'https', 'dns', 'arp', 'syn', 'ack', 'fin', 'rst', 'psh', 'urg', 'ttl', 'ihl', 'tos', 'fcs', 'mac', 'lan', 'wan', 'nat', 'pkt', 'src', 'dst', 'seq', 'win', 'len', 'mss', 'pcap', 'pcapng', 'rfc', 'utp', 'nic', 'ctf', 'ctfa', 'html']);
    let gibberishWordCount = 0;
    for (const w of cleanWords) {
      if (w.length >= 5 && !/[aiueo0-9]/i.test(w) && !allowedTechTokens.has(w)) {
        gibberishWordCount++;
      }
      if (w.length >= 16 && !allowedTechTokens.has(w) && !w.includes('192') && !w.includes('172')) {
        gibberishWordCount++;
      }
    }
    if (gibberishWordCount >= 2) {
      return {
        isInvalid: true,
        reason: 'Terdeteksi susunan huruf acak (gibberish). Tuliskan analisis dalam bahasa Indonesia yang baik.'
      };
    }
  }

  return { isInvalid: false, reason: '' };
}

/**
 * Tampilkan modal peringatan fokus + aktifkan Instant Blur Shield sampai siswa klik konfirmasi
 */
export function showTabSwitchWarningModal({ pageLabel, switchCount, isPracticeOrCtf = false, shieldTarget = null, triggerReason = '' }) {
  const applyBlur = () => {
    if (shieldTarget) {
      shieldTarget.classList.add('anticheat-blur-shield');
    }
  };
  applyBlur();

  const existingModal = document.getElementById('anticheat-tab-warning-modal');
  if (existingModal) {
    const countEl = existingModal.querySelector('.anticheat-modal-count');
    if (countEl) countEl.textContent = `Total Peringatan Fokus Tercatat: ${switchCount} kali`;
    const metaAct = existingModal.querySelector('.anticheat-modal-activity');
    if (metaAct && pageLabel) metaAct.textContent = `Aktivitas: ${pageLabel}`;
    return;
  }

  const modalTitle = isPracticeOrCtf
    ? 'Tetap Fokus pada Tab Praktik & Tantangan!'
    : 'Tetap Fokus pada Tab Pembelajaran!';

  const modal = createElement('div', {
    id: 'anticheat-tab-warning-modal',
    className: 'modal-backdrop-custom anticheat-warning-backdrop',
    attributes: {
      role: 'alertdialog',
      'aria-modal': 'true',
      'aria-label': modalTitle
    },
    children: [
      createElement('div', {
        className: 'modal-card-custom card anticheat-warning-card',
        children: [
          createElement('div', {
            className: 'anticheat-warning-badge-row',
            children: [
              createElement('span', {
                className: 'badge badge-warning',
                text: 'SISTEM PENGAWASAN INTEGRITAS AKADEMIK'
              })
            ]
          }),
          createElement('h3', {
            className: 'anticheat-warning-title',
            text: modalTitle
          }),
          createElement('p', {
            className: 'anticheat-warning-desc',
            text: 'Tetap fokus pada halaman pengerjaan, karena setiap perpindahan tab atau jendela keluar dari halaman ini akan tercatat otomatis ke sistem pemantauan guru.'
          }),
          createElement('div', {
            className: 'anticheat-warning-meta',
            children: [
              createElement('strong', {
                className: 'anticheat-modal-count',
                text: `Total Peringatan Fokus Tercatat: ${switchCount} kali`
              }),
              createElement('span', {
                className: 'text-muted text-xs anticheat-modal-activity',
                text: `Aktivitas: ${pageLabel || 'Pembelajaran & Praktik'}${triggerReason ? ` (${triggerReason})` : ''}`
              })
            ]
          }),
          createElement('div', {
            className: 'anticheat-warning-actions',
            children: [
              createElement('button', {
                className: 'btn btn-primary btn-block btn-flat-no-shadow',
                attributes: { type: 'button', id: 'btn-dismiss-anticheat-modal' },
                text: 'Saya Mengerti & Kembali Fokus Mengerjakan',
                events: {
                  click: () => {
                    if (shieldTarget) {
                      shieldTarget.classList.remove('anticheat-blur-shield');
                    }
                    document.querySelectorAll('.anticheat-blur-shield').forEach((el) => {
                      el.classList.remove('anticheat-blur-shield');
                    });
                    modal.remove();
                  }
                }
              })
            ]
          })
        ]
      })
    ]
  });

  document.body.appendChild(modal);
}

/**
 * Pasang lapisan watermark diagonal statis sangat tipis (opacity 0.035) bertuliskan Nama Lengkap & Kelas Siswa
 */
export function attachStudentWatermark(container) {
  if (!container || isAuditExemptUser()) return;
  if (container.querySelector('.student-integrity-watermark')) return;

  const identity = getActiveStudentIdentity();
  const displayName = identity.displayName || 'Siswa';
  const kelas = identity.kelas && !identity.kelas.includes('XI') ? identity.kelas : 'X TJKT 2';
  const labelText = `${displayName} • ${kelas}`.replace(/[<>&"']/g, '');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220"><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" transform="rotate(-24 160 110)" fill="#64748b" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700">${labelText}</text></svg>`;
  const encodedSvg = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

  container.classList.add('has-integrity-watermark');
  const layer = createElement('div', {
    className: 'student-integrity-watermark',
    attributes: { 'aria-hidden': 'true' },
    style: {
      backgroundImage: encodedSvg
    }
  });
  container.appendChild(layer);
}

/**
 * Kunci Multi-Tab Internal Aplikasi (Single-Tab Session Lock via BroadcastChannel)
 * Memblokir tampilan tab kedua apabila akun siswa sudah membuka TCP/IP Lab di tab lain.
 */
let singleTabChannel = null;
let singleTabUsername = null;
const currentTabId = `tab_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

function renderSingleTabBlockOverlay() {
  if (document.getElementById('single-tab-lock-overlay')) return;
  const mainEl = document.getElementById('app-main');
  if (mainEl) mainEl.classList.add('anticheat-blur-shield');

  const overlay = createElement('div', {
    id: 'single-tab-lock-overlay',
    className: 'modal-backdrop-custom anticheat-warning-backdrop single-tab-lock-backdrop',
    attributes: {
      role: 'alertdialog',
      'aria-modal': 'true',
      'aria-label': 'Sesi Aktif di Tab Lain'
    },
    children: [
      createElement('div', {
        className: 'modal-card-custom card anticheat-warning-card',
        children: [
          createElement('div', {
            className: 'anticheat-warning-badge-row',
            children: [
              createElement('span', {
                className: 'badge badge-warning',
                text: 'KUNCI SESI TAB TUNGGAL'
              })
            ]
          }),
          createElement('h3', {
            className: 'anticheat-warning-title',
            text: 'Tab Ganda Terdeteksi'
          }),
          createElement('p', {
            className: 'anticheat-warning-desc',
            text: 'Aplikasi TCP/IP Lab sedang aktif di tab lain. Tutup tab ini dan lanjutkan belajar pada tab utama.'
          })
        ]
      })
    ]
  });
  document.body.appendChild(overlay);
}

function clearSingleTabBlockOverlay() {
  const existing = document.getElementById('single-tab-lock-overlay');
  if (existing) existing.remove();
  const mainEl = document.getElementById('app-main');
  if (mainEl) mainEl.classList.remove('anticheat-blur-shield');
}

export function syncSingleTabSessionLock(activeUser = null) {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return;

  const isRegularStudent = Boolean(activeUser && activeUser.role === 'siswa' && !isAuditExemptUser(activeUser));
  if (!isRegularStudent) {
    clearSingleTabBlockOverlay();
    if (singleTabChannel) {
      try {
        singleTabChannel.close();
      } catch (e) {}
      singleTabChannel = null;
    }
    singleTabUsername = null;
    return;
  }

  const uname = String(activeUser.username || '').trim().toLowerCase();
  if (singleTabChannel && singleTabUsername === uname) return;

  if (singleTabChannel) {
    try {
      singleTabChannel.close();
    } catch (e) {}
  }

  singleTabUsername = uname;
  const channel = new BroadcastChannel('tcpip_lab_single_tab');
  singleTabChannel = channel;
  let isBlockedDuplicate = false;

  channel.onmessage = (event) => {
    const msg = event?.data || {};
    if (msg.username !== uname || msg.senderTabId === currentTabId) return;

    if (msg.type === 'TAB_HELLO') {
      if (!isBlockedDuplicate) {
        channel.postMessage({
          type: 'TAB_ACTIVE',
          username: uname,
          senderTabId: currentTabId,
          targetTabId: msg.senderTabId
        });
      }
    } else if (msg.type === 'TAB_ACTIVE' && msg.targetTabId === currentTabId) {
      isBlockedDuplicate = true;
      renderSingleTabBlockOverlay();
    } else if (msg.type === 'TAB_CLOSED' && isBlockedDuplicate) {
      isBlockedDuplicate = false;
      clearSingleTabBlockOverlay();
    }
  };

  channel.postMessage({
    type: 'TAB_HELLO',
    username: uname,
    senderTabId: currentTabId
  });

  window.addEventListener('beforeunload', () => {
    if (!isBlockedDuplicate && singleTabChannel) {
      try {
        singleTabChannel.postMessage({
          type: 'TAB_CLOSED',
          username: uname,
          senderTabId: currentTabId
        });
      } catch (e) {}
    }
  }, { once: true });
}

/**
 * Pasang pelindung Pengawasan Integritas Akademik pada kontainer halaman (Modul 1-3, Latihan Praktik LAPS, Challenge CTF)
 * - Instant Blur Shield pada window.blur, visibilitychange, dan tombol PrintScreen
 * - Debounce 3 detik (3000ms) agar 1 perpindahan tab tidak tercatat ganda
 * - Blokir copy, cut, contextmenu, F12, Ctrl+Shift+I -> catat sebagai copy_attempt
 * - Watermark diagonal tipis (opacity 0.035) opsional untuk area Latihan Praktik & CTF
 */
export function attachPageAntiCheatGuard(
  container,
  {
    pageContext = 'assessment',
    pageLabel = 'Pembelajaran & Praktik',
    blockSelection = true,
    monitorTabSwitch = true,
    isPracticeOrCtf = false,
    showWatermark = false,
    getActiveContextLabel = null
  } = {}
) {
  if (!container) return () => {};

  // Akun khusus audit (Tzuii): lewati seluruh blokir, blur shield, watermark, dan deteksi pindah tab
  if (isAuditExemptUser()) {
    return () => {};
  }

  if (blockSelection) {
    container.classList.add('anticheat-protected-surface');
  }

  if (showWatermark) {
    attachStudentWatermark(container);
  }

  let tabSwitchCount = 0;
  let lastTabSwitchTs = 0;

  const resolveContextSuffix = () => {
    if (typeof getActiveContextLabel === 'function') {
      try {
        const sub = String(getActiveContextLabel() || '').trim();
        if (sub) return ` [${sub}]`;
      } catch (e) {}
    }
    return '';
  };

  const logCopyOrInspectAttempt = (reason, cooldownKey = 'copy') => {
    if (!canRecordCheatWithCooldown(cooldownKey, CHEAT_LOG_COOLDOWN_MS)) return;
    recordCheatEvent('copy_attempt', {
      pageContext,
      details: `${reason} pada ${pageLabel}${resolveContextSuffix()}`,
      tabSwitchCount
    });
  };

  const isProtectedAnswerTarget = (target) => {
    if (!target) return false;
    return Boolean(
      target.classList?.contains('laps-reasoning-textarea') ||
      target.classList?.contains('laps-standard-answer-input') ||
      target.classList?.contains('ctf-multipath-input') ||
      target.dataset?.integrityGuard === 'true'
    );
  };

  const handleCopyCut = (e) => {
    const target = e.target;
    const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
    if (!isInput || isProtectedAnswerTarget(target)) {
      e.preventDefault();
      logCopyOrInspectAttempt('Percobaan salin atau potong teks diblokir', 'copy');
      showToast({
        type: 'warning',
        eventType: 'copy',
        duration: 3500,
        message: 'Penyalinan teks soal dan jawaban dinonaktifkan demi integritas pengerjaan mandiri.'
      });
    }
  };

  const handleContextMenu = (e) => {
    e.preventDefault();
    logCopyOrInspectAttempt('Percobaan klik kanan diblokir', 'contextmenu');
    showToast({
      type: 'warning',
      eventType: 'contextmenu',
      duration: 3500,
      message: 'Klik kanan dinonaktifkan demi integritas pengerjaan mandiri.'
    });
  };

  const handleTabLeave = (source, forceReason = '') => {
    if (!document.body.contains(container)) return;
    // Aktifkan Instant Blur Shield seketika (bahkan sebelum debounce)
    container.classList.add('anticheat-blur-shield');

    const now = Date.now();
    if (now - lastTabSwitchTs < 3000) {
      // Tetap pastikan modal fokus tampil bila belum terbuka
      showTabSwitchWarningModal({
        pageLabel: `${pageLabel}${resolveContextSuffix()}`,
        switchCount: Math.max(1, tabSwitchCount),
        isPracticeOrCtf,
        shieldTarget: container,
        triggerReason: forceReason
      });
      return;
    }
    lastTabSwitchTs = now;
    tabSwitchCount += 1;

    const defaultLeaveText = isPracticeOrCtf
      ? 'Meninggalkan tab pengerjaan'
      : 'Meninggalkan tab pembelajaran';

    recordCheatEvent('tab_switch', {
      pageContext,
      details: `${forceReason || defaultLeaveText} pada ${pageLabel}${resolveContextSuffix()}`,
      tabSwitchCount
    });

    showTabSwitchWarningModal({
      pageLabel: `${pageLabel}${resolveContextSuffix()}`,
      switchCount: tabSwitchCount,
      isPracticeOrCtf,
      shieldTarget: container,
      triggerReason: forceReason
    });
  };

  const handleKeyDown = (e) => {
    if (!document.body.contains(container)) return;
    const key = String(e.key || '');
    const code = String(e.code || '');
    const ctrlOrMeta = e.ctrlKey || e.metaKey;

    // PrintScreen -> Instant Blur Shield + Warning
    if (key === 'PrintScreen' || code === 'PrintScreen') {
      e.preventDefault();
      handleTabLeave('printscreen', 'Percobaan tangkapan layar terdeteksi');
      return;
    }

    // F12 atau Ctrl+Shift+I / Ctrl+Shift+J / Ctrl+Shift+C / Ctrl+U
    const isDevToolsShortcut =
      key === 'F12' ||
      (ctrlOrMeta && e.shiftKey && ['i', 'j', 'c'].includes(key.toLowerCase())) ||
      (ctrlOrMeta && key.toLowerCase() === 'u');

    if (isDevToolsShortcut) {
      e.preventDefault();
      logCopyOrInspectAttempt('Percobaan inspeksi elemen diblokir', 'devtools');
      showToast({
        type: 'warning',
        eventType: 'devtools',
        duration: 3500,
        message: 'Akses DevTools / inspeksi elemen dinonaktifkan pada halaman pengerjaan.'
      });
      return;
    }

    // Ctrl+C / Ctrl+X di luar filter input biasa
    if (ctrlOrMeta && ['c', 'x'].includes(key.toLowerCase())) {
      const target = e.target;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (!isInput || isProtectedAnswerTarget(target)) {
        e.preventDefault();
        logCopyOrInspectAttempt(`Pintasan salin/potong (Ctrl+${key.toUpperCase()}) diblokir`, 'copy');
        showToast({
          type: 'warning',
          eventType: 'copy',
          duration: 3500,
          message: 'Penyalinan teks soal dan jawaban dinonaktifkan demi integritas pengerjaan mandiri.'
        });
      }
    }
  };

  const handleKeyUp = (e) => {
    if (!document.body.contains(container)) return;
    if (e.key === 'PrintScreen' || e.code === 'PrintScreen') {
      handleTabLeave('printscreen', 'Tombol tangkapan layar (PrintScreen) terdeteksi');
    }
  };

  container.addEventListener('copy', handleCopyCut);
  container.addEventListener('cut', handleCopyCut);
  container.addEventListener('contextmenu', handleContextMenu);
  window.addEventListener('keydown', handleKeyDown, true);
  window.addEventListener('keyup', handleKeyUp, true);

  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      handleTabLeave('visibilitychange');
    }
  };

  const onWindowBlur = () => {
    handleTabLeave('window_blur');
  };

  if (monitorTabSwitch) {
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onWindowBlur);
  }

  return () => {
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('blur', onWindowBlur);
    window.removeEventListener('keydown', handleKeyDown, true);
    window.removeEventListener('keyup', handleKeyUp, true);
    container.removeEventListener('copy', handleCopyCut);
    container.removeEventListener('cut', handleCopyCut);
    container.removeEventListener('contextmenu', handleContextMenu);
    container.classList.remove('anticheat-blur-shield');
  };
}

/**
 * Pasang proteksi anti-salin, anti-tempel, anti-potong, dan anti-drag-drop
 * pada kolom Pertanyaan 1 (input) dan Pertanyaan 2 (textarea) di Latihan Praktik & Challenge CTF.
 */
export function attachReasoningAntiPasteGuard(
  fieldEl,
  {
    missionSlug = 'laps',
    stepNumber = 1,
    questionLabel = 'Pertanyaan 2 Penalaran',
    onPasteBlocked = null
  } = {}
) {
  if (!fieldEl) return;

  if (fieldEl.tagName === 'INPUT') {
    fieldEl.setAttribute('autocomplete', 'off');
  }

  // Akun khusus audit (Tzuii): izinkan paste/copy bebas saat mengaudit
  if (isAuditExemptUser()) {
    return;
  }

  fieldEl.dataset.integrityGuard = 'true';

  const blockPasteOrDrop = (e, isDrop = false) => {
    e.preventDefault();
    e.stopPropagation();
    const actionLabel = isDrop ? 'drop' : 'paste';
    if (canRecordCheatWithCooldown('paste_blocked', CHEAT_LOG_COOLDOWN_MS)) {
      recordCheatEvent('paste_blocked', {
        pageContext: `/misi/${missionSlug}`,
        details: `Blokir ${actionLabel} pada ${questionLabel} (${missionSlug} - Tahap ${stepNumber})`
      });
    }
    if (!isDrop && typeof onPasteBlocked === 'function') {
      onPasteBlocked();
    } else {
      showToast({
        type: 'warning',
        eventType: 'paste',
        duration: 3500,
        message: isDrop
          ? 'Fitur seret dan lepas teks dinonaktifkan. Ketikkan jawaban secara mandiri!'
          : 'Fitur tempel (Paste) dinonaktifkan. Ketikkan jawaban dan penalaran secara mandiri!'
      });
    }
  };

  const blockCopyOrCut = (e, isCut = false) => {
    e.preventDefault();
    e.stopPropagation();
    const actionLabel = isCut ? 'potong teks (Cut)' : 'salin teks (Copy)';
    if (canRecordCheatWithCooldown('copy', CHEAT_LOG_COOLDOWN_MS)) {
      recordCheatEvent('copy_attempt', {
        pageContext: `/misi/${missionSlug}`,
        details: `Blokir ${actionLabel} pada ${questionLabel} (${missionSlug} - Tahap ${stepNumber})`
      });
    }
    showToast({
      type: 'warning',
      eventType: 'copy',
      duration: 3500,
      message: isCut
        ? 'Pemotongan teks jawaban dinonaktifkan demi integritas pengerjaan mandiri.'
        : 'Penyalinan teks jawaban dinonaktifkan demi integritas pengerjaan mandiri.'
    });
  };

  fieldEl.addEventListener('paste', (e) => blockPasteOrDrop(e, false));
  fieldEl.addEventListener('drop', (e) => blockPasteOrDrop(e, true));
  fieldEl.addEventListener('dragover', (e) => e.preventDefault());
  fieldEl.addEventListener('copy', (e) => blockCopyOrCut(e, false));
  fieldEl.addEventListener('cut', (e) => blockCopyOrCut(e, true));
}

export const attachAnswerFieldIntegrityGuard = attachReasoningAntiPasteGuard;
