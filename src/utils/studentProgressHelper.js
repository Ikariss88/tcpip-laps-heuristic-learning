/**
 * Student Progress Helper
 * Mengelola sistem gembok berurutan (Sequential Locking) untuk 3 Modul (TCP/IP, IP, Wireshark)
 * dan Tantangan CTF Akhir yang baru terbuka setelah ketiga modul selesai.
 */

import { sessionState } from '../main.js';
import { api } from '../api/client.js';
import { getUserTelemetry } from './researchAnalyticsHelper.js';

function getActiveUsername() {
  if (sessionState.user?.username) return sessionState.user.username;
  try {
    const raw = localStorage.getItem('tcpip_session_user');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.username) return parsed.username;
    }
  } catch (e) {}
  return 'siswa_default';
}

function getStorageKey() {
  return `progress_${getActiveUsername()}`;
}

function getMissionStorageKey(missionSlug) {
  const username = getActiveUsername();
  if (missionSlug === 'modul-1') return `praktik1_${username}`;
  if (missionSlug === 'modul-2') return `praktik2_${username}`;
  if (missionSlug === 'ctf-wireshark') return `ctf_${username}`;
  return `mission_${missionSlug}_${username}`;
}

/**
 * Akun audit & pratinjau khusus (role = 'audit' / 'Tzuii') yang:
 * 1. Membuka seluruh materi, sub-bab, latihan praktik, dan CTF tanpa prasyarat selesai.
 * 2. Bebas dari seluruh deteksi anti-cheating.
 * KETAT: Akun ber-role 'siswa' TIDAK PERNAH diizinkan masuk mode pratinjau / auto-fill.
 */
export function isPreviewUnlockAllUser(user = sessionState?.user) {
  let targetUser = user;
  if (!targetUser || (!targetUser.username && !targetUser.displayName && !targetUser.display_name && !targetUser.role)) {
    try {
      const raw = localStorage.getItem('tcpip_session_user');
      if (raw) targetUser = JSON.parse(raw);
    } catch (e) {}
  }
  const role = String(targetUser?.role || '').trim().toLowerCase();
  // Guard ketat: role 'siswa' tidak pernah mendapat privilege akun audit/pratinjau
  if (role === 'siswa') return false;

  const uname = String(targetUser?.username || '').trim().toLowerCase();
  const dname = String(targetUser?.displayName || targetUser?.display_name || targetUser?.nama || '').trim().toLowerCase();
  return (
    role === 'audit' ||
    role === 'admin' ||
    role === 'guru' ||
    uname === 'tzuii' ||
    uname === 'siswa_tzuii' ||
    dname === 'tzuii' ||
    dname === '/tzuii'
  );
}

export function getLocalProgressData() {
  try {
    const key = getStorageKey();
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

export function setLocalProgressData(data) {
  try {
    localStorage.setItem(getStorageKey(), JSON.stringify(data));
  } catch (e) {
    console.error('Failed to write local progress:', e);
  }
}

function hasRawAllSectionsCompleted(moduleSlug) {
  const localData = getLocalProgressData();
  const sections = localData[moduleSlug]?.completedSections || [];
  const allFour = [0, 1, 2, 3].every(idx => sections.includes(idx));
  if (moduleSlug === 'modul-1') {
    return allFour && Boolean(localData['modul-1']?.handshakeChallengeSolved);
  }
  if (moduleSlug === 'modul-2') {
    const m2 = localData['modul-2'] || {};
    return allFour && Boolean(m2.hostDrillSolved || m2.completed || m2.missionCompleted);
  }
  return allFour;
}

/**
 * Cek apakah seluruh 4 bagian teori/kuis di dalam suatu modul sudah selesai
 */
export function areAllSectionsCompleted(moduleSlug) {
  if (isPreviewUnlockAllUser()) return true;
  return hasRawAllSectionsCompleted(moduleSlug);
}

/**
 * Cek apakah Latihan Mandiri Siswa (Uji Pemahaman Rumus +1 Handshake) pada Modul 1 Bagian 4 sudah tuntas
 */
export function isHandshakeChallengeSolved() {
  const localData = getLocalProgressData();
  const m1 = localData['modul-1'] || {};
  return Boolean(m1.handshakeChallengeSolved);
}

/**
 * Mengambil nilai jawaban tersimpan untuk Latihan Mandiri Handshake siswa
 */
export function getHandshakeChallengeAnswer() {
  const localData = getLocalProgressData();
  return String(localData['modul-1']?.handshakeChallengeAnswer || '');
}

/**
 * Menandai Latihan Mandiri Siswa (Uji Pemahaman Rumus +1 Handshake) telah terjawab benar & terkunci
 */
export function markHandshakeChallengeSolved(answer = '741') {
  const localData = getLocalProgressData();
  const m1 = localData['modul-1'] || {
    completedSections: [],
    missionCompleted: false,
    completed: false,
    started: true
  };
  m1.handshakeChallengeSolved = true;
  m1.handshakeChallengeAnswer = String(answer || '741');
  localData['modul-1'] = m1;
  setLocalProgressData(localData);
  return m1;
}

/**
 * Cek apakah Latihan Cepat Interaktif (Kasus Individual Siswa: Rumus Usable Host 2^n - 2)
 * pada Modul 2 Bagian 3 sudah tuntas
 */
export function isHostDrillSolved() {
  const localData = getLocalProgressData();
  const m2 = localData['modul-2'] || {};
  return Boolean(m2.hostDrillSolved || m2.completed || m2.missionCompleted);
}

/**
 * Mengambil nilai jawaban tersimpan untuk Latihan Cepat Usable Host siswa
 */
export function getHostDrillAnswer() {
  const localData = getLocalProgressData();
  return String(localData['modul-2']?.hostDrillAnswer || '');
}

/**
 * Menandai Latihan Cepat Usable Host (Kasus Individual Siswa) telah terjawab benar & terkunci
 */
export function markHostDrillSolved(answer = '') {
  const localData = getLocalProgressData();
  const m2 = localData['modul-2'] || {
    completedSections: [],
    missionCompleted: false,
    completed: false,
    started: true
  };
  m2.hostDrillSolved = true;
  m2.hostDrillAnswer = String(answer || '');
  localData['modul-2'] = m2;
  setLocalProgressData(localData);
  return m2;
}

/**
 * Cek apakah Latihan Praktik untuk Modul 1 atau Modul 2 sudah terbuka
 */
export function isPracticeUnlocked(moduleSlug) {
  if (isPreviewUnlockAllUser()) return true;
  return areAllSectionsCompleted(moduleSlug);
}

/**
 * Cek apakah Latihan Praktik untuk Modul 1 atau Modul 2 sudah selesai
 */
export function isPracticeCompleted(moduleSlug) {
  const localData = getLocalProgressData();
  return Boolean(localData[moduleSlug]?.missionCompleted);
}

/**
 * Cek apakah modul tertentu sudah berstatus 100% tuntas
 * - Modul 1 & Modul 2: Wajib selesai 4 bagian materi + Latihan Praktik
 * - Modul 3: Wajib selesai 4 bagian materi (praktiknya adalah Tantangan CTF Akhir)
 */
export async function isModuleFullyCompleted(moduleSlug) {
  const localData = getLocalProgressData();
  const mod = localData[moduleSlug];

  if (moduleSlug === 'modul-1' || moduleSlug === 'modul-2') {
    if (mod && hasRawAllSectionsCompleted(moduleSlug) && mod.missionCompleted) {
      return true;
    }
    return false;
  }

  if (mod?.completed || hasRawAllSectionsCompleted(moduleSlug)) {
    return true;
  }

  try {
    const res = await api.getProgress();
    if (res.success && res.modules && res.modules[moduleSlug]?.completed) {
      return true;
    }
  } catch (e) { }

  return false;
}

/**
 * Cek apakah suatu modul atau CTF terkunci karena prasyarat belum tuntas
 */
export async function isModuleLocked(moduleSlug) {
  if (isPreviewUnlockAllUser()) return false;
  if (moduleSlug === 'modul-1') return false; // Modul 1 selalu terbuka
  if (moduleSlug === 'modul-2') {
    const m1Done = await isModuleFullyCompleted('modul-1');
    return !m1Done;
  }
  if (moduleSlug === 'modul-3') {
    const m2Done = await isModuleFullyCompleted('modul-2');
    return !m2Done;
  }
  // Untuk halaman CTF: wajib menyelesaikan Modul 1, Modul 2, dan Modul 3 terlebih dahulu
  const m1Done = await isModuleFullyCompleted('modul-1');
  const m2Done = await isModuleFullyCompleted('modul-2');
  const m3Done = await isModuleFullyCompleted('modul-3');
  return !(m1Done && m2Done && m3Done);
}

/**
 * Cek apakah Tantangan CTF Akhir sudah terbuka (setelah menyelesaikan 3 modul)
 */
export async function isCtfUnlocked() {
  if (isPreviewUnlockAllUser()) return true;
  const m1Done = await isModuleFullyCompleted('modul-1');
  const m2Done = await isModuleFullyCompleted('modul-2');
  const m3Done = await isModuleFullyCompleted('modul-3');
  return m1Done && m2Done && m3Done;
}

/**
 * Cek apakah Tantangan CTF Akhir sudah diselesaikan
 */
export function isCtfCompleted() {
  const localData = getLocalProgressData();
  return Boolean(localData['ctf-wireshark']?.completed);
}

/**
 * Mengambil status sekuensial suatu modul (sub-bab mana saja yang terbuka/selesai)
 */
export function getModuleSectionState(moduleSlug) {
  const localData = getLocalProgressData();
  const modData = localData[moduleSlug] || {
    completedSections: [],
    missionCompleted: false,
    completed: false,
    started: false
  };

  const sections = modData.completedSections || [];
  const allFourSections = [0, 1, 2, 3].every(idx => sections.includes(idx));
  const handshakeOk = moduleSlug !== 'modul-1' || Boolean(modData.handshakeChallengeSolved);
  const hostDrillOk = moduleSlug !== 'modul-2' || Boolean(modData.hostDrillSolved || modData.completed || modData.missionCompleted);
  const requiresPractice = moduleSlug === 'modul-1' || moduleSlug === 'modul-2';
  const isDone = requiresPractice
    ? Boolean(allFourSections && handshakeOk && hostDrillOk && modData.missionCompleted)
    : Boolean(modData.completed || allFourSections);

  return {
    completedSections: sections,
    missionCompleted: Boolean(modData.missionCompleted),
    completed: isDone,
    started: Boolean(modData.started)
  };
}

/**
 * Menandai sebuah modul telah dibuka / mulai dipelajari
 */
export function markModuleStarted(moduleSlug) {
  const localData = getLocalProgressData();
  const modData = localData[moduleSlug] || {
    completedSections: [],
    missionCompleted: false,
    completed: false,
    started: false
  };

  if (!modData.started) {
    modData.started = true;
    localData[moduleSlug] = modData;
    setLocalProgressData(localData);
  }
  return modData;
}

/**
 * Menandai sebuah section di dalam modul sebagai selesai dan membuka section berikutnya.
 * - Untuk Modul 1 & 2: selesai 4 bagian membuka Latihan Praktik (80%), dan menjadi 100% setelah Latihan Praktik selesai.
 * - Untuk Modul 3: selesai 4 bagian langsung menuntaskan modul 100% dan membuka Tantangan CTF Akhir.
 */
export function markSectionCompleted(moduleSlug, sectionIndex) {
  const localData = getLocalProgressData();
  const modData = localData[moduleSlug] || {
    completedSections: [],
    missionCompleted: false,
    completed: false,
    started: true
  };

  const compSet = new Set(modData.completedSections);
  compSet.add(sectionIndex);
  modData.completedSections = Array.from(compSet).sort((a, b) => a - b);

  const allFourDone = [0, 1, 2, 3].every(idx => compSet.has(idx));
  const requiresPractice = moduleSlug === 'modul-1' || moduleSlug === 'modul-2';
  const isFullyCompleted = requiresPractice
    ? Boolean(allFourDone && modData.missionCompleted)
    : allFourDone;

  modData.completed = isFullyCompleted;

  localData[moduleSlug] = modData;
  setLocalProgressData(localData);

  // Sync progress to API
  const totalSteps = requiresPractice ? 5 : 4;
  const doneSteps = modData.completedSections.length + (requiresPractice && modData.missionCompleted ? 1 : 0);
  const progressPercent = isFullyCompleted ? 100 : Math.round((doneSteps / totalSteps) * 100);

  api.updateProgress(moduleSlug, {
    progressPercent,
    completed: isFullyCompleted
  }).catch(() => { });

  if (isFullyCompleted) {
    api.submitQuiz(moduleSlug, {
      score: 100,
      totalQuestions: 10,
      correctAnswers: 10,
      answersDetail: { sectionsCompleted: true, telemetry: getUserTelemetry() }
    }).catch(() => { });
  }

  return modData;
}

/**
 * Menandai Latihan Praktik (Modul 1 / Modul 2) atau Tantangan CTF Akhir ('ctf-wireshark') selesai 100%
 */
export async function markMissionCompleted(missionSlug = 'ctf-wireshark', score = 100) {
  const localData = getLocalProgressData();

  if (missionSlug === 'modul-1' || missionSlug === 'modul-2') {
    const modData = localData[missionSlug] || {
      completedSections: [0, 1, 2, 3],
      missionCompleted: true,
      completed: true,
      started: true
    };
    modData.missionCompleted = true;
    modData.completed = true;
    modData.completedAt = new Date().toISOString();
    localData[missionSlug] = modData;
    setLocalProgressData(localData);

    try {
      await api.updateProgress(missionSlug, {
        progressPercent: 100,
        completed: true
      });
      await api.submitQuiz(missionSlug, {
        score,
        totalQuestions: 10,
        correctAnswers: 10,
        answersDetail: { sectionsCompleted: true, practiceCompleted: true, telemetry: getUserTelemetry() }
      });
    } catch (e) { }

    return modData;
  }

  localData['ctf-wireshark'] = {
    ...(localData['ctf-wireshark'] || {}),
    completed: true,
    score,
    completedAt: new Date().toISOString()
  };
  setLocalProgressData(localData);

  try {
    await api.submitCtf('ctf-wireshark', {
      score,
      completed: true
    });
  } catch (e) {
    console.error('Failed to sync completed CTF:', e);
  }

  return localData['ctf-wireshark'];
}

/**
 * Mengambil progres jawaban sementara & tahap terverifikasi pada Tantangan CTF (terisolasi per username)
 */
export function getCtfStageProgress() {
  try {
    const raw = localStorage.getItem(getMissionStorageKey('ctf-wireshark'));
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        draftAnswers: parsed.draftAnswers || {},
        draftReasonings: parsed.draftReasonings || {},
        verifiedStages: Array.isArray(parsed.verifiedStages) ? parsed.verifiedStages : []
      };
    }
  } catch (e) {}
  const data = getLocalProgressData();
  const ctfData = data['ctf-wireshark'] || {};
  return {
    draftAnswers: ctfData.draftAnswers || {},
    draftReasonings: ctfData.draftReasonings || {},
    verifiedStages: Array.isArray(ctfData.verifiedStages) ? ctfData.verifiedStages : []
  };
}

/**
 * Menyimpan progres jawaban sementara & tahap terverifikasi pada Tantangan CTF (terisolasi per username)
 */
export function saveCtfStageProgress(draftAnswers, verifiedStages, draftReasonings) {
  const payload = {
    draftAnswers: { ...(draftAnswers || {}) },
    draftReasonings: draftReasonings !== undefined ? { ...(draftReasonings || {}) } : {},
    verifiedStages: Array.from(verifiedStages || [])
  };
  try {
    localStorage.setItem(getMissionStorageKey('ctf-wireshark'), JSON.stringify(payload));
  } catch (e) {}
  const data = getLocalProgressData();
  const existing = data['ctf-wireshark'] || {};
  data['ctf-wireshark'] = {
    ...existing,
    draftAnswers: payload.draftAnswers,
    draftReasonings: draftReasonings !== undefined ? payload.draftReasonings : (existing.draftReasonings || {}),
    verifiedStages: payload.verifiedStages
  };
  setLocalProgressData(data);
}

/**
 * Mengambil progres jawaban Pertanyaan 1, uraian Pertanyaan 2, dan tahap terverifikasi pada Latihan Praktik Modul 1/2 (terisolasi per username)
 */
export function getLapsStageProgress(missionSlug) {
  try {
    const raw = localStorage.getItem(getMissionStorageKey(missionSlug));
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        draftAnswers: parsed.draftAnswers || {},
        draftReasonings: parsed.draftReasonings || {},
        verifiedStages: Array.isArray(parsed.verifiedStages) ? parsed.verifiedStages : []
      };
    }
  } catch (e) {}
  const data = getLocalProgressData();
  const modData = data[missionSlug] || {};
  return {
    draftAnswers: modData.draftAnswers || {},
    draftReasonings: modData.draftReasonings || {},
    verifiedStages: Array.isArray(modData.verifiedStages) ? modData.verifiedStages : []
  };
}

/**
 * Menyimpan progres jawaban Pertanyaan 1, uraian Pertanyaan 2, dan tahap terverifikasi pada Latihan Praktik Modul 1/2 (terisolasi per username)
 */
export function saveLapsStageProgress(missionSlug, draftAnswers, draftReasonings, verifiedStages) {
  const payload = {
    draftAnswers: { ...(draftAnswers || {}) },
    draftReasonings: { ...(draftReasonings || {}) },
    verifiedStages: Array.from(verifiedStages || [])
  };
  try {
    localStorage.setItem(getMissionStorageKey(missionSlug), JSON.stringify(payload));
  } catch (e) {}
  const data = getLocalProgressData();
  const existing = data[missionSlug] || {
    completedSections: [],
    missionCompleted: false,
    completed: false,
    started: true
  };
  data[missionSlug] = {
    ...existing,
    draftAnswers: payload.draftAnswers,
    draftReasonings: payload.draftReasonings,
    verifiedStages: payload.verifiedStages
  };
  setLocalProgressData(data);
}
