/**
 * Admin Papan Peringkat Kelas — SMK X TJKT 2 (Sistem XP Dinamis Tanpa Plafon + Durasi Aktif)
 * Khusus Portal Admin/Guru (diblokir total bagi role siswa).
 * - Menampilkan akumulasi skor XP dinamis (tanpa plafon) berbasis ketepatan & kecepatan per sesi utuh.
 * - Kolom TOTAL DURASI (format 42m 15d) langsung dari MySQL.
 * - Tombol "Rincian Skor" membuka modal pemecahan poin per sesi & durasi 6 sesi lengkap dengan badge amber "Indikasi Terburu-buru".
 * - 100% bebas emoji, bebas simbol panah, tombol flat tanpa box-shadow, mendukung Light Mode & Dark Mode.
 */

import { createElement } from '../utils/dom.js';
import { api } from '../api/client.js';
import { router } from '../app/router.js';
import { sessionState } from '../main.js';
import {
  formatDurationMmSs,
  formatXpValue,
  MIN_DURATION_THRESHOLDS,
  compareLeaderboardEntries
} from '../utils/scoringEngine.js';
import { isAuditExemptUser } from '../utils/antiCheat.js';

const SESSION_META = [
  { key: 'modul1', label: 'Modul 1: Prinsip Dasar TCP/IP', minSec: MIN_DURATION_THRESHOLDS.modul1, minLabel: '3 menit' },
  { key: 'modul2', label: 'Modul 2: Internet Protocol (IPv4)', minSec: MIN_DURATION_THRESHOLDS.modul2, minLabel: '3 menit' },
  { key: 'modul3', label: 'Modul 3: Pengenalan Wireshark', minSec: MIN_DURATION_THRESHOLDS.modul3, minLabel: '3 menit' },
  { key: 'praktik1', label: 'Praktik 1: LAPS TCP/IP', minSec: MIN_DURATION_THRESHOLDS.praktik1, minLabel: '4 menit' },
  { key: 'praktik2', label: 'Praktik 2: LAPS Internet Protocol', minSec: MIN_DURATION_THRESHOLDS.praktik2, minLabel: '4 menit' },
  { key: 'ctf', label: 'Challenge CTF: Follow the Leader', minSec: MIN_DURATION_THRESHOLDS.ctf, minLabel: '5 menit' }
];

function getCategoryMetrics(row, category) {
  const d = row?.durations || {};
  const s = row?.sessions || {};

  const modulSectionsDone =
    Number(s.modul1?.sectionsDone ?? (s.modul1?.completed ? 4 : 0)) +
    Number(s.modul2?.sectionsDone ?? (s.modul2?.completed ? 4 : 0)) +
    Number(s.modul3?.sectionsDone ?? (s.modul3?.completed ? 4 : 0));
  const modulDurationSec =
    Number(d.modul1_seconds ?? s.modul1?.seconds ?? 0) +
    Number(d.modul2_seconds ?? s.modul2?.seconds ?? 0) +
    Number(d.modul3_seconds ?? s.modul3?.seconds ?? 0);

  const practiceStagesDone = Number(
    row?.practiceStagesDone ??
    (Number(s.praktik1?.stagesDone || 0) + Number(s.praktik2?.stagesDone || 0))
  );
  const practiceDurationSec =
    Number(d.praktik1_seconds ?? s.praktik1?.seconds ?? 0) +
    Number(d.praktik2_seconds ?? s.praktik2?.seconds ?? 0);

  const ctfStagesDone = Number(row?.ctfStagesDone ?? (s.ctf?.stagesDone || 0));
  const ctfDurationSec = Number(d.ctf_seconds ?? s.ctf?.seconds ?? 0);

  if (category === 'Modul') {
    return {
      xp: Number(row?.moduleXp || 0),
      durationSeconds: modulDurationSec,
      durationFormatted: formatDurationMmSs(modulDurationSec),
      achievementText: `${modulSectionsDone}/12 Sub-bab`
    };
  }
  if (category === 'Praktik') {
    return {
      xp: Number(row?.practiceXp || 0),
      durationSeconds: practiceDurationSec,
      durationFormatted: formatDurationMmSs(practiceDurationSec),
      achievementText: `${practiceStagesDone}/8 Tahap`
    };
  }
  if (category === 'CTF') {
    return {
      xp: Number(row?.ctfXp || 0),
      durationSeconds: ctfDurationSec,
      durationFormatted: formatDurationMmSs(ctfDurationSec),
      achievementText: `${ctfStagesDone}/4 Tahap`
    };
  }

  const totalSec = Number(row?.totalDurationSeconds ?? d.total_seconds ?? 0);
  return {
    xp: Number(row?.totalXp || 0),
    durationSeconds: totalSec,
    durationFormatted: row?.totalDurationFormatted || formatDurationMmSs(totalSec),
    achievementText: `${row?.modulesCompleted || 0}/3 Modul | ${practiceStagesDone}/8 Praktik | ${ctfStagesDone}/4 CTF`
  };
}

function getTabTableConfig(category) {
  if (category === 'Modul') {
    return {
      durationHeader: 'DURASI MODUL',
      achievementHeader: 'CAPAIAN MODUL',
      showCtfEfficiency: false,
      colSpan: 6,
      avgScoreSubtext: 'Rata-rata akumulasi XP Modul 1 s/d 3',
      avgDurationSubtext: 'Waktu belajar aktif khusus Modul 1 s/d 3'
    };
  }
  if (category === 'Praktik') {
    return {
      durationHeader: 'DURASI PRAKTIK',
      achievementHeader: 'CAPAIAN PRAKTIK',
      showCtfEfficiency: false,
      colSpan: 6,
      avgScoreSubtext: 'Rata-rata akumulasi XP Praktik LAPS 1 & 2',
      avgDurationSubtext: 'Waktu belajar aktif khusus Praktik LAPS 1 & 2'
    };
  }
  if (category === 'CTF') {
    return {
      durationHeader: 'DURASI CTF',
      achievementHeader: 'CAPAIAN CTF',
      showCtfEfficiency: true,
      colSpan: 7,
      avgScoreSubtext: 'Rata-rata akumulasi XP Challenge CTF',
      avgDurationSubtext: 'Waktu pengerjaan aktif khusus Challenge CTF'
    };
  }
  return {
    durationHeader: 'TOTAL DURASI',
    achievementHeader: 'CAPAIAN SESI',
    showCtfEfficiency: true,
    colSpan: 7,
    avgScoreSubtext: 'Akumulasi nyata sesi Modul, Praktik, dan CTF',
    avgDurationSubtext: 'Waktu belajar aktif lintas 6 sesi utama'
  };
}

function getCtfEfficiencyBadgeClass(row) {
  const tier = String(row?.ctfEfficiencyTier || '').toLowerCase().trim();
  const label = String(row?.ctfEfficiencyLabel || '').toLowerCase().trim();
  if (tier === 'optimal' || label === 'optimal') return 'badge-success';
  if (tier === 'efficient' || label === 'efisien') return 'badge-ctf-efficient';
  if (tier === 'manual' || label === 'manual') return 'badge-neutral';
  if (Number(row?.ctfStagesDone || 0) > 0) return 'badge-warning';
  return 'badge-neutral';
}

export function createLeaderboardPage() {
  // Guard ketat: blokir akses role siswa/audit jika ter-render langsung
  if (['siswa', 'audit'].includes(sessionState.user?.role)) {
    setTimeout(() => router.navigate('/dashboard'), 0);
    return createElement('div', { className: 'page-container' });
  }

  const container = createElement('div', { className: 'admin-dashboard-page leaderboard-page page-container' });

  let activeFilter = 'Keseluruhan'; // 'Keseluruhan' | 'Modul' | 'Praktik' | 'CTF'
  let leaderboardData = [];
  let isOfflineFallback = false;
  let isLoading = true;
  let showFormulaAccordion = false;

  function getSortedLeaderboard() {
    const list = [...leaderboardData];
    list.sort((a, b) => compareLeaderboardEntries(a, b, activeFilter));
    return list;
  }

  function openScoreDetailModal(row) {
    const existing = document.getElementById('admin-score-detail-modal');
    if (existing) existing.remove();

    const f = row.factors || {
      partAccuracyXp: 0,
      speedBonusXp: 0,
      strategyXp: 0
    };
    const partAccTotal = Number(f.partAccuracyXp ?? f.accuracyXp ?? 0);
    const speedBonusTotal = Number(f.speedBonusXp ?? f.timeBonusXp ?? 0);
    const strategyTotal = Number(f.strategyXp ?? f.efficiencyXp ?? 0);
    const sessions = row.sessions || {};
    const totalDur = row.totalDurationFormatted || formatDurationMmSs(row.totalDurationSeconds || 0);

    const sessionRowsHtml = SESSION_META.map((meta) => {
      const s = sessions[meta.key] || {
        completed: false,
        seconds: 0,
        durationFormatted: '00m 00d',
        isRushed: false,
        wrongAttempts: 0,
        partAccuracyXp: 0,
        speedBonusXp: 0,
        strategyXp: 0,
        totalXp: 0
      };
      const progressCount = meta.key.startsWith('modul')
        ? Number(s.sectionsDone ?? (s.completed ? 4 : 0))
        : Number(s.stagesDone ?? (s.completed ? 4 : 0));
      const isInProgress = !s.completed && (progressCount > 0 || Number(s.seconds || 0) > 0);
      const statusText = s.completed ? 'Selesai' : (isInProgress ? 'Sedang Berjalan' : 'Belum Mulai');
      const statusBadgeCls = s.completed ? 'badge-success' : (isInProgress ? 'badge-warning' : 'badge-neutral');
      const unitLabel = meta.key.startsWith('modul') ? 'Sub-bab' : 'Tahap';
      const rushedBadge = s.isRushed
        ? `<span class="rushed-badge-amber" title="Diselesaikan di bawah batas minimum ${meta.minLabel}">Indikasi Terburu-buru</span>`
        : '';

      const pAcc = Number(s.partAccuracyXp ?? s.accuracyXp ?? 0);
      const pSpeed = Number(s.speedBonusXp ?? s.timeXp ?? 0);
      const pStrat = Number(s.strategyXp ?? s.efficiencyXp ?? 0);
      const pWrong = Number(s.wrongAttempts || 0);

      const breakdownDetail = meta.key === 'ctf'
        ? `${progressCount}/4 ${unitLabel} | Ketepatan ${formatXpValue(pAcc)} + Bonus Kecepatan ${formatXpValue(pSpeed)} + Strategi ${formatXpValue(pStrat)} (${pWrong} salah)`
        : `${progressCount}/4 ${unitLabel} | Ketepatan ${formatXpValue(pAcc)} + Bonus Kecepatan ${formatXpValue(pSpeed)} (${pWrong} salah)`;

      return `
        <tr>
          <td>
            <div class="score-modal-session-name">${meta.label}</div>
            <div class="score-modal-session-sub">${breakdownDetail}</div>
          </td>
          <td style="text-align: center; white-space: nowrap;">
            <span class="badge ${statusBadgeCls}">${statusText}</span>
          </td>
          <td>
            <div class="score-modal-dur-cell">
              <span class="font-mono">${s.durationFormatted || formatDurationMmSs(s.seconds)}</span>
              ${rushedBadge}
            </div>
          </td>
          <td style="text-align: right; font-family: var(--font-mono); font-weight: 700;">
            ${formatXpValue(s.totalXp)}
          </td>
        </tr>
      `;
    }).join('');

    const overlay = createElement('div', {
      id: 'admin-score-detail-modal',
      className: 'confirm-modal-overlay score-detail-overlay',
      children: [
        createElement('div', {
          className: 'score-detail-modal-card card',
          innerHTML: `
            <div class="score-detail-modal-head">
              <div>
                <span class="admin-portal-kicker">RINCIAN SKOR XP DINAMIS &amp; DURASI AKTIF</span>
                <h2 class="score-detail-modal-title">${row.displayName}</h2>
                <p class="text-muted" style="margin: 0.2rem 0 0 0; font-size: 0.85rem;">
                  Username: ${row.username} | Kelas: ${row.kelas || 'SMK X TJKT 2'} | Total Durasi Aktif: <strong>${totalDur}</strong>
                </p>
              </div>
              <button type="button" id="btn-close-score-modal" class="btn btn-secondary btn-sm btn-flat-no-shadow">Tutup</button>
            </div>

            <div class="score-detail-summary-grid">
              <div class="score-factor-box is-total">
                <span class="sf-label">TOTAL SKOR AKHIR</span>
                <strong class="sf-val">${formatXpValue(row.totalXp)}</strong>
              </div>
              <div class="score-factor-box">
                <span class="sf-label">MODUL MATERI (1-3)</span>
                <strong class="sf-val">${formatXpValue(row.moduleXp)}</strong>
              </div>
              <div class="score-factor-box">
                <span class="sf-label">PRAKTIK LAPS (1-2)</span>
                <strong class="sf-val">${formatXpValue(row.practiceXp)}</strong>
              </div>
              <div class="score-factor-box">
                <span class="sf-label">CHALLENGE CTF</span>
                <strong class="sf-val">${formatXpValue(row.ctfXp)}</strong>
              </div>
            </div>

            <div class="score-factors-strip">
              <div class="sf-pill"><span>Ketepatan Bagian:</span> <strong>${formatXpValue(partAccTotal)}</strong></div>
              <div class="sf-pill"><span>Bonus Kecepatan &amp; Ketepatan:</span> <strong>${formatXpValue(speedBonusTotal)}</strong></div>
              <div class="sf-pill"><span>Bonus Strategi CTF:</span> <strong>${formatXpValue(strategyTotal)}</strong></div>
              <div class="sf-pill"><span>Total Percobaan Salah:</span> <strong>${Number(row.totalWrongAttempts || 0)}x</strong></div>
            </div>

            <div class="score-modal-section-heading">Durasi Aktif &amp; Kontribusi Poin per Sesi</div>
            <div class="table-responsive-wrapper">
              <table class="admin-data-table score-detail-table">
                <thead>
                  <tr>
                    <th>SESI PEMBELAJARAN</th>
                    <th style="width: 160px; text-align: center;">STATUS</th>
                    <th style="width: 180px;">DURASI AKTIF</th>
                    <th style="width: 120px; text-align: right;">POIN XP</th>
                  </tr>
                </thead>
                <tbody>
                  ${sessionRowsHtml}
                </tbody>
              </table>
            </div>
          `
        })
      ]
    });

    const closeModal = () => overlay.remove();
    overlay.querySelector('#btn-close-score-modal')?.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });
    const onEsc = (e) => {
      if (e.key === 'Escape') {
        window.removeEventListener('keydown', onEsc);
        closeModal();
      }
    };
    window.addEventListener('keydown', onEsc);
    document.body.appendChild(overlay);
  }

  async function loadData() {
    isLoading = true;
    render();
    const res = await api.getLeaderboard();
    const rawList = Array.isArray(res.leaderboard) ? res.leaderboard : [];
    leaderboardData = rawList.filter(
      (r) => !isAuditExemptUser(r) && String(r.username || '').toLowerCase() !== 'admin' && r.role !== 'admin' && r.role !== 'audit'
    );
    isOfflineFallback = Boolean(res.offline);
    isLoading = false;
    render();
  }

  function render() {
    container.innerHTML = '';
    const sorted = getSortedLeaderboard();
    const tabConfig = getTabTableConfig(activeFilter);

    const totalStudents = sorted.length;
    const avgXp = totalStudents > 0
      ? Math.round(sorted.reduce((sum, r) => sum + getCategoryMetrics(r, activeFilter).xp, 0) / totalStudents)
      : 0;
    const avgDurationSec = totalStudents > 0
      ? Math.round(sorted.reduce((sum, r) => sum + getCategoryMetrics(r, activeFilter).durationSeconds, 0) / totalStudents)
      : 0;
    const rushedCount = sorted.filter((r) => r.hasRushedIndication).length;

    // 1. Admin Page Hero Header
    const formulaBtn = createElement('button', {
      id: 'btn-toggle-xp-formula',
      className: 'btn btn-sm btn-secondary btn-flat-no-shadow',
      attributes: {
        type: 'button',
        'aria-expanded': showFormulaAccordion ? 'true' : 'false'
      },
      text: showFormulaAccordion ? 'Tutup Aturan Skor XP' : 'Aturan Skor XP',
      events: {
        click: () => {
          showFormulaAccordion = !showFormulaAccordion;
          render();
        }
      }
    });

    const header = createElement('header', {
      className: 'admin-page-hero-header',
      children: [
        createElement('div', {
          className: 'admin-hero-text-col',
          children: [
            createElement('span', { className: 'admin-portal-kicker', text: 'PORTAL GURU & PENELITI' }),
            createElement('h1', { text: 'Papan Peringkat Kelas' }),
            createElement('p', {
              className: 'text-muted',
              text: 'Pemeringkatan objektif berbasis ketepatan jawaban dan kecepatan penyelesaian per sesi utuh beserta perekaman durasi belajar aktif.'
            })
          ]
        }),
        createElement('div', {
          className: 'leaderboard-hero-actions',
          children: [
            createElement('div', {
              style: { display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap', justifyContent: 'flex-end' },
              children: [
                formulaBtn,
                createElement('span', {
                  className: `badge ${isOfflineFallback ? 'badge-warning' : 'badge-success'}`,
                  text: isOfflineFallback ? 'CACHE LOKAL' : 'DATABASE MYSQL AKTIF'
                })
              ]
            })
          ]
        })
      ]
    });
    container.appendChild(header);

    if (showFormulaAccordion) {
      const accordionPanel = createElement('section', {
        id: 'xp-formula-accordion-panel',
        className: 'xp-formula-accordion-panel card',
        innerHTML: `
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
            <strong style="font-size: 0.92rem;">Aturan Skor XP Dinamis per Sesi Utuh (Tanpa Plafon)</strong>
            <span class="badge badge-primary">KETEPATAN &amp; KECEPATAN</span>
          </div>
          <div class="xp-formula-grid">
            <div class="xp-formula-card">
              <h4>1. Poin Ketepatan per Bagian</h4>
              <p>
                <strong>Modul 1–3:</strong> 40 XP/sub-bab (-10 XP tiap salah, min. 15 XP).<br/>
                <strong>Praktik 1–2:</strong> 100 XP/tahap (-15 XP tiap salah, min. 40 XP).<br/>
                <strong>Challenge CTF:</strong> 150 XP/tahap (-20 XP tiap salah, min. 60 XP).
              </p>
            </div>
            <div class="xp-formula-card">
              <h4>2. Bonus Kecepatan &amp; Pengali Ketepatan</h4>
              <p>
                Dihitung saat bagian ke-4 sesi tuntas dengan ambang kecepatan <strong>30m Modul</strong> (x10), <strong>35m Praktik</strong> (x15), dan <strong>45m CTF</strong> (x20), lalu dikalikan pengali ketepatan sesi: <strong>0 salah = 1,2x</strong>, <strong>1–2 salah = 0,8x</strong>, <strong>&ge; 3 salah = 0,4x</strong>.
              </p>
            </div>
            <div class="xp-formula-card">
              <h4>3. Batas Anti-Rush &amp; Strategi CTF</h4>
              <p>
                <strong>Anti-Rush:</strong> Tuntas di bawah <strong>3m Modul</strong>, <strong>4m Praktik</strong>, atau <strong>5m CTF</strong> mendapat Bonus Kecepatan 0 XP dan ditandai Indikasi Terburu-buru.<br/>
                <strong>Strategi CTF:</strong> Optimal <strong>+150 XP</strong>, Efisien <strong>+80 XP</strong>, Manual <strong>0 XP</strong>.
              </p>
            </div>
          </div>
        `
      });
      container.appendChild(accordionPanel);
    }

    // 2. 4 Summary Cards
    const summaryRow = createElement('div', {
      className: 'admin-stats-grid-4',
      style: { marginBottom: '1.25rem' },
      children: [
        createElement('div', {
          className: 'stat-card card',
          children: [
            createElement('span', { className: 'stat-label', text: 'TOTAL PESERTA' }),
            createElement('span', { className: 'stat-val text-accent-violet', text: `${totalStudents} Siswa` }),
            createElement('p', { className: 'stat-subtext text-muted', text: 'Kelas X TJKT 2 terdaftar pada papan peringkat' })
          ]
        }),
        createElement('div', {
          className: 'stat-card card',
          children: [
            createElement('span', { className: 'stat-label', text: 'RATA-RATA SKOR KELAS' }),
            createElement('span', { className: 'stat-val', text: formatXpValue(avgXp) }),
            createElement('p', { className: 'stat-subtext text-muted', text: tabConfig.avgScoreSubtext })
          ]
        }),
        createElement('div', {
          className: 'stat-card card',
          children: [
            createElement('span', { className: 'stat-label', text: 'RATA-RATA DURASI AKTIF' }),
            createElement('span', { className: 'stat-val', text: formatDurationMmSs(avgDurationSec) }),
            createElement('p', { className: 'stat-subtext text-muted', text: tabConfig.avgDurationSubtext })
          ]
        }),
        createElement('div', {
          className: 'stat-card card',
          children: [
            createElement('span', { className: 'stat-label', text: 'INDIKASI TERBURU-BURU' }),
            createElement('span', { className: 'stat-val', text: `${rushedCount} Siswa` }),
            createElement('p', { className: 'stat-subtext text-muted', text: 'Tuntas di bawah batas minimum (< 3m modul / < 4m praktik / < 5m CTF)' })
          ]
        })
      ]
    });
    container.appendChild(summaryRow);

    // 3. Filter Bar & Leaderboard Table
    const filterOptions = [
      { id: 'Keseluruhan', label: 'Keseluruhan' },
      { id: 'Modul', label: 'Modul' },
      { id: 'Praktik', label: 'Praktik' },
      { id: 'CTF', label: 'CTF' }
    ];

    const tableRows = isLoading
      ? [
          createElement('tr', {
            children: [
              createElement('td', {
                attributes: { colspan: String(tabConfig.colSpan) },
                style: { textAlign: 'center', padding: '2rem' },
                text: 'Memuat data peringkat kelas...'
              })
            ]
          })
        ]
      : sorted.length === 0
        ? [
            createElement('tr', {
              children: [
                createElement('td', {
                  attributes: { colspan: String(tabConfig.colSpan) },
                  style: { textAlign: 'center', padding: '2rem' },
                  className: 'text-muted',
                  text: 'Belum ada data siswa terdaftar.'
                })
              ]
            })
          ]
        : sorted.map((row, idx) => {
            const catMetrics = getCategoryMetrics(row, activeFilter);
            const displayedXp = formatXpValue(catMetrics.xp);
            const durText = catMetrics.durationFormatted;
            const ctfBadgeCls = getCtfEfficiencyBadgeClass(row);

            const cells = [
              createElement('td', {
                text: `#${String(idx + 1).padStart(2, '0')}`,
                style: { textAlign: 'center', fontFamily: 'var(--font-mono)', fontWeight: '700' }
              }),
              createElement('td', {
                children: [
                  createElement('div', {
                    style: { fontWeight: '600' },
                    text: row.displayName
                  }),
                  createElement('div', {
                    className: 'text-muted text-xs',
                    style: { display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginTop: '0.15rem' },
                    children: [
                      createElement('span', { text: row.kelas || 'SMK X TJKT 2' }),
                      row.hasRushedIndication
                        ? createElement('span', {
                            className: 'rushed-badge-amber',
                            text: 'Indikasi Terburu-buru'
                          })
                        : null
                    ].filter(Boolean)
                  })
                ]
              }),
              createElement('td', {
                text: displayedXp,
                style: { textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: '700' }
              }),
              createElement('td', {
                text: durText,
                style: { textAlign: 'center', fontFamily: 'var(--font-mono)', fontWeight: '600' }
              }),
              createElement('td', {
                text: catMetrics.achievementText,
                style: { textAlign: 'center', fontSize: '0.82rem' }
              })
            ];

            if (tabConfig.showCtfEfficiency) {
              cells.push(
                createElement('td', {
                  style: { textAlign: 'center' },
                  children: [
                    createElement('span', {
                      className: `badge ${ctfBadgeCls}`,
                      text: row.ctfEfficiencyLabel || 'Belum Mulai'
                    })
                  ]
                })
              );
            }

            cells.push(
              createElement('td', {
                style: { textAlign: 'center' },
                children: [
                  createElement('button', {
                    className: 'btn btn-secondary btn-xs btn-flat-no-shadow btn-score-detail',
                    attributes: { type: 'button' },
                    text: 'Rincian Skor',
                    events: {
                      click: () => openScoreDetailModal(row)
                    }
                  })
                ]
              })
            );

            return createElement('tr', { children: cells });
          });

    const headerCells = [
      createElement('th', { text: 'PERINGKAT', style: { width: '90px', textAlign: 'center' } }),
      createElement('th', { text: 'NAMA SISWA' }),
      createElement('th', { text: 'SKOR XP', style: { width: '150px', textAlign: 'right' } }),
      createElement('th', { text: tabConfig.durationHeader, style: { width: '135px', textAlign: 'center' } }),
      createElement('th', { text: tabConfig.achievementHeader, style: { textAlign: 'center' } })
    ];
    if (tabConfig.showCtfEfficiency) {
      headerCells.push(
        createElement('th', { text: 'EFISIENSI CTF', style: { width: '130px', textAlign: 'center' } })
      );
    }
    headerCells.push(
      createElement('th', { text: 'AKSI', style: { width: '125px', textAlign: 'center' } })
    );

    const tableCard = createElement('div', {
      className: 'admin-table-card card',
      children: [
        createElement('div', {
          className: 'leaderboard-table-header',
          style: {
            padding: '1.15rem 1.35rem',
            borderBottom: '1px solid var(--color-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.85rem'
          },
          children: [
            createElement('h3', {
              text: `Klasemen Siswa: Kategori ${activeFilter}`,
              style: { margin: 0, fontSize: '1.05rem' }
            }),
            createElement('div', {
              className: 'admin-subnav-bar leaderboard-filter-tabs',
              children: filterOptions.map((opt) =>
                createElement('button', {
                  className: `admin-nav-tab btn-flat-no-shadow ${activeFilter === opt.id ? 'active' : ''}`,
                  attributes: { type: 'button' },
                  text: opt.label,
                  events: {
                    click: () => {
                      activeFilter = opt.id;
                      render();
                    }
                  }
                })
              )
            })
          ]
        }),
        createElement('div', {
          className: 'table-responsive-wrapper',
          children: [
            createElement('table', {
              className: 'admin-data-table leaderboard-table',
              children: [
                createElement('thead', {
                  children: [
                    createElement('tr', {
                      children: headerCells
                    })
                  ]
                }),
                createElement('tbody', {
                  children: tableRows
                })
              ]
            })
          ]
        })
      ]
    });

    container.appendChild(tableCard);
  }

  loadData();
  return container;
}

export default createLeaderboardPage;
