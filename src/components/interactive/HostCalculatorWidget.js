/**
 * Interactive Widget: Kalkulator Rumus Usable Host (2^n - 2) + Visualisasi Bertahap & Latihan Cepat Interaktif
 * Diperkuat berdasarkan kuesioner observasi awal siswa Kelas X TJKT 2 SMK Negeri 4 Kota Bandung:
 * - Menjelaskan secara visual bertahap mengapa wajib dikurangi 2 (-1 Network Address & -1 Broadcast Address)
 * - Menampilkan peta rentang IP Usable nyata pada jaringan 192.168.1.0/prefix
 * - Menyediakan Latihan Cepat Interaktif dengan umpan balik koreksi salah yang spesifik (menjawab 23,7% siswa yang butuh feedback hitung langsung)
 */

import { createElement } from '../../utils/dom.js';
import { getDeterministicSimulatorCaseIndex } from '../../utils/antiCheat.js';
import { recordModuleDrillMetric } from '../../utils/activeTimeTracker.js';
import { getStudentScoreSnapshot, showXpRewardModal } from '../XpRewardModal.js';
import {
  isHostDrillSolved,
  getHostDrillAnswer,
  markHostDrillSolved
} from '../../utils/studentProgressHelper.js';

const PRACTICE_DRILLS = [
  {
    id: 'drill-server-27',
    prefix: 27,
    n: 5,
    networkExample: '192.168.10.0/27',
    question: 'Ruang Server SMK TJKT menggunakan blok alamat 192.168.10.0/27. Berapakah jumlah maksimal komputer atau server (Usable Host) yang dapat dipasang alamat IP valid pada jaringan tersebut?',
    correctAnswer: 30,
    totalIps: 32
  },
  {
    id: 'drill-wireshark-28',
    prefix: 28,
    n: 4,
    networkExample: '10.0.2.0/28',
    question: 'Sub-jaringan khusus praktik analisis paket jaringan menggunakan blok alamat 10.0.2.0/28. Berapakah jumlah maksimal perangkat (Usable Host) yang bisa diberi alamat IP valid?',
    correctAnswer: 14,
    totalIps: 16
  },
  {
    id: 'drill-hotspot-25',
    prefix: 25,
    n: 7,
    networkExample: '192.168.20.0/25',
    question: 'Jaringan Hotspot Perpustakaan sekolah dialokasikan blok alamat 192.168.20.0/25. Berapakah jumlah maksimal laptop atau HP siswa (Usable Host) yang dapat memperoleh IP valid secara bersamaan?',
    correctAnswer: 126,
    totalIps: 128
  },
  {
    id: 'drill-tu-29',
    prefix: 29,
    n: 3,
    networkExample: '172.16.12.0/29',
    question: 'Jaringan komputer dan printer di Ruang Tata Usaha menggunakan blok alamat 172.16.12.0/29. Berapakah jumlah maksimal perangkat (Usable Host) yang boleh dipasang alamat IP valid?',
    correctAnswer: 6,
    totalIps: 8
  },
  {
    id: 'drill-guru-27',
    prefix: 27,
    n: 5,
    networkExample: '172.16.40.0/27',
    question: 'Jaringan komputer di Ruang Guru menggunakan blok alamat 172.16.40.0/27. Berapakah jumlah maksimal komputer (Usable Host) yang dapat dipasang alamat IP valid pada jaringan tersebut?',
    correctAnswer: 30,
    totalIps: 32
  },
  {
    id: 'drill-lab1-24',
    prefix: 24,
    n: 8,
    networkExample: '192.168.100.0/24',
    question: 'Laboratorium Komputer TJKT 1 memakai blok alamat 192.168.100.0/24. Berapakah jumlah maksimal PC dan perangkat praktik (Usable Host) yang bisa dipasang IP valid pada jaringan ini?',
    correctAnswer: 254,
    totalIps: 256
  },
  {
    id: 'drill-multimedia-28',
    prefix: 28,
    n: 4,
    networkExample: '192.168.55.0/28',
    question: 'Studio editing di Lab Multimedia menggunakan blok alamat 192.168.55.0/28. Berapakah jumlah maksimal workstation (Usable Host) yang dapat menggunakan alamat IP valid di segmen ini?',
    correctAnswer: 14,
    totalIps: 16
  },
  {
    id: 'drill-router-30',
    prefix: 30,
    n: 2,
    networkExample: '10.10.10.0/30',
    question: 'Koneksi point-to-point antara Router Utama dan Switch Inti memakai blok alamat 10.10.10.0/30. Berapakah jumlah alamat IP valid (Usable Host) yang tersedia pada tautan tersebut?',
    correctAnswer: 2,
    totalIps: 4
  },
  {
    id: 'drill-aula-25',
    prefix: 25,
    n: 7,
    networkExample: '10.20.0.0/25',
    question: 'Access Point di Aula Sekolah melayani peserta kegiatan dengan blok alamat 10.20.0.0/25. Berapakah jumlah maksimal perangkat (Usable Host) yang dapat memperoleh IP valid pada blok ini?',
    correctAnswer: 126,
    totalIps: 128
  },
  {
    id: 'drill-elearning-29',
    prefix: 29,
    n: 3,
    networkExample: '192.168.250.0/29',
    question: 'Cluster Server Lokal e-Learning sekolah menggunakan blok alamat 192.168.250.0/29. Berapakah jumlah maksimal server (Usable Host) yang boleh dipasang alamat IP valid?',
    correctAnswer: 6,
    totalIps: 8
  }
];

export function createHostCalculatorWidget(options = {}) {
  const {
    initialSolved = isHostDrillSolved(),
    initialAnswer = '',
    onSolved = null
  } = options || {};

  const container = createElement('div', {
    className: 'interactive-widget-card host-calc-widget',
    attributes: { 'aria-label': 'Kalkulator Rumus Usable Host 2^n - 2 dan Latihan Cepat' }
  });

  let hostBits = 6; // default /26 (32 - 26 = 6 bits) -> 62 usable hosts
  const personalDrillIdx = getDeterministicSimulatorCaseIndex(
    PRACTICE_DRILLS.length,
    'host_calculator_usable_v1'
  );
  const initialDrill = PRACTICE_DRILLS[personalDrillIdx];
  let isDrillSolved = Boolean(initialSolved);
  let drillInputVal = isDrillSolved
    ? (initialAnswer || getHostDrillAnswer() || String(initialDrill.correctAnswer))
    : '';
  let drillFeedback = isDrillSolved
    ? evaluateDrillAnswer(initialDrill, drillInputVal)
    : null;

  function getRealIpExample(nBits) {
    const total = Math.pow(2, nBits);
    if (nBits <= 8) {
      const lastOctetMax = Math.min(255, total - 1);
      return {
        netAddr: '192.168.1.0',
        firstUsable: '192.168.1.1',
        lastUsable: `192.168.1.${Math.max(1, lastOctetMax - 1)}`,
        bcastAddr: `192.168.1.${lastOctetMax}`
      };
    }
    return {
      netAddr: '172.16.0.0',
      firstUsable: '172.16.0.1',
      lastUsable: '172.16.255.254',
      bcastAddr: '172.16.255.255'
    };
  }

  function evaluateDrillAnswer(drill, rawVal) {
    const cleaned = String(rawVal || '').trim().replace(/[^0-9-]/g, '');
    if (!cleaned) {
      return {
        ok: false,
        type: 'warn',
        msg: 'Masukkan angka hasil perhitunganmu terlebih dahulu sebelum memeriksa.'
      };
    }
    const num = parseInt(cleaned, 10);
    if (num === drill.correctAnswer) {
      return {
        ok: true,
        type: 'success',
        msg: `<strong>Tepat Sekali! (${drill.correctAnswer} Host).</strong> Langkah hitung: 2<sup>${drill.n}</sup> = ${drill.totalIps} total IP, lalu dikurangi 2 (1 Network Address <code>.0</code> dan 1 Broadcast Address <code>.${drill.totalIps - 1}</code>) = <strong>${drill.correctAnswer} perangkat</strong>.`
      };
    }
    if (num === drill.totalIps) {
      return {
        ok: false,
        type: 'error',
        msg: `<strong>Hampir Benar! Kamu menjawab ${num} (nilai 2<sup>${drill.n}</sup> utuh).</strong> Kamu lupa mengurangi <strong>2 alamat cadangan</strong> (-1 untuk Network Address dan -1 untuk Broadcast Address). Coba hitung: ${drill.totalIps} - 2 = ...`
      };
    }
    if (num === drill.totalIps - 1) {
      return {
        ok: false,
        type: 'error',
        msg: `<strong>Kurang Tepat (${num}).</strong> Kamu baru mengurangi 1 alamat. Ingat ada <strong>2 alamat</strong> yang tidak boleh dipakai komputer: Network Address (awal) DAN Broadcast Address (akhir). Jadi ${drill.totalIps} - 2 = ...`
      };
    }
    if (num === drill.n * 2 || num === drill.n * 2 - 2) {
      return {
        ok: false,
        type: 'error',
        msg: `<strong>Hati-hati Kesalahan Umum!</strong> Rumusnya adalah perpangkatan <strong>2<sup>${drill.n}</sup></strong> (angka 2 dikalikan sebanyak ${drill.n} kali = ${drill.totalIps}), <em>bukan</em> 2 &times; ${drill.n}. Setelah dapat ${drill.totalIps}, kurangi 2!`
      };
    }
    return {
      ok: false,
      type: 'error',
      msg: `<strong>Jawaban ${num} belum tepat.</strong> Petunjuk langkah hitung: (1) Hitung 2<sup>${drill.n}</sup> = ${drill.totalIps} total alamat IP, lalu (2) Kurangi 2 alamat khusus (${drill.totalIps} - 2).`
    };
  }

  const currentDrill = PRACTICE_DRILLS[personalDrillIdx];
  const presetItems = [
    { label: '/24 (n=8 bit)', n: 8 },
    { label: '/25 (n=7 bit)', n: 7 },
    { label: '/26 (n=6 bit)', n: 6 },
    { label: '/27 (n=5 bit)', n: 5 },
    { label: '/28 (n=4 bit)', n: 4 },
    { label: '/29 (n=3 bit)', n: 3 },
    { label: '/30 (n=2 bit)', n: 2 }
  ];

  // Persistent DOM refs so dragging the slider never destroys/recreates the <input type="range">
  const presetBtnRefs = [];
  let sliderLabelRef = null;
  let sliderInputRef = null;
  let resultCardRef = null;
  let drillCardRef = null;

  function updateCalculatorDisplay(syncSliderValue = true) {
    const prefix = 32 - hostBits;
    const totalIps = Math.pow(2, hostBits);
    const usableHosts = totalIps >= 2 ? totalIps - 2 : 0;
    const ipEx = getRealIpExample(hostBits);

    presetBtnRefs.forEach(({ btn, n }) => {
      btn.className = `btn ${hostBits === n ? 'btn-primary' : 'btn-secondary'} btn-xs btn-flat-no-shadow host-prefix-btn`;
    });

    if (sliderLabelRef) {
      sliderLabelRef.innerHTML = `
        Jumlah Bit Host (n = 32 bit total IPv4 - ${prefix} bit jaringan) = <strong>${hostBits} Bit Host</strong>
        <span class="text-muted">(Prefix /${prefix})</span>
      `;
    }

    if (syncSliderValue && sliderInputRef && sliderInputRef.value !== String(prefix)) {
      sliderInputRef.value = String(prefix);
    }

    if (resultCardRef) {
      resultCardRef.innerHTML = `
        <div class="calc-formula-banner">
          <div class="formula-title">RUMUS PERHITUNGAN USABLE HOST LANGKAH DEMI LANGKAH</div>
          <div class="formula-math">
            <span>Usable Host</span> = <span>2<sup>n</sup> - 2</span> = <span>2<sup>${hostBits}</sup> - 2</span> = <span>${totalIps.toLocaleString('id-ID')} - 2</span> = <strong class="text-success">${usableHosts.toLocaleString('id-ID')} Host</strong>
          </div>
        </div>

        <div class="calc-breakdown-grid">
          <div class="breakdown-item">
            <span class="bd-label">Langkah 1: Hitung Total Kombinasi (2<sup>${hostBits}</sup>)</span>
            <strong class="bd-val">${totalIps.toLocaleString('id-ID')} Total Alamat IP</strong>
          </div>
          <div class="breakdown-item text-danger">
            <span class="bd-label">Langkah 2: Kurangi Network Address (-1)</span>
            <strong class="bd-val"><code class="calc-ip-reserved">${ipEx.netAddr}</code> (Semua bit host = 0)</strong>
          </div>
          <div class="breakdown-item text-danger">
            <span class="bd-label">Langkah 3: Kurangi Broadcast Address (-1)</span>
            <strong class="bd-val"><code class="calc-ip-reserved">${ipEx.bcastAddr}</code> (Semua bit host = 1)</strong>
          </div>
        </div>

        <!-- Visualisasi Mengapa Dikurangi 2 dalam Bentuk 3 Kartu Blok IP -->
        <div class="usable-range-visual-strip">
          <div class="range-block block-reserved-net">
            <span class="range-tag">DILARANG DIPASANG KE PC (-1)</span>
            <strong>Network Address</strong>
            <code class="calc-ip-reserved">${ipEx.netAddr}</code>
            <small>Alamat identitas jaringan (ibarat nama jalan/gerbang kompleks), bukan untuk perangkat.</small>
          </div>
          <div class="range-block block-usable-hosts">
            <span class="range-tag">BOLEH DIPASANG KE PC / LAPTOP</span>
            <strong>${usableHosts.toLocaleString('id-ID')} Alamat IP Usable (2<sup>${hostBits}</sup> - 2)</strong>
            <code class="calc-ip-usable">${ipEx.firstUsable} s/d ${ipEx.lastUsable}</code>
            <small>Alamat valid yang aman dipasang pada kartu jaringan (NIC) komputer siswa.</small>
          </div>
          <div class="range-block block-reserved-bcast">
            <span class="range-tag">DILARANG DIPASANG KE PC (-1)</span>
            <strong>Broadcast Address</strong>
            <code class="calc-ip-reserved">${ipEx.bcastAddr}</code>
            <small>Alamat panggilan massal untuk mengirim pesan ke seluruh perangkat sekaligus.</small>
          </div>
        </div>
      `;
    }
  }

  function renderDrillCard() {
    if (!drillCardRef) return;
    drillCardRef.className = `host-drill-card card ${isDrillSolved ? 'is-challenge-solved' : ''}`;
    drillCardRef.innerHTML = `
      <div class="host-drill-header">
        <div>
          <h4 class="host-drill-title">Uji Pemahaman Rumus 2ⁿ - 2 dengan Koreksi Otomatis</h4>
        </div>
        ${isDrillSolved ? '<span class="badge badge-success challenge-verified-badge">TERVERIFIKASI</span>' : '<span class="badge badge-warning challenge-required-badge">WAJIB DIISI</span>'}
      </div>
      <p class="host-drill-question">${currentDrill.question}</p>
      ${!isDrillSolved ? '<p class="challenge-required-note" style="font-size: 0.82rem; color: var(--color-text-muted); margin: -0.35rem 0 0.85rem 0;">Bagian ini wajib diisi dan dijawab benar untuk mendapatkan poin XP serta melanjutkan ke materi selanjutnya.</p>' : ''}
      <div class="host-drill-input-row">
        <input
          type="text"
          inputmode="numeric"
          id="host-drill-answer-input"
          class="form-control host-drill-input"
          placeholder="Masukkan jumlah Usable Host..."
          value="${drillInputVal}"
          aria-label="Jawaban latihan jumlah Usable Host"
          ${isDrillSolved ? 'disabled readonly' : ''}
        />
        ${!isDrillSolved ? '<button type="button" id="btn-check-host-drill" class="btn btn-primary btn-sm btn-flat-no-shadow">Periksa Hitungan</button>' : ''}
      </div>
      ${drillFeedback ? `
        <div class="host-drill-feedback alert ${drillFeedback.type === 'success' ? 'alert-success' : 'alert-warning'}">
          ${drillFeedback.msg}
        </div>
      ` : ''}
    `;

    const drillInputEl = drillCardRef.querySelector('#host-drill-answer-input');
    const drillCheckBtn = drillCardRef.querySelector('#btn-check-host-drill');

    const handleDrillSubmit = () => {
      if (isDrillSolved || isHostDrillSolved()) return;
      drillFeedback = evaluateDrillAnswer(currentDrill, drillInputVal);
      if (drillFeedback?.ok) {
        const beforeSnap = getStudentScoreSnapshot();
        isDrillSolved = true;
        markHostDrillSolved(String(currentDrill.correctAnswer));
        const syncPromise = recordModuleDrillMetric('modul2', { drillSolved: true });
        const afterSnap = getStudentScoreSnapshot();
        const gainedXp = Math.max(15, afterSnap.totalXp - beforeSnap.totalXp);

        Promise.resolve(syncPromise)
          .then((res) => {
            const syncedTotalXp =
              res && typeof res.totalXp === 'number' ? res.totalXp : afterSnap.totalXp;
            showXpRewardModal({
              categoryBadge: 'UJI PEMAHAMAN MODUL 2',
              subtitle: 'Uji pemahaman Kalkulator Rumus 2ⁿ - 2 selesai.',
              gainedXp,
              totalXp: syncedTotalXp
            });
          })
          .catch(() => {
            showXpRewardModal({
              categoryBadge: 'UJI PEMAHAMAN MODUL 2',
              subtitle: 'Uji pemahaman Kalkulator Rumus 2ⁿ - 2 selesai.',
              gainedXp,
              totalXp: afterSnap.totalXp
            });
          });
      } else if (drillFeedback?.type === 'error') {
        recordModuleDrillMetric('modul2', { wrongDelta: 1 });
      }
      renderDrillCard();

      if (drillFeedback?.ok) {
        if (typeof onSolved === 'function') {
          onSolved(String(currentDrill.correctAnswer));
        }
      }
    };

    if (drillInputEl) {
      drillInputEl.addEventListener('input', (e) => {
        drillInputVal = e.target.value;
      });
      drillInputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleDrillSubmit();
        }
      });
    }
    if (drillCheckBtn) {
      drillCheckBtn.addEventListener('click', handleDrillSubmit);
    }
  }

  function buildInitialDOM() {
    container.innerHTML = '';
    presetBtnRefs.length = 0;

    // Header
    const head = createElement('div', {
      className: 'widget-header',
      innerHTML: `
        <div class="widget-title-group">
          <span class="widget-badge">SIMULATOR INTERAKTIF</span>
          <h3 class="widget-heading">Kalkulator Rumus Usable Host (2ⁿ - 2) & Visualisasi Blok IP</h3>
          <p class="widget-sub">Pahami langkah demi langkah mengapa jumlah IP yang bisa dipakai perangkat selalu dikurangi 2, lalu amati pembagian blok alamat IP di bawah ini.</p>
        </div>
      `
    });

    // Subnet Presets
    const presetButtons = presetItems.map((item) => {
      const btn = createElement('button', {
        className: `btn ${hostBits === item.n ? 'btn-primary' : 'btn-secondary'} btn-xs btn-flat-no-shadow host-prefix-btn`,
        attributes: { type: 'button' },
        text: item.label,
        events: {
          click: () => {
            hostBits = item.n;
            updateCalculatorDisplay(true);
          }
        }
      });
      presetBtnRefs.push({ btn, n: item.n });
      return btn;
    });

    const presetsRow = createElement('div', {
      className: 'calc-presets-row',
      children: [
        createElement('span', { className: 'presets-label', text: 'Pilih Notasi Prefix / Mask:' }),
        ...presetButtons
      ]
    });

    // Interactive Slider / Stepper (persistent DOM node — mulus digeser terus menerus sekali klik & tahan)
    const controlsRow = createElement('div', {
      className: 'calc-controls-card card',
      innerHTML: `
        <div class="calc-control-group">
          <label for="host-bits-slider"></label>
          <div class="calc-slider-wrap">
            <span class="slider-limit">/24 (8 Bit Host)</span>
            <input type="range" id="host-bits-slider" min="24" max="30" step="1" value="${32 - hostBits}" class="calc-range-input" aria-label="Pilih Prefix /24 hingga /30" />
            <span class="slider-limit">/30 (2 Bit Host)</span>
          </div>
        </div>
      `
    });

    sliderLabelRef = controlsRow.querySelector('label[for="host-bits-slider"]');
    sliderInputRef = controlsRow.querySelector('#host-bits-slider');
    if (sliderInputRef) {
      sliderInputRef.addEventListener('input', (e) => {
        const nextPrefix = parseInt(e.target.value, 10) || 26;
        const nextHostBits = Math.max(2, Math.min(8, 32 - nextPrefix));
        if (nextHostBits !== hostBits) {
          hostBits = nextHostBits;
          updateCalculatorDisplay(false);
        }
      });
    }

    resultCardRef = createElement('div', { className: 'calc-result-card' });
    drillCardRef = createElement('div', { className: 'host-drill-card card' });

    container.appendChild(head);
    container.appendChild(presetsRow);
    container.appendChild(controlsRow);
    container.appendChild(resultCardRef);
    container.appendChild(drillCardRef);

    updateCalculatorDisplay(true);
    renderDrillCard();
  }

  buildInitialDOM();
  return container;
}

export default createHostCalculatorWidget;
