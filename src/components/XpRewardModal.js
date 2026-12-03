/**
 * Floating Transient XP Toast Notification & Live Student Score Snapshot Helper
 * - Muncul mengambang di pojok kanan atas (top: 80px, right: 24px, max-width: 360px), tanpa backdrop overlay.
 * - Otomatis menghilang setelah 4 detik (4000ms) dengan animasi fade-out halus.
 * - Menampilkan Badge Kategori, perolehan XP baru (+... XP), keterangan aktivitas, dan akumulasi total XP terbaru.
 * - Tidak pernah menampilkan durasi/waktu pengerjaan, angka plafon, atau peringatan anti-rush di sisi siswa.
 * - 100% bebas emoji dan bebas simbol panah, mendukung Light Mode dan Dark Mode.
 */

import { createElement } from '../utils/dom.js';
import { computeMultiVariableScore } from '../utils/scoringEngine.js';
import { getEffectiveSessionMetrics } from '../utils/activeTimeTracker.js';
import { enqueueFloatingToast, removeToastElement } from './Toast.js';
import { renderIcon } from '../utils/icons.js';

const STORAGE_SESSION = 'tcpip_session_user';
const STORAGE_PROGRESS = 'tcpip_local_progress_by_user';
const STORAGE_LAPS_REASONING = 'tcpip_local_laps_reasoning_by_user';
const STORAGE_CTF_TELEMETRY = 'tcpip_local_ctf_sim_telemetry_by_user';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function formatXpNumber(val) {
  const safe = Math.max(0, Math.round(Number(val || 0)));
  return safe.toLocaleString('id-ID');
}

export function getStudentScoreSnapshot(overrideMetrics = null) {
  const user = readJson(STORAGE_SESSION, {});
  const username = user?.username || 'siswa_default';
  const seqData = readJson(`progress_${username}`, readJson(`tcpip_sequential_progress_${username}`, {}));
  const allProgress = readJson(STORAGE_PROGRESS, {});
  const uProg = allProgress[username] || {};
  const allReasoning = readJson(STORAGE_LAPS_REASONING, {});
  const uReas = allReasoning[username] || {};
  const allCtfTel = readJson(STORAGE_CTF_TELEMETRY, {});
  const uTel = allCtfTel[username] || {};
  const rawMetrics = overrideMetrics || getEffectiveSessionMetrics(username);

  const m1SecCount = Math.max(
    Number(rawMetrics.modul1_sections_done || 0),
    (seqData['modul-1']?.completedSections || []).length
  );
  const m2SecCount = Math.max(
    Number(rawMetrics.modul2_sections_done || 0),
    (seqData['modul-2']?.completedSections || []).length
  );
  const m3SecCount = Math.max(
    Number(rawMetrics.modul3_sections_done || 0),
    (seqData['modul-3']?.completedSections || []).length
  );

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
    ...rawMetrics,
    modul1_sections_done: m1SecCount,
    modul2_sections_done: m2SecCount,
    modul3_sections_done: m3SecCount,
    modul1_drill_solved: Boolean(rawMetrics.modul1_drill_solved || seqData['modul-1']?.handshakeChallengeSolved),
    modul2_drill_solved: Boolean(rawMetrics.modul2_drill_solved || seqData['modul-2']?.hostDrillSolved),
    praktik1_locked: Boolean(rawMetrics.praktik1_locked || seqData['modul-1']?.missionCompleted),
    praktik2_locked: Boolean(rawMetrics.praktik2_locked || seqData['modul-2']?.missionCompleted),
    ctf_locked: Boolean(rawMetrics.ctf_locked || seqData['ctf-wireshark']?.completed)
  };

  return computeMultiVariableScore({
    moduleProgress: {
      'modul-1': { completed: m1Done, sectionsDone: m1SecCount, sectionWrongs: mergedMetrics.modul1_section_wrongs },
      'modul-2': { completed: m2Done, sectionsDone: m2SecCount, sectionWrongs: mergedMetrics.modul2_section_wrongs },
      'modul-3': { completed: m3Done, sectionsDone: m3SecCount, sectionWrongs: mergedMetrics.modul3_section_wrongs }
    },
    metrics: mergedMetrics,
    lapsLogs,
    ctfTelemetry: uTel
  });
}

function stripDisallowedSymbols(text) {
  return String(text || '')
    .replace(/[\u2190-\u2199\u2794]/g, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .trim();
}

export function showXpRewardModal({
  categoryBadge = 'CAPAIAN BELAJAR',
  title = 'Aktivitas selesai.',
  subtitle = '',
  gainedXp = 0,
  totalXp = null
} = {}) {
  const safeGained = Math.max(0, Math.round(Number(gainedXp || 0)));
  const resolvedTotal = totalXp !== null && totalXp !== undefined
    ? Math.max(0, Math.round(Number(totalXp)))
    : getStudentScoreSnapshot().totalXp;

  const cleanBadge = stripDisallowedSymbols(categoryBadge) || 'CAPAIAN BELAJAR';
  let baseDesc = stripDisallowedSymbols(subtitle || title || 'Aktivitas selesai.');
  if (baseDesc && !/[.!?]$/.test(baseDesc)) {
    baseDesc = `${baseDesc}.`;
  }
  const hasTotalText = /total xp kamu saat ini/i.test(baseDesc);
  const fullDesc = hasTotalText
    ? baseDesc
    : `${baseDesc} Total XP kamu saat ini: ${formatXpNumber(resolvedTotal)} XP`;

  const toastCard = createElement('div', {
    className: 'xp-toast-card',
    children: [
      createElement('div', {
        className: 'xp-toast-top-row',
        children: [
          createElement('span', {
            className: 'xp-toast-badge',
            text: cleanBadge
          }),
          createElement('div', {
            className: 'xp-toast-top-actions',
            children: [
              createElement('span', {
                className: 'xp-toast-amount',
                text: `+${formatXpNumber(safeGained)} XP`
              }),
              createElement('button', {
                className: 'xp-toast-close',
                attributes: { type: 'button', 'aria-label': 'Tutup notifikasi' },
                html: renderIcon('x', { size: 14 }),
                events: {
                  click: () => removeToastElement(toastCard, false)
                }
              })
            ]
          })
        ]
      }),
      createElement('p', {
        className: 'xp-toast-desc',
        text: fullDesc
      })
    ]
  });

  enqueueFloatingToast({
    el: toastCard,
    type: 'xp',
    eventType: null,
    message: `${cleanBadge}:${fullDesc}`,
    duration: 4000,
    showClass: '',
    leavingClass: 'xp-toast-leaving'
  });

  return toastCard;
}

export const showXpToast = showXpRewardModal;
