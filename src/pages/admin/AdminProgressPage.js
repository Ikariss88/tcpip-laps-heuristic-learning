/**
 * Admin / Guru - Menu 2: Progres Belajar Siswa
 * Mengacu pada gaya bersih NEVERHACK (Mode Terang) dan Obsidian (Mode Gelap).
 * Bebas dari simbol panah atau persentase abstrak.
 *
 * Tampilan Tunggal:
 * Hanya memuat kolom pencarian nama dan 1 Tabel Status Posisi Siswa (bebas dari skor 100).
 * - Kolom 1: Nama Siswa & Waktu Login
 * - Kolom 2: Modul 1: TCP/IP (Bagian 1/4 atau Selesai)
 * - Kolom 3: Modul 2: IPv4 (Terkunci, Bagian 2/4, atau Selesai)
 * - Kolom 4: Modul 3: Wireshark (Terkunci, Bagian 0/4, atau Selesai)
 * - Kolom 5: Posisi Saat Ini (Teks status posisi aktual siswa)
 */

import { createElement } from '../../utils/dom.js';
import { api } from '../../api/client.js';
import { buildAdminResearchDataset } from '../../utils/researchAnalyticsHelper.js';

export function getStudentCurrentPositionText(s) {
  if (s.ctf?.completed || s.scoreBreakdown?.ctfCompleted) {
    return 'Selesai (Tuntas CTF)';
  }
  const m3Done = Number(s.moduleProgress?.['modul-3']?.done || 0);
  const m2Done = Number(s.moduleProgress?.['modul-2']?.done || 0);
  const m1Done = Number(s.moduleProgress?.['modul-1']?.done || 0);

  const m2PracticeDone = Boolean(s.moduleProgress?.['modul-2']?.practiceDone);
  const m1PracticeDone = Boolean(s.moduleProgress?.['modul-1']?.practiceDone);
  const p1StagesDone = Number(s.laps?.m1?.completedCount || 0);
  const p2StagesDone = Number(s.laps?.m2?.completedCount || 0);
  const ctfStagesDone = Number(s.scoreBreakdown?.ctfStagesDone || 0);
  const dur = s.scoreBreakdown?.durations || s.sessionMetrics || {};
  const totalDur = Number(dur.total_seconds || (
    Number(dur.modul1_seconds || 0) + Number(dur.modul2_seconds || 0) + Number(dur.modul3_seconds || 0) +
    Number(dur.praktik1_seconds || 0) + Number(dur.praktik2_seconds || 0) + Number(dur.ctf_seconds || 0)
  ));

  if (m3Done >= 4 || ctfStagesDone > 0 || Number(dur.ctf_seconds || 0) > 0) {
    return 'Sedang di Challenge CTF';
  }
  if (m3Done > 0) {
    return `Sedang di Modul 3 - Bagian ${Math.min(4, m3Done + 1)}`;
  }
  if (m2Done >= 4 && m2PracticeDone) {
    return 'Sedang di Modul 3 - Bagian 1';
  }
  if (m2Done >= 4) {
    return (p2StagesDone > 0 || Number(dur.praktik2_seconds || 0) > 0)
      ? 'Sedang di Latihan Praktik 2'
      : 'Siap Latihan Praktik 2';
  }
  if (m2Done > 0) {
    return `Sedang di Modul 2 - Bagian ${Math.min(4, m2Done + 1)}`;
  }
  if (m1Done >= 4 && m1PracticeDone) {
    return 'Sedang di Modul 2 - Bagian 1';
  }
  if (m1Done >= 4) {
    return (p1StagesDone > 0 || Number(dur.praktik1_seconds || 0) > 0)
      ? 'Sedang di Latihan Praktik 1'
      : 'Siap Latihan Praktik 1';
  }
  if (m1Done > 0) {
    return `Sedang di Modul 1 - Bagian ${Math.min(4, m1Done + 1)}`;
  }
  return totalDur > 0 ? 'Sedang di Modul 1 - Bagian 1' : 'Belum Mulai';
}

export function createAdminProgressPage() {
  const container = createElement('div', { className: 'admin-dashboard-page page-container' });

  let dataset = null;
  let searchQuery = '';

  function renderLoading() {
    container.innerHTML = '';
    const loadingCard = createElement('div', {
      className: 'card text-center',
      style: { padding: '3rem 1.5rem' },
      children: [
        createElement('p', { className: 'text-muted', text: 'Memuat progres belajar siswa...' })
      ]
    });
    container.appendChild(loadingCard);
  }

  function render() {
    container.innerHTML = '';

    if (!dataset) {
      renderLoading();
      return;
    }

    // 1. Hero Header
    const header = createElement('header', {
      className: 'admin-page-hero-header',
      children: [
        createElement('div', {
          className: 'admin-hero-text-col',
          children: [
            createElement('span', { className: 'admin-portal-kicker', text: 'PORTAL GURU & PENELITI' }),
            createElement('h1', { text: 'Progres Belajar Siswa' }),
            createElement('p', {
              className: 'text-muted',
              text: 'Pemantauan posisi belajar dan tahapan sub-bab materi yang telah diselesaikan tiap siswa.'
            })
          ]
        })
      ]
    });
    container.appendChild(header);

    // 2. Table Container Card
    const tableCard = createElement('div', { className: 'admin-table-card card' });

    // Toolbar Pencarian
    const toolbar = createElement('div', {
      className: 'admin-table-toolbar',
      children: [
        createElement('div', {
          className: 'toolbar-search-box',
          children: [
            createElement('input', {
              className: 'form-input table-search-input',
              attributes: {
                type: 'text',
                placeholder: 'Cari nama siswa...',
                value: searchQuery
              },
              events: {
                input: (e) => {
                  searchQuery = e.target.value.toLowerCase().trim();
                  renderTableBody();
                }
              }
            })
          ]
        }),
        createElement('div', {
          className: 'text-caption text-muted',
          text: `Menampilkan ${dataset.students.length} Siswa Terdaftar`
        })
      ]
    });
    tableCard.appendChild(toolbar);

    // Table
    const tableWrapper = createElement('div', { className: 'table-responsive-wrapper' });
    const table = createElement('table', { className: 'admin-data-table' });

    const thead = createElement('thead', {
      innerHTML: `
        <tr>
          <th style="width: 24%;">NAMA SISWA</th>
          <th style="width: 18%;">MODUL 1: TCP/IP</th>
          <th style="width: 18%;">MODUL 2: IPV4</th>
          <th style="width: 18%;">MODUL 3: WIRESHARK</th>
          <th style="width: 22%;">POSISI SAAT INI</th>
        </tr>
      `
    });
    table.appendChild(thead);

    const tbody = createElement('tbody', { id: 'admin-progress-tbody' });
    table.appendChild(tbody);
    tableWrapper.appendChild(table);
    tableCard.appendChild(tableWrapper);

    container.appendChild(tableCard);

    renderTableBody();
  }

  function renderTableBody() {
    const tbody = container.querySelector('#admin-progress-tbody');
    if (!tbody || !dataset) return;

    tbody.innerHTML = '';

    const filtered = (dataset.students || []).filter((s) => {
      if (!searchQuery) return true;
      const name = (s.displayName || '').toLowerCase();
      const user = (s.username || '').toLowerCase();
      return name.includes(searchQuery) || user.includes(searchQuery);
    });

    if (filtered.length === 0) {
      const emptyTr = createElement('tr', {
        children: [
          createElement('td', {
            attributes: { colspan: '5' },
            className: 'text-center text-muted',
            style: { padding: '2.5rem 1rem' },
            text: 'Tidak ada siswa yang sesuai dengan kata kunci pencarian.'
          })
        ]
      });
      tbody.appendChild(emptyTr);
      return;
    }

    filtered.forEach((s) => {
      const tr = createElement('tr');

      // Kolom 1: Nama Siswa & Login
      const tdName = createElement('td', {
        className: 'student-identity-cell',
        children: [
          createElement('div', {
            className: 'student-name-primary',
            text: `${s.displayName} • ${s.kelas}`
          }),
          createElement('div', {
            className: 'student-login-sub text-muted',
            text: s.lastLogin
              ? `Login: ${new Date(s.lastLogin).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`
              : 'Belum pernah login'
          })
        ]
      });
      tr.appendChild(tdName);

      // Kolom 2: Modul 1
      const m1 = s.moduleProgress['modul-1'];
      const m1DoneAll = m1.done >= 4 || m1.completed;
      const tdM1 = createElement('td', {
        children: [
          createElement('span', {
            className: `badge ${m1DoneAll ? 'badge-success' : 'badge-primary'}`,
            text: m1DoneAll ? 'Selesai (4/4)' : `Bagian ${m1.done}/4`
          })
        ]
      });
      tr.appendChild(tdM1);

      // Kolom 3: Modul 2
      const m2 = s.moduleProgress['modul-2'];
      const m2DoneAll = !m2.locked && (m2.done >= 4 || m2.completed);
      const m2Class = m2.locked ? 'badge-secondary' : (m2DoneAll ? 'badge-success' : 'badge-primary');
      const m2Text = m2.locked ? 'Terkunci' : (m2DoneAll ? 'Selesai (4/4)' : `Bagian ${m2.done}/4`);
      const tdM2 = createElement('td', {
        children: [
          createElement('span', {
            className: `badge ${m2Class}`,
            text: m2Text
          })
        ]
      });
      tr.appendChild(tdM2);

      // Kolom 4: Modul 3
      const m3 = s.moduleProgress['modul-3'];
      const m3DoneAll = !m3.locked && (m3.done >= 4 || m3.completed);
      const m3Class = m3.locked ? 'badge-secondary' : (m3DoneAll ? 'badge-success' : 'badge-primary');
      const m3Text = m3.locked ? 'Terkunci' : (m3DoneAll ? 'Selesai (4/4)' : `Bagian ${m3.done}/4`);
      const tdM3 = createElement('td', {
        children: [
          createElement('span', {
            className: `badge ${m3Class}`,
            text: m3Text
          })
        ]
      });
      tr.appendChild(tdM3);

      // Kolom 5: Posisi Saat Ini
      const posText = getStudentCurrentPositionText(s);
      const isCtfDone = s.ctf?.completed;
      const isAtCtf = posText.includes('Challenge CTF');
      const tdPos = createElement('td', {
        children: [
          createElement('span', {
            className: `student-position-pill ${isCtfDone ? 'pos-done' : (isAtCtf ? 'pos-ctf' : '')}`,
            text: posText
          })
        ]
      });
      tr.appendChild(tdPos);

      tbody.appendChild(tr);
    });
  }

  async function loadData() {
    renderLoading();
    try {
      const res = await api.getStudents();
      const students = res.success ? (res.students || []) : [];
      dataset = buildAdminResearchDataset(students);
    } catch (e) {
      console.warn('Gagal memuat data dari server, menggunakan cache lokal:', e);
      dataset = buildAdminResearchDataset([]);
    }
    render();
  }

  loadData();
  return container;
}

export default createAdminProgressPage;
