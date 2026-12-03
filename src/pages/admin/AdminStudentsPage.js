/**
 * Admin / Guru - Menu 4: Kelola Akun & Unduh Data
 * Mengacu pada gaya bersih NEVERHACK (Mode Terang) dan Obsidian (Mode Gelap).
 * Bebas dari simbol panah atau persentase abstrak.
 *
 * Tampilan Tunggal:
 * - Bagian Atas: Kartu bersih berisi 2 tombol ekspor: Unduh Rekap Excel (.xlsx) dan Unduh Data CSV (.csv)
 * - Bagian Bawah: Tabel daftar akun sederhana (Nama Siswa, Waktu Login, dan 2 tombol sebaris horizontal: Reset Progres dan Hapus Akun)
 * - Bebas dari tombol "Lihat Detail" dan modal popup rincian
 */

import { createElement } from '../../utils/dom.js';
import { api } from '../../api/client.js';
import {
  buildAdminResearchDataset,
  exportResearchCsv,
  exportResearchExcel,
  clearStudentTelemetryByUsername
} from '../../utils/researchAnalyticsHelper.js';

export function createAdminStudentsPage() {
  const container = createElement('div', { className: 'admin-dashboard-page page-container' });

  let dataset = null;
  let rawStudents = [];
  let rawAuditAccounts = [];
  let searchQuery = '';

  function renderLoading() {
    container.innerHTML = '';
    const loadingCard = createElement('div', {
      className: 'card text-center',
      style: { padding: '3rem 1.5rem' },
      children: [
        createElement('p', { className: 'text-muted', text: 'Memuat data akun siswa...' })
      ]
    });
    container.appendChild(loadingCard);
  }

  function showConfirmDialog({ title, message, confirmText, confirmClass = 'btn-danger', onConfirm }) {
    const existing = document.getElementById('admin-confirm-modal');
    if (existing) existing.remove();

    const overlay = createElement('div', {
      id: 'admin-confirm-modal',
      className: 'confirm-modal-overlay',
      children: [
        createElement('div', {
          className: 'confirm-modal-card card',
          children: [
            createElement('h3', { className: 'confirm-modal-title', text: title }),
            createElement('p', { className: 'confirm-modal-desc', text: message }),
            createElement('div', {
              className: 'confirm-modal-actions',
              children: [
                createElement('button', {
                  className: 'btn btn-secondary btn-sm',
                  attributes: { type: 'button' },
                  text: 'Batal',
                  events: {
                    click: () => overlay.remove()
                  }
                }),
                createElement('button', {
                  className: `btn ${confirmClass} btn-sm`,
                  attributes: { type: 'button' },
                  text: confirmText,
                  events: {
                    click: async () => {
                      overlay.remove();
                      await onConfirm();
                    }
                  }
                })
              ]
            })
          ]
        })
      ]
    });

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });

    document.body.appendChild(overlay);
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
            createElement('h1', { text: 'Kelola Akun & Unduh Data' }),
            createElement('p', {
              className: 'text-muted',
              text: 'Ekspor rekapitulasi data penelitian untuk analisis SPSS / Excel dan pengelolaan akun siswa Kelas X.'
            })
          ]
        })
      ]
    });
    container.appendChild(header);

    // 2. Bagian Atas: Kartu Bersih Unduh Data (Excel & CSV)
    const exportCard = createElement('div', {
      className: 'admin-export-card card',
      children: [
        createElement('div', {
          className: 'admin-export-info',
          children: [
            createElement('h2', {
              className: 'admin-export-title',
              text: 'Unduh Rekap Data Penelitian (SPSS / Excel)'
            }),
            createElement('p', {
              className: 'admin-export-desc text-muted',
              text: 'Ekspor seluruh data progres belajar siswa, catatan percobaan salah LAPS 1–4, dan log ketuntasan CTF dalam format siap olah.'
            })
          ]
        }),
        createElement('div', {
          className: 'admin-export-buttons-group',
          children: [
            createElement('button', {
              id: 'btn-export-research-xlsx',
              className: 'btn btn-primary btn-sm btn-flat-no-shadow',
              attributes: { type: 'button' },
              text: 'Unduh Rekap Excel (.xlsx)',
              events: {
                click: () => exportResearchExcel(dataset)
              }
            }),
            createElement('button', {
              id: 'btn-export-research-csv',
              className: 'btn btn-secondary btn-sm btn-flat-no-shadow',
              attributes: { type: 'button' },
              text: 'Unduh Data CSV (.csv)',
              events: {
                click: () => exportResearchCsv(dataset)
              }
            })
          ]
        })
      ]
    });
    container.appendChild(exportCard);

    // 3. Bagian Bawah: Tabel Daftar Akun Sederhana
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
          text: `Total ${dataset.students.length} Akun Siswa Terdaftar`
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
          <th style="width: 40%;">NAMA SISWA</th>
          <th style="width: 32%;">WAKTU LOGIN TERAKHIR</th>
          <th style="width: 28%;">AKSI PENGELOLAAN</th>
        </tr>
      `
    });
    table.appendChild(thead);

    const tbody = createElement('tbody', { id: 'admin-students-tbody' });
    table.appendChild(tbody);
    tableWrapper.appendChild(table);
    tableCard.appendChild(tableWrapper);

    container.appendChild(tableCard);

    renderTableBody();

    // 4. Bagian Terpisah: Akun Audit & Pratinjau (tidak ikut dihitung dalam statistik kelas)
    const auditList = dataset.auditAccounts || [];
    if (auditList.length > 0) {
      const auditCard = createElement('div', {
        className: 'admin-table-card card',
        style: { marginTop: '1.25rem' }
      });

      const auditToolbar = createElement('div', {
        className: 'admin-table-toolbar',
        children: [
          createElement('div', {
            style: { display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' },
            children: [
              createElement('strong', { text: 'Akun Audit & Pratinjau Sistem', style: { fontSize: '0.92rem' } }),
              createElement('span', { className: 'badge badge-primary', text: 'AKUN AUDIT' })
            ]
          }),
          createElement('div', {
            className: 'text-caption text-muted',
            text: 'Dikecualikan dari statistik kelas, progres belajar, log LAPS, dan papan peringkat.'
          })
        ]
      });
      auditCard.appendChild(auditToolbar);

      const auditWrap = createElement('div', { className: 'table-responsive-wrapper' });
      const auditTable = createElement('table', { className: 'admin-data-table' });
      auditTable.appendChild(
        createElement('thead', {
          innerHTML: `
            <tr>
              <th style="width: 40%;">AKUN AUDIT</th>
              <th style="width: 32%;">WAKTU LOGIN TERAKHIR</th>
              <th style="width: 28%;">AKSI PENGELOLAAN</th>
            </tr>
          `
        })
      );

      const auditTbody = createElement('tbody', {
        children: auditList.map((a) =>
          createElement('tr', {
            children: [
              createElement('td', {
                className: 'student-identity-cell',
                children: [
                  createElement('div', {
                    style: { display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' },
                    children: [
                      createElement('span', { className: 'student-name-primary', text: a.displayName }),
                      createElement('span', { className: 'badge badge-primary', text: 'AKUN AUDIT' })
                    ]
                  }),
                  createElement('div', {
                    className: 'student-login-sub text-muted',
                    text: `Username: ${a.username} • Role: audit`
                  })
                ]
              }),
              createElement('td', {
                children: [
                  createElement('span', {
                    className: 'text-caption text-muted',
                    text: a.lastLogin
                      ? new Date(a.lastLogin).toLocaleString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })
                      : 'Belum pernah login'
                  })
                ]
              }),
              createElement('td', {
                children: [
                  createElement('div', {
                    className: 'action-btn-row-horizontal',
                    children: [
                      createElement('button', {
                        className: 'btn btn-secondary btn-sm btn-flat-no-shadow',
                        attributes: { type: 'button' },
                        text: 'Reset Progres',
                        events: {
                          click: () => {
                            showConfirmDialog({
                              title: 'Reset Progres Akun Audit?',
                              message: `Atur ulang seluruh data pratinjau milik "${a.displayName}" kembali ke awal?`,
                              confirmText: 'Ya, Reset Progres',
                              confirmClass: 'btn-secondary',
                              onConfirm: async () => {
                                clearStudentTelemetryByUsername(a.username);
                                if (a.id) await api.resetStudent(a.id, a.username);
                                await loadData();
                              }
                            });
                          }
                        }
                      }),
                      createElement('button', {
                        className: 'btn btn-danger btn-sm btn-flat-no-shadow',
                        attributes: { type: 'button' },
                        text: 'Hapus Akun',
                        events: {
                          click: () => {
                            showConfirmDialog({
                              title: 'Hapus Akun Audit?',
                              message: `Hapus akun audit "${a.displayName}" (${a.username}) dari database?`,
                              confirmText: 'Ya, Hapus Akun',
                              confirmClass: 'btn-danger',
                              onConfirm: async () => {
                                clearStudentTelemetryByUsername(a.username);
                                if (a.id && typeof api.deleteStudent === 'function') {
                                  await api.deleteStudent(a.id, a.username);
                                }
                                await loadData();
                              }
                            });
                          }
                        }
                      })
                    ]
                  })
                ]
              })
            ]
          })
        )
      });

      auditTable.appendChild(auditTbody);
      auditWrap.appendChild(auditTable);
      auditCard.appendChild(auditWrap);
      container.appendChild(auditCard);
    }
  }

  function renderTableBody() {
    const tbody = container.querySelector('#admin-students-tbody');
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
            attributes: { colspan: '3' },
            className: 'text-center text-muted',
            style: { padding: '2.5rem 1rem' },
            text: 'Tidak ada akun siswa yang sesuai dengan kata kunci pencarian.'
          })
        ]
      });
      tbody.appendChild(emptyTr);
      return;
    }

    filtered.forEach((s) => {
      const tr = createElement('tr');

      // Kolom 1: Nama Siswa & Username & Kelas
      const tdName = createElement('td', {
        className: 'student-identity-cell',
        children: [
          createElement('div', {
            className: 'student-name-primary',
            text: `${s.displayName} • ${s.kelas}`
          }),
          createElement('div', {
            className: 'student-login-sub text-muted',
            text: `Username: ${s.username}`
          })
        ]
      });
      tr.appendChild(tdName);

      // Kolom 2: Waktu Login Terakhir
      const tdLogin = createElement('td', {
        children: [
          createElement('span', {
            className: 'text-caption text-muted',
            text: s.lastLogin
              ? new Date(s.lastLogin).toLocaleString('id-ID', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })
              : 'Belum pernah login'
          })
        ]
      });
      tr.appendChild(tdLogin);

      // Kolom 3: Aksi Pengelolaan (2 Tombol Sebaris Horizontal: Reset Progres & Hapus Akun)
      const tdActions = createElement('td', {
        children: [
          createElement('div', {
            className: 'action-btn-row-horizontal',
            children: [
              // Tombol Reset Progres
              createElement('button', {
                className: 'btn btn-secondary btn-sm btn-flat-no-shadow',
                attributes: { type: 'button' },
                text: 'Reset Progres',
                events: {
                  click: () => {
                    showConfirmDialog({
                      title: 'Reset Progres Siswa?',
                      message: `Apakah Anda yakin ingin mengatur ulang seluruh progres modul, kuis pemahaman awal, latihan praktik LAPS, dan CTF milik "${s.displayName}" kembali ke awal? Tindakan ini tidak dapat dibatalkan.`,
                      confirmText: 'Ya, Reset Progres',
                      confirmClass: 'btn-secondary',
                      onConfirm: async () => {
                        try {
                          clearStudentTelemetryByUsername(s.username);
                          if (s.id) {
                            await api.resetStudent(s.id, s.username);
                          }
                          await loadData();
                        } catch (err) {
                          console.error('Gagal mereset progres:', err);
                          alert('Gagal mereset progres siswa: ' + err.message);
                        }
                      }
                    });
                  }
                }
              }),

              // Tombol Hapus Akun
              createElement('button', {
                className: 'btn btn-danger btn-sm btn-flat-no-shadow',
                attributes: { type: 'button' },
                text: 'Hapus Akun',
                events: {
                  click: () => {
                    showConfirmDialog({
                      title: 'Hapus Akun Siswa?',
                      message: `Apakah Anda yakin ingin menghapus akun "${s.displayName}" (${s.username}) secara permanen? Seluruh riwayat belajar siswa ini akan dihapus dari sistem.`,
                      confirmText: 'Ya, Hapus Akun',
                      confirmClass: 'btn-danger',
                      onConfirm: async () => {
                        try {
                          clearStudentTelemetryByUsername(s.username);
                          if (s.id && typeof api.deleteStudent === 'function') {
                            await api.deleteStudent(s.id, s.username);
                          }
                          await loadData();
                        } catch (err) {
                          console.error('Gagal menghapus akun:', err);
                          alert('Gagal menghapus akun siswa: ' + err.message);
                        }
                      }
                    });
                  }
                }
              })
            ]
          })
        ]
      });
      tr.appendChild(tdActions);

      tbody.appendChild(tr);
    });
  }

  async function loadData() {
    renderLoading();
    try {
      const res = await api.getStudents();
      rawStudents = res.success ? (res.students || []) : [];
      rawAuditAccounts = res.success ? (res.auditAccounts || []) : [];
      dataset = buildAdminResearchDataset(rawStudents, rawAuditAccounts);
    } catch (e) {
      console.warn('Gagal memuat data dari server, menggunakan cache lokal:', e);
      rawStudents = [];
      rawAuditAccounts = [];
      dataset = buildAdminResearchDataset([], []);
    }
    render();
  }

  loadData();
  return container;
}

export default createAdminStudentsPage;
