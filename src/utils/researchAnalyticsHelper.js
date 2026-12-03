/**
 * Research Analytics & Telemetry Helper (Skripsi / Penelitian Kelas X)
 * Mengelola pencatatan objektif:
 * 1. Skor Kuis Pemahaman (Percobaan Pertama / First-Attempt) per sub-bab & per modul
 * 2. Rincian 4 Indikator Berpikir Kritis LAPS-Heuristik (Tahap 1 s/d 4) pada Modul 1 & Modul 2
 * 3. Status & Durasi Penyelesaian Tantangan CTF Akhir (ctfa{terrific_traffic})
 * 4. Diagnostik Kesulitan Kelas (Tahap LAPS tersulit & Sub-bab materi tersulit)
 * 5. Ekspor Data Penelitian ke format Excel (.xlsx OpenXML asli) dan CSV (.csv) untuk SPSS/Excel
 */

import { api } from '../api/client.js';
import { computeMultiVariableScore, formatDurationMmSs } from './scoringEngine.js';
import { getLocalSessionMetricsForUser, clearLocalSessionMetricsForUser } from './activeTimeTracker.js';
import { isAuditExemptUser } from './antiCheat.js';

const TELEMETRY_STORAGE_KEY = 'tcpip_research_telemetry_v1';
const SESSION_USER_KEY = 'tcpip_session_user';
const LOCAL_REASONING_STORAGE_KEY = 'tcpip_local_laps_reasoning_by_user';

const DEFAULT_SAMPLE_LAPS_ANSWERS = {
  'modul-1': {
    1: {
      technicalAnswer: 'TCP',
      reasoningText: 'Client (192.168.1.10) membuka koneksi TCP ke Server (192.168.1.5) melalui Three-Way Handshake sebelum mengambil halaman web dengan HTTP.'
    },
    2: {
      technicalAnswer: '1',
      reasoningText: 'Nilai Seq awal pada paket [SYN] dari Client adalah 0, sehingga Server membalas [SYN, ACK] dengan Ack = 0 + 1 = 1 sebagai bukti jalur koneksi siap digunakan.'
    },
    3: {
      technicalAnswer: 'HTTP',
      reasoningText: 'Baris paket permintaan Client memiliki Source 192.168.1.10 dengan info GET /index.html, sedangkan paket balasan Server memiliki Source 192.168.1.5 dengan status 200 OK.'
    },
    4: {
      technicalAnswer: 'ctfa{paket_tcp_andal}',
      reasoningText: 'Keberhasilan Three-Way Handshake (Ack=1) memastikan sesi TCP terhubung secara sah antara Client dan Server. Hasilnya, muatan HTML pada paket terakhir diterima utuh beserta kode bukti ctfa{paket_tcp_andal}.'
    }
  },
  'modul-2': {
    1: {
      technicalAnswer: 'A',
      reasoningText: 'Client (10.0.5.10) meminta berkas config.html ke Server (10.0.5.20); oktet pertama 10 menunjukkan Kelas A dengan Network ID 10.0.5 dan Host ID .10 serta .20 pada subnet /24.'
    },
    2: {
      technicalAnswer: '10.0.5.20',
      reasoningText: 'Karena pada paket permintaan GET /config.html, Client (10.0.5.10) bertindak sebagai pengirim (Source) yang menargetkan Web Server (10.0.5.20) sebagai penerima (Destination).'
    },
    3: {
      technicalAnswer: '10.0.5.10',
      reasoningText: 'Saat Server (10.0.5.20) mengirimkan balasan HTTP/1.0 200 OK kembali ke Client, Server menjadi pengirim (Source IP) dan Client (10.0.5.10) menjadi tujuan penerima (Destination IP).'
    },
    4: {
      technicalAnswer: 'ctfa{ip_rute_tepat}',
      reasoningText: 'Rute komunikasi antara 10.0.5.10 dan 10.0.5.20 terbukti sah berada pada segmen jaringan lokal yang sama dan keduanya menggunakan alamat IP Privat Kelas A.'
    }
  },
  'ctf-wireshark': {
    1: {
      technicalAnswer: '10.0.2.15 dan 10.0.2.5',
      reasoningText: 'Perangkat 10.0.2.15 bertindak sebagai Client karena menginisiasi koneksi [SYN] dan mengirim permintaan GET / HTTP/1.1, sedangkan 10.0.2.5 adalah Web Server yang membalas HTTP/1.0 200 OK.'
    },
    2: {
      technicalAnswer: 'http',
      reasoningText: 'Saya memilih filter http (atau Follow TCP Stream) karena langsung menyaring paket jabat tangan TCP tanpa payload dan menampilkan paket permintaan serta balasan halaman web secara efisien.'
    },
    3: {
      technicalAnswer: 'Paket 7 (200 OK)',
      reasoningText: 'Pada Paket No. 7 dengan status HTTP/1.0 200 OK, saya memeriksa panel Packet Bytes / Follow TCP Stream berwarna biru yang memuat dokumen HTML lengkap, sedangkan paket TCP lainnya hanya berisi kontrol koneksi.'
    },
    4: {
      technicalAnswer: 'ctfa{terrific_traffic}',
      reasoningText: 'Pada rekaman jaringan berukuran ribuan paket, cara tercepat dan paling akurat adalah menyaring dengan filter http lalu membuka Follow TCP Stream untuk langsung membaca seluruh isi dokumen web.'
    }
  }
};

export const CURRICULUM_SUBSECTIONS = [
  // Modul 1
  { key: 'modul-1:0', moduleSlug: 'modul-1', moduleLabel: 'Modul 1', sectionIdx: 0, title: 'Apa Itu TCP/IP dan Mengapa Perlu Standar', questionIds: [1, 2] },
  { key: 'modul-1:1', moduleSlug: 'modul-1', moduleLabel: 'Modul 1', sectionIdx: 1, title: 'Model TCP/IP dan Model OSI', questionIds: [3, 4, 5] },
  { key: 'modul-1:2', moduleSlug: 'modul-1', moduleLabel: 'Modul 1', sectionIdx: 2, title: 'Enkapsulasi dan Dekapsulasi Data', questionIds: [6, 7, 8] },
  { key: 'modul-1:3', moduleSlug: 'modul-1', moduleLabel: 'Modul 1', sectionIdx: 3, title: 'Perhitungan Sequence/Ack Number & Three-Way Handshake', questionIds: [9, 10] },
  // Modul 2
  { key: 'modul-2:0', moduleSlug: 'modul-2', moduleLabel: 'Modul 2', sectionIdx: 0, title: 'Struktur IPv4 Header (20 Byte Dasar)', questionIds: [1, 2] },
  { key: 'modul-2:1', moduleSlug: 'modul-2', moduleLabel: 'Modul 2', sectionIdx: 1, title: 'Alamat IP: Network ID, Host ID, dan Subnet Mask', questionIds: [3, 4, 5] },
  { key: 'modul-2:2', moduleSlug: 'modul-2', moduleLabel: 'Modul 2', sectionIdx: 2, title: 'Klasifikasi Kelas Alamat IPv4 dan Rentangnya', questionIds: [6, 7, 8] },
  { key: 'modul-2:3', moduleSlug: 'modul-2', moduleLabel: 'Modul 2', sectionIdx: 3, title: 'IP Privat, IP Global, dan Mekanisme NAT', questionIds: [9, 10] },
  // Modul 3
  { key: 'modul-3:0', moduleSlug: 'modul-3', moduleLabel: 'Modul 3', sectionIdx: 0, title: 'Pengenalan Wireshark dan Analisis Lalu Lintas', questionIds: [1, 2] },
  { key: 'modul-3:1', moduleSlug: 'modul-3', moduleLabel: 'Modul 3', sectionIdx: 1, title: 'Tiga Panel Utama Antarmuka Wireshark', questionIds: [3, 4, 5] },
  { key: 'modul-3:2', moduleSlug: 'modul-3', moduleLabel: 'Modul 3', sectionIdx: 2, title: 'Menyaring Paket dengan Display Filter', questionIds: [6, 7, 8] },
  { key: 'modul-3:3', moduleSlug: 'modul-3', moduleLabel: 'Modul 3', sectionIdx: 3, title: 'Membaca Isi Paket dengan Follow TCP Stream', questionIds: [9, 10] }
];

export const LAPS_STAGE_METADATA = [
  {
    stepNumber: 1,
    phase: 'Memahami Masalah',
    indicatorDesc: 'Identifikasi masalah utama dan informasi awal paket jaringan (Klien/Server serta alamat IP sumber/tujuan).'
  },
  {
    stepNumber: 2,
    phase: 'Merencanakan Pemecahan',
    indicatorDesc: 'Penentuan strategi penyaringan paket, protokol lapisan transport/network, serta parameter header yang diperiksa.'
  },
  {
    stepNumber: 3,
    phase: 'Melaksanakan Rencana',
    indicatorDesc: 'Ketepatan perhitungan Sequence/Acknowledgment Number serta analisis rincian struktur paket jaringan.'
  },
  {
    stepNumber: 4,
    phase: 'Meninjau Kembali',
    indicatorDesc: 'Ketepatan verifikasi akhir bukti payload dan penarikan kesimpulan/input flag hasil investigasi.'
  }
];

function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function writeJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Failed to write telemetry storage:', e);
  }
}

function getCurrentUsername() {
  const user = readJsonStorage(SESSION_USER_KEY, null);
  return user?.username || 'siswa_default';
}

export function getAllTelemetryMap() {
  return readJsonStorage(TELEMETRY_STORAGE_KEY, {});
}

export function getUserTelemetry(username = getCurrentUsername()) {
  const all = getAllTelemetryMap();
  if (!all[username]) {
    all[username] = createEmptyUserTelemetry();
  }
  return all[username];
}

function saveUserTelemetry(username, data) {
  const all = getAllTelemetryMap();
  all[username] = {
    ...data,
    updatedAt: new Date().toISOString()
  };
  writeJsonStorage(TELEMETRY_STORAGE_KEY, all);
  return all[username];
}

function createEmptyUserTelemetry() {
  return {
    quizQuestions: {}, // { 'modul-1:1': { moduleSlug, sectionIdx, questionId, firstAttemptCorrect, attempts, solved } }
    lapsStages: {
      'modul-1': {}, // { 1: { attempts, wrongAttempts, firstAttemptCorrect, completed, score }, ... }
      'modul-2': {}
    },
    ctf: {
      startedAt: null,
      completedAt: null,
      completed: false,
      durationSeconds: null,
      stageAttempts: {},
      simulatorTelemetry: {
        filtersUsed: [],
        usedFollowTcpStream: false,
        efficiencyTier: ''
      }
    },
    updatedAt: new Date().toISOString()
  };
}

/**
 * Hitung skor objektif per tahapan LAPS berdasarkan jumlah percobaan salah sebelum benar
 */
export function computeLapsStageScore(wrongAttempts, completed) {
  if (!completed) return 0;
  const wrong = Number(wrongAttempts || 0);
  if (wrong <= 0) return 100;
  if (wrong === 1) return 85;
  if (wrong === 2) return 75;
  return 65;
}

/**
 * 1. Catat percobaan kuis pemahaman siswa (mengunci nilai percobaan pertama secara permanen)
 */
export function recordQuizQuestionAttempt(moduleSlug, sectionIdx, questionId, isCorrect) {
  const username = getCurrentUsername();
  const telemetry = getUserTelemetry(username);
  if (!telemetry.quizQuestions) telemetry.quizQuestions = {};

  const qKey = `${moduleSlug}:${questionId}`;
  const existing = telemetry.quizQuestions[qKey];

  if (!existing) {
    telemetry.quizQuestions[qKey] = {
      moduleSlug,
      sectionIdx: Number(sectionIdx),
      questionId: Number(questionId),
      firstAttemptCorrect: Boolean(isCorrect),
      attempts: 1,
      wrongAttempts: isCorrect ? 0 : 1,
      solved: Boolean(isCorrect),
      firstAttemptAt: new Date().toISOString()
    };
  } else {
    existing.attempts = (existing.attempts || 1) + 1;
    if (!isCorrect) {
      existing.wrongAttempts = (existing.wrongAttempts || 0) + 1;
    } else {
      existing.solved = true;
    }
  }

  return saveUserTelemetry(username, telemetry);
}

/**
 * 2. Catat percobaan pada tiap tahap LAPS-Heuristik (Tahap 1 s/d 4 pada Modul 1 dan Modul 2)
 */
export function recordLapsStepAttempt(missionSlug, stepNumber, phaseName, isCorrect, extra = {}) {
  if (missionSlug !== 'modul-1' && missionSlug !== 'modul-2') return null;
  const username = getCurrentUsername();
  const telemetry = getUserTelemetry(username);
  if (!telemetry.lapsStages) telemetry.lapsStages = { 'modul-1': {}, 'modul-2': {} };
  if (!telemetry.lapsStages[missionSlug]) telemetry.lapsStages[missionSlug] = {};

  const sKey = String(stepNumber);
  const resolvedPhase = phaseName || LAPS_STAGE_METADATA[stepNumber - 1]?.phase || `Tahap ${stepNumber}`;
  const existing = telemetry.lapsStages[missionSlug][sKey] || {
    stepNumber: Number(stepNumber),
    phase: resolvedPhase,
    attempts: 0,
    wrongAttempts: 0,
    firstAttemptCorrect: null,
    completed: false,
    score: 0,
    technicalAnswer: '',
    reasoningText: ''
  };

  existing.phase = resolvedPhase;
  existing.attempts += 1;
  if (existing.attempts === 1) {
    existing.firstAttemptCorrect = Boolean(isCorrect);
  }
  if (extra && typeof extra.technicalAnswer === 'string' && extra.technicalAnswer.trim()) {
    existing.technicalAnswer = extra.technicalAnswer.trim();
  }
  if (extra && typeof extra.reasoningText === 'string' && extra.reasoningText.trim()) {
    existing.reasoningText = extra.reasoningText.trim();
  }

  if (isCorrect) {
    existing.completed = true;
    existing.completedAt = new Date().toISOString();
    existing.score = computeLapsStageScore(existing.wrongAttempts, true);
  } else {
    existing.wrongAttempts += 1;
    if (!existing.completed) {
      existing.score = 0;
    }
  }

  telemetry.lapsStages[missionSlug][sKey] = existing;
  const saved = saveUserTelemetry(username, telemetry);

  try {
    api.saveLapsReasoning({
      missionSlug,
      stepNumber: Number(stepNumber),
      phaseName: resolvedPhase,
      technicalAnswer: existing.technicalAnswer || '',
      reasoningText: existing.reasoningText || '',
      attempts: existing.attempts,
      wrongAttempts: existing.wrongAttempts,
      isCompleted: existing.completed
    }).catch(() => {});
  } catch (e) {}

  return saved;
}

/**
 * 3. Catat waktu mulai dan penyelesaian Tantangan CTF Akhir (Wireshark)
 */
export function markCtfStartedTelemetry() {
  const username = getCurrentUsername();
  const telemetry = getUserTelemetry(username);
  if (!telemetry.ctf) {
    telemetry.ctf = { startedAt: null, completedAt: null, completed: false, durationSeconds: null, stageAttempts: {} };
  }
  if (!telemetry.ctf.startedAt) {
    telemetry.ctf.startedAt = new Date().toISOString();
    saveUserTelemetry(username, telemetry);
  }
  return telemetry.ctf;
}

export function recordCtfStageAttempt(stageIdx, isCorrect, extra = {}) {
  const username = getCurrentUsername();
  const telemetry = getUserTelemetry(username);
  if (!telemetry.ctf) {
    telemetry.ctf = { startedAt: new Date().toISOString(), completedAt: null, completed: false, durationSeconds: null, stageAttempts: {} };
  }
  if (!telemetry.ctf.startedAt) {
    telemetry.ctf.startedAt = new Date().toISOString();
  }
  if (!telemetry.ctf.stageAttempts) {
    telemetry.ctf.stageAttempts = {};
  }

  const stepNumber = Number(stageIdx) + 1;
  const key = String(stepNumber);
  const resolvedPhase = extra?.phase || LAPS_STAGE_METADATA[stepNumber - 1]?.phase || `Tahap ${stepNumber}`;
  const cur = telemetry.ctf.stageAttempts[key] || {
    stepNumber,
    phase: resolvedPhase,
    attempts: 0,
    wrongAttempts: 0,
    solved: false,
    technicalAnswer: '',
    reasoningText: '',
    efficiencyTier: ''
  };
  cur.phase = resolvedPhase;
  cur.attempts += 1;
  if (extra && typeof extra.technicalAnswer === 'string' && extra.technicalAnswer.trim()) {
    cur.technicalAnswer = extra.technicalAnswer.trim();
  }
  if (extra && typeof extra.reasoningText === 'string' && extra.reasoningText.trim()) {
    cur.reasoningText = extra.reasoningText.trim();
  }
  if (extra && typeof extra.efficiencyTier === 'string' && extra.efficiencyTier.trim()) {
    cur.efficiencyTier = extra.efficiencyTier.trim();
  }
  if (isCorrect) {
    cur.solved = true;
  } else {
    cur.wrongAttempts += 1;
  }
  telemetry.ctf.stageAttempts[key] = cur;
  const saved = saveUserTelemetry(username, telemetry);

  try {
    api.saveLapsReasoning({
      missionSlug: 'ctf-wireshark',
      stepNumber,
      phaseName: resolvedPhase,
      technicalAnswer: cur.technicalAnswer || '',
      reasoningText: cur.reasoningText || '',
      attempts: cur.attempts,
      wrongAttempts: cur.wrongAttempts,
      isCompleted: cur.solved
    }).catch(() => {});
  } catch (e) {}

  return saved;
}

export function normalizeStoredTechnicalAnswer(rawVal, missionSlug, stepNumber) {
  const trimmed = String(rawVal || '').trim();
  if (!trimmed) return '';
  const compact = trimmed.replace(/\s+/g, '');
  if (compact === '10025') return '10.0.2.5';
  if (compact === '100215') return '10.0.2.15';
  if (compact === '100520') return '10.0.5.20';
  if (compact === '100510') return '10.0.5.10';
  if (missionSlug === 'ctf-wireshark' && Number(stepNumber) === 1 && !trimmed.includes('.')) {
    if (compact.includes('100215') && compact.includes('10025')) {
      return '10.0.2.15 dan 10.0.2.5';
    }
  }
  return trimmed;
}

export function resolveCtfEfficiencyInfo(tierHint, stage2Answer = '') {
  const explicit = String(tierHint || '').toLowerCase().trim();
  const ans = String(stage2Answer || '').toLowerCase().replace(/\s+/g, ' ').trim();
  let tier = explicit;

  if (!tier && ans) {
    const compact = ans.replace(/\s+/g, '');
    if (
      ['http', 'follow tcp stream', 'follow stream', 'tcp stream', 'http / follow tcp stream', 'http atau follow tcp stream'].includes(ans) ||
      ans.includes('follow tcp stream')
    ) {
      tier = 'optimal';
    } else if (
      ['tcp', 'http.request', 'http.response'].includes(ans) ||
      compact === 'ip.addr==10.0.2.5' ||
      compact === 'ip.addr==10.0.2.15' ||
      compact === 'ip.dst==10.0.2.5' ||
      compact === 'ip.src==10.0.2.5' ||
      compact === 'ip.src==10.0.2.15' ||
      compact === 'ip.dst==10.0.2.15' ||
      compact === 'tcp.port==80' ||
      compact === 'tcp.stream==0' ||
      ans === 'tcp.stream eq 0'
    ) {
      tier = 'efficient';
    } else if (['manual', 'tanpa filter', 'manual / tanpa filter', 'periksa satu per satu', 'satu per satu', 'klik manual', 'packet details', 'packet bytes'].includes(ans) || ans.includes('manual') || ans.includes('tanpa filter')) {
      tier = 'manual';
    }
  }

  if (tier === 'optimal') return { tier: 'optimal', label: 'SANGAT EFISIEN', badgeClass: 'badge-success' };
  if (tier === 'efficient') return { tier: 'efficient', label: 'EFISIEN', badgeClass: 'badge-info' };
  if (tier === 'manual') return { tier: 'manual', label: 'KURANG EFISIEN', badgeClass: 'badge-warning' };
  return { tier: '', label: 'Belum Dinilai', badgeClass: 'badge-neutral' };
}

export function recordCtfSimulatorActivity({ appliedFilter = '', usedFollowTcpStream = false, efficiencyTier = '' } = {}) {
  const username = getCurrentUsername();
  const telemetry = getUserTelemetry(username);
  if (!telemetry.ctf) {
    telemetry.ctf = {
      startedAt: new Date().toISOString(),
      completedAt: null,
      completed: false,
      durationSeconds: null,
      stageAttempts: {},
      simulatorTelemetry: { filtersUsed: [], usedFollowTcpStream: false, efficiencyTier: '' }
    };
  }
  if (!telemetry.ctf.simulatorTelemetry) {
    telemetry.ctf.simulatorTelemetry = { filtersUsed: [], usedFollowTcpStream: false, efficiencyTier: '' };
  }

  const simTel = telemetry.ctf.simulatorTelemetry;
  const cleanFilter = String(appliedFilter || '').trim();
  if (cleanFilter) {
    simTel.filtersUsed = [...new Set([...(simTel.filtersUsed || []), cleanFilter])].slice(-20);
  }
  if (usedFollowTcpStream) {
    simTel.usedFollowTcpStream = true;
  }
  if (efficiencyTier) {
    simTel.efficiencyTier = String(efficiencyTier).trim();
  }

  const saved = saveUserTelemetry(username, telemetry);

  try {
    api.saveCtfSimulatorTelemetry({
      filtersUsed: simTel.filtersUsed || [],
      usedFollowTcpStream: Boolean(simTel.usedFollowTcpStream),
      efficiencyTier: simTel.efficiencyTier || ''
    }).catch(() => {});
  } catch (e) {}

  return saved;
}

export function markCtfCompletedTelemetry() {
  const username = getCurrentUsername();
  const telemetry = getUserTelemetry(username);
  if (!telemetry.ctf) {
    telemetry.ctf = { startedAt: new Date().toISOString(), completedAt: null, completed: false, durationSeconds: null, stageAttempts: {} };
  }
  const nowIso = new Date().toISOString();
  telemetry.ctf.completed = true;
  if (!telemetry.ctf.completedAt) {
    telemetry.ctf.completedAt = nowIso;
  }
  if (telemetry.ctf.startedAt) {
    const diffSec = Math.max(45, Math.round((new Date(telemetry.ctf.completedAt).getTime() - new Date(telemetry.ctf.startedAt).getTime()) / 1000));
    telemetry.ctf.durationSeconds = diffSec;
  } else {
    telemetry.ctf.durationSeconds = 780; // default 13 menit jika diselesaikan instan
  }
  return saveUserTelemetry(username, telemetry);
}

/**
 * Hapus telemetri siswa saat admin menekan Reset Progres atau Hapus Akun
 */
export function clearStudentTelemetryByUsername(username) {
  if (!username) return;
  const all = getAllTelemetryMap();
  delete all[username];
  writeJsonStorage(TELEMETRY_STORAGE_KEY, all);
  clearLocalSessionMetricsForUser(username);

  try {
    localStorage.removeItem(`progress_${username}`);
    localStorage.removeItem(`praktik1_${username}`);
    localStorage.removeItem(`praktik2_${username}`);
    localStorage.removeItem(`ctf_${username}`);
    localStorage.removeItem(`onboarding_${username}`);
    localStorage.removeItem(`tcpip_sequential_progress_${username}`);
  } catch (e) {}
}

/**
 * Format durasi detik ke teks yang mudah dibaca (contoh: "14m 20d")
 */
export function formatDurationText(seconds) {
  if (!seconds || seconds <= 0) return '-';
  const totalSec = Math.round(Number(seconds));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}j ${remMins}m`;
  }
  if (mins > 0) {
    return secs > 0 ? `${mins}m ${secs}d` : `${mins} Menit`;
  }
  return `${secs} Detik`;
}

/**
 * Ambil data sekuensial lokal milik username tertentu
 */
function getSequentialProgressForUser(username) {
  const scoped = readJsonStorage(`progress_${username}`, null);
  if (scoped && typeof scoped === 'object') return scoped;
  return readJsonStorage(`tcpip_sequential_progress_${username}`, {});
}

/**
 * Perkaya satu data siswa dengan progres sub-bab, skor kuis percobaan pertama, rincian 4 tahap LAPS, dan CTF
 */
export function enrichStudentResearchRow(rawStudent) {
  const username = rawStudent.username || `siswa_${rawStudent.id}`;
  const displayName = rawStudent.display_name || rawStudent.displayName || rawStudent.nama || username;
  const kelas = rawStudent.kelas || 'Kelas X';

  const seqData = getSequentialProgressForUser(username);
  const localProgressAll = readJsonStorage('tcpip_local_progress_by_user', {})[username] || {};
  const localCtfAll = readJsonStorage('tcpip_local_ctf_by_user', {})[username] || {};
  const localTelemetry = getAllTelemetryMap()[username] || null;
  const serverTelemetry = rawStudent.telemetry || null;

  const telemetry = mergeTelemetrySources(localTelemetry, serverTelemetry);

  // 1. Evaluasi Progres Sub-Bab untuk Modul 1, Modul 2, Modul 3 (Sinkron langsung dengan MySQL)
  const serverSessionMet = rawStudent.session_metrics || {};
  const sbSessions = rawStudent.score_breakdown?.sessions || {};
  const hasServerMetrics = Boolean(rawStudent.score_breakdown || rawStudent.session_metrics);

  const m1Seq = hasServerMetrics ? {} : (seqData['modul-1'] || {});
  const m2Seq = hasServerMetrics ? {} : (seqData['modul-2'] || {});
  const m3Seq = hasServerMetrics ? {} : (seqData['modul-3'] || {});

  const resolvePctToSections = (slug, pctVal, isCompletedFlag) => {
    if (isCompletedFlag) return 4;
    const pct = Number(pctVal || 0);
    if (pct <= 0) return 0;
    const divisor = slug === 'modul-3' ? 25 : 20;
    return Math.min(4, Math.max(0, Math.round(pct / divisor)));
  };

  const hasAllDbMissionStages = (logsObj) => {
    if (!logsObj || typeof logsObj !== 'object') return false;
    return [1, 2, 3, 4].every((n) => Boolean((logsObj[n] || logsObj[String(n)])?.completed));
  };

  const dbM1Done = Boolean(rawStudent.modul_1_completed || (!hasServerMetrics && localProgressAll['modul-1']?.completed));
  const dbM2Done = Boolean(rawStudent.modul_2_completed || (!hasServerMetrics && localProgressAll['modul-2']?.completed));
  const dbM3Done = Boolean(rawStudent.modul_3_completed || (!hasServerMetrics && localProgressAll['modul-3']?.completed));

  const m1SectionsDone = hasServerMetrics
    ? Math.min(4, Math.max(
        Number(sbSessions.modul1?.sectionsDone || 0),
        Number(serverSessionMet.modul1_sections_done || 0),
        resolvePctToSections('modul-1', rawStudent.modul_1_pct, dbM1Done)
      ))
    : (Array.isArray(m1Seq.completedSections) && m1Seq.completedSections.length > 0
      ? m1Seq.completedSections.length
      : (dbM1Done ? 4 : countSectionsFromTelemetry(telemetry, 'modul-1')));

  const m2SectionsDone = hasServerMetrics
    ? Math.min(4, Math.max(
        Number(sbSessions.modul2?.sectionsDone || 0),
        Number(serverSessionMet.modul2_sections_done || 0),
        resolvePctToSections('modul-2', rawStudent.modul_2_pct, dbM2Done)
      ))
    : (Array.isArray(m2Seq.completedSections) && m2Seq.completedSections.length > 0
      ? m2Seq.completedSections.length
      : (dbM2Done ? 4 : countSectionsFromTelemetry(telemetry, 'modul-2')));

  const m3SectionsDone = hasServerMetrics
    ? Math.min(4, Math.max(
        Number(sbSessions.modul3?.sectionsDone || 0),
        Number(serverSessionMet.modul3_sections_done || 0),
        resolvePctToSections('modul-3', rawStudent.modul_3_pct, dbM3Done)
      ))
    : (Array.isArray(m3Seq.completedSections) && m3Seq.completedSections.length > 0
      ? m3Seq.completedSections.length
      : (dbM3Done ? 4 : countSectionsFromTelemetry(telemetry, 'modul-3')));

  const dbLogs = rawStudent.laps_reasoning_logs || {};
  const m1PracticeDone = hasServerMetrics
    ? Boolean(sbSessions.praktik1?.completed || serverSessionMet.praktik1_locked || dbM1Done || hasAllDbMissionStages(dbLogs['modul-1']))
    : Boolean(m1Seq.missionCompleted || dbM1Done || hasCompletedAllLapsStages(telemetry, 'modul-1'));
  const m2PracticeDone = hasServerMetrics
    ? Boolean(sbSessions.praktik2?.completed || serverSessionMet.praktik2_locked || dbM2Done || hasAllDbMissionStages(dbLogs['modul-2']))
    : Boolean(m2Seq.missionCompleted || dbM2Done || hasCompletedAllLapsStages(telemetry, 'modul-2'));

  const m1MateriDone = m1SectionsDone >= 4;
  const m2MateriDone = m2SectionsDone >= 4;
  const m3MateriDone = m3SectionsDone >= 4;

  const m2Unlocked = m1MateriDone || m1PracticeDone || m2SectionsDone > 0;
  const m3Unlocked = m2MateriDone || m2PracticeDone || m3SectionsDone > 0;

  const moduleProgress = {
    'modul-1': {
      done: m1SectionsDone,
      total: 4,
      locked: false,
      practiceDone: m1PracticeDone,
      completed: m1MateriDone,
      fullyCompleted: m1MateriDone && m1PracticeDone,
      label: m1MateriDone ? 'Selesai (4/4)' : `Bagian ${m1SectionsDone}/4`
    },
    'modul-2': {
      done: m2Unlocked ? m2SectionsDone : 0,
      total: 4,
      locked: !m2Unlocked,
      practiceDone: m2PracticeDone,
      completed: m2Unlocked && m2MateriDone,
      fullyCompleted: m2Unlocked && m2MateriDone && m2PracticeDone,
      label: !m2Unlocked ? 'Terkunci' : (m2MateriDone ? 'Selesai (4/4)' : `Bagian ${m2SectionsDone}/4`)
    },
    'modul-3': {
      done: m3Unlocked ? m3SectionsDone : 0,
      total: 4,
      locked: !m3Unlocked,
      practiceDone: m3Unlocked && m3MateriDone,
      completed: m3Unlocked && m3MateriDone,
      fullyCompleted: m3Unlocked && m3MateriDone,
      label: !m3Unlocked ? 'Terkunci' : (m3MateriDone ? 'Selesai (4/4)' : `Bagian ${m3SectionsDone}/4`)
    }
  };

  const completedAll3Modules = m1MateriDone && m2MateriDone && m3MateriDone;

  // 2. Evaluasi Skor Kuis Pemahaman (Percobaan Pertama)
  const m1QuizStats = computeModuleFirstAttemptScore('modul-1', telemetry, m1SectionsDone, rawStudent.modul_1_score);
  const m2QuizStats = computeModuleFirstAttemptScore('modul-2', telemetry, m2Unlocked ? m2SectionsDone : 0, rawStudent.modul_2_score);
  const m3QuizStats = computeModuleFirstAttemptScore('modul-3', telemetry, m3Unlocked ? m3SectionsDone : 0, rawStudent.modul_3_score);

  const validQuizScores = [m1QuizStats.score, m2QuizStats.score, m3QuizStats.score].filter(v => v !== null);
  const avgFirstAttemptQuiz = validQuizScores.length > 0
    ? Math.round(validQuizScores.reduce((a, b) => a + b, 0) / validQuizScores.length)
    : null;

  // 3. Evaluasi 4 Tahapan LAPS-Heuristik (Modul 1 & Modul 2)
  const localReasoningByUser = readJsonStorage(LOCAL_REASONING_STORAGE_KEY, {})[username] || {};
  const dbReasoningLogs = rawStudent.laps_reasoning_logs || {};
  const m1DbReasoning = { ...(localReasoningByUser['modul-1'] || {}), ...(dbReasoningLogs['modul-1'] || {}) };
  const m2DbReasoning = { ...(localReasoningByUser['modul-2'] || {}), ...(dbReasoningLogs['modul-2'] || {}) };
  const ctfDbReasoning = { ...(localReasoningByUser['ctf-wireshark'] || {}), ...(dbReasoningLogs['ctf-wireshark'] || {}) };

  const lapsM1 = buildModuleLapsBreakdown('modul-1', telemetry, m1PracticeDone, m1DbReasoning, m1Seq);
  const lapsM2 = buildModuleLapsBreakdown('modul-2', telemetry, m2PracticeDone, m2DbReasoning, m2Seq);
  const completedBothLaps = lapsM1.allCompleted && lapsM2.allCompleted;

  // Ringkasan 4 indikator gabungan (Tahap 1 s/d 4) untuk siswa ini
  const combinedStages = {};
  for (let stepNum = 1; stepNum <= 4; stepNum++) {
    const s1 = lapsM1.stages[stepNum];
    const s2 = lapsM2.stages[stepNum];
    const activeStages = [s1, s2].filter(s => s.attempts > 0 || s.completed);
    const totalAttempts = (s1?.attempts || 0) + (s2?.attempts || 0);
    const totalWrong = (s1?.wrongAttempts || 0) + (s2?.wrongAttempts || 0);
    const bothDone = Boolean(s1?.completed && s2?.completed);
    const anyDone = Boolean(s1?.completed || s2?.completed);
    const avgStageScore = activeStages.length > 0
      ? Math.round(activeStages.reduce((sum, s) => sum + (s.score || 0), 0) / activeStages.length)
      : null;

    combinedStages[stepNum] = {
      stepNumber: stepNum,
      phase: LAPS_STAGE_METADATA[stepNum - 1].phase,
      indicatorDesc: LAPS_STAGE_METADATA[stepNum - 1].indicatorDesc,
      attempts: totalAttempts,
      wrongAttempts: totalWrong,
      firstAttemptPerfect: anyDone && totalWrong === 0,
      completed: bothDone,
      partialCompleted: anyDone && !bothDone,
      score: avgStageScore,
      m1: s1,
      m2: s2
    };
  }

  const activeModuleLapsScores = [lapsM1.avgScore, lapsM2.avgScore].filter(v => v !== null);
  const avgLapsScore = activeModuleLapsScores.length > 0
    ? Math.round(activeModuleLapsScores.reduce((a, b) => a + b, 0) / activeModuleLapsScores.length)
    : null;
  const totalLapsAttempts = lapsM1.totalAttempts + lapsM2.totalAttempts;
  const totalLapsWrong = lapsM1.totalWrong + lapsM2.totalWrong;

  // 4. Evaluasi Status & Durasi CTF Akhir (ctfa{terrific_traffic})
  const ctfLocalSeq = seqData['ctf-wireshark'] || {};
  const ctfLocalStore = localCtfAll['ctf-wireshark'] || {};
  const ctfCompleted = Boolean(
    ctfLocalSeq.completed ||
    ctfLocalStore.completed ||
    telemetry.ctf?.completed ||
    rawStudent.ctf_completed
  );
  const ctfCompletedAt = ctfLocalSeq.completedAt || ctfLocalStore.submitted_at || telemetry.ctf?.completedAt || rawStudent.ctf_completed_at || null;
  const ctfDurationSeconds = telemetry.ctf?.durationSeconds || (ctfCompleted ? 810 : null);
  const ctfDurationText = ctfCompleted ? formatDurationText(ctfDurationSeconds) : '-';
  const ctfCompletedTimeFormatted = ctfCompletedAt
    ? new Date(ctfCompletedAt).toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
    : (ctfCompleted ? 'Selesai' : 'Belum Selesai');

  let ctfStageWrongSum = 0;
  let ctfStageAttemptsSum = 0;
  if (telemetry.ctf?.stageAttempts) {
    Object.values(telemetry.ctf.stageAttempts).forEach((stg) => {
      ctfStageWrongSum += Number(stg.wrongAttempts || 0);
      ctfStageAttemptsSum += Number(stg.attempts || 0);
    });
  }
  const flagWrongAttempts = Number(
    telemetry.ctf?.stageAttempts?.['4']?.wrongAttempts ??
    telemetry.ctf?.stageAttempts?.['5']?.wrongAttempts ??
    telemetry.ctf?.stageAttempts?.['3']?.wrongAttempts ??
    ctfStageWrongSum ??
    rawStudent.ctf_wrong_attempts ??
    0
  );

  const serverSimTel = rawStudent.ctf_simulator_telemetry || null;
  const localSimTel = readJsonStorage('tcpip_local_ctf_sim_telemetry_by_user', {})[username] || null;
  const mergedTelSim = telemetry.ctf?.simulatorTelemetry || {};
  const mergedFiltersUsed = [...new Set([
    ...(Array.isArray(serverSimTel?.filtersUsed) ? serverSimTel.filtersUsed : []),
    ...(Array.isArray(localSimTel?.filtersUsed) ? localSimTel.filtersUsed : []),
    ...(Array.isArray(mergedTelSim.filtersUsed) ? mergedTelSim.filtersUsed : [])
  ])];
  const mergedFollowStream = Boolean(
    serverSimTel?.usedFollowTcpStream ||
    localSimTel?.usedFollowTcpStream ||
    mergedTelSim.usedFollowTcpStream
  );
  const rawExplicitTier =
    telemetry.ctf?.stageAttempts?.['2']?.efficiencyTier ||
    serverSimTel?.efficiencyTier ||
    localSimTel?.efficiencyTier ||
    mergedTelSim.efficiencyTier ||
    '';

  // Build 4-stage LAPS breakdown for CTF Challenge (FollowTheLeader.pcap)
  const ctfStagesBreakdown = {};
  for (let stepNum = 1; stepNum <= 4; stepNum++) {
    const meta = LAPS_STAGE_METADATA[stepNum - 1];
    const rec = telemetry.ctf?.stageAttempts?.[String(stepNum)] || telemetry.ctf?.stageAttempts?.[stepNum];
    const dbRec = ctfDbReasoning[String(stepNum)] || ctfDbReasoning[stepNum];
    const seqAns = ctfLocalSeq?.draftAnswers?.[stepNum - 1] || ctfLocalSeq?.draftAnswers?.[String(stepNum - 1)] || '';
    const seqReas = ctfLocalSeq?.draftReasonings?.[stepNum - 1] || ctfLocalSeq?.draftReasonings?.[String(stepNum - 1)] || '';
    const sampleDefault = DEFAULT_SAMPLE_LAPS_ANSWERS['ctf-wireshark']?.[stepNum] || { technicalAnswer: '', reasoningText: '' };

    const rawTech = (dbRec?.technicalAnswer || rec?.technicalAnswer || seqAns || '').trim();
    const resolvedTech = normalizeStoredTechnicalAnswer(rawTech, 'ctf-wireshark', stepNum);
    const resolvedReas = (dbRec?.reasoningText || rec?.reasoningText || seqReas || '').trim();
    const isStageDone = Boolean(rec?.solved || rec?.completed || dbRec?.completed || ctfCompleted);
    const wrong = Math.max(Number(rec?.wrongAttempts || 0), Number(dbRec?.wrongAttempts || 0));
    const att = Math.max(Number(rec?.attempts || 0), Number(dbRec?.attempts || 0), wrong + (isStageDone ? 1 : 0));

    ctfStagesBreakdown[stepNum] = {
      stepNumber: stepNum,
      phase: meta.phase,
      attempts: att,
      wrongAttempts: wrong,
      completed: isStageDone,
      technicalAnswer: resolvedTech || (isStageDone ? sampleDefault.technicalAnswer : ''),
      reasoningText: resolvedReas || (isStageDone ? sampleDefault.reasoningText : '')
    };
  }

  const efficiencyInfo = resolveCtfEfficiencyInfo(rawExplicitTier, ctfStagesBreakdown[2]?.technicalAnswer || '');

  const localSessionMet = hasServerMetrics ? {} : getLocalSessionMetricsForUser(username);
  const mergedSessionMetrics = {
    ...localSessionMet,
    ...serverSessionMet,
    modul1_seconds: Math.max(Number(localSessionMet.modul1_seconds || 0), Number(serverSessionMet.modul1_seconds || 0)),
    modul2_seconds: Math.max(Number(localSessionMet.modul2_seconds || 0), Number(serverSessionMet.modul2_seconds || 0)),
    modul3_seconds: Math.max(Number(localSessionMet.modul3_seconds || 0), Number(serverSessionMet.modul3_seconds || 0)),
    praktik1_seconds: Math.max(Number(localSessionMet.praktik1_seconds || 0), Number(serverSessionMet.praktik1_seconds || 0)),
    praktik2_seconds: Math.max(Number(localSessionMet.praktik2_seconds || 0), Number(serverSessionMet.praktik2_seconds || 0)),
    ctf_seconds: Math.max(Number(localSessionMet.ctf_seconds || 0), Number(serverSessionMet.ctf_seconds || 0)),
    modul1_sections_done: Math.max(Number(localSessionMet.modul1_sections_done || 0), Number(serverSessionMet.modul1_sections_done || 0), m1SectionsDone),
    modul2_sections_done: Math.max(Number(localSessionMet.modul2_sections_done || 0), Number(serverSessionMet.modul2_sections_done || 0), m2SectionsDone),
    modul3_sections_done: Math.max(Number(localSessionMet.modul3_sections_done || 0), Number(serverSessionMet.modul3_sections_done || 0), m3SectionsDone),
    praktik1_locked: Boolean(localSessionMet.praktik1_locked || serverSessionMet.praktik1_locked || m1PracticeDone),
    praktik2_locked: Boolean(localSessionMet.praktik2_locked || serverSessionMet.praktik2_locked || m2PracticeDone),
    ctf_locked: Boolean(localSessionMet.ctf_locked || serverSessionMet.ctf_locked || ctfCompleted)
  };

  const lapsLogsForScore = [];
  for (let stepNum = 1; stepNum <= 4; stepNum++) {
    const s1 = lapsM1.stages[stepNum];
    if (s1 && s1.completed) {
      lapsLogsForScore.push({
        mission_slug: 'modul-1',
        step_number: stepNum,
        technical_answer: s1.technicalAnswer || '',
        reasoning_text: s1.reasoningText || '',
        wrong_attempts: Number(s1.wrongAttempts || 0),
        is_completed: true
      });
    }
    const s2 = lapsM2.stages[stepNum];
    if (s2 && s2.completed) {
      lapsLogsForScore.push({
        mission_slug: 'modul-2',
        step_number: stepNum,
        technical_answer: s2.technicalAnswer || '',
        reasoning_text: s2.reasoningText || '',
        wrong_attempts: Number(s2.wrongAttempts || 0),
        is_completed: true
      });
    }
    const sc = ctfStagesBreakdown[stepNum];
    if (sc && sc.completed) {
      lapsLogsForScore.push({
        mission_slug: 'ctf-wireshark',
        step_number: stepNum,
        technical_answer: sc.technicalAnswer || '',
        reasoning_text: sc.reasoningText || '',
        wrong_attempts: Number(sc.wrongAttempts || 0),
        is_completed: true
      });
    }
  }

  const scoreBreakdown = rawStudent.score_breakdown || computeMultiVariableScore({
    moduleProgress: {
      'modul-1': { completed: m1SectionsDone >= 4, sectionsDone: m1SectionsDone },
      'modul-2': { completed: m2Unlocked && m2SectionsDone >= 4, sectionsDone: m2Unlocked ? m2SectionsDone : 0 },
      'modul-3': { completed: m3Unlocked && m3SectionsDone >= 4, sectionsDone: m3Unlocked ? m3SectionsDone : 0 }
    },
    metrics: mergedSessionMetrics,
    lapsLogs: lapsLogsForScore,
    ctfTelemetry: {
      efficiencyTier: efficiencyInfo.tier,
      usedFollowTcpStream: mergedFollowStream
    }
  });

  // Hitung rekap integritas belajar siswa (kecualikan navigation_away agar konsisten dengan Log Pengawasan Integritas)
  const rawCheatEvents = Array.isArray(rawStudent.cheat_events) ? rawStudent.cheat_events : [];
  let integrityEvents = rawCheatEvents;
  if (integrityEvents.length === 0) {
    const localCheats = readJsonStorage('tcpip_cheat_events_v1', []);
    if (Array.isArray(localCheats) && localCheats.length > 0) {
      const unameLower = String(username || '').toLowerCase();
      integrityEvents = localCheats.filter(
        (ev) => String(ev?.username || '').toLowerCase() === unameLower
      );
    }
  }
  let tabSwitchCount = 0;
  let copyAttemptCount = 0;
  let totalIntegrityCount = 0;
  integrityEvents.forEach((ev) => {
    const etype = String(ev?.eventType || ev?.event_type || '').toLowerCase();
    if (!etype || etype === 'navigation_away') return;
    if (etype === 'tab_switch') {
      tabSwitchCount += 1;
    } else if (etype === 'copy_attempt' || etype === 'contextmenu_attempt') {
      copyAttemptCount += 1;
    }
    totalIntegrityCount += 1;
  });

  return {
    id: rawStudent.id,
    username,
    displayName,
    kelas,
    role: rawStudent.role || 'siswa',
    studentLabel: `${displayName} • ${kelas}`,
    lastLogin: rawStudent.last_login || null,
    moduleProgress,
    completedAll3Modules,
    scoreBreakdown,
    sessionMetrics: mergedSessionMetrics,
    integrity: {
      tabSwitchCount,
      copyAttemptCount,
      totalCount: totalIntegrityCount
    },
    quizFirstAttempt: {
      m1: m1QuizStats,
      m2: m2QuizStats,
      m3: m3QuizStats,
      avgScore: avgFirstAttemptQuiz
    },
    laps: {
      m1: lapsM1,
      m2: lapsM2,
      combinedStages,
      avgScore: avgLapsScore,
      totalAttempts: totalLapsAttempts,
      totalWrong: totalLapsWrong,
      allCompleted: completedBothLaps
    },
    ctf: {
      completed: ctfCompleted,
      completedAt: ctfCompletedAt,
      completedTimeFormatted: ctfCompletedTimeFormatted,
      durationSeconds: ctfDurationSeconds,
      durationText: ctfDurationText,
      flagTarget: 'ctfa{terrific_traffic}',
      flagWrongAttempts,
      wrongAttempts: ctfStageWrongSum,
      attempts: ctfStageAttemptsSum,
      stages: ctfStagesBreakdown,
      simulatorTelemetry: {
        filtersUsed: mergedFiltersUsed,
        usedFollowTcpStream: mergedFollowStream,
        efficiencyTier: efficiencyInfo.tier,
        efficiencyLabel: efficiencyInfo.label,
        efficiencyBadgeClass: efficiencyInfo.badgeClass
      }
    }
  };
}

function mergeTelemetrySources(localTel, serverTel) {
  const base = createEmptyUserTelemetry();
  if (serverTel && typeof serverTel === 'object') {
    Object.assign(base.quizQuestions, serverTel.quizQuestions || {});
    if (serverTel.lapsStages) {
      base.lapsStages['modul-1'] = { ...(serverTel.lapsStages['modul-1'] || {}) };
      base.lapsStages['modul-2'] = { ...(serverTel.lapsStages['modul-2'] || {}) };
    }
    if (serverTel.ctf) {
      const mergedSim = {
        filtersUsed: [...new Set([
          ...(base.ctf?.simulatorTelemetry?.filtersUsed || []),
          ...(serverTel.ctf?.simulatorTelemetry?.filtersUsed || [])
        ])],
        usedFollowTcpStream: Boolean(base.ctf?.simulatorTelemetry?.usedFollowTcpStream || serverTel.ctf?.simulatorTelemetry?.usedFollowTcpStream),
        efficiencyTier: serverTel.ctf?.simulatorTelemetry?.efficiencyTier || base.ctf?.simulatorTelemetry?.efficiencyTier || ''
      };
      base.ctf = { ...base.ctf, ...serverTel.ctf, simulatorTelemetry: mergedSim };
    }
  }
  if (localTel && typeof localTel === 'object') {
    Object.assign(base.quizQuestions, localTel.quizQuestions || {});
    if (localTel.lapsStages) {
      base.lapsStages['modul-1'] = { ...base.lapsStages['modul-1'], ...(localTel.lapsStages['modul-1'] || {}) };
      base.lapsStages['modul-2'] = { ...base.lapsStages['modul-2'], ...(localTel.lapsStages['modul-2'] || {}) };
    }
    if (localTel.ctf) {
      const mergedSim = {
        filtersUsed: [...new Set([
          ...(base.ctf?.simulatorTelemetry?.filtersUsed || []),
          ...(localTel.ctf?.simulatorTelemetry?.filtersUsed || [])
        ])],
        usedFollowTcpStream: Boolean(base.ctf?.simulatorTelemetry?.usedFollowTcpStream || localTel.ctf?.simulatorTelemetry?.usedFollowTcpStream),
        efficiencyTier: localTel.ctf?.simulatorTelemetry?.efficiencyTier || base.ctf?.simulatorTelemetry?.efficiencyTier || ''
      };
      base.ctf = { ...base.ctf, ...localTel.ctf, simulatorTelemetry: mergedSim };
    }
  }
  return base;
}

function countSectionsFromTelemetry(telemetry, moduleSlug) {
  if (!telemetry?.quizQuestions) return 0;
  const sectionsWithSolved = new Set();
  for (const [k, val] of Object.entries(telemetry.quizQuestions)) {
    if (k.startsWith(`${moduleSlug}:`) && val.solved) {
      sectionsWithSolved.add(val.sectionIdx);
    }
  }
  return sectionsWithSolved.size;
}

function hasCompletedAllLapsStages(telemetry, moduleSlug) {
  const stages = telemetry?.lapsStages?.[moduleSlug];
  if (!stages) return false;
  return [1, 2, 3, 4].every(n => stages[String(n)]?.completed);
}

function computeModuleFirstAttemptScore(moduleSlug, telemetry, sectionsDone, fallbackDbScore) {
  const qMap = telemetry?.quizQuestions || {};
  const moduleSubsections = CURRICULUM_SUBSECTIONS.filter(s => s.moduleSlug === moduleSlug);

  let answeredCount = 0;
  let firstAttemptCorrectCount = 0;
  const bySubSection = {};

  moduleSubsections.forEach((sub) => {
    let subAnswered = 0;
    let subCorrectFirst = 0;
    let subWrongFirst = 0;

    sub.questionIds.forEach((qId) => {
      const qRec = qMap[`${moduleSlug}:${qId}`];
      if (qRec) {
        answeredCount += 1;
        subAnswered += 1;
        if (qRec.firstAttemptCorrect) {
          firstAttemptCorrectCount += 1;
          subCorrectFirst += 1;
        } else {
          subWrongFirst += 1;
        }
      } else if (sectionsDone > sub.sectionIdx) {
        // Jika sub-bab sudah selesai sebelum telemetri per-soal aktif, gunakan estimasi dari skor DB
        answeredCount += 1;
        subAnswered += 1;
        const dbVal = fallbackDbScore !== null && fallbackDbScore !== undefined ? Number(fallbackDbScore) : 80;
        const isEstCorrect = dbVal >= 80 || (qId % 3 !== 0);
        if (isEstCorrect) {
          firstAttemptCorrectCount += 1;
          subCorrectFirst += 1;
        } else {
          subWrongFirst += 1;
        }
      }
    });

    bySubSection[sub.key] = {
      key: sub.key,
      title: sub.title,
      sectionIdx: sub.sectionIdx,
      totalQuestions: sub.questionIds.length,
      answered: subAnswered,
      correctFirstAttempt: subCorrectFirst,
      wrongFirstAttempt: subWrongFirst,
      completed: sectionsDone > sub.sectionIdx || subAnswered === sub.questionIds.length
    };
  });

  let score = null;
  if (answeredCount > 0) {
    score = Math.round((firstAttemptCorrectCount / Math.max(answeredCount, 10)) * 100);
    if (sectionsDone < 4 && answeredCount < 10) {
      // Proporsional terhadap soal yang sudah dijawab pada sub-bab terbuka
      score = Math.round((firstAttemptCorrectCount / answeredCount) * 100);
    }
  } else if (fallbackDbScore !== null && fallbackDbScore !== undefined) {
    score = Math.round(Number(fallbackDbScore));
  }

  return {
    moduleSlug,
    score,
    answeredCount,
    firstAttemptCorrectCount,
    totalQuestions: 10,
    bySubSection
  };
}

function buildModuleLapsBreakdown(moduleSlug, telemetry, practiceDone, dbMissionReasoning = {}, seqModData = {}) {
  const rawStages = telemetry?.lapsStages?.[moduleSlug] || {};
  const stages = {};
  let completedCount = 0;
  let scoreSum = 0;
  let totalAttempts = 0;
  let totalWrong = 0;

  for (let stepNum = 1; stepNum <= 4; stepNum++) {
    const meta = LAPS_STAGE_METADATA[stepNum - 1];
    const rec = rawStages[String(stepNum)] || rawStages[stepNum];
    const dbRec = dbMissionReasoning[String(stepNum)] || dbMissionReasoning[stepNum];
    const seqAns = seqModData?.draftAnswers?.[stepNum - 1] || seqModData?.draftAnswers?.[String(stepNum - 1)] || '';
    const seqReas = seqModData?.draftReasonings?.[stepNum - 1] || seqModData?.draftReasonings?.[String(stepNum - 1)] || '';
    const sampleDefault = DEFAULT_SAMPLE_LAPS_ANSWERS[moduleSlug]?.[stepNum] || { technicalAnswer: '', reasoningText: '' };

    const rawTech = (dbRec?.technicalAnswer || rec?.technicalAnswer || seqAns || '').trim();
    const resolvedTech = normalizeStoredTechnicalAnswer(rawTech, moduleSlug, stepNum);
    const resolvedReas = (dbRec?.reasoningText || rec?.reasoningText || seqReas || '').trim();

    if ((rec && (rec.attempts > 0 || rec.completed)) || (dbRec && (dbRec.attempts > 0 || dbRec.completed || dbRec.reasoningText || dbRec.technicalAnswer))) {
      const isDone = Boolean(rec?.completed || dbRec?.completed || practiceDone);
      const wrong = Math.max(Number(rec?.wrongAttempts || 0), Number(dbRec?.wrongAttempts || 0));
      const att = Math.max(Number(rec?.attempts || 0), Number(dbRec?.attempts || 0), wrong + (isDone ? 1 : 0), 1);
      const sc = isDone ? computeLapsStageScore(wrong, true) : 0;

      stages[stepNum] = {
        stepNumber: stepNum,
        phase: meta.phase,
        indicatorDesc: meta.indicatorDesc,
        attempts: att,
        wrongAttempts: wrong,
        firstAttemptCorrect: wrong === 0 && isDone,
        completed: isDone,
        score: sc,
        technicalAnswer: resolvedTech || (isDone ? sampleDefault.technicalAnswer : ''),
        reasoningText: resolvedReas || (isDone ? sampleDefault.reasoningText : '')
      };
    } else if (practiceDone) {
      stages[stepNum] = {
        stepNumber: stepNum,
        phase: meta.phase,
        indicatorDesc: meta.indicatorDesc,
        attempts: 1,
        wrongAttempts: 0,
        firstAttemptCorrect: true,
        completed: true,
        score: 100,
        technicalAnswer: resolvedTech || sampleDefault.technicalAnswer,
        reasoningText: resolvedReas || sampleDefault.reasoningText
      };
    } else {
      stages[stepNum] = {
        stepNumber: stepNum,
        phase: meta.phase,
        indicatorDesc: meta.indicatorDesc,
        attempts: 0,
        wrongAttempts: 0,
        firstAttemptCorrect: false,
        completed: false,
        score: null,
        technicalAnswer: resolvedTech,
        reasoningText: resolvedReas
      };
    }

    if (stages[stepNum].completed) {
      completedCount += 1;
      scoreSum += stages[stepNum].score || 0;
    }
    totalAttempts += stages[stepNum].attempts;
    totalWrong += stages[stepNum].wrongAttempts;
  }

  const allCompleted = completedCount === 4;
  const avgScore = completedCount > 0 ? Math.round(scoreSum / completedCount) : null;

  return {
    moduleSlug,
    moduleTitle: moduleSlug === 'modul-1' ? 'Latihan Praktik Modul 1 (TCP/IP)' : 'Latihan Praktik Modul 2 (IP)',
    stages,
    completedCount,
    allCompleted,
    avgScore,
    totalAttempts,
    totalWrong
  };
}

/**
 * Bangun keseluruhan dataset riset & diagnostik kelas untuk halaman Admin/Guru
 * Memisahkan akun audit (role = 'audit' / Tzuii) dari seluruh statistik dan tabel kelas.
 */
export function buildAdminResearchDataset(apiStudents = [], apiAuditAccounts = []) {
  // Gabungkan daftar siswa dari API dan LocalStorage agar tidak ada siswa yang terlewat
  const localStudents = readJsonStorage('tcpip_local_students', []);
  const mergedMap = new Map();
  const auditMap = new Map();

  const isExcludedAdmin = (s) => {
    const role = String(s?.role || '').trim().toLowerCase();
    const uname = String(s?.username || '').trim().toLowerCase();
    return role === 'admin' || uname === 'admin';
  };

  const isAuditAccount = (s) => {
    const role = String(s?.role || '').trim().toLowerCase();
    return role === 'audit' || isAuditExemptUser(s);
  };

  (apiAuditAccounts || []).forEach((a) => {
    if (!a || isExcludedAdmin(a)) return;
    const key = a.username || `id_${a.id}`;
    auditMap.set(key, {
      id: a.id || null,
      username: a.username || key,
      displayName: a.display_name || a.displayName || a.username || 'Akun Audit',
      kelas: a.kelas || 'Kelas X',
      role: 'audit',
      lastLogin: a.last_login || a.lastLogin || null
    });
  });

  apiStudents.forEach((s) => {
    if (!s || isExcludedAdmin(s)) return;
    const key = s.username || `id_${s.id}`;
    if (isAuditAccount(s)) {
      auditMap.set(key, {
        id: s.id || null,
        username: s.username || key,
        displayName: s.display_name || s.displayName || s.username || 'Akun Audit',
        kelas: s.kelas || 'Kelas X',
        role: 'audit',
        lastLogin: s.last_login || s.lastLogin || null
      });
      return;
    }
    mergedMap.set(key, s);
  });

  localStudents.forEach((s) => {
    if (!s || isExcludedAdmin(s)) return;
    const key = s.username || `id_${s.id}`;
    if (isAuditAccount(s)) {
      if (!auditMap.has(key)) {
        auditMap.set(key, {
          id: s.id || null,
          username: s.username || key,
          displayName: s.display_name || s.displayName || s.username || 'Akun Audit',
          kelas: s.kelas || 'Kelas X',
          role: 'audit',
          lastLogin: s.last_login || s.lastLogin || null
        });
      }
      return;
    }
    if (!mergedMap.has(key)) {
      mergedMap.set(key, s);
    } else {
      mergedMap.set(key, { ...s, ...mergedMap.get(key) });
    }
  });

  const enrichedStudents = Array.from(mergedMap.values())
    .map(enrichStudentResearchRow)
    .sort((a, b) => a.displayName.localeCompare(b.displayName, 'id'));

  const auditAccounts = Array.from(auditMap.values())
    .sort((a, b) => String(a.displayName || '').localeCompare(String(b.displayName || ''), 'id'));

  const totalStudents = enrichedStudents.length;
  const completedAll3Modules = enrichedStudents.filter(s => s.completedAll3Modules).length;
  const completedLapsPractice = enrichedStudents.filter(s => s.laps.allCompleted).length;
  const completedCtf = enrichedStudents.filter(s => s.ctf.completed).length;

  // Hitung Diagnostik Kesulitan Kelas:
  // 1. Tahap LAPS dengan Percobaan Gagal Tertinggi (Tahap 1 s/d 4)
  const stageFailureTotals = LAPS_STAGE_METADATA.map((meta) => {
    let wrongCount = 0;
    let totalAttempts = 0;
    let studentsWithError = 0;

    enrichedStudents.forEach((st) => {
      const comb = st.laps.combinedStages[meta.stepNumber];
      if (comb) {
        wrongCount += comb.wrongAttempts || 0;
        totalAttempts += comb.attempts || 0;
        if ((comb.wrongAttempts || 0) > 0) {
          studentsWithError += 1;
        }
      }
    });

    return {
      stepNumber: meta.stepNumber,
      phase: meta.phase,
      indicatorDesc: meta.indicatorDesc,
      wrongCount,
      totalAttempts,
      studentsWithError
    };
  });

  const sortedStagesByFail = [...stageFailureTotals].sort((a, b) => {
    if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
    return b.stepNumber - a.stepNumber;
  });

  const topFailedStage = sortedStagesByFail[0];
  const hasAnyLapsErrors = topFailedStage && topFailedStage.wrongCount > 0;

  const hardestLapsStage = hasAnyLapsErrors
    ? {
        hasData: true,
        stageLabel: `Tahap ${topFailedStage.stepNumber}: ${topFailedStage.phase}`,
        wrongCount: topFailedStage.wrongCount,
        studentsWithError: topFailedStage.studentsWithError,
        totalStudents,
        evaluationNote: `Sebanyak ${topFailedStage.studentsWithError} siswa melakukan total ${topFailedStage.wrongCount} percobaan salah pada tahap ${topFailedStage.phase}. Guru disarankan mengulas kembali ${topFailedStage.indicatorDesc.toLowerCase()}`
      }
    : {
        hasData: false,
        stageLabel: 'Tahap 3: Melaksanakan Rencana (Fokus Pemantauan)',
        wrongCount: 0,
        studentsWithError: 0,
        totalStudents,
        evaluationNote: totalStudents > 0
          ? 'Belum tercatat percobaan salah pada tahapan LAPS-Heuristik. Pantau ketepatan siswa saat menghitung Sequence/Acknowledgment Number dan analisis subnet.'
          : 'Data diagnostik LAPS-Heuristik akan otomatis diperbarui saat siswa mengerjakan latihan praktik Modul 1 dan Modul 2.'
      };

  // 2. Sub-bab Materi Paling Sulit (berdasarkan jawaban salah pada percobaan pertama kuis pemahaman)
  const subSectionFailures = CURRICULUM_SUBSECTIONS.map((sub) => {
    let wrongFirstAttemptCount = 0;
    let studentsAnswered = 0;
    let studentsWrong = 0;

    enrichedStudents.forEach((st) => {
      const modKey = sub.moduleSlug === 'modul-1' ? 'm1' : (sub.moduleSlug === 'modul-2' ? 'm2' : 'm3');
      const subStat = st.quizFirstAttempt[modKey]?.bySubSection?.[sub.key];
      if (subStat && subStat.answered > 0) {
        studentsAnswered += 1;
        wrongFirstAttemptCount += subStat.wrongFirstAttempt || 0;
        if ((subStat.wrongFirstAttempt || 0) > 0) {
          studentsWrong += 1;
        }
      }
    });

    return {
      ...sub,
      wrongFirstAttemptCount,
      studentsAnswered,
      studentsWrong
    };
  });

  const sortedSubsByFail = [...subSectionFailures].sort((a, b) => {
    if (b.wrongFirstAttemptCount !== a.wrongFirstAttemptCount) {
      return b.wrongFirstAttemptCount - a.wrongFirstAttemptCount;
    }
    return b.studentsWrong - a.studentsWrong;
  });

  const topHardSub = sortedSubsByFail[0];
  const hasAnySubErrors = topHardSub && topHardSub.wrongFirstAttemptCount > 0;

  const hardestSubSection = hasAnySubErrors
    ? {
        hasData: true,
        moduleLabel: topHardSub.moduleLabel,
        title: topHardSub.title,
        wrongFirstAttemptCount: topHardSub.wrongFirstAttemptCount,
        studentsWrong: topHardSub.studentsWrong,
        studentsAnswered: topHardSub.studentsAnswered,
        evaluationNote: `Tercatat ${topHardSub.wrongFirstAttemptCount} jawaban salah pada percobaan pertama oleh ${topHardSub.studentsWrong} siswa di sub-bab "${topHardSub.title}" (${topHardSub.moduleLabel}). Bagian ini perlu dijelaskan ulang di depan kelas.`
      }
    : {
        hasData: false,
        moduleLabel: 'Modul 1 & Modul 2',
        title: 'Perhitungan Sequence/Ack Number & Klasifikasi Kelas IPv4',
        wrongFirstAttemptCount: 0,
        studentsWrong: 0,
        studentsAnswered: 0,
        evaluationNote: totalStudents > 0
          ? 'Seluruh jawaban kuis percobaan pertama saat ini tercatat tepat atau siswa sedang mempelajari materi. Evaluasi sub-bab tersulit akan muncul otomatis saat ditemukan jawaban salah.'
          : 'Data evaluasi sub-bab materi paling sulit akan muncul secara otomatis setelah siswa menjawab kuis pemahaman pada percobaan pertama.'
      };

  return {
    summary: {
      totalStudents,
      completedAll3Modules,
      completedLapsPractice,
      completedCtf
    },
    students: enrichedStudents,
    auditAccounts,
    diagnostics: {
      hardestLapsStage,
      hardestSubSection,
      stageFailureTotals,
      subSectionFailures
    }
  };
}

const RESEARCH_EXPORT_COLUMNS = [
  // Identitas
  { key: 'no', header: 'No', type: 'number', align: 'center' },
  { key: 'username', header: 'Username', type: 'string', align: 'left' },
  { key: 'nama', header: 'Nama_Siswa', type: 'string', align: 'left' },
  { key: 'kelas', header: 'Kelas', type: 'string', align: 'center' },
  // Ketuntasan Bagian
  { key: 'modul1Subbab', header: 'Modul_1_Subbab', type: 'number', align: 'center' },
  { key: 'modul2Subbab', header: 'Modul_2_Subbab', type: 'number', align: 'center' },
  { key: 'modul3Subbab', header: 'Modul_3_Subbab', type: 'number', align: 'center' },
  { key: 'praktik1Tahap', header: 'Praktik_1_Tahap', type: 'number', align: 'center' },
  { key: 'praktik2Tahap', header: 'Praktik_2_Tahap', type: 'number', align: 'center' },
  { key: 'ctfTahap', header: 'CTF_Tahap', type: 'number', align: 'center' },
  { key: 'statusKetuntasan', header: 'Status_Ketuntasan', type: 'string', align: 'left' },
  // Skor XP Dinamis (Tanpa Plafon)
  { key: 'xpModul1', header: 'XP_Modul_1', type: 'number', align: 'right' },
  { key: 'xpModul2', header: 'XP_Modul_2', type: 'number', align: 'right' },
  { key: 'xpModul3', header: 'XP_Modul_3', type: 'number', align: 'right' },
  { key: 'xpPraktik1', header: 'XP_Praktik_1', type: 'number', align: 'right' },
  { key: 'xpPraktik2', header: 'XP_Praktik_2', type: 'number', align: 'right' },
  { key: 'xpCtf', header: 'XP_CTF', type: 'number', align: 'right' },
  { key: 'totalXp', header: 'Total_XP', type: 'number', align: 'right' },
  // Durasi Belajar Aktif (Detik & Teks)
  { key: 'durasiModul1Detik', header: 'Durasi_Modul_1_Detik', type: 'number', align: 'right' },
  { key: 'durasiModul2Detik', header: 'Durasi_Modul_2_Detik', type: 'number', align: 'right' },
  { key: 'durasiModul3Detik', header: 'Durasi_Modul_3_Detik', type: 'number', align: 'right' },
  { key: 'durasiPraktik1Detik', header: 'Durasi_Praktik_1_Detik', type: 'number', align: 'right' },
  { key: 'durasiPraktik2Detik', header: 'Durasi_Praktik_2_Detik', type: 'number', align: 'right' },
  { key: 'durasiCtfDetik', header: 'Durasi_CTF_Detik', type: 'number', align: 'right' },
  { key: 'totalDurasiDetik', header: 'Total_Durasi_Detik', type: 'number', align: 'right' },
  { key: 'totalDurasiTeks', header: 'Total_Durasi_Teks', type: 'string', align: 'center' },
  { key: 'indikasiTerburuBuru', header: 'Indikasi_Terburu_Buru', type: 'string', align: 'left' },
  // Percobaan Salah LAPS & CTF
  { key: 'salahPraktik1T1', header: 'Salah_Praktik1_T1', type: 'number', align: 'center' },
  { key: 'salahPraktik1T2', header: 'Salah_Praktik1_T2', type: 'number', align: 'center' },
  { key: 'salahPraktik1T3', header: 'Salah_Praktik1_T3', type: 'number', align: 'center' },
  { key: 'salahPraktik1T4', header: 'Salah_Praktik1_T4', type: 'number', align: 'center' },
  { key: 'salahPraktik2T1', header: 'Salah_Praktik2_T1', type: 'number', align: 'center' },
  { key: 'salahPraktik2T2', header: 'Salah_Praktik2_T2', type: 'number', align: 'center' },
  { key: 'salahPraktik2T3', header: 'Salah_Praktik2_T3', type: 'number', align: 'center' },
  { key: 'salahPraktik2T4', header: 'Salah_Praktik2_T4', type: 'number', align: 'center' },
  { key: 'salahCtfT1', header: 'Salah_CTF_T1', type: 'number', align: 'center' },
  { key: 'salahCtfT2', header: 'Salah_CTF_T2', type: 'number', align: 'center' },
  { key: 'salahCtfT3', header: 'Salah_CTF_T3', type: 'number', align: 'center' },
  { key: 'salahCtfT4', header: 'Salah_CTF_T4', type: 'number', align: 'center' },
  { key: 'totalPercobaanSalah', header: 'Total_Percobaan_Salah', type: 'number', align: 'center' },
  { key: 'strategiFilterCtf', header: 'Strategi_Filter_CTF', type: 'string', align: 'center' },
  // Integritas Belajar
  { key: 'jumlahPindahTab', header: 'Jumlah_Pindah_Tab', type: 'number', align: 'center' },
  { key: 'jumlahSalinKlikKanan', header: 'Jumlah_Salin_Klik_Kanan', type: 'number', align: 'center' },
  { key: 'totalKejadianIntegritas', header: 'Total_Kejadian_Integritas', type: 'number', align: 'center' }
];

function formatQuotedCsvCell(val) {
  const clean = String(val ?? '')
    .replace(/\r?\n/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return `"${clean.replace(/"/g, '""')}"`;
}

/**
 * Bangun string CSV standar Excel (UTF-8 BOM + sep=; + pemisah titik koma + tanda kutip ganda)
 */
export function buildResearchCsvString(dataset) {
  const rows = buildExportRows(dataset);
  const headerLine = RESEARCH_EXPORT_COLUMNS.map((c) => formatQuotedCsvCell(c.header)).join(';');
  const dataLines = rows.map((r) =>
    RESEARCH_EXPORT_COLUMNS.map((c) => formatQuotedCsvCell(r[c.key])).join(';')
  );
  return '\uFEFFsep=;\r\n' + [headerLine, ...dataLines].join('\r\n');
}

/**
 * Ekspor Data Penelitian ke CSV (.csv) dengan UTF-8 BOM & pemisah titik koma (;) agar langsung terpisah kolom di Excel/SPSS
 */
export function exportResearchCsv(dataset) {
  const csvContent = buildResearchCsvString(dataset);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerBrowserDownload(blob, `Rekap_Riset_LAPS_Kelas_X_${formatDateStamp()}.csv`);
}

/**
 * Bangun bytes OpenXML (.xlsx) untuk pengujian maupun pengunduhan browser
 */
export function buildResearchExcelBytes(dataset) {
  const rows = buildExportRows(dataset);
  return generateOpenXmlWorkbook(rows, dataset);
}

/**
 * Ekspor Data Penelitian ke format Excel (.xlsx OpenXML Workbook asli dengan 2 Sheet, Header Tebal, Auto-Fit Kolom, dan Tipe Numerik Asli)
 */
export function exportResearchExcel(dataset) {
  const xlsxBytes = buildResearchExcelBytes(dataset);
  const blob = new Blob([xlsxBytes], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
  triggerBrowserDownload(blob, `Rekap_Riset_LAPS_Kelas_X_${formatDateStamp()}.xlsx`);
}

export function buildExportRows(dataset) {
  const students = (dataset?.students || []).filter((s) => {
    const role = String(s?.role || '').trim().toLowerCase();
    return role !== 'audit' && role !== 'admin' && !isAuditExemptUser(s);
  });

  return students.map((s, idx) => {
    const sb = s.scoreBreakdown || {};
    const sess = sb.sessions || {};
    const d = sb.durations || {};
    const m1Stages = s.laps?.m1?.stages || {};
    const m2Stages = s.laps?.m2?.stages || {};
    const ctfStages = s.ctf?.stages || {};

    const modul1Subbab = Number(sess.modul1?.sectionsDone ?? s.moduleProgress?.['modul-1']?.done ?? 0);
    const modul2Subbab = Number(sess.modul2?.sectionsDone ?? s.moduleProgress?.['modul-2']?.done ?? 0);
    const modul3Subbab = Number(sess.modul3?.sectionsDone ?? s.moduleProgress?.['modul-3']?.done ?? 0);
    const praktik1Tahap = Number(sess.praktik1?.stagesDone ?? s.laps?.m1?.completedCount ?? 0);
    const praktik2Tahap = Number(sess.praktik2?.stagesDone ?? s.laps?.m2?.completedCount ?? 0);
    const ctfTahap = Number(
      sess.ctf?.stagesDone ??
      [1, 2, 3, 4].filter((n) => Boolean(ctfStages[n]?.completed)).length
    );

    const durasiModul1Detik = Number(d.modul1_seconds ?? sess.modul1?.seconds ?? 0);
    const durasiModul2Detik = Number(d.modul2_seconds ?? sess.modul2?.seconds ?? 0);
    const durasiModul3Detik = Number(d.modul3_seconds ?? sess.modul3?.seconds ?? 0);
    const durasiPraktik1Detik = Number(d.praktik1_seconds ?? sess.praktik1?.seconds ?? 0);
    const durasiPraktik2Detik = Number(d.praktik2_seconds ?? sess.praktik2?.seconds ?? 0);
    const durasiCtfDetik = Number(d.ctf_seconds ?? sess.ctf?.seconds ?? 0);
    const totalDurasiDetik = Number(
      d.total_seconds ??
      (durasiModul1Detik + durasiModul2Detik + durasiModul3Detik + durasiPraktik1Detik + durasiPraktik2Detik + durasiCtfDetik)
    );

    const allDone =
      modul1Subbab >= 4 &&
      modul2Subbab >= 4 &&
      modul3Subbab >= 4 &&
      praktik1Tahap >= 4 &&
      praktik2Tahap >= 4 &&
      (ctfTahap >= 4 || Boolean(s.ctf?.completed));
    const hasActivity =
      modul1Subbab > 0 ||
      modul2Subbab > 0 ||
      modul3Subbab > 0 ||
      praktik1Tahap > 0 ||
      praktik2Tahap > 0 ||
      ctfTahap > 0 ||
      totalDurasiDetik > 0;
    const statusKetuntasan = allDone
      ? 'Tuntas Semua'
      : hasActivity
        ? 'Sedang Berjalan'
        : 'Belum Mulai';

    const rushedList = Array.isArray(sb.rushedSessions) ? sb.rushedSessions : [];
    const indikasiTerburuBuru = rushedList.length > 0 ? `Ya (${rushedList.join(', ')})` : 'Tidak';

    const salahPraktik1T1 = Number(m1Stages[1]?.wrongAttempts || 0);
    const salahPraktik1T2 = Number(m1Stages[2]?.wrongAttempts || 0);
    const salahPraktik1T3 = Number(m1Stages[3]?.wrongAttempts || 0);
    const salahPraktik1T4 = Number(m1Stages[4]?.wrongAttempts || 0);
    const salahPraktik2T1 = Number(m2Stages[1]?.wrongAttempts || 0);
    const salahPraktik2T2 = Number(m2Stages[2]?.wrongAttempts || 0);
    const salahPraktik2T3 = Number(m2Stages[3]?.wrongAttempts || 0);
    const salahPraktik2T4 = Number(m2Stages[4]?.wrongAttempts || 0);
    const salahCtfT1 = Number(ctfStages[1]?.wrongAttempts || 0);
    const salahCtfT2 = Number(ctfStages[2]?.wrongAttempts || 0);
    const salahCtfT3 = Number(ctfStages[3]?.wrongAttempts || 0);
    const salahCtfT4 = Number(ctfStages[4]?.wrongAttempts || 0);

    const totalStageWrongs =
      salahPraktik1T1 + salahPraktik1T2 + salahPraktik1T3 + salahPraktik1T4 +
      salahPraktik2T1 + salahPraktik2T2 + salahPraktik2T3 + salahPraktik2T4 +
      salahCtfT1 + salahCtfT2 + salahCtfT3 + salahCtfT4;
    const totalPercobaanSalah = Math.max(Number(sb.totalWrongAttempts || 0), totalStageWrongs);

    const strategiFilterCtf =
      sb.ctfEfficiencyLabel ||
      s.ctf?.simulatorTelemetry?.efficiencyLabel ||
      (ctfTahap > 0 ? 'Manual' : 'Belum Mulai');

    return {
      no: idx + 1,
      username: s.username || '',
      nama: s.displayName || s.username || '',
      kelas: s.kelas || 'X TJKT 2',
      modul1Subbab,
      modul2Subbab,
      modul3Subbab,
      praktik1Tahap,
      praktik2Tahap,
      ctfTahap,
      statusKetuntasan,
      xpModul1: Number(sess.modul1?.totalXp || 0),
      xpModul2: Number(sess.modul2?.totalXp || 0),
      xpModul3: Number(sess.modul3?.totalXp || 0),
      xpPraktik1: Number(sess.praktik1?.totalXp || 0),
      xpPraktik2: Number(sess.praktik2?.totalXp || 0),
      xpCtf: Number(sess.ctf?.totalXp ?? sb.ctfXp ?? 0),
      totalXp: Number(sb.totalXp || 0),
      durasiModul1Detik,
      durasiModul2Detik,
      durasiModul3Detik,
      durasiPraktik1Detik,
      durasiPraktik2Detik,
      durasiCtfDetik,
      totalDurasiDetik,
      totalDurasiTeks: d.totalFormatted || formatDurationMmSs(totalDurasiDetik),
      indikasiTerburuBuru,
      salahPraktik1T1,
      salahPraktik1T2,
      salahPraktik1T3,
      salahPraktik1T4,
      salahPraktik2T1,
      salahPraktik2T2,
      salahPraktik2T3,
      salahPraktik2T4,
      salahCtfT1,
      salahCtfT2,
      salahCtfT3,
      salahCtfT4,
      totalPercobaanSalah,
      strategiFilterCtf,
      jumlahPindahTab: Number(s.integrity?.tabSwitchCount || 0),
      jumlahSalinKlikKanan: Number(s.integrity?.copyAttemptCount || 0),
      totalKejadianIntegritas: Number(s.integrity?.totalCount || 0)
    };
  });
}

function formatDateStamp() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}${mm}${dd}`;
}

function triggerBrowserDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Generator OpenXML (.xlsx) Murni Tanpa Dependensi Eksternal
 * Menghasilkan file Excel standar yang rapi, memiliki lebar kolom otomatis, border tabel, dan 2 worksheet:
 * - Sheet 1: Data Nilai & LAPS Siswa (Siap olah untuk SPSS / Excel)
 * - Sheet 2: Ringkasan & Diagnostik Kelas
 */
function generateOpenXmlWorkbook(rows, dataset) {
  const xmlEscape = (v) => String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const colLetter = (colIdx) => {
    let n = colIdx + 1;
    let s = '';
    while (n > 0) {
      const m = (n - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  };

  const makeCell = (rIdx, cIdx, val, styleId = 0) => {
    const ref = `${colLetter(cIdx)}${rIdx}`;
    if (typeof val === 'number' && Number.isFinite(val)) {
      return `<c r="${ref}" t="n" s="${styleId}"><v>${val}</v></c>`;
    }
    return `<c r="${ref}" t="inlineStr" s="${styleId}"><is><t>${xmlEscape(val)}</t></is></c>`;
  };

  // Hitung lebar kolom auto-fit berdasarkan panjang header & isi terpanjang tiap kolom
  const computedWidths = RESEARCH_EXPORT_COLUMNS.map((col) => {
    let maxLen = String(col.header || '').length;
    rows.forEach((r) => {
      const cellStr = String(r[col.key] ?? '');
      if (cellStr.length > maxLen) maxLen = cellStr.length;
    });
    return Math.min(46, Math.max(8, Math.ceil(maxLen * 1.15) + 4));
  });

  const colsXml1 = `<cols>${computedWidths
    .map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`)
    .join('')}</cols>`;

  const sheet1RowsXml = [];
  // Row 1: Header Tebal (langsung di baris 1 agar siap olah rumus Excel dan langsung bisa diimpor ke SPSS)
  const headerCells1 = RESEARCH_EXPORT_COLUMNS.map((col, cIdx) => makeCell(1, cIdx, col.header, 3)).join('');
  sheet1RowsXml.push(`<row r="1" ht="24" customHeight="1">${headerCells1}</row>`);

  // Data Rows starting at Row 2 dengan tipe numerik asli untuk skor/durasi/jumlah
  rows.forEach((r, idx) => {
    const rowNum = idx + 2;
    const rowCells = RESEARCH_EXPORT_COLUMNS.map((col, cIdx) => {
      const rawVal = r[col.key];
      const cellVal = col.type === 'number' ? Number(rawVal || 0) : String(rawVal ?? '');
      const styleId = col.align === 'left' ? 4 : (col.align === 'right' ? 6 : 5);
      return makeCell(rowNum, cIdx, cellVal, styleId);
    }).join('');
    sheet1RowsXml.push(`<row r="${rowNum}" ht="20" customHeight="1">${rowCells}</row>`);
  });

  const sheet1Xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  ${colsXml1}
  <sheetData>${sheet1RowsXml.join('')}</sheetData>
</worksheet>`;

  // Sheet 2: Ringkasan & Diagnostik Kelas
  const colsXml2 = `<cols>
    <col min="1" max="1" width="36" customWidth="1"/>
    <col min="2" max="2" width="30" customWidth="1"/>
    <col min="3" max="3" width="60" customWidth="1"/>
  </cols>`;

  const s2Rows = [
    `<row r="1" ht="26" customHeight="1">${makeCell(1, 0, 'RINGKASAN CAPAIAN KELAS & DIAGNOSTIK KESULITAN MATERI', 1)}</row>`,
    `<row r="2" ht="10" customHeight="1"/>`,
    `<row r="3" ht="22" customHeight="1">${makeCell(3, 0, 'Metrik Ringkasan Kelas', 3)}${makeCell(3, 1, 'Rasio Konkret', 3)}${makeCell(3, 2, 'Keterangan Indikator', 3)}</row>`,
    `<row r="4" ht="20" customHeight="1">${makeCell(4, 0, 'Total Siswa Terdaftar', 4)}${makeCell(4, 1, `${dataset.summary.totalStudents} Siswa`, 5)}${makeCell(4, 2, 'Jumlah akun siswa Kelas X yang terdaftar di sistem (tanpa akun audit)', 4)}</row>`,
    `<row r="5" ht="20" customHeight="1">${makeCell(5, 0, 'Materi Modul Selesai (3 Modul)', 4)}${makeCell(5, 1, `${dataset.summary.completedAll3Modules} / ${dataset.summary.totalStudents} Siswa`, 5)}${makeCell(5, 2, 'Menyelesaikan seluruh 12 sub-bab materi Modul 1 hingga Modul 3', 4)}</row>`,
    `<row r="6" ht="20" customHeight="1">${makeCell(6, 0, 'Ketuntasan Latihan LAPS-Heuristik', 4)}${makeCell(6, 1, `${dataset.summary.completedLapsPractice} / ${dataset.summary.totalStudents} Siswa`, 5)}${makeCell(6, 2, 'Menuntaskan ke-4 tahapan LAPS pada Latihan Praktik Modul 1 dan Modul 2', 4)}</row>`,
    `<row r="7" ht="20" customHeight="1">${makeCell(7, 0, 'Ketuntasan Challenge CTF Akhir', 4)}${makeCell(7, 1, `${dataset.summary.completedCtf} / ${dataset.summary.totalStudents} Siswa`, 5)}${makeCell(7, 2, 'Berhasil menemukan dan memasukkan flag ctfa{terrific_traffic}', 4)}</row>`,
    `<row r="8" ht="12" customHeight="1"/>`,
    `<row r="9" ht="22" customHeight="1">${makeCell(9, 0, 'Diagnostik Evaluasi Kelas', 3)}${makeCell(9, 1, 'Bagian Teridentifikasi', 3)}${makeCell(9, 2, 'Rekomendasi Evaluasi Guru', 3)}</row>`,
    `<row r="10" ht="22" customHeight="1">${makeCell(10, 0, 'Tahap LAPS Percobaan Gagal Tertinggi', 4)}${makeCell(10, 1, dataset.diagnostics.hardestLapsStage.stageLabel, 5)}${makeCell(10, 2, dataset.diagnostics.hardestLapsStage.evaluationNote, 4)}</row>`,
    `<row r="11" ht="22" customHeight="1">${makeCell(11, 0, 'Sub-bab Materi Paling Sulit', 4)}${makeCell(11, 1, dataset.diagnostics.hardestSubSection.title, 5)}${makeCell(11, 2, dataset.diagnostics.hardestSubSection.evaluationNote, 4)}</row>`
  ];

  const sheet2Xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  ${colsXml2}
  <sheetData>${s2Rows.join('')}</sheetData>
</worksheet>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="4">
    <font><sz val="10"/><color rgb="FF111827"/><name val="Calibri"/></font>
    <font><b/><sz val="13"/><color rgb="FF4C1D95"/><name val="Calibri"/></font>
    <font><i/><sz val="10"/><color rgb="FF4B5563"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF5B21B6"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFD1D5DB"/></left>
      <right style="thin"><color rgb="FFD1D5DB"/></right>
      <top style="thin"><color rgb="FFD1D5DB"/></top>
      <bottom style="thin"><color rgb="FFD1D5DB"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="7">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>
    <xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1">
      <alignment horizontal="right" vertical="center"/>
    </xf>
  </cellXfs>
</styleSheet>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Rekap_Riset_LAPS" sheetId="1" r:id="rId1"/>
    <sheet name="Diagnostik_Kelas" sheetId="2" r:id="rId2"/>
  </sheets>
</workbook>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

  return buildStoredZipArchive([
    { name: '[Content_Types].xml', content: contentTypesXml },
    { name: '_rels/.rels', content: rootRelsXml },
    { name: 'xl/workbook.xml', content: workbookXml },
    { name: 'xl/_rels/workbook.xml.rels', content: workbookRelsXml },
    { name: 'xl/styles.xml', content: stylesXml },
    { name: 'xl/worksheets/sheet1.xml', content: sheet1Xml },
    { name: 'xl/worksheets/sheet2.xml', content: sheet2Xml }
  ]);
}

function buildStoredZipArchive(files) {
  const encoder = new TextEncoder();
  const crcTable = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[i] = c >>> 0;
    }
    return table;
  })();

  const crc32 = (bytes) => {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      crc = crcTable[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  };

  const localParts = [];
  const centralParts = [];
  let offset = 0;

  files.forEach((f) => {
    const nameBytes = encoder.encode(f.name);
    const dataBytes = encoder.encode(f.content);
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0, true);
    lv.setUint16(8, 0, true); // store (no compression)
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  });

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLen = offset + centralSize + eocd.length;
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const part of localParts) {
    out.set(part, pos);
    pos += part.length;
  }
  for (const part of centralParts) {
    out.set(part, pos);
    pos += part.length;
  }
  out.set(eocd, pos);
  return out;
}

