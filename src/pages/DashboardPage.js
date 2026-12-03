/**
 * Student Dashboard Page : Kelas X (TCP/IP, Internet Protocol, & Pengenalan Wireshark)
 * Layout Terpusat 1 Kolom (Centered Hub):
 * 1. Sapaan "Halo, [Nama Siswa]!" & Subtitle
 * 2. Progress Bar Persentase Tunggal (Kuis Modul 1-3 + Tantangan CTF)
 * 3. 3 Langkah Panduan Belajar Terarah
 * 4. 3 Kartu Modul Pembelajaran dengan Sistem Gembok Berurutan (Modul 1 -> Modul 2 -> Modul 3)
 * 5. Kartu Tantangan CTF Akhir (Terbuka Setelah Menyelesaikan Ketiga Modul)
 */

import { createElement } from '../utils/dom.js';
import { api } from '../api/client.js';
import { router } from '../app/router.js';
import { sessionState } from '../main.js';
import { MODULES_DATA } from '../data/modulesData.js';
import {
  isModuleFullyCompleted,
  getModuleSectionState,
  isCtfCompleted,
  isPreviewUnlockAllUser
} from '../utils/studentProgressHelper.js';

export function createDashboardPage() {
  const container = createElement('div', { className: 'dashboard-centered page-container' });

  async function loadAndRender() {
    container.innerHTML = '<div class="loading-state">Memuat ruang belajar...</div>';

    // Fetch API progress
    const res = await api.getProgress();
    const progressData = res.success && res.modules ? res.modules : {};
    const ctfProgress = res.success && res.ctf ? res.ctf : [];

    const user = sessionState.user || {
      displayName: 'Siswa',
      kelas: 'Kelas X'
    };

    // Sequential Check for 3 Modules
    const m1State = getModuleSectionState('modul-1');
    const m2State = getModuleSectionState('modul-2');
    const m3State = getModuleSectionState('modul-3');

    const m1Done = await isModuleFullyCompleted('modul-1');
    const m2Done = await isModuleFullyCompleted('modul-2');
    const m3Done = (await isModuleFullyCompleted('modul-3')) || Boolean(progressData['modul-3']?.completed);

    const isUnlockAllMode = isPreviewUnlockAllUser(user);
    const allThreeModulesDone = m1Done && m2Done && m3Done;
    const ctfAccessible = allThreeModulesDone || isUnlockAllMode;
    const ctfSolved = isCtfCompleted() || Boolean((ctfProgress || []).find(c => c.ctfId === 'ctf-wireshark' && c.completed));

    // Calculate overall completion percentage:
    // Modul 1 (4 bagian + 1 praktik = 5) + Modul 2 (4 bagian + 1 praktik = 5) + Modul 3 (4 bagian = 4) + 1 Tantangan CTF = 15 items
    const m1SectionsDone = Math.min(4, (m1State.completedSections || []).length);
    const m1PracticeDone = m1State.missionCompleted ? 1 : 0;
    const m2SectionsDone = Math.min(4, (m2State.completedSections || []).length);
    const m2PracticeDone = m2State.missionCompleted ? 1 : 0;
    const m3SectionsDone = m3Done ? 4 : Math.min(4, (m3State.completedSections || []).length);
    const ctfDoneCount = ctfSolved ? 1 : 0;

    const totalItems = 15;
    const completedItems = m1SectionsDone + m1PracticeDone + m2SectionsDone + m2PracticeDone + m3SectionsDone + ctfDoneCount;
    const overallPercent = Math.min(100, Math.round((completedItems / totalItems) * 100));

    const m1InProgress = !m1Done && Boolean(
      m1SectionsDone > 0 ||
      (progressData['modul-1'] && progressData['modul-1'].progressPercent > 0)
    );

    const m2InProgress = !m2Done && m1Done && Boolean(
      m2SectionsDone > 0 ||
      (progressData['modul-2'] && progressData['modul-2'].progressPercent > 0)
    );

    const m3InProgress = !m3Done && m2Done && Boolean(
      m3SectionsDone > 0 ||
      (progressData['modul-3'] && progressData['modul-3'].progressPercent > 0)
    );

    container.innerHTML = '';

    // -------------------------------------------------------------
    // 1. HERO GREETING & SIMPLE PERCENTAGE PROGRESS BAR
    // -------------------------------------------------------------
    const welcomeSection = createElement('section', {
      className: 'student-hero-banner card',
      children: [
        createElement('div', {
          className: 'student-hero-copy',
          children: [
            createElement('span', {
              className: 'student-hero-eyebrow',
              text: 'MEDIA PEMBELAJARAN JARINGAN KOMPUTER • SMK KELAS X TJKT 2'
            }),
            createElement('h1', {
              className: 'student-greeting-title',
              text: `Halo, ${user.displayName || 'Siswa'}!`
            }),
            createElement('p', {
              className: 'student-greeting-desc text-muted',
              text: allThreeModulesDone && ctfSolved
                ? 'Luar biasa! Kamu sudah menyelesaikan seluruh 3 modul pembelajaran beserta Tantangan CTF Analisis Paket Wireshark. Kamu tetap dapat membuka kembali materi kapan saja untuk belajar mandiri.'
                : 'Selamat datang di ruang belajar Jaringan Dasar Kelas X TJKT 2. Pelajari 3 modul berurutan di bawah ini hingga tuntas untuk membuka Tantangan CTF Analisis Paket Jaringan menggunakan Wireshark.'
            })
          ]
        }),

        // Status Progres Belajar Sederhana & Persenan Bersih
        createElement('div', {
          className: 'student-progress-wrapper',
          children: [
            createElement('div', {
              className: 'student-progress-header',
              children: [
                createElement('div', {
                  className: 'student-progress-title-wrap',
                  children: [
                    createElement('span', {
                      className: 'student-progress-status',
                      text: 'Progres Belajar'
                    })
                  ]
                }),
                createElement('span', {
                  className: 'student-progress-pct',
                  text: `${overallPercent}%`
                })
              ]
            }),
            createElement('div', {
              className: 'student-progress-track',
              children: [
                createElement('div', {
                  className: 'student-progress-fill',
                  style: { width: `${overallPercent}%` }
                })
              ]
            })
          ]
        })
      ]
    });

    // -------------------------------------------------------------
    // 2. DAFTAR 3 KARTU MODUL PEMBELAJARAN (BERURUTAN)
    // -------------------------------------------------------------
    const modulesSection = createElement('section', {
      className: 'student-modules-section',
      children: [
        createElement('div', {
          className: 'modules-section-header',
          children: [
            createElement('h2', { className: 'section-heading', text: 'Modul Pembelajaran' }),
            createElement('p', {
              className: 'section-subheading text-muted',
              text: 'Pelajari ketiga modul secara berurutan mulai dari Modul 1 hingga Modul 3. Tantangan CTF akan terbuka otomatis setelah seluruh 3 modul selesai dipelajari.'
            })
          ]
        }),

        createElement('div', {
          className: 'modules-grid modules-grid-three',
          children: MODULES_DATA.map((mod) => {
            const isMod1 = mod.slug === 'modul-1';
            const isMod2 = mod.slug === 'modul-2';
            const isDone = isMod1 ? m1Done : (isMod2 ? m2Done : m3Done);
            const isLocked = isUnlockAllMode ? false : (isMod1 ? false : (isMod2 ? !m1Done : !m2Done));
            const inProgress = isMod1 ? m1InProgress : (isMod2 ? m2InProgress : m3InProgress);

            const modState = isMod1 ? m1State : (isMod2 ? m2State : m3State);
            const allSectionsDone = [0, 1, 2, 3].every(idx => (modState.completedSections || []).includes(idx));
            const needsPractice = (isMod1 || isMod2) && allSectionsDone && !modState.missionCompleted;

            let badgeText = 'Siap Dipelajari';
            let badgeClass = 'badge-primary';
            let btnText = 'Mulai Belajar Materi';
            let btnAction = () => router.navigate(`/modul/${mod.slug}`);

            if (isDone) {
              badgeText = '✓ Selesai';
              badgeClass = 'badge-success';
              btnText = 'Buka Kembali Materi';
              btnAction = () => router.navigate(`/modul/${mod.slug}`);
            } else if (needsPractice) {
              badgeText = 'Praktik Tersedia';
              badgeClass = 'badge-warning';
              btnText = `Mulai Latihan Praktik ${mod.sortOrder}`;
              btnAction = () => router.navigate(`/misi/${mod.slug}`);
            } else if (isLocked) {
              badgeText = '🔒 Terkunci';
              badgeClass = 'badge-neutral';
              btnText = isMod2 ? 'Selesaikan Modul 1' : 'Selesaikan Modul 2';
            } else if (inProgress) {
              badgeText = 'Sedang Dipelajari';
              badgeClass = 'badge-warning';
              btnText = 'Lanjutkan Belajar';
              btnAction = () => router.navigate(`/modul/${mod.slug}`);
            }

            return createElement('article', {
              className: `module-card card ${isDone ? 'card-completed' : ''} ${isLocked ? 'card-locked' : ''}`,
              attributes: {
                style: !isLocked ? 'cursor: pointer;' : ''
              },
              events: {
                click: (e) => {
                  if (isLocked) return;
                  if (e.target.closest('button')) return;
                  btnAction();
                }
              },
              children: [
                createElement('div', {
                  className: 'module-card-top',
                  children: [
                    createElement('span', {
                      className: 'module-number',
                      text: `Modul ${mod.sortOrder}`
                    }),
                    createElement('span', {
                      className: `badge ${badgeClass}`,
                      text: badgeText
                    })
                  ]
                }),

                createElement('h3', { className: 'module-title', text: mod.title }),
                createElement('p', { className: 'module-subtitle text-muted', text: mod.subtitle }),

                createElement('div', {
                  className: 'module-sections-preview',
                  children: [
                    createElement('div', {
                      className: 'module-sections-preview-label',
                      text: 'Pokok Bahasan:'
                    }),
                    createElement('ul', {
                      className: 'module-sections-preview-list',
                      children: (mod.sectionsSummary || mod.content.map(c => c.title)).map((secTitle) =>
                        createElement('li', { text: secTitle })
                      )
                    })
                  ]
                }),

                createElement('button', {
                  className: `btn ${isDone ? 'btn-secondary' : (isLocked ? 'btn-secondary btn-locked-cta' : 'btn-primary')} btn-block btn-flat-no-shadow`,
                  attributes: {
                    type: 'button',
                    disabled: isLocked
                  },
                  text: btnText,
                  events: {
                    click: () => {
                      if (!isLocked) {
                        btnAction();
                      }
                    }
                  }
                })
              ].filter(Boolean)
            });
          })
        })
      ]
    });

    // -------------------------------------------------------------
    // 4. KARTU TANTANGAN CTF AKHIR (TERBUKA SETELAH SELESAI 3 MODUL)
    // -------------------------------------------------------------
    const ctfCard = createElement('section', {
      className: `module-mission-cta-banner card ${ctfAccessible ? 'is-active-cta' : 'is-disabled-cta'}`,
      style: { marginTop: '1.75rem' },
      innerHTML: `
        <div class="mission-cta-content">
          <div class="mission-cta-badge">
            ${ctfSolved ? '✓ TANTANGAN CTF SELESAI' : (ctfAccessible ? 'TANTANGAN CTF TERBUKA • SIAP DIKERJAKAN' : '🔒 TERBUKA SETELAH MENYELESAIKAN 3 MODUL')}
          </div>
          <h2 class="mission-cta-title">Challenge 1: Follow the Leader (Wireshark CTF)</h2>
          <p class="mission-cta-desc">
            ${ctfAccessible
              ? 'Analisis berkas rekaman paket FollowTheLeader.pcap menggunakan Wireshark untuk mengidentifikasi protokol pengiriman dan menemukan Flag rahasia.'
              : 'Selesaikan terlebih dahulu seluruh materi dan kuis pada Modul 1, Modul 2, dan Modul 3 di atas untuk membuka Tantangan CTF Analisis Paket Jaringan ini.'
            }
          </p>
        </div>
        <div class="mission-cta-action">
          <button type="button" id="btn-dashboard-ctf" class="btn ${ctfAccessible ? 'btn-primary btn-lg' : 'btn-secondary'} btn-block btn-flat-no-shadow" ${!ctfAccessible ? 'disabled' : ''}>
            ${ctfSolved ? 'Buka Kembali Tantangan CTF' : (ctfAccessible ? 'Mulai Tantangan CTF' : '🔒 Selesaikan 3 Modul Terlebih Dahulu')}
          </button>
        </div>
      `
    });

    const ctfBtn = ctfCard.querySelector('#btn-dashboard-ctf');
    if (ctfBtn && ctfAccessible) {
      ctfBtn.addEventListener('click', () => {
        router.navigate('/misi/ctf-wireshark');
      });
    }

    container.appendChild(welcomeSection);
    container.appendChild(modulesSection);
    container.appendChild(ctfCard);
  }

  loadAndRender();
  return container;
}

export default createDashboardPage;
