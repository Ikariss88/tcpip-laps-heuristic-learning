/**
 * Admin / Guru - Menu 3: Log Percobaan LAPS & CTF
 * Mengacu pada gaya bersih NEVERHACK (Mode Terang) dan Obsidian (Mode Gelap).
 * Bebas dari simbol panah atau persentase abstrak.
 *
 * Tampilan Tunggal (Fokus Data Skripsi & Log Percobaan Salah):
 * Hanya memuat 1 Tabel Jumlah Percobaan Salah (Error Attempts) sampai siswa menjawab benar.
 * - Kolom 1: Nama Siswa & Kelas
 * - Kolom 2: Latihan Praktik 1 - LAPS (T1: 0 salah • T2: 1 salah • T3: 2 salah • T4: 0 salah)
 * - Kolom 3: Latihan Praktik 2 - LAPS (Format sama T1 s/d T4)
 * - Kolom 4: Challenge CTF Akhir (Status ketuntasan + jumlah salah input flag)
 */

import { createElement } from '../../utils/dom.js';
import { api } from '../../api/client.js';
import { buildAdminResearchDataset } from '../../utils/researchAnalyticsHelper.js';
import { MODULES_DATA } from '../../data/modulesData.js';
import { PCAP_CTF_STAGES } from '../LapsMissionPage.js';

export function createAdminLapsLogPage() {
  const container = createElement('div', { className: 'admin-dashboard-page page-container' });

  let dataset = null;
  let searchQuery = '';
  let activeTraceStudent = null;
  let activeTraceModuleSlug = 'modul-1';

  function openThinkingTraceModal(student, moduleSlug = 'modul-1') {
    activeTraceStudent = student;
    activeTraceModuleSlug = moduleSlug;
    renderThinkingTraceModal();
  }

  function closeThinkingTraceModal() {
    document.querySelector('#admin-thinking-trace-modal')?.remove();
    activeTraceStudent = null;
  }

  function renderThinkingTraceModal() {
    document.querySelector('#admin-thinking-trace-modal')?.remove();
    if (!activeTraceStudent) return;

    const student = activeTraceStudent;
    const isMod1 = activeTraceModuleSlug === 'modul-1';
    const isMod2 = activeTraceModuleSlug === 'modul-2';
    const isCtf = activeTraceModuleSlug === 'ctf-wireshark';

    let stepsConfig = [];
    let stagesData = {};
    if (isCtf) {
      stepsConfig = PCAP_CTF_STAGES;
      stagesData = student.ctf?.stages || {};
    } else {
      const moduleLaps = isMod1 ? student.laps?.m1 : student.laps?.m2;
      const modData = MODULES_DATA.find((m) => m.slug === activeTraceModuleSlug);
      const caseStudy = modData?.lapsCaseStudy;
      stepsConfig = caseStudy?.steps || [];
      stagesData = moduleLaps?.stages || {};
    }

    const stageCards = [1, 2, 3, 4].map((stepNum) => {
      const cfg = stepsConfig.find((s) => Number(s.stepNumber) === stepNum) || {};
      const stg = stagesData[stepNum] || {};
      const isDone = Boolean(stg.completed);
      const wrong = Number(stg.wrongAttempts || 0);
      const ans1 = (stg.technicalAnswer || '').trim();
      const reas2 = (stg.reasoningText || '').trim();

      return createElement('div', {
        className: 'trace-stage-card',
        children: [
          createElement('div', {
            className: 'trace-stage-header',
            children: [
              createElement('span', {
                className: 'trace-stage-title',
                text: `Tahap ${stepNum}: ${cfg.phase || stg.phase || `Tahap ${stepNum}`}`
              }),
              createElement('div', {
                className: 'trace-stage-badges',
                children: [
                  createElement('span', {
                    className: `badge ${wrong === 0 && isDone ? 'badge-success' : wrong > 0 ? 'badge-warning' : 'badge-neutral'}`,
                    text: isDone || stg.attempts > 0 ? `${wrong}x Salah` : 'Belum Dicoba'
                  }),
                  createElement('span', {
                    className: `badge ${isDone ? 'badge-success' : 'badge-neutral'}`,
                    text: isDone ? 'TUNTAS' : 'BELUM TUNTAS'
                  })
                ]
              })
            ]
          }),
          createElement('div', {
            className: 'trace-qa-group',
            children: [
              createElement('div', {
                className: 'trace-qa-item',
                children: [
                  createElement('div', {
                    className: 'trace-qa-label',
                    text: 'Pertanyaan 1 (Bukti Teknis)'
                  }),
                  cfg.question
                    ? createElement('div', {
                      className: 'trace-qa-prompt',
                      text: cfg.question
                    })
                    : null,
                  createElement('div', {
                    className: `trace-qa-answer ${ans1 ? 'has-answer' : 'empty-answer'}`,
                    text: ans1 || '(Belum ada jawaban bukti teknis)'
                  })
                ].filter(Boolean)
              }),
              createElement('div', {
                className: 'trace-qa-item',
                children: [
                  createElement('div', {
                    className: 'trace-qa-label',
                    text: 'Pertanyaan 2 (Uraian Penalaran / Proses Berpikir)'
                  }),
                  cfg.reasoningPrompt
                    ? createElement('div', {
                      className: 'trace-qa-prompt',
                      text: cfg.reasoningPrompt
                    })
                    : null,
                  createElement('div', {
                    className: `trace-qa-reasoning ${reas2 ? 'has-answer' : 'empty-answer'}`,
                    text: reas2 || '(Belum ada uraian penalaran yang disimpan)'
                  })
                ].filter(Boolean)
              })
            ]
          })
        ]
      });
    });

    const scopeLabel = isMod1
      ? 'Latihan Praktik 1: Prinsip Dasar TCP/IP'
      : isMod2
        ? 'Latihan Praktik 2: Internet Protocol (IPv4)'
        : 'Challenge CTF: Follow the Leader';

    const modalBodyChildren = [];
    if (isCtf) {
      const simTel = student.ctf?.simulatorTelemetry || {};
      const filtersUsed = Array.isArray(simTel.filtersUsed) ? simTel.filtersUsed : [];
      const usedStream = Boolean(simTel.usedFollowTcpStream);
      const effLabel = simTel.efficiencyLabel || 'Belum Dinilai';
      const effBadgeClass = simTel.efficiencyBadgeClass || 'badge-neutral';

      const filterChipsWrap = filtersUsed.length > 0
        ? createElement('div', {
          className: 'trace-sim-filter-chips',
          children: filtersUsed.map((f) => createElement('code', {
            className: 'trace-sim-filter-chip',
            text: f
          }))
        })
        : createElement('span', {
          className: 'trace-sim-empty-val',
          text: '(Tidak ada filter diketik)'
        });

      modalBodyChildren.push(createElement('div', {
        className: 'trace-sim-telemetry-card',
        children: [
          createElement('div', {
            className: 'trace-sim-telemetry-header',
            text: 'Aktivitas Simulator Wireshark Siswa'
          }),
          createElement('div', {
            className: 'trace-sim-telemetry-grid',
            children: [
              createElement('div', {
                className: 'trace-sim-telemetry-item',
                children: [
                  createElement('span', { className: 'trace-sim-telemetry-label', text: 'Display Filter yang Diketik' }),
                  filterChipsWrap
                ]
              }),
              createElement('div', {
                className: 'trace-sim-telemetry-item',
                children: [
                  createElement('span', { className: 'trace-sim-telemetry-label', text: 'Tombol Follow TCP Stream' }),
                  createElement('span', {
                    className: `badge ${usedStream ? 'badge-success' : 'badge-neutral'}`,
                    text: usedStream ? 'Digunakan' : 'Tidak Digunakan'
                  })
                ]
              }),
              createElement('div', {
                className: 'trace-sim-telemetry-item',
                children: [
                  createElement('span', { className: 'trace-sim-telemetry-label', text: 'Kategori Efisiensi Strategi' }),
                  createElement('span', {
                    className: `badge ${effBadgeClass}`,
                    text: effLabel
                  })
                ]
              })
            ]
          })
        ]
      }));
    }
    modalBodyChildren.push(...stageCards);

    const backdrop = createElement('div', {
      id: 'admin-thinking-trace-modal',
      className: 'modal-backdrop-success trace-modal-backdrop',
      events: {
        click: (e) => {
          if (e.target === backdrop) closeThinkingTraceModal();
        }
      },
      children: [
        createElement('div', {
          className: 'trace-modal-dialog card',
          children: [
            createElement('div', {
              className: 'trace-modal-header',
              children: [
                createElement('div', {
                  children: [
                    createElement('span', {
                      className: 'admin-portal-kicker',
                      text: 'REKAMAN JEJAK PROSES BERPIKIR SISWA (DATABASE)'
                    }),
                    createElement('h2', {
                      className: 'trace-modal-student-name',
                      text: `${student.displayName} (${student.kelas || 'Kelas X'})`
                    })
                  ]
                }),
                createElement('button', {
                  className: 'btn btn-secondary btn-sm btn-flat-no-shadow',
                  attributes: { type: 'button', id: 'btn-close-trace-modal' },
                  text: 'Tutup',
                  events: { click: closeThinkingTraceModal }
                })
              ]
            }),
            createElement('div', {
              className: 'trace-scope-banner',
              children: [
                createElement('span', {
                  className: 'trace-scope-pill',
                  text: scopeLabel
                })
              ]
            }),
            createElement('div', {
              className: 'trace-modal-body',
              children: modalBodyChildren
            })
          ]
        })
      ]
    });

    document.body.appendChild(backdrop);
  }

  function renderLoading() {
    container.innerHTML = '';
    const loadingCard = createElement('div', {
      className: 'card text-center',
      style: { padding: '3rem 1.5rem' },
      children: [
        createElement('p', { className: 'text-muted', text: 'Memuat log percobaan LAPS & CTF siswa...' })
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
            createElement('h1', { text: 'Log Percobaan LAPS & CTF' }),
            createElement('p', {
              className: 'text-muted',
              text: 'Catatan jumlah percobaan salah (error attempts) siswa pada setiap tahapan LAPS dan Challenge CTF sebelum berhasil menjawab benar.'
            })
          ]
        })
      ]
    });
    container.appendChild(header);

    // 2. Table Container Card
    const tableCard = createElement('div', { className: 'admin-table-card card' });

    // Toolbar Pencarian & Info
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
          text: 'Hijau: Langsung benar pada percobaan pertama (0 salah) • Kuning/Merah: Terdapat percobaan salah'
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
          <th style="width: 14%;">NAMA SISWA</th>
          <th style="width: 33%;">LATIHAN PRAKTIK 1 - LAPS</th>
          <th style="width: 33%;">LATIHAN PRAKTIK 2 - LAPS</th>
          <th style="width: 20%;">CHALLENGE CTF</th>
        </tr>
      `
    });
    table.appendChild(thead);

    const tbody = createElement('tbody', { id: 'admin-laps-log-tbody' });
    table.appendChild(tbody);
    tableWrapper.appendChild(table);
    tableCard.appendChild(tableWrapper);

    container.appendChild(tableCard);

    renderTableBody();
  }

  function createLapsStageChipsRow(moduleLaps) {
    const row = createElement('div', { className: 'laps-stage-chips-row' });
    const stages = moduleLaps?.stages || {};

    for (let step = 1; step <= 4; step++) {
      const stage = stages[step];
      const isStarted = stage && (stage.attempts > 0 || stage.completed);
      const wrong = Number(stage?.wrongAttempts || 0);

      let chipClass = 'attempt-chip';
      let text = `T${step}: `;

      if (!isStarted) {
        chipClass += ' chip-muted';
        text += '-';
      } else if (wrong === 0) {
        chipClass += ' chip-zero';
        text += '0 salah';
      } else if (wrong <= 2) {
        chipClass += ' chip-warn';
        text += `${wrong} salah`;
      } else {
        chipClass += ' chip-danger';
        text += `${wrong} salah`;
      }

      const chip = createElement('span', {
        className: chipClass,
        text
      });
      row.appendChild(chip);

      if (step < 4) {
        const sep = createElement('span', { className: 'chip-separator', text: '•' });
        row.appendChild(sep);
      }
    }

    return row;
  }

  function renderTableBody() {
    const tbody = container.querySelector('#admin-laps-log-tbody');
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
            attributes: { colspan: '4' },
            className: 'text-center text-muted',
            style: { padding: '2.5rem 1rem' },
            text: 'Tidak ada data siswa yang cocok dengan pencarian.'
          })
        ]
      });
      tbody.appendChild(emptyTr);
      return;
    }

    filtered.forEach((s) => {
      const tr = createElement('tr');

      // Kolom 1: Nama Siswa
      const tdName = createElement('td', {
        className: 'student-identity-cell',
        children: [
          createElement('div', {
            className: 'student-name-primary',
            text: s.displayName
          }),
          createElement('div', {
            className: 'student-login-sub text-muted',
            text: s.kelas
          })
        ]
      });
      tr.appendChild(tdName);

      // Kolom 2: Latihan Praktik 1 - LAPS
      const tdLaps1 = createElement('td', {
        children: [
          createLapsStageChipsRow(s.laps.m1),
          createElement('div', {
            className: 'laps-trace-action-wrap',
            children: [
              createElement('button', {
                className: 'btn-thinking-trace',
                attributes: { type: 'button' },
                text: 'Lihat Jejak Berpikir',
                events: {
                  click: () => openThinkingTraceModal(s, 'modul-1')
                }
              })
            ]
          })
        ]
      });
      tr.appendChild(tdLaps1);

      // Kolom 3: Latihan Praktik 2 - LAPS
      const tdLaps2 = createElement('td', {
        children: [
          createLapsStageChipsRow(s.laps.m2),
          createElement('div', {
            className: 'laps-trace-action-wrap',
            children: [
              createElement('button', {
                className: 'btn-thinking-trace',
                attributes: { type: 'button' },
                text: 'Lihat Jejak Berpikir',
                events: {
                  click: () => openThinkingTraceModal(s, 'modul-2')
                }
              })
            ]
          })
        ]
      });
      tr.appendChild(tdLaps2);

      // Kolom 4: Challenge CTF Akhir
      const isCtfCompleted = Boolean(s.ctf?.completed);
      const ctfWrong = Number(s.ctf?.wrongAttempts ?? s.ctf?.flagWrongAttempts ?? 0);
      const ctfAttempts = Number(s.ctf?.attempts ?? 0);

      let ctfBadgeClass = 'badge-neutral';
      let ctfText = 'BELUM MULAI';

      if (isCtfCompleted) {
        ctfBadgeClass = 'badge-success';
        ctfText = `TUNTAS (${ctfWrong}X SALAH)`;
      } else if (ctfWrong > 0 || ctfAttempts > 0) {
        ctfBadgeClass = 'badge-warning';
        ctfText = `SEDANG DIKERJAKAN (${ctfWrong}X SALAH)`;
      }

      const tdCtf = createElement('td', {
        children: [
          createElement('span', {
            className: `badge ${ctfBadgeClass}`,
            text: ctfText
          }),
          createElement('div', {
            className: 'laps-trace-action-wrap',
            children: [
              createElement('button', {
                className: 'btn-thinking-trace',
                attributes: { type: 'button' },
                text: 'Lihat Jejak Berpikir',
                events: {
                  click: () => openThinkingTraceModal(s, 'ctf-wireshark')
                }
              })
            ]
          })
        ]
      });
      tr.appendChild(tdCtf);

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

export default createAdminLapsLogPage;

