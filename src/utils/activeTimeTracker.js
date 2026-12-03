/**
 * Silent Background Active Time Tracker (6 Main Learning Sessions)
 * - modul1_seconds (/modul/modul-1)
 * - modul2_seconds (/modul/modul-2)
 * - modul3_seconds (/modul/modul-3)
 * - praktik1_seconds (/misi/modul-1)
 * - praktik2_seconds (/misi/modul-2)
 * - ctf_seconds (/misi/ctf-wireshark)
 *
 * Aturan ketat:
 * 1. Sepenuhnya diam-diam di belakang layar (TIDAK menampilkan jam/stopwatch/loading pada tampilan siswa).
 * 2. Hanya menghitung saat tab aktif (document.visibilityState === 'visible').
 * 3. Otomatis menjeda apabila tidak ada aktivitas (mouse, keyboard, scroll, touch) > 120 detik.
 * 4. Sinkron ke MySQL setiap 10 detik, saat perpindahan rute, saat submit/tuntas, dan saat visibilitychange/beforeunload.
 * 5. Berhenti permanen (dikunci) begitu sesi terkait berstatus selesai.
 */

import { parseSectionWrongsMap } from './scoringEngine.js';

const STORAGE_SESSION_KEY = 'tcpip_session_user';
const STORAGE_METRICS_BY_USER = 'tcpip_local_session_metrics_by_user';
const IDLE_THRESHOLD_MS = 120 * 1000;
const SYNC_INTERVAL_MS = 10 * 1000;

const VALID_SESSIONS = ['modul1', 'modul2', 'modul3', 'praktik1', 'praktik2', 'ctf'];

function getEmptyMetrics() {
  return {
    modul1_seconds: 0,
    modul2_seconds: 0,
    modul3_seconds: 0,
    praktik1_seconds: 0,
    praktik2_seconds: 0,
    ctf_seconds: 0,
    modul1_locked: false,
    modul2_locked: false,
    modul3_locked: false,
    praktik1_locked: false,
    praktik2_locked: false,
    ctf_locked: false,
    modul1_sections_done: 0,
    modul2_sections_done: 0,
    modul3_sections_done: 0,
    modul1_drill_wrong: 0,
    modul2_drill_wrong: 0,
    modul3_drill_wrong: 0,
    modul1_drill_solved: false,
    modul2_drill_solved: false,
    modul3_drill_solved: false,
    modul1_section_wrongs: { 0: 0, 1: 0, 2: 0, 3: 0 },
    modul2_section_wrongs: { 0: 0, 1: 0, 2: 0, 3: 0 },
    modul3_section_wrongs: { 0: 0, 1: 0, 2: 0, 3: 0 }
  };
}

function mergeSectionWrongs(localRaw, serverRaw) {
  const a = parseSectionWrongsMap(localRaw);
  const b = parseSectionWrongsMap(serverRaw);
  return {
    0: Math.max(a[0], b[0]),
    1: Math.max(a[1], b[1]),
    2: Math.max(a[2], b[2]),
    3: Math.max(a[3], b[3])
  };
}

function getActiveStudentUser() {
  try {
    const raw = localStorage.getItem(STORAGE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && ['siswa', 'audit'].includes(parsed.role) && parsed.username) return parsed;
  } catch (e) {}
  return null;
}

export function getAllLocalSessionMetrics() {
  try {
    const raw = localStorage.getItem(STORAGE_METRICS_BY_USER);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

export function getLocalSessionMetricsForUser(username) {
  const all = getAllLocalSessionMetrics();
  const base = { ...getEmptyMetrics(), ...(all[username] || {}) };
  base.modul1_section_wrongs = parseSectionWrongsMap(base.modul1_section_wrongs);
  base.modul2_section_wrongs = parseSectionWrongsMap(base.modul2_section_wrongs);
  base.modul3_section_wrongs = parseSectionWrongsMap(base.modul3_section_wrongs);
  return base;
}

export function hydrateLocalSessionMetrics(username, serverMetrics = {}, { replace = false } = {}) {
  if (!username || !serverMetrics || typeof serverMetrics !== 'object') return;
  updateLocalSessionMetrics(username, (cur) => {
    if (replace) {
      return {
        ...getEmptyMetrics(),
        modul1_seconds: Number(serverMetrics.modul1_seconds || 0),
        modul2_seconds: Number(serverMetrics.modul2_seconds || 0),
        modul3_seconds: Number(serverMetrics.modul3_seconds || 0),
        praktik1_seconds: Number(serverMetrics.praktik1_seconds || 0),
        praktik2_seconds: Number(serverMetrics.praktik2_seconds || 0),
        ctf_seconds: Number(serverMetrics.ctf_seconds || 0),
        modul1_locked: Boolean(serverMetrics.modul1_locked),
        modul2_locked: Boolean(serverMetrics.modul2_locked),
        modul3_locked: Boolean(serverMetrics.modul3_locked),
        praktik1_locked: Boolean(serverMetrics.praktik1_locked),
        praktik2_locked: Boolean(serverMetrics.praktik2_locked),
        ctf_locked: Boolean(serverMetrics.ctf_locked),
        modul1_sections_done: Number(serverMetrics.modul1_sections_done || 0),
        modul2_sections_done: Number(serverMetrics.modul2_sections_done || 0),
        modul3_sections_done: Number(serverMetrics.modul3_sections_done || 0),
        modul1_drill_wrong: Number(serverMetrics.modul1_drill_wrong || 0),
        modul2_drill_wrong: Number(serverMetrics.modul2_drill_wrong || 0),
        modul3_drill_wrong: Number(serverMetrics.modul3_drill_wrong || 0),
        modul1_drill_solved: Boolean(serverMetrics.modul1_drill_solved),
        modul2_drill_solved: Boolean(serverMetrics.modul2_drill_solved),
        modul3_drill_solved: Boolean(serverMetrics.modul3_drill_solved),
        modul1_section_wrongs: parseSectionWrongsMap(serverMetrics.modul1_section_wrongs),
        modul2_section_wrongs: parseSectionWrongsMap(serverMetrics.modul2_section_wrongs),
        modul3_section_wrongs: parseSectionWrongsMap(serverMetrics.modul3_section_wrongs)
      };
    }
    return {
      ...cur,
      modul1_seconds: Math.max(Number(cur.modul1_seconds || 0), Number(serverMetrics.modul1_seconds || 0)),
      modul2_seconds: Math.max(Number(cur.modul2_seconds || 0), Number(serverMetrics.modul2_seconds || 0)),
      modul3_seconds: Math.max(Number(cur.modul3_seconds || 0), Number(serverMetrics.modul3_seconds || 0)),
      praktik1_seconds: Math.max(Number(cur.praktik1_seconds || 0), Number(serverMetrics.praktik1_seconds || 0)),
      praktik2_seconds: Math.max(Number(cur.praktik2_seconds || 0), Number(serverMetrics.praktik2_seconds || 0)),
      ctf_seconds: Math.max(Number(cur.ctf_seconds || 0), Number(serverMetrics.ctf_seconds || 0)),
      modul1_locked: Boolean(cur.modul1_locked || serverMetrics.modul1_locked),
      modul2_locked: Boolean(cur.modul2_locked || serverMetrics.modul2_locked),
      modul3_locked: Boolean(cur.modul3_locked || serverMetrics.modul3_locked),
      praktik1_locked: Boolean(cur.praktik1_locked || serverMetrics.praktik1_locked),
      praktik2_locked: Boolean(cur.praktik2_locked || serverMetrics.praktik2_locked),
      ctf_locked: Boolean(cur.ctf_locked || serverMetrics.ctf_locked),
      modul1_sections_done: Math.max(Number(cur.modul1_sections_done || 0), Number(serverMetrics.modul1_sections_done || 0)),
      modul2_sections_done: Math.max(Number(cur.modul2_sections_done || 0), Number(serverMetrics.modul2_sections_done || 0)),
      modul3_sections_done: Math.max(Number(cur.modul3_sections_done || 0), Number(serverMetrics.modul3_sections_done || 0)),
      modul1_drill_wrong: Math.max(Number(cur.modul1_drill_wrong || 0), Number(serverMetrics.modul1_drill_wrong || 0)),
      modul2_drill_wrong: Math.max(Number(cur.modul2_drill_wrong || 0), Number(serverMetrics.modul2_drill_wrong || 0)),
      modul3_drill_wrong: Math.max(Number(cur.modul3_drill_wrong || 0), Number(serverMetrics.modul3_drill_wrong || 0)),
      modul1_drill_solved: Boolean(cur.modul1_drill_solved || serverMetrics.modul1_drill_solved),
      modul2_drill_solved: Boolean(cur.modul2_drill_solved || serverMetrics.modul2_drill_solved),
      modul3_drill_solved: Boolean(cur.modul3_drill_solved || serverMetrics.modul3_drill_solved),
      modul1_section_wrongs: mergeSectionWrongs(cur.modul1_section_wrongs, serverMetrics.modul1_section_wrongs),
      modul2_section_wrongs: mergeSectionWrongs(cur.modul2_section_wrongs, serverMetrics.modul2_section_wrongs),
      modul3_section_wrongs: mergeSectionWrongs(cur.modul3_section_wrongs, serverMetrics.modul3_section_wrongs)
    };
  });
}

export function getEffectiveSessionMetrics(customUsername = null) {
  const activeUser = getActiveStudentUser();
  const targetUsername = customUsername || activeUser?.username || '';
  if (!targetUsername) return getEmptyMetrics();
  const base = getLocalSessionMetricsForUser(targetUsername);
  if (
    activeUser &&
    activeUser.username === targetUsername &&
    currentSessionKey &&
    VALID_SESSIONS.includes(currentSessionKey) &&
    !base[`${currentSessionKey}_locked`] &&
    pendingDeltaSeconds > 0
  ) {
    base[`${currentSessionKey}_seconds`] = Number(base[`${currentSessionKey}_seconds`] || 0) + pendingDeltaSeconds;
  }
  return base;
}

function updateLocalSessionMetrics(username, updater) {
  if (!username) return;
  try {
    const all = getAllLocalSessionMetrics();
    const current = { ...getEmptyMetrics(), ...(all[username] || {}) };
    const next = updater(current) || current;
    all[username] = next;
    localStorage.setItem(STORAGE_METRICS_BY_USER, JSON.stringify(all));
  } catch (e) {}
}

export function resetActiveTimeTrackerState() {
  currentSessionKey = null;
  pendingDeltaSeconds = 0;
  lastActivityTs = Date.now();
  lastTickOrEntryTs = Date.now();
}

export function clearLocalSessionMetricsForUser(username) {
  if (!username) return;
  try {
    const all = getAllLocalSessionMetrics();
    delete all[username];
    localStorage.setItem(STORAGE_METRICS_BY_USER, JSON.stringify(all));
  } catch (e) {}
}

export function resolveSessionKeyFromPath(pathname) {
  const clean = String(pathname || '').replace(/\/+$/, '');
  if (clean === '/modul/modul-1') return 'modul1';
  if (clean === '/modul/modul-2') return 'modul2';
  if (clean === '/modul/modul-3') return 'modul3';
  if (clean === '/misi/modul-1') return 'praktik1';
  if (clean === '/misi/modul-2') return 'praktik2';
  if (clean === '/misi/ctf-wireshark') return 'ctf';
  return null;
}

let currentSessionKey = null;
let pendingDeltaSeconds = 0;
let lastActivityTs = Date.now();
let lastTickOrEntryTs = Date.now();
let tickIntervalId = null;
let syncIntervalId = null;
let listenersBound = false;
let isReauthing = false;

function isSessionLockedLocally(username, sessionKey) {
  if (!username || !sessionKey) return false;
  const m = getLocalSessionMetricsForUser(username);
  return Boolean(m[`${sessionKey}_locked`]);
}

async function tryReauthStudentSession(user) {
  if (isReauthing || !user || !['siswa', 'audit'].includes(user.role)) return false;
  const nama = user.displayName || user.display_name || user.nama;
  if (!nama) return false;
  isReauthing = true;
  try {
    const res = await fetch('/api/auth/siswa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ nama })
    });
    return res.ok;
  } catch (e) {
    return false;
  } finally {
    isReauthing = false;
  }
}

function sendSilentPayload(payload, useBeacon = false, user = null) {
  const url = '/api/student/active-time';
  const bodyStr = JSON.stringify(payload);

  if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    try {
      const blob = new Blob([bodyStr], { type: 'application/json' });
      const queued = navigator.sendBeacon(url, blob);
      if (queued) return Promise.resolve(null);
    } catch (e) {}
  }

  try {
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      keepalive: true,
      body: bodyStr
    })
      .then(async (res) => {
        if (res.status === 401 && user) {
          const errBody = await res.json().catch(() => null);
          if (errBody?.accountDeleted) {
            resetActiveTimeTrackerState();
            return null;
          }
          const recovered = await tryReauthStudentSession(user);
          if (recovered) {
            const retryRes = await fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              keepalive: true,
              body: bodyStr
            });
            if (retryRes.ok) {
              const retryData = await retryRes.json().catch(() => null);
              if (retryData?.sessionMetrics && user?.username) {
                hydrateLocalSessionMetrics(user.username, retryData.sessionMetrics);
              }
              return retryData;
            }
          }
          return null;
        }
        if (res.ok) {
          const data = await res.json().catch(() => null);
          if (data?.sessionMetrics && user?.username) {
            hydrateLocalSessionMetrics(user.username, data.sessionMetrics);
          }
          return data;
        }
        return null;
      })
      .catch(() => null);
  } catch (e) {
    return Promise.resolve(null);
  }
}

export function flushActiveTimeSession({ useBeacon = false, lock = false, extra = {} } = {}) {
  const user = getActiveStudentUser();
  if (!user) {
    pendingDeltaSeconds = 0;
    return Promise.resolve(null);
  }

  const targetSession = extra.sessionKey || currentSessionKey;
  if (!targetSession || !VALID_SESSIONS.includes(targetSession)) {
    pendingDeltaSeconds = 0;
    return Promise.resolve(null);
  }

  let delta = targetSession === currentSessionKey ? pendingDeltaSeconds : Number(extra.deltaSeconds || 0);

  // Jika siswa menuntaskan sesi dalam < 1 detik sejak tick terakhir atau baru masuk halaman,
  // pastikan minimal 1 detik aktif tetap tercatat agar tidak pernah berakhir 0 detik.
  if (
    targetSession === currentSessionKey &&
    delta <= 0 &&
    lock &&
    document.visibilityState === 'visible' &&
    Date.now() - lastActivityTs <= IDLE_THRESHOLD_MS
  ) {
    const elapsedMs = Date.now() - lastTickOrEntryTs;
    if (elapsedMs >= 300) {
      delta = Math.max(1, Math.round(elapsedMs / 1000));
    }
  }

  if (targetSession === currentSessionKey) {
    pendingDeltaSeconds = 0;
    lastTickOrEntryTs = Date.now();
  }

  const alreadyLocked = isSessionLockedLocally(user.username, targetSession);
  const safeDelta = alreadyLocked ? 0 : Math.max(0, Math.round(delta));

  const parsedSecIdx = extra.sectionIndex !== undefined && extra.sectionIndex !== null
    ? Number(extra.sectionIndex)
    : null;
  const safeSecWrongDelta = Number(extra.sectionWrongDelta || extra.drillWrongDelta || 0);

  const hasExtraMeta =
    lock ||
    extra.sectionsDone !== undefined ||
    Number(extra.drillWrongDelta || 0) > 0 ||
    safeSecWrongDelta > 0 ||
    extra.drillSolved === true;

  if (safeDelta <= 0 && !hasExtraMeta) return Promise.resolve(null);

  // Update local cache immediately
  updateLocalSessionMetrics(user.username, (cur) => {
    if (!cur[`${targetSession}_locked`] && safeDelta > 0) {
      cur[`${targetSession}_seconds`] = Number(cur[`${targetSession}_seconds`] || 0) + safeDelta;
    }
    if (lock) {
      cur[`${targetSession}_locked`] = true;
    }
    if (extra.sectionsDone !== undefined && ['modul1', 'modul2', 'modul3'].includes(targetSession)) {
      cur[`${targetSession}_sections_done`] = Math.max(
        Number(cur[`${targetSession}_sections_done`] || 0),
        Math.min(4, Number(extra.sectionsDone || 0))
      );
    }
    if (Number(extra.drillWrongDelta || 0) > 0 && ['modul1', 'modul2', 'modul3'].includes(targetSession)) {
      cur[`${targetSession}_drill_wrong`] = Number(cur[`${targetSession}_drill_wrong`] || 0) + Number(extra.drillWrongDelta);
    }
    if (
      ['modul1', 'modul2', 'modul3'].includes(targetSession) &&
      Number.isInteger(parsedSecIdx) &&
      parsedSecIdx >= 0 &&
      parsedSecIdx <= 3 &&
      safeSecWrongDelta > 0
    ) {
      const map = parseSectionWrongsMap(cur[`${targetSession}_section_wrongs`]);
      map[parsedSecIdx] = Number(map[parsedSecIdx] || 0) + safeSecWrongDelta;
      cur[`${targetSession}_section_wrongs`] = map;
    }
    if (extra.drillSolved === true && ['modul1', 'modul2', 'modul3'].includes(targetSession)) {
      cur[`${targetSession}_drill_solved`] = true;
    }
    return cur;
  });

  // Silent API sync to MySQL
  return sendSilentPayload(
    {
      sessionKey: targetSession,
      deltaSeconds: safeDelta,
      lock: Boolean(lock),
      sectionsDone: extra.sectionsDone,
      drillWrongDelta: Number(extra.drillWrongDelta || 0),
      drillSolved: Boolean(extra.drillSolved),
      sectionIndex: parsedSecIdx,
      sectionWrongDelta: safeSecWrongDelta
    },
    useBeacon,
    user
  );
}

export function lockActiveTimeSession(sessionKey) {
  if (!VALID_SESSIONS.includes(sessionKey)) return Promise.resolve(null);
  return flushActiveTimeSession({ useBeacon: false, lock: true, extra: { sessionKey } });
}

export function recordModuleDrillMetric(
  moduleSlugOrKey,
  { wrongDelta = 0, sectionIndex = null, sectionWrongDelta = undefined, drillSolved = false, sectionsDone = undefined, lock = false } = {}
) {
  const map = {
    'modul-1': 'modul1',
    'modul-2': 'modul2',
    'modul-3': 'modul3',
    modul1: 'modul1',
    modul2: 'modul2',
    modul3: 'modul3'
  };
  const sessionKey = map[moduleSlugOrKey];
  if (!sessionKey) return Promise.resolve(null);
  const resolvedSecWrong = sectionWrongDelta !== undefined
    ? Number(sectionWrongDelta || 0)
    : (sectionIndex !== null && sectionIndex !== undefined ? Number(wrongDelta || 0) : 0);
  return flushActiveTimeSession({
    useBeacon: false,
    lock,
    extra: {
      sessionKey,
      drillWrongDelta: Number(wrongDelta || 0),
      sectionIndex,
      sectionWrongDelta: resolvedSecWrong,
      drillSolved,
      sectionsDone
    }
  });
}

function handleUserActivity() {
  lastActivityTs = Date.now();
}

function handleVisibilityChange() {
  if (document.visibilityState === 'hidden') {
    flushActiveTimeSession({ useBeacon: true });
  } else {
    lastActivityTs = Date.now();
    lastTickOrEntryTs = Date.now();
  }
}

function handlePageUnload() {
  flushActiveTimeSession({ useBeacon: true });
}

function bindGlobalListeners() {
  if (listenersBound || typeof window === 'undefined' || typeof document === 'undefined') return;
  listenersBound = true;

  ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'].forEach((evt) => {
    window.addEventListener(evt, handleUserActivity, { passive: true });
  });
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('beforeunload', handlePageUnload);
  window.addEventListener('pagehide', handlePageUnload);

  tickIntervalId = window.setInterval(() => {
    if (!currentSessionKey) return;
    const user = getActiveStudentUser();
    if (!user) return;
    if (document.visibilityState !== 'visible') return;
    if (Date.now() - lastActivityTs > IDLE_THRESHOLD_MS) return;
    if (isSessionLockedLocally(user.username, currentSessionKey)) return;

    pendingDeltaSeconds += 1;
    lastTickOrEntryTs = Date.now();
  }, 1000);

  syncIntervalId = window.setInterval(() => {
    if (!currentSessionKey || pendingDeltaSeconds <= 0) return;
    flushActiveTimeSession({ useBeacon: false });
  }, SYNC_INTERVAL_MS);
}

/**
 * Dipanggil otomatis setiap perpindahan rute dari App.js
 */
export function syncActiveTimeTrackerForRoute(pathname) {
  bindGlobalListeners();
  const nextSession = resolveSessionKeyFromPath(pathname);

  if (currentSessionKey && currentSessionKey !== nextSession) {
    flushActiveTimeSession({ useBeacon: false });
  }

  const user = getActiveStudentUser();
  if (!user || !nextSession) {
    currentSessionKey = null;
    pendingDeltaSeconds = 0;
    return;
  }

  if (currentSessionKey !== nextSession) {
    currentSessionKey = nextSession;
    lastTickOrEntryTs = Date.now();
  }
  lastActivityTs = Date.now();
}
