/**
 * Onboarding Page & Floating Modal — Panduan Awal Pemula (4 Langkah)
 * Mendukung 2 Jalur Akses:
 * 1. First-Time Onboarding otomatis saat login pertama (onboarding_completed = 0)
 * 2. Modal Mengambang permanen dari tombol Panduan Pemula di Header Atas
 */

import { createElement } from '../utils/dom.js';
import { store } from '../app/state.js';
import { router } from '../app/router.js';
import { api } from '../api/client.js';
import { sessionState } from '../main.js';
import { logEvent } from '../modules/analytics/eventLogger.js';

const TOUR_STEPS = [
  {
    tabLabel: '1. Peta Web & Aturan',
    badge: 'GAMBARAN UMUM WEB & MODUL',
    title: 'Peta Alur Belajar & Aturan Media',
    items: [
      {
        num: '1',
        heading: 'Alur 3 Modul & 2 Latihan Praktik',
        desc: 'Pelajari Modul 1 (TCP/IP), Modul 2 (IPv4), dan Modul 3 (Wireshark) secara berurutan beserta Latihan Praktik di akhir Modul 1 dan 2. Kamu bebas kembali membuka materi atau tombol Referensi Materi kapan saja tanpa kehilangan progres.'
      },
      {
        num: '2',
        heading: 'Tantangan Akhir: Wireshark CTF (Follow the Leader)',
        desc: 'Setelah seluruh modul dan latihan praktik tuntas, tantangan akhir Capture The Flag terbuka otomatis untuk menguji kemampuan analisismu pada rekaman paket jaringan nyata.'
      },
      {
        num: '3',
        heading: 'Sistem Perolehan Poin XP',
        desc: 'Setiap sub-bab, latihan praktik, dan tahap CTF yang diselesaikan akan memunculkan notifikasi perolehan XP di pojok kanan atas berdasarkan ketuntasan, akurasi jawaban, dan strategi analisis.'
      },
      {
        num: '4',
        heading: 'Aturan Fokus & Integritas Belajar',
        desc: 'Cukup buka media ini pada satu tab browser. Hindari berpindah tab ke luar atau menyalin teks saat belajar dan mengerjakan latihan karena aktivitas tersebut tercatat otomatis oleh sistem pengawasan.'
      }
    ]
  },
  {
    tabLabel: '2. 4 Simulator Visual',
    badge: '4 WIDGET SIMULATOR INTERAKTIF',
    title: 'Cara Memakai 4 Simulator Visual',
    items: [
      {
        num: '1',
        heading: 'Simulator 1-Frame Enkapsulasi & Dekapsulasi (Modul 1)',
        desc: 'Klik tombol Putar Otomatis atau Langkah Selanjutnya (1–9) untuk mengamati pembungkusan header di pengirim, transmisi sinyal biner, hingga pembukaan header di penerima.'
      },
      {
        num: '2',
        heading: 'Simulator TCP Three-Way Handshake (Modul 1)',
        desc: 'Klik tombol Langkah Selanjutnya (1–3) untuk mempraktikkan proses pembukaan koneksi TCP (SYN, SYN-ACK, ACK) dan uji pemahamanmu terhadap aturan konfirmasi nomor urut.'
      },
      {
        num: '3',
        heading: 'Visualizer 4 Oktet Biner IPv4 32-Bit (Modul 2)',
        desc: 'Ketik angka desimal (0–255) atau klik tombol bobot bit (128 hingga 1) untuk melihat konversi biner secara otomatis beserta batas Network ID dan Host ID.'
      },
      {
        num: '4',
        heading: 'Kalkulator Rumus Usable Host 2ⁿ - 2 (Modul 2)',
        desc: 'Pilih prefix (/24 sampai /30) atau geser slider untuk melihat blok alamat IP yang aman dipasang ke PC serta alasan pengurangan Network Address dan Broadcast Address.'
      }
    ]
  },
  {
    tabLabel: '3. 4 Tahap LAPS',
    badge: 'METODE BERPIKIR KRITIS LAPS–HEURISTIK',
    title: 'Pola 4 Tahap LAPS–Heuristik Saat Mengerjakan Kasus',
    items: [
      {
        num: '1',
        heading: 'Pahami Masalah (Understanding the Problem)',
        desc: 'Amati tabel paket untuk mengenali situasi kasus, siapa perangkat Client (pengirim permintaan), dan siapa Server (tujuan).'
      },
      {
        num: '2',
        heading: 'Susun Rencana (Devising a Plan)',
        desc: 'Tentukan langkah atau perintah penyaringan yang tepat untuk menemukan paket penting pada simulator.'
      },
      {
        num: '3',
        heading: 'Eksekusi & Alasan (Carrying Out the Plan)',
        desc: 'Masukkan bukti teknis hasil pengamatan pada Pertanyaan 1, lalu tuliskan penalaran dengan kalimat sendiri pada Pertanyaan 2.'
      },
      {
        num: '4',
        heading: 'Cek Kembali (Looking Back)',
        desc: 'Verifikasi keutuhan isi paket (HTML atau kode bukti ctfa{...}) lalu tarik kesimpulan menyeluruh.'
      }
    ]
  },
  {
    tabLabel: '4. Simulator Wireshark',
    badge: 'PANDUAN PEMULA WIRESHARK',
    title: 'Mengenal Display Filter & 3 Panel Simulator Wireshark',
    items: [
      {
        num: '1',
        heading: 'Bar Display Filter (Penyaring Paket)',
        desc: 'Ketik perintah penyaringan seperti tcp, http, atau ip.addr == ... lalu klik Terapkan untuk langsung menampilkan paket yang dicari.'
      },
      {
        num: '2',
        heading: 'Panel 1: Packet List (Daftar Tabel Paket)',
        desc: 'Berada di bagian atas, menampilkan daftar seluruh paket berurutan (No., Source, Destination, Protocol, dan Info). Klik salah satu baris untuk memeriksanya.'
      },
      {
        num: '3',
        heading: 'Panel 2: Packet Details (Rincian Lapisan Header)',
        desc: 'Berada di bagian tengah, membedah struktur lapisan paket terpilih mulai dari Frame, Ethernet II (MAC), IPv4, TCP, hingga HTTP.'
      },
      {
        num: '4',
        heading: 'Panel 3: Packet Bytes & Follow TCP Stream',
        desc: 'Berada di bagian bawah, menampilkan isi muatan teks asli (ASCII/HTML) serta tombol Follow TCP Stream untuk membaca percakapan utuh antara Client dan Server.'
      }
    ]
  }
];

function getPrimaryNextLabel(stepIndex, isModal) {
  if (stepIndex === 0) return 'Lanjut ke Langkah 2 (1/4)';
  if (stepIndex === 1) return 'Lanjut ke Langkah 3 (2/4)';
  if (stepIndex === 2) return 'Lanjut ke Langkah 4 (3/4)';
  return isModal ? 'Tutup Panduan' : 'Mulai Belajar di Beranda';
}

function buildOnboardingCard({ mode = 'first-time', onComplete, onClose }) {
  const isModal = mode === 'modal';
  const card = createElement('div', {
    className: `onboarding-card card ${isModal ? 'is-modal-card' : ''}`.trim()
  });

  let activeStepTab = 0;
  let isSubmitting = false;

  async function handleCompleteOnboarding() {
    if (isSubmitting) return;
    isSubmitting = true;
    render();
    try {
      await api.completeOnboarding();
      if (sessionState.user) {
        sessionState.user.onboarding_completed = 1;
        sessionState.user.onboardingCompleted = true;
      }
      store.setState({ onboardingCompleted: true });
      try {
        const uname = sessionState.user?.username || 'siswa_default';
        localStorage.setItem(`onboarding_${uname}`, 'true');
      } catch (e) {}
      logEvent('onboarding_completed');
    } finally {
      isSubmitting = false;
      if (typeof onComplete === 'function') {
        onComplete();
      } else {
        router.navigate('/dashboard');
      }
    }
  }

  function render() {
    card.innerHTML = '';
    const currentTour = TOUR_STEPS[activeStepTab];

    const headerTopChildren = [
      createElement('div', {
        className: 'hero-badges-row',
        children: [
          createElement('span', { className: 'badge badge-primary', text: 'PANDUAN AWAL PEMULA' })
        ]
      })
    ];

    if (isModal && typeof onClose === 'function') {
      headerTopChildren.push(
        createElement('button', {
          className: 'btn btn-secondary btn-sm btn-flat-no-shadow onboarding-modal-close-btn',
          attributes: { type: 'button', 'aria-label': 'Tutup Panduan Pemula' },
          text: 'Tutup',
          events: { click: () => onClose() }
        })
      );
    }

    const header = createElement('div', {
      className: 'onboarding-hero-header',
      children: [
        createElement('div', {
          className: 'onboarding-hero-top-row',
          children: headerTopChildren
        }),
        createElement('h2', {
          className: 'onboarding-hero-title',
          text: 'Panduan Awal Ruang Belajar Interaktif TCP/IP & Wireshark'
        }),
        createElement('p', {
          className: 'onboarding-lead',
          text: 'Ikuti 4 langkah ringkas berikut untuk memahami peta alur belajar, cara memakai simulator visual, metode analisis LAPS–Heuristik, serta tampilan Simulator Wireshark.'
        })
      ]
    });

    // 4-Step Tab Bar
    const tabBar = createElement('div', {
      className: 'onboarding-tour-tabs',
      attributes: { role: 'tablist', 'aria-label': 'Tahapan Panduan Pemula' },
      children: TOUR_STEPS.map((st, idx) =>
        createElement('button', {
          className: `btn ${idx === activeStepTab ? 'btn-primary' : 'btn-secondary'} btn-sm btn-flat-no-shadow onboarding-tab-btn`,
          attributes: {
            type: 'button',
            role: 'tab',
            'aria-selected': idx === activeStepTab ? 'true' : 'false'
          },
          text: st.tabLabel,
          events: {
            click: () => {
              activeStepTab = idx;
              render();
            }
          }
        })
      )
    });

    // Fixed-Height Middle Stage Content Area
    const tourBox = createElement('div', {
      className: 'onboarding-tour-stage card',
      attributes: { role: 'tabpanel' },
      children: [
        createElement('div', {
          className: 'tour-stage-head',
          children: [
            createElement('span', { className: 'badge badge-primary', text: currentTour.badge }),
            createElement('h3', { text: currentTour.title })
          ]
        }),
        createElement('div', {
          className: 'onboarding-steps-list',
          children: currentTour.items.map((item) =>
            createElement('div', {
              className: 'onboarding-subcard step-item',
              children: [
                createElement('div', { className: 'step-num-badge', text: item.num }),
                createElement('div', {
                  className: 'step-content',
                  children: [
                    createElement('h4', { text: item.heading }),
                    createElement('p', { text: item.desc })
                  ]
                })
              ]
            })
          )
        })
      ]
    });

    // Bottom Anti-Shift Navigation Row
    const leftControls = [
      createElement('button', {
        className: 'btn btn-secondary btn-md btn-flat-no-shadow onboarding-prev-btn',
        attributes: {
          type: 'button',
          disabled: activeStepTab === 0 || isSubmitting
        },
        text: 'Sebelumnya',
        events: {
          click: () => {
            if (activeStepTab > 0) {
              activeStepTab -= 1;
              render();
            }
          }
        }
      })
    ];

    const isLastStep = activeStepTab === TOUR_STEPS.length - 1;

    if (!isModal && !isLastStep) {
      leftControls.push(
        createElement('button', {
          className: 'onboarding-skip-link',
          attributes: { type: 'button', disabled: isSubmitting },
          text: 'Lewati Panduan',
          events: {
            click: () => handleCompleteOnboarding()
          }
        })
      );
    }

    const primaryCta = createElement('button', {
      className: 'btn btn-primary btn-md btn-flat-no-shadow onboarding-primary-cta',
      attributes: { type: 'button', disabled: isSubmitting },
      text: isSubmitting ? 'Menyimpan...' : getPrimaryNextLabel(activeStepTab, isModal),
      events: {
        click: () => {
          if (!isLastStep) {
            activeStepTab += 1;
            render();
            return;
          }
          if (isModal) {
            if (typeof onClose === 'function') onClose();
          } else {
            handleCompleteOnboarding();
          }
        }
      }
    });

    const btnRow = createElement('div', {
      className: 'onboarding-btn-row',
      children: [
        createElement('div', {
          className: 'onboarding-btn-left',
          children: leftControls
        }),
        createElement('div', {
          className: 'onboarding-btn-right',
          children: [primaryCta]
        })
      ]
    });

    card.appendChild(header);
    card.appendChild(tabBar);
    card.appendChild(tourBox);
    card.appendChild(btnRow);
  }

  render();
  return card;
}

/**
 * Jalur 1: Halaman Full First-Time Onboarding (otomatis 1x saat login pertama)
 */
export function createOnboardingPage() {
  const container = createElement('div', { className: 'onboarding-page page-container' });
  const card = buildOnboardingCard({
    mode: 'first-time',
    onComplete: () => router.navigate('/dashboard')
  });
  container.appendChild(card);
  return container;
}

let activeModalBackdrop = null;

/**
 * Jalur 2: Modal Mengambang Permanen dari Header Atas (Panduan Pemula)
 */
export function openOnboardingModal() {
  if (activeModalBackdrop && document.body.contains(activeModalBackdrop)) {
    return;
  }

  const closeModal = () => {
    document.removeEventListener('keydown', onKeyDown);
    if (activeModalBackdrop && document.body.contains(activeModalBackdrop)) {
      activeModalBackdrop.remove();
    }
    activeModalBackdrop = null;
    document.body.classList.remove('onboarding-modal-open');
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      closeModal();
    }
  };

  const backdrop = createElement('div', {
    className: 'onboarding-modal-backdrop',
    attributes: {
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Panduan Awal Pemula'
    },
    events: {
      click: (e) => {
        if (e.target === backdrop) {
          closeModal();
        }
      }
    }
  });

  const dialog = createElement('div', {
    className: 'onboarding-modal-dialog',
    children: [
      buildOnboardingCard({
        mode: 'modal',
        onClose: closeModal
      })
    ]
  });

  backdrop.appendChild(dialog);
  document.body.appendChild(backdrop);
  document.body.classList.add('onboarding-modal-open');
  document.addEventListener('keydown', onKeyDown);
  activeModalBackdrop = backdrop;
}

export default createOnboardingPage;
