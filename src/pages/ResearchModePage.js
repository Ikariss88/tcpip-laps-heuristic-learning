/**
 * Admin / Guru - Menu: Log Pengawasan Integritas
 * Terintegrasi penuh dalam tata letak Sidebar Portal Admin.
 * - Fokus pada Pindah Tab (tab_switch) dan Salin / Klik Kanan (copy_attempt) — tanpa navigation_away.
 * - Kolom HALAMAN menampilkan label ringkas satu baris (Modul 1-3, Praktik 1-2, Tantangan CTF).
 * - Kolom KETERANGAN bersih tanpa kode teknis (window_blur) / (contextmenu) maupun angka sub-bab ganda.
 * - Dilengkapi tombol flat Unduh Log CSV pada Kartu Rekapitulasi & Modal Riwayat Siswa.
 */

import { createElement } from '../utils/dom.js';
import { getLocalCheatEvents, isAuditExemptUser } from '../utils/antiCheat.js';
import { api } from '../api/client.js';
import { showToast } from '../components/Toast.js';

const EVENT_TYPE_LABELS = {
  tab_switch: 'Pindah Tab / Jendela',
  copy_attempt: 'Salin / Klik Kanan / Inspeksi',
  paste_blocked: 'Blokir Tempel (Paste)',
  contextmenu_attempt: 'Blokir Klik Kanan'
};

function normalizeKelas(kelas) {
  const cleanKelas = String(kelas || '').trim();
  return cleanKelas && cleanKelas !== 'Kelas X' && !cleanKelas.includes('XI')
    ? cleanKelas
    : 'X TJKT 2';
}

function formatStudentDisplay(name, kelas, fallbackId) {
  const cleanName = String(name || '').trim() || (fallbackId ? `Siswa #${fallbackId}` : 'Siswa');
  return `${cleanName} (${normalizeKelas(kelas)})`;
}

function formatPageContextLabel(rawPath) {
  const p = String(rawPath || '').trim().toLowerCase();
  if (!p || p === '-') return '-';
  if (p.includes('/modul/modul-1')) return 'Modul 1';
  if (p.includes('/modul/modul-2')) return 'Modul 2';
  if (p.includes('/modul/modul-3')) return 'Modul 3';
  if (p.includes('/misi/modul-1') || p.includes('praktik/1') || p.includes('praktik-1')) return 'Praktik 1';
  if (p.includes('/misi/modul-2') || p.includes('praktik/2') || p.includes('praktik-2')) return 'Praktik 2';
  if (p.includes('/misi/ctf') || p.includes('/ctf')) return 'Tantangan CTF';
  return rawPath;
}

function sanitizeIntegrityDetails(text) {
  const raw = String(text || '').trim();
  if (!raw) return '-';
  return raw
    // Hilangkan angka ganda di dalam kurung siku keterangan, mis. "[Sub-bab 2: 2. Model TCP/IP...]" -> "[Sub-bab 2: Model TCP/IP...]"
    .replace(/(\[(?:Sub-bab|Tahap)\s+\d+\s*:\s*)\d+[\.\)]\s*/gi, '$1')
    // Ubah istilah teknis kode menjadi kalimat bahasa manusia yang bersih
    .replace(/Klik kanan\s*\(contextmenu\)\s*diblokir/gi, 'Percobaan klik kanan diblokir')
    .replace(/Meninggalkan tab\s*\((?:window_blur|visibilitychange)\)/gi, 'Meninggalkan tab pembelajaran')
    .replace(/Pintasan inspeksi\s*\([^)]+\)\s*diblokir/gi, 'Percobaan inspeksi elemen diblokir')
    .replace(/Tombol tangkapan layar\s*\(PrintScreen\)\s*terdeteksi/gi, 'Percobaan tangkapan layar terdeteksi')
    .replace(/\s*\((?:window_blur|visibilitychange|contextmenu|copy|cut|F12|Ctrl\+Shift\+I|printscreen)\)/gi, '')
    .trim();
}

function formatTimeId(ts) {
  if (!ts) return '-';
  try {
    return new Date(ts).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  } catch (e) {
    return String(ts);
  }
}

function escapeCsvCell(val) {
  const s = String(val ?? '')
    .replace(/\r?\n/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return `"${s.replace(/"/g, '""')}"`;
}

export function buildIntegrityCsvString(eventsList) {
  const cleanEvents = (eventsList || []).filter(
    (ev) => !isAuditExemptUser({ username: ev?.username, displayName: ev?.displayName, role: ev?.role })
  );
  const headers = [
    'No',
    'Waktu',
    'Username',
    'Nama_Siswa',
    'Kelas',
    'Jenis_Pelanggaran',
    'Kode_Kejadian',
    'Halaman_Sesi',
    'Keterangan_Detail'
  ];
  const rows = cleanEvents.map((ev, idx) => [
    idx + 1,
    formatTimeId(ev.timestamp),
    ev.username || (ev.userId ? `user_${ev.userId}` : '-'),
    ev.displayName || ev.username || `Siswa #${ev.userId || '-'}`,
    normalizeKelas(ev.kelas),
    EVENT_TYPE_LABELS[ev.eventType] || ev.eventType || '-',
    ev.eventType || '-',
    formatPageContextLabel(ev.pageContext),
    sanitizeIntegrityDetails(ev.details || EVENT_TYPE_LABELS[ev.eventType] || '-')
  ]);
  return '\uFEFFsep=;\r\n' + [headers, ...rows].map((r) => r.map(escapeCsvCell).join(';')).join('\r\n');
}

function downloadIntegrityCsv(eventsList, filenamePrefix = 'log_pengawasan_integritas') {
  const csvContent = buildIntegrityCsvString(eventsList);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${filenamePrefix}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function groupIntegrityLogsByStudent(events) {
  const groups = new Map();

  events.forEach((ev) => {
    const uid = Number(ev.userId || 0);
    const uname = String(ev.username || '').trim().toLowerCase();
    const key = uid > 0 ? `id:${uid}` : `name:${uname || String(ev.studentFormatted || '').toLowerCase()}`;

    if (!groups.has(key)) {
      groups.set(key, {
        key,
        userId: uid,
        username: ev.username || '',
        displayName: ev.displayName || `Siswa #${uid || '?'}`,
        kelas: normalizeKelas(ev.kelas),
        studentFormatted: ev.studentFormatted,
        tabSwitchCount: 0,
        copyAttemptCount: 0,
        pasteBlockedCount: 0,
        otherCount: 0,
        totalCount: 0,
        events: []
      });
    }

    const grp = groups.get(key);
    const etype = String(ev.eventType || '').toLowerCase();
    if (etype === 'tab_switch') {
      grp.tabSwitchCount += 1;
    } else if (etype === 'copy_attempt' || etype === 'contextmenu_attempt') {
      grp.copyAttemptCount += 1;
    } else if (etype === 'paste_blocked') {
      grp.pasteBlockedCount += 1;
    } else {
      grp.otherCount += 1;
    }

    grp.totalCount += 1;
    grp.events.push(ev);
  });

  const result = Array.from(groups.values());
  result.forEach((grp) => {
    grp.events.sort((a, b) => {
      const ta = new Date(a.timestamp || 0).getTime();
      const tb = new Date(b.timestamp || 0).getTime();
      if (Number.isFinite(ta) && Number.isFinite(tb) && ta !== tb) {
        return ta - tb;
      }
      return 0;
    });
  });

  result.sort((a, b) => {
    if (b.totalCount !== a.totalCount) return b.totalCount - a.totalCount;
    return String(a.displayName).localeCompare(String(b.displayName), 'id');
  });

  return result;
}

export function createResearchModePage() {
  const container = createElement('div', { className: 'admin-dashboard-page research-page page-container' });

  let serverCheatEvents = [];
  let studentsMapById = new Map();

  function openStudentIntegrityModal(studentGroup) {
    const existing = document.getElementById('admin-integrity-detail-modal');
    if (existing) existing.remove();

    const stripPills = [];
    if (studentGroup.pasteBlockedCount > 0) {
      stripPills.push(
        createElement('div', {
          className: 'sf-pill',
          children: [
            createElement('span', { text: 'Blokir Paste (paste_blocked):' }),
            createElement('strong', { text: `${studentGroup.pasteBlockedCount} Kejadian` })
          ]
        })
      );
    }
    if (studentGroup.otherCount > 0) {
      stripPills.push(
        createElement('div', {
          className: 'sf-pill',
          children: [
            createElement('span', { text: 'Lainnya:' }),
            createElement('strong', { text: `${studentGroup.otherCount} Kejadian` })
          ]
        })
      );
    }

    const overlay = createElement('div', {
      id: 'admin-integrity-detail-modal',
      className: 'confirm-modal-overlay score-detail-overlay',
      attributes: {
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': `Riwayat Pengawasan ${studentGroup.displayName}`
      }
    });

    const closeModal = () => {
      document.removeEventListener('keydown', onEscClose);
      overlay.remove();
    };

    const onEscClose = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    document.addEventListener('keydown', onEscClose);

    const subtitleParts = [`Kelas: ${studentGroup.kelas}`];
    if (studentGroup.username) {
      subtitleParts.unshift(`Username: ${studentGroup.username}`);
    }

    const safeFileSlug = String(studentGroup.username || studentGroup.displayName || 'siswa')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_');

    const modalCard = createElement('div', {
      className: 'score-detail-modal-card card',
      children: [
        createElement('div', {
          className: 'score-detail-modal-head',
          children: [
            createElement('div', {
              children: [
                createElement('span', { className: 'admin-portal-kicker', text: 'RIWAYAT PENGAWASAN INTEGRITAS SISWA' }),
                createElement('h2', { className: 'score-detail-modal-title', text: studentGroup.displayName }),
                createElement('p', {
                  className: 'text-muted',
                  style: { margin: '0.25rem 0 0 0', fontSize: '0.85rem' },
                  text: subtitleParts.join(' | ')
                })
              ]
            }),
            createElement('div', {
              style: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' },
              children: [
                createElement('button', {
                  id: 'btn-download-student-integrity-csv',
                  className: 'btn btn-outline btn-sm btn-flat-no-shadow',
                  attributes: { type: 'button' },
                  text: 'Unduh Log CSV',
                  events: {
                    click: () => {
                      downloadIntegrityCsv(studentGroup.events, `log_integritas_${safeFileSlug}`);
                      showToast({ type: 'success', message: `Log CSV milik ${studentGroup.displayName} berhasil diunduh.` });
                    }
                  }
                }),
                createElement('button', {
                  id: 'btn-close-integrity-modal',
                  className: 'btn btn-secondary btn-sm btn-flat-no-shadow',
                  attributes: { type: 'button' },
                  text: 'Tutup',
                  events: { click: closeModal }
                })
              ]
            })
          ]
        }),
        createElement('div', {
          className: 'score-detail-summary-grid',
          style: { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
          children: [
            createElement('div', {
              className: 'score-factor-box is-total',
              children: [
                createElement('span', { className: 'sf-label', text: 'TOTAL KEJADIAN' }),
                createElement('strong', { className: 'sf-val', text: `${studentGroup.totalCount} Kejadian` })
              ]
            }),
            createElement('div', {
              className: 'score-factor-box',
              children: [
                createElement('span', { className: 'sf-label', text: 'PINDAH TAB (TAB_SWITCH)' }),
                createElement('strong', { className: 'sf-val', text: `${studentGroup.tabSwitchCount} Kejadian` })
              ]
            }),
            createElement('div', {
              className: 'score-factor-box',
              children: [
                createElement('span', { className: 'sf-label', text: 'SALIN / KLIK KANAN (COPY_ATTEMPT)' }),
                createElement('strong', { className: 'sf-val', text: `${studentGroup.copyAttemptCount} Kejadian` })
              ]
            })
          ]
        }),
        ...(stripPills.length > 0
          ? [createElement('div', { className: 'score-factors-strip', children: stripPills })]
          : []),
        createElement('div', {
          className: 'score-modal-section-heading',
          text: `Daftar Kronologis Pelanggaran (${studentGroup.events.length} Kejadian)`
        }),
        createElement('div', {
          className: 'integrity-table-wrap',
          children: [
            createElement('table', {
              className: 'admin-data-table integrity-log-table',
              children: [
                createElement('thead', {
                  html: `
                    <tr>
                      <th style="width: 18%;">Waktu</th>
                      <th style="width: 24%;">Jenis Pelanggaran</th>
                      <th style="width: 16%;">Halaman</th>
                      <th style="width: 42%;">Keterangan Sub-bab/Tahap</th>
                    </tr>
                  `
                }),
                createElement('tbody', {
                  children: studentGroup.events.map((ev) =>
                    createElement('tr', {
                      children: [
                        createElement('td', {
                          className: 'font-mono',
                          style: { fontSize: '0.8rem' },
                          text: formatTimeId(ev.timestamp)
                        }),
                        createElement('td', {
                          children: [
                            createElement('div', {
                              style: { fontWeight: '600', fontSize: '0.84rem', marginBottom: '0.2rem' },
                              text: EVENT_TYPE_LABELS[ev.eventType] || ev.eventType
                            }),
                            createElement('code', { text: ev.eventType })
                          ]
                        }),
                        createElement('td', {
                          className: 'integrity-page-cell',
                          text: formatPageContextLabel(ev.pageContext)
                        }),
                        createElement('td', {
                          text: sanitizeIntegrityDetails(ev.details || EVENT_TYPE_LABELS[ev.eventType] || '-')
                        })
                      ]
                    })
                  )
                })
              ]
            })
          ]
        })
      ]
    });

    overlay.appendChild(modalCard);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });
    document.body.appendChild(overlay);
  }

  async function loadServerCheatLogs() {
    try {
      const res = await api.getStudents();
      if (res.success) {
        const map = new Map();
        (res.students || []).forEach((s) => {
          map.set(Number(s.id), {
            displayName: s.display_name || s.displayName || s.username,
            username: s.username,
            kelas: s.kelas || 'X TJKT 2'
          });
        });
        studentsMapById = map;
        if (Array.isArray(res.cheatEvents)) {
          serverCheatEvents = res.cheatEvents;
        }
        render();
      }
    } catch (e) {}
  }

  function render() {
    container.innerHTML = '';

    const localCheats = getLocalCheatEvents();
    const combinedCheats = serverCheatEvents.length > 0
      ? serverCheatEvents
          .map((r) => {
            const matchedStudent = studentsMapById.get(Number(r.user_id));
            const displayName = r.display_name || matchedStudent?.displayName || r.username || `Siswa #${r.user_id}`;
            const username = r.username || matchedStudent?.username || '';
            const kelas = normalizeKelas(r.kelas || matchedStudent?.kelas || 'X TJKT 2');
            return {
              timestamp: r.created_at || r.timestamp,
              userId: r.user_id,
              username,
              displayName,
              kelas,
              studentFormatted: formatStudentDisplay(displayName, kelas, r.user_id),
              eventType: r.event_type || r.eventType || 'tab_switch',
              pageContext: r.page_context || r.pageContext || '-',
              details: sanitizeIntegrityDetails(r.details || `Perpindahan tab ke-${r.tab_switch_count || 1}`),
              tabSwitchCount: r.tab_switch_count || r.tabSwitchCount || 1
            };
          })
          .filter((ev) => !isAuditExemptUser({ username: ev.username, displayName: ev.displayName }))
          .filter((ev) => String(ev.eventType || '').toLowerCase() !== 'navigation_away')
      : localCheats
          .filter((ev) => String(ev.eventType || '').toLowerCase() !== 'navigation_away')
          .map((ev) => ({
            ...ev,
            kelas: normalizeKelas(ev.kelas),
            studentFormatted: formatStudentDisplay(ev.displayName || ev.username, ev.kelas, ev.userId),
            details: sanitizeIntegrityDetails(ev.details)
          }))
          .reverse();

    const studentSummaries = groupIntegrityLogsByStudent(combinedCheats);

    // 1. Admin Page Hero Header
    const header = createElement('header', {
      className: 'admin-page-hero-header',
      children: [
        createElement('div', {
          className: 'admin-hero-text-col',
          children: [
            createElement('span', { className: 'admin-portal-kicker', text: 'PORTAL GURU & PENELITI' }),
            createElement('h1', { text: 'Log Pengawasan Integritas' }),
            createElement('p', {
              className: 'text-muted',
              text: 'Pemantauan integritas pengerjaan siswa (pindah tab serta blokir salin/klik kanan/inspeksi) beserta rekapitulasi riwayat per siswa Kelas X TJKT 2.'
            })
          ]
        })
      ]
    });
    container.appendChild(header);

    // 2. Kartu Log Pengawasan Integritas Akademik
    const cheatCard = createElement('div', {
      className: 'admin-table-card research-section card',
      style: { marginBottom: '1.5rem' },
      children: [
        createElement('div', {
          className: 'section-header-row',
          style: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            padding: '1.15rem 1.35rem',
            borderBottom: '1px solid var(--color-border)'
          },
          children: [
            createElement('h3', {
              text: `Log Pengawasan Integritas Akademik (${combinedCheats.length} Kejadian)`,
              style: { margin: 0, fontSize: '1.05rem' }
            }),
            createElement('span', {
              className: `badge ${combinedCheats.length === 0 ? 'badge-success' : 'badge-warning'}`,
              text: combinedCheats.length === 0 ? '0 Kejadian Tercatat' : `${combinedCheats.length} Catatan Pengawasan`
            })
          ]
        }),
        createElement('div', {
          className: 'integrity-table-wrap',
          children: [
            createElement('table', {
              className: 'admin-data-table integrity-log-table',
              children: [
                createElement('thead', {
                  html: `
                    <tr>
                      <th style="width: 16%;">Waktu</th>
                      <th style="width: 20%;">Siswa</th>
                      <th style="width: 17%;">Tipe Kejadian</th>
                      <th style="width: 14%;">Halaman</th>
                      <th style="width: 33%;">Keterangan</th>
                    </tr>
                  `
                }),
                createElement('tbody', {
                  children: combinedCheats.length === 0
                    ? [
                        createElement('tr', {
                          html: '<td colspan="5" style="text-align:center; padding:1.5rem; color: var(--color-text-muted);">Belum ada catatan perpindahan tab maupun percobaan salin/klik kanan.</td>'
                        })
                      ]
                    : combinedCheats.slice(0, 50).map((ev) =>
                        createElement('tr', {
                          children: [
                            createElement('td', {
                              className: 'font-mono',
                              style: { fontSize: '0.82rem' },
                              text: formatTimeId(ev.timestamp)
                            }),
                            createElement('td', {
                              style: { fontWeight: '600' },
                              text: ev.studentFormatted
                            }),
                            createElement('td', {
                              children: [
                                createElement('code', {
                                  text: ev.eventType,
                                  attributes: { title: EVENT_TYPE_LABELS[ev.eventType] || ev.eventType }
                                })
                              ]
                            }),
                            createElement('td', {
                              className: 'integrity-page-cell',
                              text: formatPageContextLabel(ev.pageContext)
                            }),
                            createElement('td', {
                              text: sanitizeIntegrityDetails(ev.details || EVENT_TYPE_LABELS[ev.eventType] || '-')
                            })
                          ]
                        })
                      )
                })
              ]
            })
          ]
        })
      ]
    });
    container.appendChild(cheatCard);

    // 3. Kartu Rekapitulasi Pengawasan per Siswa
    const recapCard = createElement('div', {
      className: 'admin-table-card research-section card',
      attributes: { id: 'card-recap-pengawasan-siswa' },
      children: [
        createElement('div', {
          className: 'section-header-row',
          style: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            padding: '1.15rem 1.35rem',
            borderBottom: '1px solid var(--color-border)'
          },
          children: [
            createElement('h3', {
              text: 'Rekapitulasi Pengawasan per Siswa',
              style: { margin: 0, fontSize: '1.05rem' }
            }),
            createElement('div', {
              style: { display: 'flex', gap: '0.55rem', alignItems: 'center', flexWrap: 'wrap' },
              children: [
                createElement('button', {
                  id: 'btn-download-integrity-csv',
                  className: 'btn btn-outline btn-sm btn-flat-no-shadow',
                  attributes: { type: 'button' },
                  text: 'Unduh Log CSV',
                  events: {
                    click: () => {
                      downloadIntegrityCsv(combinedCheats, 'log_pengawasan_integritas_kelas');
                      showToast({ type: 'success', message: 'Log pengawasan integritas CSV berhasil diunduh.' });
                    }
                  }
                }),
                createElement('span', {
                  className: `badge ${studentSummaries.length === 0 ? 'badge-success' : 'badge-warning'}`,
                  text: `${studentSummaries.length} Siswa Tercatat`
                })
              ]
            })
          ]
        }),
        createElement('div', {
          className: 'integrity-table-wrap',
          children: [
            createElement('table', {
              className: 'admin-data-table integrity-log-table',
              attributes: { id: 'table-recap-pengawasan-siswa' },
              children: [
                createElement('thead', {
                  html: `
                    <tr>
                      <th style="width: 26%;">Siswa</th>
                      <th style="width: 20%;" class="text-center">Pindah Tab (tab_switch)</th>
                      <th style="width: 26%;" class="text-center">Salin / Klik Kanan (copy_attempt)</th>
                      <th style="width: 14%;" class="text-center">Total Kejadian</th>
                      <th style="width: 14%;" class="text-center">Aksi</th>
                    </tr>
                  `
                }),
                createElement('tbody', {
                  children: studentSummaries.length === 0
                    ? [
                        createElement('tr', {
                          html: '<td colspan="5" style="text-align:center; padding:1.5rem; color: var(--color-text-muted);">Belum ada data pengawasan yang perlu direkapitulasi per siswa.</td>'
                        })
                      ]
                    : studentSummaries.map((grp) =>
                        createElement('tr', {
                          children: [
                            createElement('td', {
                              style: { fontWeight: '600' },
                              text: grp.studentFormatted
                            }),
                            createElement('td', {
                              className: 'text-center font-mono',
                              text: String(grp.tabSwitchCount)
                            }),
                            createElement('td', {
                              className: 'text-center font-mono',
                              text: String(grp.copyAttemptCount)
                            }),
                            createElement('td', {
                              className: 'text-center font-mono',
                              style: { fontWeight: '700' },
                              text: String(grp.totalCount)
                            }),
                            createElement('td', {
                              className: 'text-center',
                              children: [
                                createElement('button', {
                                  className: 'btn btn-sm btn-secondary btn-flat-no-shadow btn-lihat-detail-siswa',
                                  attributes: {
                                    type: 'button',
                                    'data-student-key': grp.key
                                  },
                                  text: 'Lihat Detail',
                                  events: {
                                    click: () => openStudentIntegrityModal(grp)
                                  }
                                })
                              ]
                            })
                          ]
                        })
                      )
                })
              ]
            })
          ]
        })
      ]
    });
    container.appendChild(recapCard);
  }

  render();
  loadServerCheatLogs();
  return container;
}

export default createResearchModePage;
