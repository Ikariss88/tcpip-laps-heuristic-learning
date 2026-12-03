/**
 * Admin / Guru - Menu 1: Ringkasan Kelas
 * Mengacu pada gaya bersih NEVERHACK (Mode Terang) dan Obsidian (Mode Gelap).
 * Bebas dari simbol panah atau persentase abstrak.
 *
 * Tampilan Tunggal (Tanpa Scroll Panjang):
 * Hanya menampilkan 4 kartu metrik rasio ketuntasan kelas di bagian atas.
 */

import { createElement } from '../../utils/dom.js';
import { api } from '../../api/client.js';
import { buildAdminResearchDataset } from '../../utils/researchAnalyticsHelper.js';

export function createAdminDashboardPage() {
  const container = createElement('div', { className: 'admin-dashboard-page page-container' });

  let dataset = null;

  function renderLoading() {
    container.innerHTML = '';
    const loadingCard = createElement('div', {
      className: 'card text-center',
      style: { padding: '3rem 1.5rem' },
      children: [
        createElement('p', { className: 'text-muted', text: 'Memuat ringkasan capaian kelas...' })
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
            createElement('h1', { text: 'Ringkasan Kelas' }),
            createElement('p', {
              className: 'text-muted',
              text: 'Ringkasan capaian ketuntasan materi dan latihan siswa Kelas X secara keseluruhan.'
            })
          ]
        })
      ]
    });
    container.appendChild(header);

    const summary = dataset?.summary || {};
    const totalStudents = Number(summary.totalStudents ?? dataset?.students?.length ?? 0);
    const completedAll3Modules = Number(summary.completedAll3Modules ?? 0);
    const completedLapsPractice = Number(summary.completedLapsPractice ?? 0);
    const completedCtf = Number(summary.completedCtf ?? 0);

    // 2. 4 Kartu Ringkasan Capaian Kelas (Rasio Konkret, Bebas Persentase Abstrak)
    const statsGrid = createElement('div', {
      className: 'admin-stats-grid-4',
      children: [
        // Kartu 1: Total Siswa Terdaftar
        createElement('div', {
          className: 'stat-card card',
          children: [
            createElement('div', {
              className: 'stat-card-top',
              children: [
                createElement('span', { className: 'stat-label', text: 'TOTAL SISWA TERDAFTAR' }),
                createElement('span', { className: 'stat-tag-pill', text: 'TOTAL AKUN' })
              ]
            }),
            createElement('span', {
              className: 'stat-val text-accent-violet',
              text: `${totalStudents} Siswa`
            }),
            createElement('p', {
              className: 'stat-subtext text-muted',
              text: 'Akun siswa terdaftar aktif di sistem pembelajaran'
            })
          ]
        }),

        // Kartu 2: Materi Modul Selesai (3 Modul)
        createElement('div', {
          className: 'stat-card card',
          children: [
            createElement('div', {
              className: 'stat-card-top',
              children: [
                createElement('span', { className: 'stat-label', text: 'MATERI MODUL SELESAI (3 MODUL)' }),
                createElement('span', { className: 'stat-tag-pill', text: '3 MODUL MATERI' })
              ]
            }),
            createElement('span', {
              className: 'stat-val',
              text: `${completedAll3Modules} / ${totalStudents} Siswa`
            }),
            createElement('p', {
              className: 'stat-subtext text-muted',
              text: 'Tuntas seluruh 12 sub-bab materi Modul 1 s/d 3'
            })
          ]
        }),

        // Kartu 3: Latihan Praktik LAPS Selesai
        createElement('div', {
          className: 'stat-card card',
          children: [
            createElement('div', {
              className: 'stat-card-top',
              children: [
                createElement('span', { className: 'stat-label', text: 'LATIHAN PRAKTIK LAPS SELESAI' }),
                createElement('span', { className: 'stat-tag-pill', text: 'LATIHAN PRAKTIK' })
              ]
            }),
            createElement('span', {
              className: 'stat-val',
              text: `${completedLapsPractice} / ${totalStudents} Siswa`
            }),
            createElement('p', {
              className: 'stat-subtext text-muted',
              text: 'Tuntas 4 tahapan LAPS pada seluruh Latihan Praktik Modul'
            })
          ]
        }),

        // Kartu 4: Challenge CTF Tuntas
        createElement('div', {
          className: 'stat-card card',
          children: [
            createElement('div', {
              className: 'stat-card-top',
              children: [
                createElement('span', { className: 'stat-label', text: 'CHALLENGE CTF TUNTAS' }),
                createElement('span', { className: 'stat-tag-pill', text: 'FORENSIK CTF' })
              ]
            }),
            createElement('span', {
              className: 'stat-val text-success',
              text: `${completedCtf} / ${totalStudents} Siswa`
            }),
            createElement('p', {
              className: 'stat-subtext text-muted',
              text: 'Berhasil membedah paket Wireshark dan input flag valid'
            })
          ]
        })
      ]
    });
    container.appendChild(statsGrid);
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

export default createAdminDashboardPage;
