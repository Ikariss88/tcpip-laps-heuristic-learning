/**
 * Module Learning Page : Kelas X (TCP/IP & Internet Protocol)
 * Fitur:
 * 1. Tombol Navigasi "← Kembali ke Beranda" di bagian atas.
 * 2. 4 Sub-bab Materi Bergambar dengan Sistem Gembok Berurutan (Sequential Locking).
 * 3. Badge Status Header Tiap Bagian: "✓ Selesai", "Sedang Dipelajari", atau "🔒 Terkunci".
 * 4. Soal Pemahaman Dilebur Langsung di Bawah Tiap Bagian (tanpa radio circle ganda).
 * 5. Komponen Interaktif Tertanam Khusus:
 *    - Modul 1: Simulator Enkapsulasi/Dekapsulasi & TCP Three-Way Handshake
 *    - Modul 2: Visualizer 4 Oktet IPv4 & Kalkulator Usable Host (2^n - 2)
 * 6. CTA Misi LAPS-Heuristik Terarah setelah seluruh 4 bagian selesai.
 */

import { createElement } from '../utils/dom.js';
import { router } from '../app/router.js';
import { api } from '../api/client.js';
import { MODULES_DATA } from '../data/modulesData.js';
import {
  getModuleSectionState,
  markSectionCompleted,
  markModuleStarted,
  isModuleLocked,
  isPracticeCompleted,
  isCtfCompleted,
  isHandshakeChallengeSolved,
  getHandshakeChallengeAnswer,
  isHostDrillSolved,
  getHostDrillAnswer,
  isPreviewUnlockAllUser
} from '../utils/studentProgressHelper.js';
import { recordQuizQuestionAttempt } from '../utils/researchAnalyticsHelper.js';
import {
  getPersonalizedModuleQuizQuestion,
  getPersonalizedSectionQuizQuestions
} from '../utils/questionVariantsHelper.js';
import { attachPageAntiCheatGuard } from '../utils/antiCheat.js';
import { recordModuleDrillMetric, flushActiveTimeSession } from '../utils/activeTimeTracker.js';
import { getStudentScoreSnapshot, showXpRewardModal } from '../components/XpRewardModal.js';

// Interactive Components
import { createEncapsulationWidget } from '../components/interactive/EncapsulationWidget.js';
import { createHandshakeWidget } from '../components/interactive/HandshakeWidget.js';
import { createIpv4ConverterWidget } from '../components/interactive/Ipv4ConverterWidget.js';
import { createHostCalculatorWidget } from '../components/interactive/HostCalculatorWidget.js';

export function createModulePage(params) {
  const container = createElement('div', { className: 'module-page-container page-container' });
  const moduleSlug = params?.id || 'modul-1';
  const moduleData = MODULES_DATA.find(m => m.slug === moduleSlug) || MODULES_DATA[0];

  // Pasang pelindung pengawasan integritas (blur shield, blokir copy/F12, debounce 3 detik pindah tab)
  let openSectionIndex = -1;   // semua sub-bab tertutup (collapsed) saat baru dibuka atau kembali ke modul
  attachPageAntiCheatGuard(container, {
    pageContext: `/modul/${moduleSlug}`,
    pageLabel: `Modul ${moduleData.sortOrder}: ${moduleData.title}`,
    blockSelection: true,
    monitorTabSwitch: true,
    isPracticeOrCtf: false,
    showWatermark: false,
    getActiveContextLabel: () => {
      if (openSectionIndex >= 0 && moduleData.content[openSectionIndex]) {
        const cleanTitle = String(moduleData.content[openSectionIndex].title || '').replace(/^\d+[\.\)]\s*/, '');
        return `Sub-bab ${openSectionIndex + 1}: ${cleanTitle}`;
      }
      return 'Ringkasan Modul';
    }
  });

  // Ringkasan Cepat "Intinya?" per Sub-bab untuk mengatasi kejenuhan teks statis (60,5% kuesioner siswa)
  const SECTION_TLDR_MAP = {
    'sec-1-1': 'TCP/IP adalah "bahasa persatuan" jaringan dunia: IP bertugas memberi alamat & rute paket, sedangkan TCP menjamin data tiba utuh dan berurutan di berbagai merek perangkat.',
    'sec-1-2': 'Model OSI membagi jaringan menjadi 7 lapisan konseptual (Physical s/d Application) untuk memudahkan troubleshooting, sedangkan Model TCP/IP meringkasnya menjadi 4 lapisan praktis.',
    'sec-1-3': 'Enkapsulasi (Pengirim) membungkus Data ➔ Segment (TCP) ➔ Packet (IP) ➔ Frame (MAC+FCS) ➔ Bits. Dekapsulasi (Penerima) membuka bungkus tersebut dari Bits kembali menjadi Data utuh.',
    'sec-1-4': 'Sebelum kirim data web, TCP melakukan jabat tangan 3 langkah (SYN ➔ SYN-ACK ➔ ACK). Setiap konfirmasi Ack selalu menambahkan +1 pada nilai Seq lawan bicara (Ack = Seq + 1).',
    'sec-2-1': 'IPv4 Header berukuran minimal 20 byte adalah "resi pengiriman" paket. Kolom terpenting untuk analisis jaringan adalah Source IP (pengirim), Destination IP (tujuan), dan TTL (batas lompatan router).',
    'sec-2-2': 'Alamat IPv4 (32-bit = 4 oktet) terbagi atas Network ID (nama kelompok jaringan) dan Host ID (nomor perangkat) yang dibatasi oleh Subnet Mask (255 = Network, 0 = Host).',
    'sec-2-3': 'Kelas IPv4 dilihat dari oktet pertama: Kelas A (1–126, /8), Kelas B (128–191, /16), Kelas C (192–223, /24). Rumus jumlah komputer yang boleh dipasang IP adalah 2ⁿ - 2.',
    'sec-2-4': 'IP Privat (RFC 1918: 10.x.x.x, 172.16–31.x.x, 192.168.x.x) dipakai gratis di dalam LAN lokal, lalu diterjemahkan oleh fitur NAT pada Router menjadi IP Global/Publik saat mengakses internet.',
    'sec-3-1': 'Network Forensics adalah kegiatan menangkap dan menganalisis paket jaringan (file .pcap) menggunakan Wireshark untuk melihat bukti nyata komunikasi maupun mencari penyebab gangguan jaringan.',
    'sec-3-2': 'Layar Wireshark punya 3 panel: (1) Packet List di atas (tabel daftar paket), (2) Packet Details di tengah (rincian header L1–L7), dan (3) Packet Bytes di bawah (isi teks ASCII/Hex).',
    'sec-3-3': 'Ketik Display Filter dengan huruf kecil (seperti http, tcp, atau ip.addr == 10.0.2.5) lalu tekan Enter untuk menyaring ribuan paket secara cepat.',
    'sec-3-4': 'Fitur Follow TCP Stream menyatukan potongan paket menjadi teks percakapan utuh: warna Merah adalah Request dari Client, dan warna Biru adalah Response HTML/Flag dari Server.'
  };

  // Mapping question indices per section
  // Modul 1 & 2 each have 4 sections and 10 quiz questions
  const sectionQuestionsMap = [
    [1, 2],       // Bagian 1: Soal ID 1, 2
    [3, 4, 5],    // Bagian 2: Soal ID 3, 4, 5
    [6, 7, 8],    // Bagian 3: Soal ID 6, 7, 8
    [9, 10]       // Bagian 4: Soal ID 9, 10
  ];

  // State
  const pendingAnswers = {}; // { questionId: chosenIndex }
  const submittedAnswers = {}; // { questionId: { chosenIndex: number, isCorrect: boolean } }
  let completedSet = new Set();
  let handshakeSolved = isHandshakeChallengeSolved();
  let handshakeWidgetInstance = null;
  let hostDrillSolved = isHostDrillSolved();
  let hostCalcWidgetInstance = null;

  async function checkPrerequisites() {
    const locked = await isModuleLocked(moduleSlug);
    if (locked) {
      const prereqText = moduleSlug === 'modul-3'
        ? 'Kamu harus menyelesaikan seluruh materi pada Modul 1 dan Modul 2: Internet Protocol (IP) terlebih dahulu sebelum dapat membuka materi ini.'
        : 'Kamu harus menyelesaikan seluruh materi pada Modul 1: Prinsip Dasar TCP/IP terlebih dahulu sebelum dapat membuka materi ini.';
      container.innerHTML = `
        <div class="alert alert-warning card" style="max-width: 650px; margin: 3rem auto; text-align: center;">
          <h3>Modul Masih Terkunci</h3>
          <p>${prereqText}</p>
          <div style="margin-top: 1.5rem;">
            <button class="btn btn-primary btn-flat-no-shadow" id="btn-back-hub">Kembali ke Beranda Belajar</button>
          </div>
        </div>
      `;
      container.querySelector('#btn-back-hub')?.addEventListener('click', () => router.navigate('/dashboard'));
      return false;
    }
    return true;
  }

  async function init() {
    const ok = await checkPrerequisites();
    if (ok) {
      // Hidrasi durasi aktif, status sub-bab, & status uji pemahaman langsung dari MySQL sebelum render
      await api.getProgress({ replaceLocalCache: true }).catch(() => {});
      handshakeSolved = isHandshakeChallengeSolved();
      hostDrillSolved = isHostDrillSolved();
      handshakeWidgetInstance = null;
      hostCalcWidgetInstance = null;
      // Mark module as started/visited by student
      markModuleStarted(moduleSlug);

      // Selalu mulai dengan semua 4 sub-bab dalam kondisi tertutup (collapsed)
      // agar siswa melihat ringkasan topik saat pertama dibuka maupun saat kembali ke modul.
      openSectionIndex = -1;
      render();
    }
  }

  function render() {
    container.innerHTML = '';
    const state = getModuleSectionState(moduleSlug);
    const isUnlockAllMode = isPreviewUnlockAllUser();
    completedSet = new Set(state.completedSections || []);

    // -------------------------------------------------------------
    // 1. TOP BREADCRUMB / BACK NAVIGATION
    // -------------------------------------------------------------
    const topNav = createElement('div', {
      className: 'module-top-nav',
      children: [
        createElement('button', {
          className: 'btn btn-outline btn-sm nav-back-bold btn-flat-no-shadow',
          attributes: { type: 'button' },
          text: 'Kembali ke Beranda',
          events: {
            click: () => router.navigate('/dashboard')
          }
        })
      ]
    });

    // -------------------------------------------------------------
    // 2. HEADER & LEARNING OBJECTIVES
    // -------------------------------------------------------------
    const headerBlock = createElement('header', {
      className: 'module-header',
      children: [
        createElement('h1', { className: 'module-main-title', text: moduleData.title }),
        createElement('p', { className: 'module-lead-subtitle', text: moduleData.subtitle }),
        createElement('div', {
          className: 'objectives-card card',
          children: [
            createElement('h3', { className: 'objectives-heading', text: 'Tujuan Pembelajaran' }),
            createElement('ul', {
              className: 'objectives-list',
              children: moduleData.objectives.map(obj => createElement('li', { text: obj }))
            })
          ]
        })
      ]
    });

    // -------------------------------------------------------------
    // 3. SECTIONS ACCORDION (SEQUENTIALLY LOCKED)
    // -------------------------------------------------------------
    const sectionsContainer = createElement('div', { className: 'module-content-body' });

    moduleData.content.forEach((sec, sIdx) => {
      const requiresHandshakeChallenge = moduleSlug === 'modul-1' && sIdx === 3;
      if (requiresHandshakeChallenge && isHandshakeChallengeSolved()) {
        handshakeSolved = true;
      }
      const isHandshakeRequirementMet = !requiresHandshakeChallenge || isUnlockAllMode || handshakeSolved;

      const requiresHostDrillChallenge = moduleSlug === 'modul-2' && sIdx === 2;
      if (requiresHostDrillChallenge && isHostDrillSolved()) {
        hostDrillSolved = true;
      }
      const isHostDrillRequirementMet = !requiresHostDrillChallenge || isUnlockAllMode || hostDrillSolved;

      const allSectionSpecialRequirementsMet = isHandshakeRequirementMet && isHostDrillRequirementMet;
      let isCompleted = completedSet.has(sIdx) && allSectionSpecialRequirementsMet;
      // Section 0 is always unlocked. Section N is unlocked if Section N-1 is completed (or preview user Tzuii).
      const isUnlocked = isUnlockAllMode || sIdx === 0 || completedSet.has(sIdx - 1);
      const isOpen = openSectionIndex === sIdx && isUnlocked;

      const qIds = sectionQuestionsMap[sIdx] || [];
      const rawSectionQuestions = moduleData.quiz.filter(q => qIds.includes(q.id));
      const sectionQuestions = getPersonalizedSectionQuizQuestions(moduleSlug, sIdx, rawSectionQuestions);
      const allQuestionsPassed = isUnlocked && sectionQuestions.every(q => submittedAnswers[q.id]?.isCorrect || isCompleted);

      // Mark section completed BEFORE building header badge so the pill updates to "✓ Selesai" immediately
      if (allQuestionsPassed && allSectionSpecialRequirementsMet && !isCompleted) {
        const beforeSnap = getStudentScoreSnapshot();
        const nextSectionsCount = new Set([...completedSet, sIdx]).size;
        const allFourNowDone = [0, 1, 2, 3].every(idx => idx === sIdx || completedSet.has(idx));

        // Flush & kunci durasi aktif lebih dahulu sebelum update progress agar detik terakhir tidak hilang
        recordModuleDrillMetric(moduleSlug, {
          sectionsDone: nextSectionsCount,
          drillSolved: moduleSlug === 'modul-3' && allFourNowDone,
          lock: allFourNowDone
        });

        markSectionCompleted(moduleSlug, sIdx);
        completedSet.add(sIdx);
        isCompleted = true;

        const afterSnap = getStudentScoreSnapshot();
        const sessionKey = moduleSlug.replace('-', '');
        const modSession = afterSnap.sessions?.[sessionKey];
        const gainedXp = Math.max(15, afterSnap.totalXp - beforeSnap.totalXp);

        const toastDesc = allFourNowDone
          ? (modSession?.speedBonusXp > 0
            ? `Modul ${moduleData.sortOrder} tuntas dengan bonus ketepatan & kecepatan.`
            : `Modul ${moduleData.sortOrder} tuntas.`)
          : `Sub-bab ${sIdx + 1} selesai.`;

        queueMicrotask(() => {
          showXpRewardModal({
            categoryBadge: allFourNowDone ? 'MODUL TUNTAS' : 'CAPAIAN SUB-BAB',
            subtitle: toastDesc,
            gainedXp,
            totalXp: afterSnap.totalXp
          });
        });
      }

      // Section Badge
      let badgeClass = 'badge-neutral';
      let badgeText = 'Terkunci';
      if (isCompleted) {
        badgeClass = 'badge-success';
        badgeText = '✓ Selesai';
      } else if (isUnlocked) {
        badgeClass = 'badge-primary';
        badgeText = 'Sedang Dipelajari';
      }

      // Section Header Toggle
      const seqNumber = `${sIdx + 1}`;
      const headerToggle = createElement('div', {
        className: `section-header-toggle ${!isUnlocked ? 'is-locked-header' : ''}`,
        attributes: {
          role: 'button',
          tabindex: isUnlocked ? '0' : '-1',
          'aria-expanded': isOpen ? 'true' : 'false'
        },
        children: [
          createElement('div', {
            className: 'section-title-wrap',
            children: [
              createElement('span', { className: 'section-seq-badge', text: seqNumber }),
              createElement('h2', { className: 'section-title', text: sec.title.replace(/^\d+[\.\)]\s*/, '') })
            ]
          }),
          createElement('div', {
            className: 'section-header-right flex items-center gap-3',
            children: [
              createElement('span', { className: `badge ${badgeClass} section-status-pill`, text: badgeText }),
              createElement('span', {
                className: 'section-toggle-arrow',
                attributes: { 'aria-label': isOpen ? 'Tutup Materi' : 'Buka Materi' },
                text: !isUnlocked ? '🔒' : (isOpen ? '▲' : '▼')
              })
            ]
          })
        ],
        events: {
          click: () => {
            if (!isUnlocked) {
              return;
            }
            openSectionIndex = isOpen ? -1 : sIdx;
            render();
          }
        }
      });

      // Section Body Children
      const secBodyChildren = [];

      if (isUnlocked) {
        // A0. Kartu Ringkasan Cepat "Intinya?" (Mengatasi kejenuhan teks panjang statis)
        const tldrText = SECTION_TLDR_MAP[sec.sectionId];
        if (tldrText) {
          secBodyChildren.push(
            createElement('div', {
              className: 'section-tldr-card',
              innerHTML: `
                <div class="tldr-text-col">
                  <p>${tldrText}</p>
                </div>
              `
            })
          );
        }

        // A. Reading Markdown Content with Section Context
        secBodyChildren.push(
          createElement('div', {
            className: 'section-text',
            innerHTML: formatMarkdown(sec.body, sec)
          })
        );

        // B. Embedded Interactive Component (Specific to this section)
        if (moduleSlug === 'modul-1') {
          if (sIdx === 2) {
            // Bagian 3: Enkapsulasi dan dekapsulasi
            secBodyChildren.push(createEncapsulationWidget());
          } else if (sIdx === 3) {
            // Bagian 4: TCP Three-Way Handshake
            if (isHandshakeChallengeSolved()) {
              handshakeSolved = true;
            }
            if (!handshakeWidgetInstance) {
              handshakeWidgetInstance = createHandshakeWidget({
                initialSolved: handshakeSolved,
                initialAnswer: handshakeSolved ? getHandshakeChallengeAnswer() : '',
                onSolved: () => {
                  handshakeSolved = true;
                  render();
                }
              });
            }
            secBodyChildren.push(handshakeWidgetInstance);
          }
        } else if (moduleSlug === 'modul-2') {
          if (sIdx === 1) {
            // Bagian 2: Alamat IP: Network ID dan Host ID
            secBodyChildren.push(createIpv4ConverterWidget());
          } else if (sIdx === 2) {
            // Bagian 3: Kelas alamat IP dan rentangnya (Kalkulator Usable Host)
            if (isHostDrillSolved()) {
              hostDrillSolved = true;
            }
            if (!hostCalcWidgetInstance) {
              hostCalcWidgetInstance = createHostCalculatorWidget({
                initialSolved: hostDrillSolved,
                initialAnswer: hostDrillSolved ? getHostDrillAnswer() : '',
                onSolved: () => {
                  hostDrillSolved = true;
                  render();
                }
              });
            }
            secBodyChildren.push(hostCalcWidgetInstance);
          }
        }

        // C. Embedded Quiz Questions for this Section (Submit-based check)
        // If section is already completed from earlier, ensure submitted status is set
        if (isCompleted) {
          sectionQuestions.forEach(q => {
            if (!submittedAnswers[q.id]) {
              submittedAnswers[q.id] = { chosenIndex: q.correctIndex, isCorrect: true };
            }
          });
        }

        const questionsBox = createElement('div', {
          className: 'section-quiz-box card',
          children: [
            createElement('div', {
              className: 'section-quiz-header',
              innerHTML: `
                <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
                  <h4 class="quiz-title" style="margin: 0;">Uji Pemahaman Materi</h4>
                </div>
              `
            }),
            createElement('div', {
              className: 'section-questions-list',
              children: sectionQuestions.map((q) => createEmbeddedQuestion(q, sIdx))
            })
          ]
        });

        secBodyChildren.push(questionsBox);

        // D. Next Step Button / Unlock Notice
        if (requiresHandshakeChallenge && !isHandshakeRequirementMet) {
          secBodyChildren.push(createElement('div', {
            className: 'alert alert-warning section-requirement-notice',
            style: { marginTop: '1rem' },
            innerHTML: allQuestionsPassed
              ? '<strong>Satu Langkah Lagi:</strong> Seluruh soal Uji Pemahaman Materi sudah benar. Selesaikan terlebih dahulu <strong>Uji Pemahaman Rumus +1 Handshake</strong> pada simulator di atas untuk mendapatkan poin XP dan menuntaskan Bagian 4.'
              : '<strong>Wajib Diisi:</strong> Selesaikan <strong>Uji Pemahaman Rumus +1 Handshake</strong> pada simulator di atas serta jawab benar seluruh soal Uji Pemahaman Materi untuk mendapatkan poin XP dan menuntaskan Bagian 4.'
          }));
        }

        if (requiresHostDrillChallenge && !isHostDrillRequirementMet) {
          secBodyChildren.push(createElement('div', {
            className: 'alert alert-warning section-requirement-notice',
            style: { marginTop: '1rem' },
            innerHTML: allQuestionsPassed
              ? '<strong>Satu Langkah Lagi:</strong> Seluruh soal Uji Pemahaman Materi sudah benar. Selesaikan terlebih dahulu <strong>Uji Pemahaman Rumus 2ⁿ - 2</strong> pada kalkulator di atas untuk mendapatkan poin XP dan melanjutkan ke Bagian 4.'
              : '<strong>Wajib Diisi:</strong> Selesaikan <strong>Uji Pemahaman Rumus 2ⁿ - 2</strong> pada kalkulator di atas serta jawab benar seluruh soal Uji Pemahaman Materi untuk mendapatkan poin XP dan melanjutkan ke Bagian 4.'
          }));
        }

        if (allQuestionsPassed && allSectionSpecialRequirementsMet) {

          if (sIdx < 3) {
            const nextBtn = createElement('div', {
              className: 'section-next-footer',
              children: [
                createElement('button', {
                  className: 'btn btn-primary btn-md',
                  attributes: { type: 'button' },
                  text: `Lanjut ke Bagian ${sIdx + 2}`,
                  events: {
                    click: () => {
                      openSectionIndex = sIdx + 1;
                      render();
                      setTimeout(() => {
                        const nextEl = container.querySelectorAll('.collapsible-topic-card')[sIdx + 1];
                        if (nextEl) nextEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }, 100);
                    }
                  }
                })
              ]
            });
            secBodyChildren.push(nextBtn);
          } else if (sIdx === 3) {
            const isPracticeDone = isPracticeCompleted(moduleSlug);
            let nextTargetUrl = '';
            let nextTargetLabel = '';

            if (moduleSlug === 'modul-1') {
              if (isPracticeDone) {
                nextTargetUrl = '/modul/modul-2';
                nextTargetLabel = 'Lanjut ke Internet Protocol';
              } else {
                nextTargetUrl = '/misi/modul-1';
                nextTargetLabel = 'Lanjut ke Latihan Praktik';
              }
            } else if (moduleSlug === 'modul-2') {
              if (isPracticeDone) {
                nextTargetUrl = '/modul/modul-3';
                nextTargetLabel = 'Lanjut ke Pengenalan Wireshark';
              } else {
                nextTargetUrl = '/misi/modul-2';
                nextTargetLabel = 'Lanjut ke Latihan Praktik';
              }
            } else {
              nextTargetUrl = '/misi/ctf-wireshark';
              nextTargetLabel = 'Mulai Tantangan CTF';
            }

            const finishBtn = createElement('div', {
              className: 'section-next-footer',
              children: [
                createElement('button', {
                  className: 'btn btn-primary btn-md',
                  attributes: { type: 'button' },
                  text: nextTargetLabel,
                  events: {
                    click: () => {
                      router.navigate(nextTargetUrl);
                    }
                  }
                })
              ]
            });
            secBodyChildren.push(finishBtn);
          }
        }
      }

      // Section Card Container
      const secBody = createElement('div', {
        className: 'section-body-collapsible',
        style: { display: isOpen ? 'block' : 'none' },
        children: secBodyChildren
      });

      const secCard = createElement('section', {
        className: `content-section card collapsible-topic-card ${isOpen ? 'section-open' : ''} ${!isUnlocked ? 'section-locked' : ''}`,
        children: [headerToggle, secBody]
      });

      sectionsContainer.appendChild(secCard);
    });

    // -------------------------------------------------------------
    // 3.4. KOTAK JEMBATAN KONSEPTUAL ("KONEKSI KE TANTANGAN AKHIR (CTF)")
    //      Diletakkan tepat di bawah Section 5 pada seluruh modul agar urutan 1-2-3-4-5 utuh.
    // -------------------------------------------------------------
    const isModul1HandshakePending = moduleSlug === 'modul-1' && !isUnlockAllMode && !isHandshakeChallengeSolved();
    const isModul2HostDrillPending = moduleSlug === 'modul-2' && !isUnlockAllMode && !isHostDrillSolved();
    const allFourSectionsFinished = [0, 1, 2, 3].every(idx => completedSet.has(idx)) && !isModul1HandshakePending && !isModul2HostDrillPending;
    const isPracticeDone = isPracticeCompleted(moduleSlug);

    const buildBridgeBox = () => createElement('section', {
      className: 'wireshark-mission-bridge-card card',
      innerHTML: moduleSlug === 'modul-1'
        ? `
          <div class="bridge-card-header">
            <span class="badge badge-neutral bridge-neutral-badge">KONEKSI KE TANTANGAN AKHIR (CTF)</span>
            <h3 class="bridge-card-title">Bagaimana Materi TCP/IP Ini Berguna di Tantangan CTF?</h3>
          </div>
          <p class="bridge-card-desc">
            Konsep protokol TCP/IP yang baru kamu pelajari pada Modul 1 akan menjadi bekal utama saat kamu menganalisis lalu lintas jaringan nyata di Tantangan CTF nanti:
          </p>
          <div class="bridge-points-grid">
            <div class="bridge-point-item">
              <strong>1. Memverifikasi Pembukaan Koneksi (Three-Way Handshake)</strong>
              <p>Saat memeriksa rekaman paket jaringan, kamu perlu mengenali rangkaian paket jabat tangan TCP untuk memastikan jalur komunikasi antara Client dan Server berhasil terbentuk.</p>
            </div>
            <div class="bridge-point-item">
              <strong>2. Menelusuri Pertukaran Data Aplikasi</strong>
              <p>Setelah jalur koneksi terbentuk, pemahaman konsep enkapsulasi membantumu membedakan paket kontrol koneksi dengan paket data aplikasi yang menyimpan informasi penting.</p>
            </div>
          </div>
        `
        : moduleSlug === 'modul-2'
          ? `
            <div class="bridge-card-header">
              <span class="badge badge-neutral bridge-neutral-badge">KONEKSI KE TANTANGAN AKHIR (CTF)</span>
              <h3 class="bridge-card-title">Bagaimana Pengalamatan IPv4 Ini Berguna di Tantangan CTF?</h3>
            </div>
            <p class="bridge-card-desc">
              Konsep IPv4 Header, kelas alamat IP, dan jaringan privat yang baru kamu pelajari pada Modul 2 akan menjadi bekal utama saat mengidentifikasi perangkat pada lalu lintas jaringan di Tantangan CTF nanti:
            </p>
            <div class="bridge-points-grid">
              <div class="bridge-point-item">
                <strong>1. Mengenali Jenis &amp; Kelas Alamat IP</strong>
                <p>Saat menelaah rekaman paket jaringan, pemahaman kelas IPv4 dan alamat IP privat membantumu membedakan perangkat internal yang saling berkomunikasi.</p>
              </div>
              <div class="bridge-point-item">
                <strong>2. Melacak Arah Sumber dan Tujuan Paket</strong>
                <p>Dengan membaca Source IP dan Destination IP pada header IPv4, kamu dapat menentukan perangkat mana yang mengirim permintaan dan mana yang memberikan balasan.</p>
              </div>
            </div>
          `
          : `
            <div class="bridge-card-header">
              <span class="badge badge-neutral bridge-neutral-badge">KONEKSI KE TANTANGAN AKHIR (CTF)</span>
              <h3 class="bridge-card-title">Bagaimana Fitur Wireshark Ini Berguna di Tantangan CTF?</h3>
            </div>
            <p class="bridge-card-desc">
              Seluruh pemahaman tentang tiga panel antarmuka Wireshark, Display Filter, dan Follow TCP Stream pada Modul 3 siap kamu praktikkan secara langsung pada Tantangan CTF:
            </p>
            <div class="bridge-points-grid">
              <div class="bridge-point-item">
                <strong>1. Menyaring Lalu Lintas dengan Display Filter</strong>
                <p>Gunakan perintah penyaringan protokol maupun alamat IP untuk mempersempit daftar paket agar fokus pada komunikasi yang relevan.</p>
              </div>
              <div class="bridge-point-item">
                <strong>2. Merangkai Aliran Percakapan Paket</strong>
                <p>Gunakan fitur pelacakan aliran TCP dan pemeriksaan muatan data paket untuk membaca isi komunikasi secara utuh dan menemukan bukti investigasi.</p>
              </div>
            </div>
          `
    });

    // -------------------------------------------------------------
    // 3.5. CARD ITEM 5: LATIHAN PRAKTIK (LAPS-HEURISTIK) KHUSUS MODUL 1 & 2
    // -------------------------------------------------------------

    if (moduleSlug === 'modul-1' || moduleSlug === 'modul-2') {
      const caseStudy = moduleData?.lapsCaseStudy;
      const isPracticeReady = (allFourSectionsFinished || isUnlockAllMode) && !isPracticeDone;
      const isPracticeLocked = isUnlockAllMode ? false : !allFourSectionsFinished;

      let statusDesc = 'Selesaikan seluruh 4 bagian materi dan kuis pemahaman di atas untuk membuka Latihan Praktik ini.';
      let rightChildren = [];

      if (isPracticeLocked) {
        statusDesc = 'Selesaikan seluruh 4 bagian materi dan kuis pemahaman di atas untuk membuka Latihan Praktik ini.';
        rightChildren = [
          createElement('span', { className: 'badge badge-neutral section-status-pill', text: 'Terkunci' }),
          createElement('span', {
            className: 'section-toggle-arrow',
            attributes: { 'aria-label': 'Terkunci' },
            text: '🔒'
          })
        ];
      } else if (isPracticeReady) {
        statusDesc = `Seluruh 4 bagian materi telah tuntas! Kerjakan studi kasus aliran paket .pcap interaktif dengan metode 4 tahapan LAPS-Heuristik untuk membuka materi berikutnya.`;
        rightChildren = [
          createElement('span', { className: 'badge badge-primary section-status-pill', text: 'Praktik Tersedia' }),
          createElement('button', {
            className: 'btn btn-primary btn-sm practice-cta-pill-btn btn-flat-no-shadow',
            attributes: { type: 'button' },
            text: 'Mulai Latihan',
            events: {
              click: (e) => {
                e.stopPropagation();
                router.navigate(`/misi/${moduleSlug}`);
              }
            }
          })
        ];
      } else if (isPracticeDone) {
        statusDesc = 'Seluruh tahapan latihan praktik telah tuntas. Kamu dapat membuka kembali kapan saja untuk meninjau aliran paket .pcap dan 4 tahap analisis LAPS-Heuristik.';
        rightChildren = [
          createElement('span', { className: 'badge badge-success section-status-pill', text: '✓ Selesai' }),
          createElement('button', {
            className: 'btn btn-secondary btn-sm practice-cta-pill-btn btn-flat-no-shadow',
            attributes: { type: 'button' },
            text: 'Buka Latihan',
            events: {
              click: (e) => {
                e.stopPropagation();
                router.navigate(`/misi/${moduleSlug}`);
              }
            }
          })
        ];
      }

      const practiceCard = createElement('section', {
        className: `content-section card collapsible-topic-card practice-topic-card ${isPracticeDone ? 'practice-completed' : (isPracticeReady ? 'practice-ready' : 'section-locked')}`,
        children: [
          createElement('div', {
            className: `section-header-toggle practice-header-toggle ${isPracticeLocked ? 'is-locked-header' : ''}`,
            attributes: {
              role: 'button',
              tabindex: isPracticeLocked ? '-1' : '0',
              'aria-label': `Latihan Praktik Modul ${moduleData.sortOrder}`
            },
            events: {
              click: () => {
                if (!isPracticeLocked) {
                  router.navigate(`/misi/${moduleSlug}`);
                }
              }
            },
            children: [
              createElement('div', {
                className: 'section-title-wrap',
                children: [
                  createElement('span', {
                    className: `section-seq-badge ${isPracticeDone ? 'seq-badge-done' : ''}`,
                    text: '5'
                  }),
                  createElement('div', {
                    className: 'practice-title-group',
                    children: [
                      createElement('h2', {
                        className: 'section-title',
                        text: `Latihan Praktik: ${caseStudy?.title || 'Investigasi Wireshark'}`
                      }),
                      createElement('p', {
                        className: 'practice-topic-desc text-muted',
                        text: statusDesc
                      })
                    ]
                  })
                ]
              }),
              createElement('div', {
                className: 'section-header-right flex items-center gap-3',
                children: rightChildren
              })
            ]
          })
        ]
      });

      sectionsContainer.appendChild(practiceCard);
      if (allFourSectionsFinished || isUnlockAllMode) {
        sectionsContainer.appendChild(buildBridgeBox());
      }
    }

    // -------------------------------------------------------------
    // 3.6. CARD ITEM 5: CHALLENGE 1 FOLLOW THE LEADER (WIRESHARK CTF) KHUSUS MODUL 3
    //      Hanya muncul real-time setelah Modul 1 (+Praktik 1), Modul 2 (+Praktik 2), dan Modul 3 (4/4 sub-bab) tuntas
    // -------------------------------------------------------------
    if (moduleSlug === 'modul-3') {
      const m1Completed = getModuleSectionState('modul-1').completed;
      const m2Completed = getModuleSectionState('modul-2').completed;
      const allCtfPrerequisitesMet = isUnlockAllMode || (allFourSectionsFinished && m1Completed && m2Completed);

      if (allCtfPrerequisitesMet) {
        const isCtfDone = isCtfCompleted();
        const ctfDesc = isCtfDone
          ? 'Seluruh tahapan Challenge CTF telah tuntas. Kamu dapat membuka kembali kapan saja untuk meninjau hasil analisis berkas FollowTheLeader.pcap dan 4 tahapan LAPS-Heuristik.'
          : 'Seluruh modul dan 4 bagian materi telah tuntas! Analisis berkas tangkapan paket FollowTheLeader.pcap menggunakan simulator Wireshark dan metode 4 tahapan LAPS-Heuristik untuk menemukan Flag.';

        const ctfRightChildren = isCtfDone
          ? [
            createElement('span', { className: 'badge badge-success section-status-pill', text: 'SELESAI' }),
            createElement('button', {
              className: 'btn btn-secondary btn-sm practice-cta-pill-btn btn-flat-no-shadow',
              attributes: { type: 'button' },
              text: 'Lihat Hasil CTF',
              events: {
                click: (e) => {
                  e.stopPropagation();
                  router.navigate('/misi/ctf-wireshark');
                }
              }
            })
          ]
          : [
            createElement('span', { className: 'badge badge-primary section-status-pill', text: 'CTF TERSEDIA' }),
            createElement('button', {
              className: 'btn btn-primary btn-sm practice-cta-pill-btn btn-flat-no-shadow',
              attributes: { type: 'button' },
              text: 'Mulai Tantangan',
              events: {
                click: (e) => {
                  e.stopPropagation();
                  router.navigate('/misi/ctf-wireshark');
                }
              }
            })
          ];

        const ctfCard = createElement('section', {
          className: `content-section card collapsible-topic-card practice-topic-card ctf-section-card ${isCtfDone ? 'practice-completed' : 'practice-ready'}`,
          children: [
            createElement('div', {
              className: 'section-header-toggle practice-header-toggle',
              attributes: {
                role: 'button',
                tabindex: '0',
                'aria-label': 'Challenge 1: Follow the Leader (Wireshark CTF)'
              },
              events: {
                click: () => router.navigate('/misi/ctf-wireshark')
              },
              children: [
                createElement('div', {
                  className: 'section-title-wrap',
                  children: [
                    createElement('span', {
                      className: `section-seq-badge ${isCtfDone ? 'seq-badge-done' : ''}`,
                      text: '5'
                    }),
                    createElement('div', {
                      className: 'practice-title-group',
                      children: [
                        createElement('h2', {
                          className: 'section-title',
                          text: 'Challenge 1: Follow the Leader (Wireshark CTF)'
                        }),
                        createElement('p', {
                          className: 'practice-topic-desc text-muted',
                          text: ctfDesc
                        })
                      ]
                    })
                  ]
                }),
                createElement('div', {
                  className: 'section-header-right flex items-center gap-3',
                  children: ctfRightChildren
                })
              ]
            })
          ]
        });

        sectionsContainer.appendChild(ctfCard);
        sectionsContainer.appendChild(buildBridgeBox());
      }
    }

    container.appendChild(topNav);
    container.appendChild(headerBlock);
    container.appendChild(sectionsContainer);

    // -------------------------------------------------------------
    // 4. CTA TAHAP BERIKUTNYA (Hanya ditampilkan setelah Latihan Praktik selesai pada Modul 1 & 2)
    // -------------------------------------------------------------
    const hasPractice = moduleSlug === 'modul-1' || moduleSlug === 'modul-2';
    const shouldShowNextBanner = hasPractice && allFourSectionsFinished && isPracticeDone;

    if (shouldShowNextBanner) {
      let nextModuleTitle = '';
      let nextModuleDesc = '';
      let nextCtaBtnLabel = '';
      let nextCtaUrl = '';

      if (moduleSlug === 'modul-1') {
        nextModuleTitle = 'Internet Protocol (IP)';
        nextModuleDesc = 'Kamu telah menyelesaikan materi Prinsip Dasar TCP/IP beserta latihan praktiknya. Sekarang lanjutkan ke materi Internet Protocol untuk mempelajari struktur IP Header dan pengalamatan IPv4!';
        nextCtaBtnLabel = 'Lanjut ke Internet Protocol';
        nextCtaUrl = '/modul/modul-2';
      } else if (moduleSlug === 'modul-2') {
        nextModuleTitle = 'Pengenalan Wireshark';
        nextModuleDesc = 'Kamu telah menyelesaikan materi Internet Protocol (IP) beserta latihan praktiknya. Sekarang lanjutkan ke Pengenalan Wireshark untuk mempelajari analisis lalu lintas paket data menggunakan Wireshark!';
        nextCtaBtnLabel = 'Lanjut ke Pengenalan Wireshark';
        nextCtaUrl = '/modul/modul-3';
      } else {
        nextModuleTitle = 'Tantangan CTF: Follow the Leader';
        nextModuleDesc = 'Selamat! Kamu telah menyelesaikan seluruh 3 modul pembelajaran. Sekarang saatnya menguji keahlian analisis paket jaringanmu menggunakan Wireshark pada Tantangan CTF!';
        nextCtaBtnLabel = 'Mulai Tantangan CTF';
        nextCtaUrl = '/misi/ctf-wireshark';
      }

      const missionCtaCard = createElement('div', {
        className: 'module-mission-cta-banner card is-active-cta',
        innerHTML: `
          <div class="mission-cta-content">
            <div class="mission-cta-badge">TAHAP BERIKUTNYA SIAP DIKERJAKAN</div>
            <h2 class="mission-cta-title">${nextModuleTitle}</h2>
            <p class="mission-cta-desc">${nextModuleDesc}</p>
          </div>
          <div class="mission-cta-action">
            <button type="button" id="btn-goto-mission" class="btn btn-primary btn-lg btn-block">
              ${nextCtaBtnLabel}
            </button>
          </div>
        `
      });

      const missionBtn = missionCtaCard.querySelector('#btn-goto-mission');
      if (missionBtn) {
        missionBtn.addEventListener('click', () => {
          router.navigate(nextCtaUrl);
        });
      }

      container.appendChild(missionCtaCard);
    }
    setupImageZoom();
  }

  // Create embedded question element with Submit Workflow
  function createEmbeddedQuestion(q, sIdx) {
    const isCompleted = completedSet.has(sIdx);
    const sub = submittedAnswers[q.id];
    const isSolved = sub?.isCorrect || isCompleted;
    const hasFailed = sub && !sub.isCorrect;
    const currentChosen = pendingAnswers[q.id] !== undefined ? pendingAnswers[q.id] : sub?.chosenIndex;

    const qCard = createElement('div', {
      className: `question-card embedded-q-card ${isSolved ? 'q-solved' : ''}`,
      children: [
        createElement('div', {
          className: 'question-title-row',
          children: [
            createElement('h4', { className: 'question-text', text: q.question })
          ]
        }),

        // Modern Pill Options without native radio circle
        createElement('div', {
          className: 'options-list',
          children: q.options.map((opt, optIdx) => {
            const letter = ['A', 'B', 'C', 'D'][optIdx];
            const isPendingPick = currentChosen === optIdx;
            const isThisCorrect = isSolved && optIdx === q.correctIndex;
            const isThisIncorrect = hasFailed && sub?.chosenIndex === optIdx;

            let optionClass = 'option-item';
            if (isThisCorrect) {
              optionClass += ' option-correct selected';
            } else if (isThisIncorrect) {
              optionClass += ' option-incorrect selected';
            } else if (isPendingPick) {
              optionClass += ' selected';
            }

            return createElement('button', {
              className: optionClass,
              attributes: {
                type: 'button',
                disabled: isSolved ? 'disabled' : null
              },
              children: [
                createElement('span', { className: 'option-letter', text: letter }),
                createElement('span', {
                  className: 'option-text',
                  text: opt,
                  style: { textAlign: 'left', marginLeft: '12px', flex: '1' }
                })
              ],
              events: {
                click: () => {
                  if (isSolved) return;
                  pendingAnswers[q.id] = optIdx;
                  // Reset failure state immediately upon selecting another option
                  if (submittedAnswers[q.id] && !submittedAnswers[q.id].isCorrect) {
                    delete submittedAnswers[q.id];
                  }
                  render();
                }
              }
            });
          })
        }),

        // Submit Action Row (If not yet solved)
        !isSolved
          ? createElement('div', {
            className: 'question-action-row',
            children: [
              createElement('button', {
                className: 'btn btn-primary btn-sm btn-submit-answer',
                attributes: {
                  type: 'button',
                  disabled: pendingAnswers[q.id] === undefined ? 'disabled' : null
                },
                text: hasFailed ? 'Periksa Jawaban Lagi' : 'Periksa Jawaban',
                events: {
                  click: () => {
                    if (pendingAnswers[q.id] === undefined) return;
                    const chosen = pendingAnswers[q.id];
                    const correct = chosen === q.correctIndex;
                    recordQuizQuestionAttempt(moduleSlug, sIdx, q.id, correct);
                    if (!correct) {
                      recordModuleDrillMetric(moduleSlug, { wrongDelta: 0, sectionIndex: sIdx, sectionWrongDelta: 1 });
                    } else {
                      flushActiveTimeSession();
                    }
                    submittedAnswers[q.id] = { chosenIndex: chosen, isCorrect: correct };
                    render();
                  }
                }
              })
            ]
          })
          : null,

        // Explanation / Feedback Box
        sub
          ? createElement('div', {
            className: `explanation-box ${sub.isCorrect ? 'explanation-correct' : 'explanation-retry'}`,
            innerHTML: sub.isCorrect
              ? `<strong>✓ Jawaban Benar!</strong> ${escapeHtml(q.explanation)}`
              : `<strong>Jawaban belum tepat.</strong> Silakan baca kembali ringkasan materi di atas, pilih jawaban lain, lalu klik <em>"Periksa Jawaban Lagi"</em>.`
          })
          : null
      ].filter(Boolean)
    });

    return qCard;
  }

  // Image Zoom Lightbox Modal (Click anywhere to close, No X button)
  let zoomDelegationBound = false;
  function setupImageZoom() {
    if (zoomDelegationBound) return;
    zoomDelegationBound = true;

    container.addEventListener('click', (e) => {
      // If clicked inside a diagram figure
      const figure = e.target.closest('.content-diagram-figure, .content-figure');
      if (figure) {
        // If clicked on an external source link, do not zoom
        if (e.target.closest('a')) return;

        const img = figure.querySelector('img');
        if (img && img.src) {
          e.preventDefault();
          openZoomModal(img.src, img.alt);
        }
      }
    });
  }

  function openZoomModal(src, alt) {
    let escHandler = null;
    const closeModal = () => {
      if (escHandler) window.removeEventListener('keydown', escHandler);
      modal.remove();
    };

    const modal = createElement('div', {
      className: 'modal-backdrop-zoom',
      attributes: {
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': 'Tampilan Perbesaran Gambar'
      },
      children: [
        createElement('div', {
          className: 'modal-zoom-content',
          children: [
            createElement('button', {
              className: 'modal-zoom-close-btn',
              attributes: {
                type: 'button',
                'aria-label': 'Tutup modal gambar'
              },
              text: '✕',
              events: {
                click: (e) => {
                  e.stopPropagation();
                  closeModal();
                }
              }
            }),
            createElement('img', {
              className: 'modal-zoom-img',
              attributes: { src, alt: alt || 'Perbesaran Diagram Jaringan' }
            }),
            alt ? createElement('div', { className: 'modal-zoom-caption', text: alt }) : null
          ].filter(Boolean),
          events: {
            click: (e) => {
              e.stopPropagation();
            }
          }
        })
      ],
      events: {
        click: () => closeModal()
      }
    });

    escHandler = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', escHandler);

    document.body.appendChild(modal);
  }

  init();
  return container;
}

// Simple Markdown Formatter with Section Context
function formatMarkdown(text, sec = null) {
  if (!text) return '';
  return text
    .replace(/^### (.*$)/gim, '<h3 class="content-h3">$1</h3>')
    .replace(/^## (.*$)/gim, '<h2 class="content-h2">$1</h2>')
    .replace(/==([^=]+)==/g, '<mark class="highlight-text">$1</mark>')
    .replace(/\*\*\*([^\n]+?)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*([^\n]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^\n]+?)\*/g, '<em>$1</em>')
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (match, altText, imgSrc) => {
      const parts = altText.split('|').map(s => s.trim());
      const cleanAlt = (parts[0] || '').replace(/\s*\(Sumber:[^)]+\)/gi, '').trim();
      const rawSource = parts[1] || (sec?.imageSourceLabel ? `Sumber: ${sec.imageSourceLabel}` : '');
      const sourceUrl = parts[2] || sec?.imageSourceUrl || '';

      let formattedSource = '';
      if (rawSource) {
        let clean = rawSource.replace(/^Sumber\s*:\s*/i, '').trim().replace(/\.+$/, '');
        if (clean.includes(' – ') || clean.includes(' - ')) {
          formattedSource = `Sumber: ${clean}`;
        } else {
          const colonMatch = clean.match(/^([^:]+):\s*(.+)$/);
          if (colonMatch) {
            const platform = colonMatch[1].trim();
            let title = colonMatch[2].trim();
            if (title.includes('(') || title.includes(')')) {
              clean = `${platform} – ${title}`;
            } else if (!title.startsWith('(') || !title.endsWith(')')) {
              clean = `${platform} (${title})`;
            } else {
              clean = `${platform} ${title}`;
            }
          }
          formattedSource = `Sumber: ${clean}`;
        }
      }
      if (formattedSource) {
        formattedSource = formattedSource.replace(/\.+$/, '').trim();
      }

      const captionHtml = (cleanAlt || sourceUrl)
        ? `
          <div class="content-diagram-caption">
            <span class="caption-desc-text">${escapeHtml(cleanAlt)}</span>
            ${sourceUrl ? `<span class="caption-source-sep">•</span><a href="${escapeHtml(sourceUrl)}" class="caption-source-link" target="_blank" rel="noopener noreferrer">${escapeHtml(formattedSource || 'Sumber Referensi')}</a>` : ''}
          </div>
        `
        : '';

      return `
        <figure class="content-figure content-diagram-figure" title="Klik diagram untuk memperbesar">
          <img src="${imgSrc}" alt="${escapeHtml(cleanAlt)}" class="content-img content-diagram-img zoomable-img" loading="lazy" />
          ${captionHtml}
        </figure>
      `.trim();
    })
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/^> (.*$)/gim, '<blockquote class="content-quote">$1</blockquote>')
    .replace(/^[-*]\s+/gm, '')
    .replace(/\n\n+/g, '</p><p>')
    .replace(/^(?!<h[23]|<figure|<blockquote|<\/?div|<table|<ul|<ol|<p>)(.*)$/gim, '<p>$1</p>')
    .replace(/<p>\s*(<\/?div[^>]*>)/gi, '$1')
    .replace(/(<\/?div[^>]*>)\s*<\/p>/gi, '$1')
    .replace(/<\/code>\s+([.,;:!?)])/g, '</code>$1')
    .replace(/([(\[])\s+<code>/g, '$1<code>')
    .replace(/<p>\s*<\/p>/g, '');
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export default createModulePage;
