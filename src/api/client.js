import { store } from '../app/state.js';
import { computeMultiVariableScore, compareLeaderboardEntries } from '../utils/scoringEngine.js';
import {
  getAllLocalSessionMetrics,
  clearLocalSessionMetricsForUser,
  hydrateLocalSessionMetrics,
  getEffectiveSessionMetrics,
  resetActiveTimeTrackerState
} from '../utils/activeTimeTracker.js';

function toTitleCase(str) {
  return String(str || '')
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
/**
 * API Client — Frontend fetch wrapper with Local Resilience Fallback
 * Handles JSON requests, session cookies, and seamless LocalStorage fallback
 * when backend server (port 3001) is offline or database is not running.
 */

const API_BASE = '/api';

const STORAGE_SESSION = 'tcpip_session_user';
const STORAGE_STUDENTS = 'tcpip_local_students';
const STORAGE_PROGRESS = 'tcpip_local_progress_by_user';
const STORAGE_QUIZ = 'tcpip_local_quiz_by_user';
const STORAGE_CTF = 'tcpip_local_ctf_by_user';
const STORAGE_LAPS_REASONING = 'tcpip_local_laps_reasoning_by_user';
const STORAGE_CTF_TELEMETRY = 'tcpip_local_ctf_sim_telemetry_by_user';

const ACTIVE_MODULES = [
  { slug: 'modul-1', title: 'Prinsip Dasar TCP/IP', sortOrder: 1 },
  { slug: 'modul-2', title: 'Internet Protocol (IP)', sortOrder: 2 },
  { slug: 'modul-3', title: 'Pengenalan Wireshark', sortOrder: 3 }
];

function getLocalItem(key, defaultVal) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultVal;
  } catch (e) {
    return defaultVal;
  }
}

function setLocalItem(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    console.error('LocalStorage write error:', e);
  }
}

const USER_SCOPED_MAP_KEYS = [
  STORAGE_PROGRESS,
  STORAGE_QUIZ,
  STORAGE_CTF,
  STORAGE_LAPS_REASONING,
  STORAGE_CTF_TELEMETRY,
  'tcpip_local_session_metrics_by_user',
  'tcpip_research_telemetry_v1'
];

/**
 * Bersihkan seluruh cache progres, XP, timer, dan status sesi lama di localStorage & sessionStorage.
 * Preferensi tema ('ids_lab_theme') tetap dipertahankan.
 */
export function clearStudentBrowserCaches(targetUsername = null, { clearAllStudentCaches = false } = {}) {
  resetActiveTimeTrackerState();

  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.clear();
    }
  } catch (e) {}

  try {
    localStorage.removeItem('tcpip_onboarding_seen_v2');
    localStorage.removeItem('ids_learning_lab_state');
    localStorage.removeItem('ids_learning_lab_corrupted_backup');
    try {
      store.reset();
    } catch (e) {}

    if (clearAllStudentCaches) {
      localStorage.removeItem(STORAGE_SESSION);
      const scopedPrefixes = [
        'progress_',
        'praktik1_',
        'praktik2_',
        'ctf_',
        'onboarding_',
        'mission_',
        'tcpip_sequential_progress_'
      ];
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && scopedPrefixes.some((p) => k.startsWith(p))) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      USER_SCOPED_MAP_KEYS.forEach((k) => localStorage.removeItem(k));
      localStorage.removeItem('tcpip_cheat_events_v1');
      localStorage.removeItem(STORAGE_STUDENTS);
      return;
    }

    if (targetUsername) {
      localStorage.removeItem(`progress_${targetUsername}`);
      localStorage.removeItem(`praktik1_${targetUsername}`);
      localStorage.removeItem(`praktik2_${targetUsername}`);
      localStorage.removeItem(`ctf_${targetUsername}`);
      localStorage.removeItem(`onboarding_${targetUsername}`);
      localStorage.removeItem(`tcpip_sequential_progress_${targetUsername}`);
      USER_SCOPED_MAP_KEYS.forEach((mapKey) => {
        const map = getLocalItem(mapKey, {});
        if (map && typeof map === 'object' && targetUsername in map) {
          delete map[targetUsername];
          setLocalItem(mapKey, map);
        }
      });
      clearLocalSessionMetricsForUser(targetUsername);
      const cheatLogs = getLocalItem('tcpip_cheat_events_v1', []);
      if (Array.isArray(cheatLogs)) {
        setLocalItem(
          'tcpip_cheat_events_v1',
          cheatLogs.filter((c) => c?.username !== targetUsername)
        );
      }
      const students = getLocalItem(STORAGE_STUDENTS, []);
      if (Array.isArray(students)) {
        setLocalItem(
          STORAGE_STUDENTS,
          students.filter((s) => s?.username !== targetUsername)
        );
      }
    }
  } catch (e) {}
}

function hydrateSequentialProgressFromServer(userKey, res) {
  if (!userKey || !res?.success) return;
  const seqKey = `progress_${userKey}`;
  const legacySeqKey = `tcpip_sequential_progress_${userKey}`;
  const p1Key = `praktik1_${userKey}`;
  const p2Key = `praktik2_${userKey}`;
  const ctfKey = `ctf_${userKey}`;
  const modulesMap = res.modules || {};
  const met = res.sessionMetrics || {};
  const logs = Array.isArray(res.lapsReasoningLogs) ? res.lapsReasoningLogs : [];
  const ctfList = Array.isArray(res.ctf) ? res.ctf : [];

  try {
    localStorage.removeItem(legacySeqKey);
  } catch (e) {}

  const hasAnyServerProgress =
    Object.values(modulesMap).some((m) => Number(m?.progressPercent || 0) > 0 || Boolean(m?.completed)) ||
    logs.length > 0 ||
    ctfList.some((c) => Boolean(c?.completed)) ||
    Number(met.modul1_sections_done || 0) > 0 ||
    Number(met.modul2_sections_done || 0) > 0 ||
    Number(met.modul3_sections_done || 0) > 0 ||
    Boolean(met.modul1_drill_solved) ||
    Boolean(met.modul2_drill_solved) ||
    Boolean(met.modul3_drill_solved) ||
    Boolean(met.praktik1_locked) ||
    Boolean(met.praktik2_locked) ||
    Boolean(met.ctf_locked);

  if (!hasAnyServerProgress) {
    try {
      localStorage.removeItem(seqKey);
      localStorage.removeItem(p1Key);
      localStorage.removeItem(p2Key);
      localStorage.removeItem(ctfKey);
    } catch (e) {}
    return;
  }

  const nextSeq = {};
  const logsByMission = { 'modul-1': [], 'modul-2': [], 'ctf-wireshark': [] };
  logs.forEach((row) => {
    if (logsByMission[row.mission_slug]) {
      logsByMission[row.mission_slug].push(row);
    }
  });

  ['modul-1', 'modul-2', 'modul-3'].forEach((slug) => {
    const mKey = slug.replace('-', '');
    const pKey = slug === 'modul-1' ? 'praktik1' : (slug === 'modul-2' ? 'praktik2' : null);
    const modInfo = modulesMap[slug] || {};
    const isCompleted = Boolean(modInfo.completed || met[`${mKey}_locked`]);
    const pct = Number(modInfo.progressPercent || 0);
    const divisor = slug === 'modul-3' ? 25 : 20;
    const fromPct = isCompleted ? 4 : Math.min(4, Math.round(pct / divisor));
    const secCount = Math.max(Number(met[`${mKey}_sections_done`] || 0), fromPct);
    const completedSections = Array.from({ length: Math.min(4, secCount) }, (_, i) => i);

    const missionLogs = logsByMission[slug] || [];
    const draftAnswers = {};
    const draftReasonings = {};
    const verifiedStages = [];
    missionLogs.forEach((r) => {
      const idx = Number(r.step_number) - 1;
      if (idx < 0 || idx > 3) return;
      if (r.technical_answer) draftAnswers[idx] = r.technical_answer;
      if (r.reasoning_text) draftReasonings[idx] = r.reasoning_text;
      if (r.is_completed) verifiedStages.push(idx);
    });

    const practiceDone = pKey
      ? Boolean(met[`${pKey}_locked`] || verifiedStages.length >= 4 || (modInfo.completed && verifiedStages.length > 0))
      : false;

    nextSeq[slug] = {
      completedSections,
      missionCompleted: practiceDone,
      completed: slug === 'modul-3' ? isCompleted : Boolean(modInfo.completed && practiceDone),
      started: completedSections.length > 0 || pct > 0 || Number(met[`${mKey}_seconds`] || 0) > 0,
      ...(slug === 'modul-1' ? { handshakeChallengeSolved: Boolean(met.modul1_drill_solved || modInfo.completed) } : {}),
      ...(slug === 'modul-2' ? { hostDrillSolved: Boolean(met.modul2_drill_solved || modInfo.completed) } : {}),
      draftAnswers,
      draftReasonings,
      verifiedStages
    };

    if (pKey) {
      const mStorageKey = slug === 'modul-1' ? p1Key : p2Key;
      setLocalItem(mStorageKey, { draftAnswers, draftReasonings, verifiedStages });
    }
  });

  const ctfLogs = logsByMission['ctf-wireshark'] || [];
  const ctfDraftAnswers = {};
  const ctfDraftReasonings = {};
  const ctfVerifiedStages = [];
  ctfLogs.forEach((r) => {
    const idx = Number(r.step_number) - 1;
    if (idx < 0 || idx > 3) return;
    if (r.technical_answer) ctfDraftAnswers[idx] = r.technical_answer;
    if (r.reasoning_text) ctfDraftReasonings[idx] = r.reasoning_text;
    if (r.is_completed) ctfVerifiedStages.push(idx);
  });
  const ctfDone = Boolean(ctfList.find((c) => c.ctfId === 'ctf-wireshark' && c.completed) || met.ctf_locked || ctfVerifiedStages.length >= 4);
  setLocalItem(ctfKey, {
    draftAnswers: ctfDraftAnswers,
    draftReasonings: ctfDraftReasonings,
    verifiedStages: ctfVerifiedStages
  });
  if (ctfDone || ctfLogs.length > 0) {
    nextSeq['ctf-wireshark'] = {
      completed: ctfDone,
      draftAnswers: ctfDraftAnswers,
      draftReasonings: ctfDraftReasonings,
      verifiedStages: ctfVerifiedStages
    };
  }

  setLocalItem(seqKey, nextSeq);
}

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const config = {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    ...options
  };

  try {
    const response = await fetch(url, config);

    let data = {};
    try {
      data = await response.json();
    } catch (e) {
      data = {};
    }

    if (response.status >= 500 || Boolean(data?.offline)) {
      return {
        success: false,
        offline: true,
        error: data?.error || 'Server backend sedang offline.'
      };
    }

    if (!response.ok) {
      return { success: false, error: data.error || `Error ${response.status}` };
    }
    return { success: true, ...data };
  } catch (err) {
    return { success: false, offline: true, error: 'Koneksi ke backend tidak tersedia.' };
  }
}

export const api = {
  /**
   * Siswa login: cukup memasukkan Nama Lengkap (otomatis tercatat Kelas X)
   */
  loginSiswa: async (namaInput) => {
    const rawNama = String(namaInput || '').trim().replace(/\s+/g, ' ');
    const alphabetCount = (rawNama.match(/[a-zA-Z]/g) || []).length;
    if (!rawNama || alphabetCount < 3) {
      return { success: false, error: 'Nama siswa harus mengandung minimal 3 huruf alfabet.' };
    }
    const nama = toTitleCase(rawNama);
    const kelas = 'X TJKT 2';

    const res = await request('/auth/siswa', {
      method: 'POST',
      body: JSON.stringify({ nama })
    });

    if (res.success && res.user) {
      // Hapus seluruh cache lama di localStorage & sessionStorage sebelum merender ruang belajar
      // Jadikan MySQL sebagai satu-satunya sumber kebenaran saat login!
      clearStudentBrowserCaches(res.user.username, { clearAllStudentCaches: true });

      setLocalItem(STORAGE_SESSION, res.user);
      const record = {
        id: res.user.id,
        username: res.user.username,
        display_name: res.user.displayName || res.user.display_name || nama,
        kelas: res.user.kelas || kelas,
        role: res.user.role || 'siswa',
        total_xp: Number(res.user.total_xp || 0),
        onboarding_completed: Number(res.user.onboarding_completed || 0) === 1 ? 1 : 0,
        last_login: new Date().toISOString()
      };
      setLocalItem(STORAGE_STUDENTS, [record]);

      // Jika bukan akun baru, hidrasi progres & durasi aktif langsung dari MySQL sebelum halaman dirender
      if (!res.isNewAccount && !res.user.isNewAccount) {
        await api.getProgress({ replaceLocalCache: true }).catch(() => {});
      }
      return res;
    }

    if (res.offline) {
      const slugName = nama
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '')
        .slice(0, 42);
      const username = `siswa_${slugName || Date.now()}`;

      const students = getLocalItem(STORAGE_STUDENTS, []);
      const existingIdx = students.findIndex(s => s.username === username);
      const existingStudent = existingIdx >= 0 ? students[existingIdx] : null;
      const userId = existingStudent ? existingStudent.id : Date.now();
      const onboardingDone = Number(existingStudent?.onboarding_completed || 0) === 1;

      const localUser = {
        id: userId,
        username,
        role: 'siswa',
        displayName: nama,
        display_name: nama,
        nama,
        kelas,
        onboarding_completed: onboardingDone ? 1 : 0,
        onboardingCompleted: onboardingDone,
        offlineMode: true
      };

      setLocalItem(STORAGE_SESSION, localUser);

      const allProgress = getLocalItem(STORAGE_PROGRESS, {});
      const userProg = allProgress[username] || {};
      const completedCount = ACTIVE_MODULES.filter(m => userProg[m.slug]?.completed).length;

      const studentRecord = {
        id: userId,
        username,
        display_name: nama,
        kelas,
        role: 'siswa',
        modules_completed: completedCount,
        total_modules: ACTIVE_MODULES.length,
        modul_1_score: userProg['modul-1']?.quizScore ?? null,
        modul_2_score: userProg['modul-2']?.quizScore ?? null,
        last_login: new Date().toISOString()
      };

      if (existingIdx >= 0) {
        students[existingIdx] = { ...students[existingIdx], ...studentRecord };
      } else {
        students.push(studentRecord);
      }
      setLocalItem(STORAGE_STUDENTS, students);

      return { success: true, user: localUser, offline: true };
    }

    return res;
  },

  /**
   * Admin login: username + password
   */
  loginAdmin: async (username, password) => {
    const res = await request('/auth/admin', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });

    if (res.success && res.user) {
      setLocalItem(STORAGE_SESSION, res.user);
      return res;
    }

    if (res.offline) {
      return {
        success: false,
        offline: true,
        error: 'Server autentikasi MySQL sedang offline. Silakan jalankan backend terlebih dahulu.'
      };
    }

    return res;
  },

  /**
   * Logout session — bersihkan seluruh cache progres, XP, timer, dan sesi di localStorage & sessionStorage
   */
  logout: async () => {
    const prevUser = getLocalItem(STORAGE_SESSION, null);
    try {
      await request('/auth/logout', { method: 'POST' });
    } catch (e) {}
    clearStudentBrowserCaches(prevUser?.username || null, { clearAllStudentCaches: true });
    return { success: true };
  },

  /**
   * Get current active session
   */
  getSession: async () => {
    const res = await request('/auth/me');
    if (res.success && res.authenticated) {
      setLocalItem(STORAGE_SESSION, res.user);
      return res;
    }

    const localUser = getLocalItem(STORAGE_SESSION, null);
    if (res.accountDeleted) {
      clearStudentBrowserCaches(localUser?.username || null, { clearAllStudentCaches: true });
      return { success: false, authenticated: false, accountDeleted: true };
    }

    if (localUser) {
      // Jika server online namun sesi Express sempat kosong (misal setelah restart server atau user dihapus):
      if (!res.offline) {
        if (['siswa', 'audit'].includes(localUser.role)) {
          const nama = localUser.displayName || localUser.display_name || localUser.nama;
          if (nama) {
            const reauth = await request('/auth/siswa', {
              method: 'POST',
              body: JSON.stringify({ nama })
            });
            if (reauth.success && reauth.user) {
              if (reauth.isNewAccount || Number(reauth.user.onboarding_completed || 0) === 0) {
                clearStudentBrowserCaches(reauth.user.username, { clearAllStudentCaches: true });
              }
              setLocalItem(STORAGE_SESSION, reauth.user);
              return { success: true, authenticated: true, user: reauth.user };
            }
          }
        } else if (localUser.role === 'admin') {
          localStorage.removeItem(STORAGE_SESSION);
          return { success: false, authenticated: false };
        }
      }
      return { success: true, authenticated: true, user: localUser };
    }

    return { success: false, authenticated: false };
  },

  /**
   * Mark onboarding as completed (onboarding_completed = 1) in MySQL + local session
   */
  completeOnboarding: async () => {
    const res = await request('/student/onboarding/complete', {
      method: 'POST',
      body: JSON.stringify({})
    });

    const currentUser = getLocalItem(STORAGE_SESSION, null);
    if (currentUser) {
      const updatedUser = {
        ...currentUser,
        ...(res.success && res.user ? res.user : {}),
        onboarding_completed: 1,
        onboardingCompleted: true
      };
      setLocalItem(STORAGE_SESSION, updatedUser);

      const students = getLocalItem(STORAGE_STUDENTS, []);
      const idx = students.findIndex(s => s.username === updatedUser.username);
      if (idx >= 0) {
        students[idx] = { ...students[idx], onboarding_completed: 1 };
        setLocalItem(STORAGE_STUDENTS, students);
      }
    }

    if (res.success) return res;
    return { success: true, onboarding_completed: 1, onboardingCompleted: true, offline: Boolean(res.offline) };
  },

  /**
   * Student progress
   */
  getProgress: async ({ replaceLocalCache = false } = {}) => {
    const res = await request('/student/progress');
    const currentUser = getLocalItem(STORAGE_SESSION, {});
    const userKey = currentUser?.username || 'guest';

    if (res.success) {
      if (['siswa', 'audit'].includes(currentUser?.role)) {
        hydrateLocalSessionMetrics(userKey, res.sessionMetrics || {}, { replace: replaceLocalCache });
        hydrateSequentialProgressFromServer(userKey, res);

        if (Array.isArray(res.lapsReasoningLogs)) {
          const allReas = getLocalItem(STORAGE_LAPS_REASONING, {});
          if (replaceLocalCache || res.lapsReasoningLogs.length === 0) {
            allReas[userKey] = {};
          }
          if (!allReas[userKey]) allReas[userKey] = {};
          res.lapsReasoningLogs.forEach((row) => {
            const mSlug = String(row.mission_slug || '');
            const sNum = String(row.step_number || '');
            if (!mSlug || !sNum) return;
            if (!allReas[userKey][mSlug]) allReas[userKey][mSlug] = {};
            const prev = allReas[userKey][mSlug][sNum] || {};
            allReas[userKey][mSlug][sNum] = {
              stepNumber: Number(sNum),
              phase: row.phase_name || prev.phase || `Tahap ${sNum}`,
              technicalAnswer: row.technical_answer || prev.technicalAnswer || '',
              reasoningText: row.reasoning_text || prev.reasoningText || '',
              attempts: Math.max(Number(prev.attempts || 0), Number(row.attempts || 0)),
              wrongAttempts: Math.max(Number(prev.wrongAttempts || 0), Number(row.wrong_attempts || 0)),
              completed: Boolean(prev.completed || row.is_completed)
            };
          });
          setLocalItem(STORAGE_LAPS_REASONING, allReas);
        }

        if (res.ctfTelemetry && typeof res.ctfTelemetry === 'object') {
          const allTel = getLocalItem(STORAGE_CTF_TELEMETRY, {});
          const prevTel = replaceLocalCache ? {} : (allTel[userKey] || {});
          allTel[userKey] = {
            ...prevTel,
            usedFollowTcpStream: Boolean(prevTel.usedFollowTcpStream || res.ctfTelemetry.used_follow_tcp_stream),
            efficiencyTier: String(res.ctfTelemetry.efficiency_tier || prevTel.efficiencyTier || '')
          };
          setLocalItem(STORAGE_CTF_TELEMETRY, allTel);
        }

        const allCtf = getLocalItem(STORAGE_CTF, {});
        if (Array.isArray(res.ctf) && res.ctf.length > 0) {
          allCtf[userKey] = Object.fromEntries(res.ctf.map((c) => [c.ctfId, c]));
        } else if (replaceLocalCache) {
          delete allCtf[userKey];
        }
        setLocalItem(STORAGE_CTF, allCtf);
      }
      return {
        ...res,
        ctf: res.ctf || [],
        sessionMetrics: getEffectiveSessionMetrics(userKey)
      };
    }

    const allCtf = getLocalItem(STORAGE_CTF, {});
    const userCtf = allCtf[userKey] || {};
    const localCtfList = Object.entries(userCtf).map(([ctfId, d]) => ({ ctfId, ...d }));

    const allProgress = getLocalItem(STORAGE_PROGRESS, {});
    const allReasoning = getLocalItem(STORAGE_LAPS_REASONING, {});
    const userReasoning = allReasoning[userKey] || {};
    const localReasoningLogs = [];
    Object.entries(userReasoning).forEach(([slug, stagesObj]) => {
      Object.values(stagesObj || {}).forEach((st) => {
        localReasoningLogs.push({
          mission_slug: slug,
          step_number: Number(st.stepNumber || 0),
          phase_name: st.phase || '',
          technical_answer: st.technicalAnswer || '',
          reasoning_text: st.reasoningText || '',
          attempts: Number(st.attempts || 1),
          wrong_attempts: Number(st.wrongAttempts || 0),
          is_completed: Boolean(st.completed)
        });
      });
    });

    return {
      success: true,
      modules: allProgress[userKey] || {},
      ctf: localCtfList,
      lapsReasoningLogs: localReasoningLogs,
      sessionMetrics: getEffectiveSessionMetrics(userKey)
    };
  },

  submitCtf: async (ctfId, data) => {
    try {
      await request(`/student/ctf/${ctfId}`, {
        method: 'POST',
        body: JSON.stringify(data)
      });
    } catch (e) {}

    const currentUser = getLocalItem(STORAGE_SESSION, {});
    const userKey = currentUser?.username || 'guest';
    const allCtf = getLocalItem(STORAGE_CTF, {});
    const userCtf = allCtf[userKey] || {};
    userCtf[ctfId] = {
      ...(userCtf[ctfId] || {}),
      ...data,
      completed: Boolean(data.completed),
      submitted_at: new Date().toISOString()
    };
    allCtf[userKey] = userCtf;
    setLocalItem(STORAGE_CTF, allCtf);
    return { success: true };
  },

  updateProgress: async (moduleSlug, data) => {
    const res = await request(`/student/progress/${moduleSlug}`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    if (res.success) return res;

    const currentUser = getLocalItem(STORAGE_SESSION, {});
    const userKey = currentUser?.username || 'guest';
    const allProgress = getLocalItem(STORAGE_PROGRESS, {});
    const userProg = allProgress[userKey] || {};
    userProg[moduleSlug] = {
      ...(userProg[moduleSlug] || {}),
      ...data,
      updated_at: new Date().toISOString()
    };
    allProgress[userKey] = userProg;
    setLocalItem(STORAGE_PROGRESS, allProgress);
    return { success: true, progress: userProg[moduleSlug] };
  },

  submitQuiz: async (moduleSlug, data) => {
    const res = await request(`/student/quiz/${moduleSlug}`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    if (res.success) return res;

    const currentUser = getLocalItem(STORAGE_SESSION, {});
    const userKey = currentUser?.username || 'guest';
    const score = Number(data.score || 0);
    const passed = score >= 60;

    // Save quiz history locally
    const allQuiz = getLocalItem(STORAGE_QUIZ, {});
    const userQuizList = allQuiz[userKey] || [];
    userQuizList.push({
      moduleSlug,
      score,
      submitted_at: new Date().toISOString()
    });
    allQuiz[userKey] = userQuizList;
    setLocalItem(STORAGE_QUIZ, allQuiz);

    // Update module progress
    const allProgress = getLocalItem(STORAGE_PROGRESS, {});
    const userProg = allProgress[userKey] || {};
    const prevBest = userProg[moduleSlug]?.quizScore ?? null;
    const bestScore = prevBest !== null ? Math.max(prevBest, score) : score;

    userProg[moduleSlug] = {
      ...(userProg[moduleSlug] || {}),
      completed: Boolean(userProg[moduleSlug]?.completed || passed),
      quizScore: bestScore,
      quizPassed: bestScore >= 60,
      updated_at: new Date().toISOString()
    };
    allProgress[userKey] = userProg;
    setLocalItem(STORAGE_PROGRESS, allProgress);

    // Sync student summary record for offline Admin panel
    const students = getLocalItem(STORAGE_STUDENTS, []);
    const sIdx = students.findIndex(s => s.username === userKey);
    if (sIdx >= 0) {
      students[sIdx].modules_completed = ACTIVE_MODULES.filter(m => userProg[m.slug]?.completed).length;
      students[sIdx].modul_1_score = userProg['modul-1']?.quizScore ?? null;
      students[sIdx].modul_2_score = userProg['modul-2']?.quizScore ?? null;
      setLocalItem(STORAGE_STUDENTS, students);
    }

    return { success: true, score, passed };
  },

  /**
   * Save LAPS Pertanyaan 1 (technicalAnswer) & Pertanyaan 2 (reasoningText) to DB + LocalStorage
   */
  saveLapsReasoning: async (payload) => {
    const currentUser = getLocalItem(STORAGE_SESSION, {});
    const userKey = currentUser?.username || 'siswa_default';
    const allReasoning = getLocalItem(STORAGE_LAPS_REASONING, {});
    if (!allReasoning[userKey]) allReasoning[userKey] = {};
    const mSlug = String(payload.missionSlug || '');
    const sNum = String(payload.stepNumber || '');
    if (mSlug && sNum) {
      if (!allReasoning[userKey][mSlug]) allReasoning[userKey][mSlug] = {};
      const prev = allReasoning[userKey][mSlug][sNum] || {};
      allReasoning[userKey][mSlug][sNum] = {
        stepNumber: Number(sNum),
        phase: payload.phaseName || prev.phase || `Tahap ${sNum}`,
        technicalAnswer: payload.technicalAnswer !== undefined && payload.technicalAnswer !== '' ? String(payload.technicalAnswer) : (prev.technicalAnswer || ''),
        reasoningText: payload.reasoningText !== undefined && payload.reasoningText !== '' ? String(payload.reasoningText) : (prev.reasoningText || ''),
        attempts: Math.max(Number(prev.attempts || 0), Number(payload.attempts || 1)),
        wrongAttempts: Math.max(Number(prev.wrongAttempts || 0), Number(payload.wrongAttempts || 0)),
        completed: Boolean(prev.completed || payload.isCompleted),
        updatedAt: new Date().toISOString()
      };
      setLocalItem(STORAGE_LAPS_REASONING, allReasoning);
    }

    try {
      const res = await request('/student/laps-reasoning', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      if (res.success) return res;
    } catch (e) {}

    return { success: true, offline: true };
  },

  /**
   * Save CTF Wireshark Simulator telemetry (Display Filters, Follow TCP Stream, Efficiency Tier)
   */
  saveCtfSimulatorTelemetry: async (payload = {}) => {
    const currentUser = getLocalItem(STORAGE_SESSION, {});
    const userKey = currentUser?.username || 'siswa_default';
    const allTel = getLocalItem(STORAGE_CTF_TELEMETRY, {});
    const prev = allTel[userKey] || {
      filtersUsed: [],
      usedFollowTcpStream: false,
      efficiencyTier: ''
    };
    const nextFilters = Array.isArray(payload.filtersUsed)
      ? [...new Set([...(prev.filtersUsed || []), ...payload.filtersUsed.map(f => String(f || '').trim()).filter(Boolean)])].slice(-20)
      : (prev.filtersUsed || []);

    const updated = {
      filtersUsed: nextFilters,
      usedFollowTcpStream: Boolean(prev.usedFollowTcpStream) || Boolean(payload.usedFollowTcpStream),
      efficiencyTier: String(payload.efficiencyTier || prev.efficiencyTier || ''),
      updatedAt: new Date().toISOString()
    };
    allTel[userKey] = updated;
    setLocalItem(STORAGE_CTF_TELEMETRY, allTel);

    try {
      const res = await request('/student/ctf-telemetry', {
        method: 'POST',
        body: JSON.stringify(updated)
      });
      if (res.success) return res;
    } catch (e) {}

    return { success: true, offline: true };
  },

  /**
   * Log Anti-Cheating Event (tab_switch, window_blur, paste_blocked, copy_attempt)
   */
  logCheatEvent: async (payload = {}) => {
    try {
      const res = await request('/student/cheat-event', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      if (res.success) return res;
    } catch (e) {}
    return { success: true, offline: true };
  },

  /**
   * Get Admin Leaderboard for SMK X TJKT 2 (Dynamic Uncapped XP + Active Durations)
   */
  getLeaderboard: async () => {
    let res = await request('/admin/leaderboard');
    if (!res.success) {
      res = await request('/leaderboard');
    }
    if (res.success && Array.isArray(res.leaderboard)) {
      const cleanList = res.leaderboard.filter((row) => {
        const u = String(row?.username || '').trim().toLowerCase();
        const d = String(row?.displayName || row?.display_name || '').trim().toLowerCase();
        return u !== 'admin' && u !== 'tzuii' && u !== 'siswa_tzuii' && d !== 'tzuii' && d !== '/tzuii' && row?.role !== 'admin' && row?.role !== 'audit';
      });
      return {
        success: true,
        offline: false,
        cohort: res.cohort || 'SMK X TJKT 2 • SMK Negeri 4 Kota Bandung',
        leaderboard: cleanList
      };
    }

    // Fallback when server is truly offline: build using identical uncapped XP engine from localStorage
    const currentUser = getLocalItem(STORAGE_SESSION, null);
    const students = getLocalItem(STORAGE_STUDENTS, []);
    const allProgress = getLocalItem(STORAGE_PROGRESS, {});
    const allReasoning = getLocalItem(STORAGE_LAPS_REASONING, {});
    const allCtfTel = getLocalItem(STORAGE_CTF_TELEMETRY, {});
    const allSessionMetrics = getAllLocalSessionMetrics();

    const rosterMap = new Map();
    students.forEach((s) => {
      if (!s || !s.username) return;
      if (s.role && s.role !== 'siswa') return;
      const u = String(s.username || '').trim().toLowerCase();
      const d = String(s.display_name || s.displayName || '').trim().toLowerCase();
      if (u === 'admin' || u === 'tzuii' || u === 'siswa_tzuii' || d === 'tzuii') return;
      rosterMap.set(s.username, s);
    });
    if (currentUser && currentUser.role === 'siswa' && currentUser.username && !rosterMap.has(currentUser.username)) {
      const cu = String(currentUser.username || '').trim().toLowerCase();
      const cd = String(currentUser.displayName || currentUser.display_name || '').trim().toLowerCase();
      if (cu !== 'tzuii' && cu !== 'siswa_tzuii' && cd !== 'tzuii') {
        rosterMap.set(currentUser.username, {
          id: currentUser.id || 1,
          username: currentUser.username,
          display_name: currentUser.displayName || currentUser.display_name || currentUser.username,
          kelas: 'SMK X TJKT 2'
        });
      }
    }

    const entries = Array.from(rosterMap.values()).map((s) => {
      const uProg = allProgress[s.username] || {};
      const uReas = allReasoning[s.username] || {};
      const uTel = allCtfTel[s.username] || {};
      const uMet = allSessionMetrics[s.username] || {};

      let seqData = {};
      try {
        const rawSeq = localStorage.getItem(`progress_${s.username}`) || localStorage.getItem(`tcpip_sequential_progress_${s.username}`);
        seqData = rawSeq ? JSON.parse(rawSeq) : {};
      } catch (e) {}

      const m1SecCount = (seqData['modul-1']?.completedSections || []).length;
      const m2SecCount = (seqData['modul-2']?.completedSections || []).length;
      const m3SecCount = (seqData['modul-3']?.completedSections || []).length;
      const m1Done = Boolean(uProg['modul-1']?.completed || m1SecCount >= 4);
      const m2Done = Boolean(uProg['modul-2']?.completed || m2SecCount >= 4);
      const m3Done = Boolean(uProg['modul-3']?.completed || m3SecCount >= 4);

      const lapsLogs = [];
      ['modul-1', 'modul-2', 'ctf-wireshark'].forEach((slug) => {
        Object.values(uReas[slug] || {}).forEach((st) => {
          lapsLogs.push({
            mission_slug: slug,
            step_number: Number(st.stepNumber || 0),
            technical_answer: st.technicalAnswer || '',
            reasoning_text: st.reasoningText || '',
            wrong_attempts: Number(st.wrongAttempts || 0),
            is_completed: Boolean(st.completed)
          });
        });
      });

      const mergedMetrics = {
        ...uMet,
        modul1_sections_done: Math.max(Number(uMet.modul1_sections_done || 0), m1SecCount),
        modul2_sections_done: Math.max(Number(uMet.modul2_sections_done || 0), m2SecCount),
        modul3_sections_done: Math.max(Number(uMet.modul3_sections_done || 0), m3SecCount),
        praktik1_locked: Boolean(uMet.praktik1_locked || seqData['modul-1']?.missionCompleted),
        praktik2_locked: Boolean(uMet.praktik2_locked || seqData['modul-2']?.missionCompleted),
        ctf_locked: Boolean(uMet.ctf_locked || seqData['ctf-wireshark']?.completed)
      };

      const scoreData = computeMultiVariableScore({
        moduleProgress: {
          'modul-1': { completed: m1Done, sectionsDone: m1SecCount },
          'modul-2': { completed: m2Done, sectionsDone: m2SecCount },
          'modul-3': { completed: m3Done, sectionsDone: m3SecCount }
        },
        metrics: mergedMetrics,
        lapsLogs,
        ctfTelemetry: uTel
      });

      return {
        id: s.id || 1,
        username: s.username,
        displayName: s.display_name || s.displayName || s.username,
        kelas: 'SMK X TJKT 2',
        modulesCompleted: scoreData.modulesCompleted,
        totalModules: 3,
        practiceStagesDone: scoreData.practiceStagesDone,
        ctfStagesDone: scoreData.ctfStagesDone,
        ctfCompleted: scoreData.ctfCompleted,
        ctfEfficiencyLabel: scoreData.ctfEfficiencyLabel,
        ctfEfficiencyTier: scoreData.ctfEfficiencyTier,
        firstTryAccuracy: scoreData.firstTryAccuracy,
        totalWrongAttempts: scoreData.totalWrongAttempts,
        moduleXp: scoreData.moduleXp,
        practiceXp: scoreData.practiceXp,
        ctfXp: scoreData.ctfXp,
        totalXp: scoreData.totalXp,
        totalDurationSeconds: scoreData.durations.total_seconds,
        totalDurationFormatted: scoreData.durations.totalFormatted,
        durations: scoreData.durations,
        factors: scoreData.factors,
        sessions: scoreData.sessions,
        rushedSessions: scoreData.rushedSessions,
        hasRushedIndication: scoreData.hasRushedIndication
      };
    });

    entries.sort((a, b) => compareLeaderboardEntries(a, b, 'Keseluruhan'));

    return {
      success: true,
      offline: true,
      cohort: 'SMK X TJKT 2 • SMK Negeri 4 Kota Bandung',
      leaderboard: entries
    };
  },

  /**
   * Admin endpoints
   */
  getStudents: async () => {
    const allReasoning = getLocalItem(STORAGE_LAPS_REASONING, {});
    const allCtfTel = getLocalItem(STORAGE_CTF_TELEMETRY, {});
    const allSessionMetrics = getAllLocalSessionMetrics();
    const res = await request('/admin/students');
    if (res.success && Array.isArray(res.students)) {
      // Gunakan data MySQL secara murni sebagai single source of truth saat online
      return res;
    }

    const students = getLocalItem(STORAGE_STUDENTS, []);
    return {
      success: true,
      students: students.map(s => ({
        ...s,
        kelas: s.kelas || 'Kelas X',
        total_modules: ACTIVE_MODULES.length,
        laps_reasoning_logs: allReasoning[s.username] || {},
        ctf_simulator_telemetry: allCtfTel[s.username] || null,
        session_metrics: allSessionMetrics[s.username] || {}
      }))
    };
  },

  deleteStudent: async (id, usernameHint = null) => {
    const students = getLocalItem(STORAGE_STUDENTS, []);
    const target = students.find(s => String(s.id) === String(id) || (usernameHint && s.username === usernameHint));
    const targetUsername = target?.username || usernameHint;

    if (targetUsername) {
      clearStudentBrowserCaches(targetUsername, { clearAllStudentCaches: false });
    } else {
      setLocalItem(
        STORAGE_STUDENTS,
        students.filter(s => String(s.id) !== String(id))
      );
    }

    const query = targetUsername ? `?username=${encodeURIComponent(targetUsername)}` : '';
    const res = await request(`/admin/students/${id}${query}`, { method: 'DELETE' });
    if (res.success) return res;
    return { success: true };
  },

  resetStudent: async (id, usernameHint = null) => {
    const students = getLocalItem(STORAGE_STUDENTS, []);
    const target = students.find(s => String(s.id) === String(id) || (usernameHint && s.username === usernameHint));
    const targetUsername = target?.username || usernameHint;

    if (target) {
      target.modules_completed = 0;
      target.modul_1_score = null;
      target.modul_2_score = null;
      target.modul_3_score = null;
      target.total_xp = 0;
    }

    if (targetUsername) {
      clearStudentBrowserCaches(targetUsername, { clearAllStudentCaches: false });
    }

    setLocalItem(STORAGE_STUDENTS, students);

    const res = await request(`/admin/students/${id}/reset`, { method: 'POST' });
    if (res.success) return res;
    return { success: true };
  },

  resetStudentProgress: async (id, usernameHint = null) => {
    return api.resetStudent(id, usernameHint);
  },

  getOverview: async () => {
    const res = await request('/admin/overview');
    if (res.success) return res;

    const students = getLocalItem(STORAGE_STUDENTS, []);
    const allQuiz = getLocalItem(STORAGE_QUIZ, {});
    const flatQuiz = Object.values(allQuiz).flat();

    const avgQuizScore = flatQuiz.length > 0
      ? Math.round((flatQuiz.reduce((sum, q) => sum + Number(q.score || 0), 0) / flatQuiz.length) * 10) / 10
      : 0;

    const quizByModule = ACTIVE_MODULES.map(m => {
      const attemptsList = flatQuiz.filter(q => q.moduleSlug === m.slug);
      const avg = attemptsList.length > 0
        ? Math.round((attemptsList.reduce((sum, q) => sum + Number(q.score || 0), 0) / attemptsList.length) * 10) / 10
        : 0;
      return {
        slug: m.slug,
        title: m.title,
        attempts: attemptsList.length,
        avg_score: avg
      };
    });

    return {
      success: true,
      totalStudents: students.length,
      completedAll: students.filter(s => (s.modules_completed || 0) >= ACTIVE_MODULES.length).length,
      avgQuizScore,
      quizByModule
    };
  },

  downloadResearchCsv: async () => {
    // Try server CSV endpoint first
    try {
      const response = await fetch(`${API_BASE}/admin/export/csv`, { credentials: 'include' });
      if (response.ok && (response.headers.get('content-type') || '').includes('text/csv')) {
        const csvText = await response.text();
        triggerCsvDownload(csvText, `data_riset_kelas_X_${Date.now()}.csv`);
        return;
      }
    } catch (e) {}

    // Offline fallback CSV generation
    const students = getLocalItem(STORAGE_STUDENTS, []);
    let csv = 'ID,Nama_Siswa,Kelas,Skor_Modul_1,Skor_Modul_2,Rata_Rata_Kuis,Modul_Selesai,Total_Modul,Progres_Persen\n';
    for (const s of students) {
      const m1 = s.modul_1_score !== null && s.modul_1_score !== undefined ? Number(s.modul_1_score) : '';
      const m2 = s.modul_2_score !== null && s.modul_2_score !== undefined ? Number(s.modul_2_score) : '';
      const scores = [m1, m2].filter(v => v !== '');
      const avg = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
      const done = s.modules_completed || 0;
      const persen = Math.round((done / ACTIVE_MODULES.length) * 100);
      const safeName = String(s.display_name || '').replace(/"/g, '""');
      csv += `${s.id},"${safeName}","${s.kelas || 'Kelas X'}",${m1 !== '' ? m1 : '-'},${m2 !== '' ? m2 : '-'},${avg},${done},${ACTIVE_MODULES.length},${persen}\n`;
    }
    triggerCsvDownload(csv, `data_riset_kelas_X_${Date.now()}.csv`);
  }
};

function triggerCsvDownload(csvContent, filename) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
