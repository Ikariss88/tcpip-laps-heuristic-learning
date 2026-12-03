/**
 * Admin CTF Monitor Page — Detailed CTF Progress Tracking per Student
 */

import { createElement } from '../../utils/dom.js';
import { api } from '../../api/client.js';
import { router } from '../../app/router.js';
import { sessionState } from '../../main.js';
import { CTF_DATA } from '../../data/ctfData.js';

export function createAdminCtfMonitorPage() {
  const container = createElement('div', { className: 'admin-ctf-monitor-page page-container' });

  async function loadAndRender() {
    container.innerHTML = '<div class="loading-state">Memuat data pemantauan CTF siswa...</div>';

    const res = await api.getStudents();
    const students = res.success ? res.students : [];

    container.innerHTML = '';

    // Header
    const topBar = createElement('header', {
      className: 'admin-header-bar',
      children: [
        createElement('div', {
          children: [
            createElement('span', { className: 'badge badge-accent', text: 'PEMANTAUAN CTF' }),
            createElement('h1', { text: 'Monitoring Progres CTF Investigation Siswa' })
          ]
        }),
        createElement('div', {
          className: 'header-actions',
          children: [
            createElement('button', {
              className: 'btn btn-secondary btn-sm',
              text: 'Keluar Admin',
              events: {
                click: async () => {
                  await api.logout();
                  sessionState.user = null;
                  sessionState.authenticated = false;
                  router.navigate('/admin/login');
                }
              }
            })
          ]
        })
      ]
    });

    // Sub-nav
    const subNav = createElement('nav', {
      className: 'admin-subnav-bar',
      children: [
        createElement('button', {
          className: 'admin-nav-item',
          text: 'Ringkasan Statistik',
          events: { click: () => router.navigate('/admin') }
        }),
        createElement('button', {
          className: 'admin-nav-item',
          text: 'Manajemen Akun Siswa',
          events: { click: () => router.navigate('/admin/siswa') }
        }),
        createElement('button', {
          className: 'admin-nav-item',
          text: 'Pemantauan Progres & Kuis',
          events: { click: () => router.navigate('/admin/progres') }
        }),
        createElement('button', {
          className: 'admin-nav-item active',
          text: 'Pemantauan CTF',
          events: { click: () => router.navigate('/admin/ctf-monitor') }
        })
      ]
    });

    // CTF Summary Cards
    const totalCtfCases = CTF_DATA.length;

    const ctfSummaryGrid = createElement('section', {
      className: 'admin-stats-grid',
      children: CTF_DATA.map(ctf => createElement('div', {
        className: 'stat-card card',
        children: [
          createElement('span', { className: 'stat-label text-muted', text: ctf.title }),
          createElement('span', { className: `badge ${ctf.badgeClass}`, text: `Tingkat ${ctf.difficulty}`, style: { width: 'fit-content', marginTop: '0.35rem' } }),
          createElement('span', { className: 'text-caption text-muted', text: `Estimasi: ${ctf.estimatedMinutes} menit` })
        ]
      }))
    });

    // CTF Progress Table — per student
    const ctfTableHeaders = [
      createElement('th', { text: 'Siswa' }),
      createElement('th', { text: 'Kelas' }),
      createElement('th', { text: 'No. Absen' }),
    ];

    // Add column per CTF case
    CTF_DATA.forEach((ctf, idx) => {
      ctfTableHeaders.push(
        createElement('th', { text: `Kasus ${idx + 1}`, style: { textAlign: 'center', minWidth: '100px' } })
      );
    });
    ctfTableHeaders.push(createElement('th', { text: 'Total Selesai', style: { textAlign: 'center' } }));

    // Build student rows
    const ctfTableRows = students.length > 0
      ? students.map(s => {
          const ctfProgress = s.ctf_progress || [];
          let totalCompleted = 0;
          const ctfCells = CTF_DATA.map(ctf => {
            const prog = ctfProgress.find(c => c.ctfId === ctf.id || c.ctf_scenario_id === ctf.id);
            const isDone = prog?.completed || prog?.solved;
            const score = prog?.score;
            if (isDone) totalCompleted++;

            return createElement('td', {
              style: { textAlign: 'center' },
              children: [
                createElement('span', {
                  className: `badge ${isDone ? 'badge-success' : 'badge-neutral'}`,
                  text: isDone ? `✓ ${score !== undefined ? score + '%' : 'Selesai'}` : 'Belum'
                })
              ]
            });
          });

          return createElement('tr', {
            children: [
              createElement('td', { text: s.display_name }),
              createElement('td', { text: s.kelas || '-' }),
              createElement('td', { text: s.nomor_absen || '-' }),
              ...ctfCells,
              createElement('td', {
                style: { textAlign: 'center', fontWeight: '700' },
                text: `${totalCompleted} / ${totalCtfCases}`
              })
            ]
          });
        })
      : [
          createElement('tr', {
            children: [
              createElement('td', {
                attributes: { colspan: String(4 + CTF_DATA.length) },
                className: 'text-center text-muted',
                text: 'Belum ada data siswa.'
              })
            ]
          })
        ];

    const ctfTableCard = createElement('section', {
      className: 'admin-table-card card',
      children: [
        createElement('div', {
          className: 'table-top-info',
          children: [
            createElement('h3', { text: 'Detail Pemantauan CTF per Siswa' }),
            createElement('p', { className: 'text-muted text-sm', text: 'Tabel ini menampilkan status pengerjaan dan skor untuk setiap kasus CTF Investigation. Siswa harus menyelesaikan seluruh 4 tahap LAPS-Heuristik per kasus.' })
          ]
        }),
        createElement('div', {
          className: 'table-responsive-wrapper',
          children: [
            createElement('table', {
              className: 'admin-table',
              children: [
                createElement('thead', {
                  children: [createElement('tr', { children: ctfTableHeaders })]
                }),
                createElement('tbody', { children: ctfTableRows })
              ]
            })
          ]
        })
      ]
    });

    container.appendChild(topBar);
    container.appendChild(subNav);
    container.appendChild(ctfSummaryGrid);
    container.appendChild(ctfTableCard);
  }

  loadAndRender();
  return container;
}

export default createAdminCtfMonitorPage;
