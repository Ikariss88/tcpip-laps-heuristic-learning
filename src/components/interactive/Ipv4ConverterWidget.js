/**
 * Interactive Widget: IPv4 4-Oktet Binary Visualizer & Network/Host ID + Step-by-Step 8-Bit Breakdown
 * Diperkuat berdasarkan kuesioner observasi awal siswa Kelas X TJKT 2 SMK Negeri 4 Kota Bandung (86,8% kesulitan konversi biner):
 * 1. Siswa dapat mengetik angka desimal (0–255) ATAU mengklik langsung tombol bit 128, 64, 32, 16, 8, 4, 2, 1.
 * 2. Menampilkan rumus penjumlahan bobot bit yang menyala secara eksplisit langkah demi langkah
 *    (misal: 192 = 128 + 64 -> 11000000).
 * 3. Menyertakan kotak "Contoh Kesalahan Umum & Cara Menghindarinya".
 */

import { createElement } from '../../utils/dom.js';

const BIT_WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1];

export function createIpv4ConverterWidget() {
  const container = createElement('div', {
    className: 'interactive-widget-card ipv4-widget',
    attributes: { 'aria-label': 'Visualizer Interaktif Alamat IPv4, Konversi Biner 8-Bit, dan Pembagian Subnet' }
  });

  let octets = [192, 168, 1, 10];
  let ipClass = 'C'; // 'A', 'B', 'C'
  let activeOctetIdx = 0; // Oktet yang sedang dibedah langkah-demi-langkah pada tabel bobot bit

  function toBinary8(num) {
    return (num >>> 0).toString(2).padStart(8, '0');
  }

  function getIpClassFromOctet1(val) {
    if (val >= 1 && val <= 126) return 'A';
    if (val >= 128 && val <= 191) return 'B';
    if (val >= 192 && val <= 223) return 'C';
    if (val >= 224 && val <= 239) return 'D (Multicast)';
    return 'E (Eksperimen)';
  }

  // Refs to update in-place without losing input focus
  const cardRefs = [];
  const roleTagRefs = [];
  const decInputRefs = [];
  const binCodeRefs = [];
  const presetBtnRefs = [];
  let binaryStripCodeRef = null;
  let breakdownCardRef = null;
  let analysisCardRef = null;

  function renderBitBreakdownPanel() {
    if (!breakdownCardRef) return;
    const val = octets[activeOctetIdx] || 0;
    const binStr = toBinary8(val);
    const activeWeights = [];
    const termParts = [];

    BIT_WEIGHTS.forEach((weight, bIdx) => {
      const bitOn = binStr[bIdx] === '1';
      if (bitOn) {
        activeWeights.push(weight);
        termParts.push(`<span class="sum-term is-on">(1&times;${weight})</span>`);
      } else {
        termParts.push(`<span class="sum-term is-off">(0&times;${weight})</span>`);
      }
    });

    const sumEquation = activeWeights.length > 0
      ? `${val} = ${activeWeights.join(' + ')} (Biner: <code>${binStr}</code>)`
      : `0 = (Semua bit bernilai 0) (Biner: <code>00000000</code>)`;

    breakdownCardRef.innerHTML = `
      <div class="bit-breakdown-header">
        <div>
          <span class="badge badge-primary">BEDAH KONVERSI LANGKAH DEMI LANGKAH</span>
          <h4 class="bit-breakdown-title">Oktet ke-${activeOctetIdx + 1} (Desimal: <strong>${val}</strong> | Biner: <code>${binStr}</code>)</h4>
          <p class="bit-breakdown-sub">Klik tombol oktet di bawah atau klik langsung kotak bit <strong>128, 64, 32, 16, 8, 4, 2, 1</strong> untuk menyalakan (1) / mematikan (0) bit:</p>
        </div>
        <div class="octet-selector-tabs">
          ${octets.map((oVal, oIdx) => `
            <button type="button" class="btn ${oIdx === activeOctetIdx ? 'btn-primary' : 'btn-secondary'} btn-xs" data-select-octet="${oIdx}">
              Oktet ${oIdx + 1} (${oVal})
            </button>
          `).join('')}
        </div>
      </div>

      <!-- 8 Interactive Bit Buttons (128 .. 1) -->
      <div class="interactive-bits-grid" role="group" aria-label="Tombol Bobot Bit 128 sampai 1">
        ${BIT_WEIGHTS.map((weight, bIdx) => {
          const isOn = binStr[bIdx] === '1';
          return `
            <button type="button" class="bit-toggle-btn ${isOn ? 'bit-on' : 'bit-off'}" data-toggle-bit="${bIdx}" title="Klik untuk mengubah bit bobot ${weight}">
              <span class="bit-weight-label">Bobot ${weight}</span>
              <span class="bit-binary-digit">${isOn ? '1' : '0'}</span>
              <span class="bit-contrib-val">${isOn ? `+${weight}` : '+0'}</span>
            </button>
          `;
        }).join('')}
      </div>

      <!-- Explicit Step-by-Step Formula Breakdown -->
      <div class="bit-formula-box">
        <div class="formula-step-line">
          <span class="formula-step-label">1. Rumus Bobot Bit:</span>
          <div class="formula-terms-wrap">${termParts.join(' + ')}</div>
        </div>
        <div class="formula-step-line formula-result-highlight">
          <span class="formula-step-label">2. Penjumlahan Bit Menyala (1):</span>
          <strong class="formula-final-eq">${sumEquation}</strong>
        </div>
      </div>

      <!-- Common Student Mistakes Warning Box -->
      <div class="common-mistakes-box">
        <strong>Contoh Kesalahan Umum &amp; Cara Menghindarinya:</strong>
        <ul>
          <li><strong>Terbalik urutan bobot bit:</strong> Ingat urutan bobot 8-bit selalu dimulai dari kiri ke kanan: <code>128, 64, 32, 16, 8, 4, 2, 1</code> (bukan dari 1 di kiri).</li>
          <li><strong>Menjumlahkan bit yang bernilai 0:</strong> Hanya posisi bit yang bernilai <strong>1</strong> yang ikut dijumlahkan (contoh: pada <code>192 = 11000000</code>, hanya <code>128 + 64 = 192</code>).</li>
          <li><strong>Melebihi angka 255:</strong> Jika seluruh 8 bit menyala (<code>11111111</code>), totalnya adalah <code>128+64+32+16+8+4+2+1 = 255</code>, sehingga satu oktet IPv4 tidak pernah melebihi 255.</li>
        </ul>
      </div>
    `;

    breakdownCardRef.querySelectorAll('[data-select-octet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-select-octet'), 10);
        if (!isNaN(idx)) {
          activeOctetIdx = idx;
          updateDerivedOutputs(-1);
        }
      });
    });

    breakdownCardRef.querySelectorAll('[data-toggle-bit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bIdx = parseInt(btn.getAttribute('data-toggle-bit'), 10);
        if (!isNaN(bIdx) && bIdx >= 0 && bIdx < 8) {
          const weight = BIT_WEIGHTS[bIdx];
          const curVal = octets[activeOctetIdx] || 0;
          const nextVal = curVal ^ weight; // toggle bit
          octets[activeOctetIdx] = nextVal;
          if (activeOctetIdx === 0) {
            const detected = getIpClassFromOctet1(nextVal);
            if (['A', 'B', 'C'].includes(detected)) ipClass = detected;
          }
          updateDerivedOutputs(-1);
        }
      });
    });
  }

  function updateDerivedOutputs(skipDecInputIdx = -1) {
    const autoClass = getIpClassFromOctet1(octets[0]);

    octets.forEach((val, idx) => {
      let isNetwork = false;
      if (ipClass === 'A') isNetwork = idx === 0;
      else if (ipClass === 'B') isNetwork = idx < 2;
      else if (ipClass === 'C') isNetwork = idx < 3;

      if (cardRefs[idx]) {
        cardRefs[idx].className = `octet-card ${isNetwork ? 'octet-network' : 'octet-host'} ${idx === activeOctetIdx ? 'octet-card-selected' : ''}`;
      }
      if (roleTagRefs[idx]) {
        roleTagRefs[idx].textContent = isNetwork ? 'Network ID' : 'Host ID';
      }
      if (decInputRefs[idx] && idx !== skipDecInputIdx) {
        decInputRefs[idx].value = String(val);
      }
      if (binCodeRefs[idx]) {
        binCodeRefs[idx].textContent = toBinary8(val);
      }
    });

    if (binaryStripCodeRef) {
      binaryStripCodeRef.textContent = octets.map(toBinary8).join('.');
    }

    presetBtnRefs.forEach(({ btn, val: presetVal }) => {
      const isMatch = presetVal.every((v, idx) => octets[idx] === v);
      btn.className = `btn btn-secondary btn-xs ipv4-preset-btn ${isMatch ? 'is-preset-active' : ''}`;
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    renderBitBreakdownPanel();

    let defaultMask = '255.255.255.0 (/24)';
    let netAddress = `${octets[0]}.${octets[1]}.${octets[2]}.0`;
    let bcastAddress = `${octets[0]}.${octets[1]}.${octets[2]}.255`;
    let hostRange = `${octets[0]}.${octets[1]}.${octets[2]}.1 s/d ${octets[0]}.${octets[1]}.${octets[2]}.254`;

    if (ipClass === 'A') {
      defaultMask = '255.0.0.0 (/8)';
      netAddress = `${octets[0]}.0.0.0`;
      bcastAddress = `${octets[0]}.255.255.255`;
      hostRange = `${octets[0]}.0.0.1 s/d ${octets[0]}.255.255.254`;
    } else if (ipClass === 'B') {
      defaultMask = '255.255.0.0 (/16)';
      netAddress = `${octets[0]}.${octets[1]}.0.0`;
      bcastAddress = `${octets[0]}.${octets[1]}.255.255`;
      hostRange = `${octets[0]}.${octets[1]}.0.1 s/d ${octets[0]}.${octets[1]}.255.254`;
    }

    if (analysisCardRef) {
      analysisCardRef.innerHTML = `
        <div class="analysis-grid">
          <div class="analysis-item">
            <span class="analysis-lbl">Kelas Alamat IP:</span>
            <strong class="analysis-val">Kelas ${autoClass}</strong>
          </div>
          <div class="analysis-item">
            <span class="analysis-lbl">Default Subnet Mask:</span>
            <strong class="analysis-val"><code>${defaultMask}</code></strong>
          </div>
          <div class="analysis-item">
            <span class="analysis-lbl">Alamat Jaringan (Network Address):</span>
            <strong class="analysis-val"><code class="badge-net-id">${netAddress}</code></strong>
          </div>
          <div class="analysis-item">
            <span class="analysis-lbl">Alamat Siaran (Broadcast Address):</span>
            <strong class="analysis-val"><code class="badge-host-id">${bcastAddress}</code></strong>
          </div>
          <div class="analysis-item full-span">
            <span class="analysis-lbl">Rentang Alamat Host yang Boleh Dipasang ke Komputer:</span>
            <strong class="analysis-val"><code>${hostRange}</code></strong>
          </div>
        </div>
      `;
    }
  }

  function buildInitialDOM() {
    container.innerHTML = '';

    // Header
    const head = createElement('div', {
      className: 'widget-header',
      innerHTML: `
        <div class="widget-title-group">
          <span class="widget-badge">SIMULATOR INTERAKTIF</span>
          <h3 class="widget-heading">Visualizer 4 Oktet IPv4, Konversi Biner 8-Bit & Pemisah Network/Host ID</h3>
          <p class="widget-sub">Ketik angka desimal (0–255) pada 4 kotak oktet ATAU klik tombol bobot bit (128 s/d 1) di bawah untuk melihat rumus penjumlahan biner secara langkah demi langkah.</p>
        </div>
      `
    });

    // Preset IP Buttons
    presetBtnRefs.length = 0;
    const presetButtons = [
      { label: 'LAN Kelas C (192.168.1.10)', val: [192, 168, 1, 10], cls: 'C' },
      { label: 'Server CTF (10.0.2.5)', val: [10, 0, 2, 5], cls: 'A' },
      { label: 'Kampus Kelas B (172.16.20.5)', val: [172, 16, 20, 5], cls: 'B' },
      { label: 'DNS Publik Google (8.8.8.8)', val: [8, 8, 8, 8], cls: 'A' }
    ].map((p) => {
      const btn = createElement('button', {
        className: 'btn btn-secondary btn-xs ipv4-preset-btn',
        attributes: { type: 'button', 'aria-pressed': 'false' },
        text: p.label,
        events: {
          click: () => {
            octets = [...p.val];
            ipClass = p.cls;
            updateDerivedOutputs(-1);
          }
        }
      });
      presetBtnRefs.push({ btn, val: p.val });
      return btn;
    });

    const presetsBar = createElement('div', {
      className: 'ipv4-presets-bar',
      children: [
        createElement('span', { className: 'presets-label', text: 'Contoh Cepat:' }),
        ...presetButtons
      ]
    });

    // 4 Octets Cards Visualizer
    const octetsContainer = createElement('div', { className: 'ipv4-octets-grid' });

    octets.forEach((val, idx) => {
      let isNetwork = false;
      if (ipClass === 'A') isNetwork = idx === 0;
      else if (ipClass === 'B') isNetwork = idx < 2;
      else if (ipClass === 'C') isNetwork = idx < 3;

      const roleTag = createElement('div', {
        className: 'octet-role-tag',
        text: isNetwork ? 'Network ID' : 'Host ID'
      });
      roleTagRefs[idx] = roleTag;

      const decInput = createElement('input', {
        className: 'octet-input',
        attributes: {
          type: 'text',
          inputmode: 'numeric',
          maxlength: '3',
          'aria-label': `Nilai desimal Oktet ${idx + 1}`,
          value: String(val)
        },
        events: {
          focus: () => {
            if (activeOctetIdx !== idx) {
              activeOctetIdx = idx;
              updateDerivedOutputs(idx);
            }
          },
          input: (e) => {
            activeOctetIdx = idx;
            const raw = e.target.value.replace(/[^0-9]/g, '');
            if (raw !== e.target.value) {
              e.target.value = raw;
            }
            if (raw === '') {
              octets[idx] = 0;
              updateDerivedOutputs(idx);
              return;
            }
            let next = parseInt(raw, 10);
            if (isNaN(next)) next = 0;
            if (next > 255) {
              next = 255;
              e.target.value = '255';
            }
            octets[idx] = next;
            if (idx === 0) {
              const detected = getIpClassFromOctet1(next);
              if (['A', 'B', 'C'].includes(detected)) ipClass = detected;
            }
            updateDerivedOutputs(idx);
          },
          blur: (e) => {
            if (e.target.value.trim() === '') {
              octets[idx] = 0;
              e.target.value = '0';
              updateDerivedOutputs(-1);
            } else {
              e.target.value = String(octets[idx]);
            }
          },
          keydown: (e) => {
            if (e.key === '.' && idx < 3) {
              e.preventDefault();
              activeOctetIdx = idx + 1;
              decInputRefs[idx + 1]?.focus();
              decInputRefs[idx + 1]?.select();
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              activeOctetIdx = idx;
              octets[idx] = Math.min(255, octets[idx] + 1);
              if (idx === 0) {
                const detected = getIpClassFromOctet1(octets[0]);
                if (['A', 'B', 'C'].includes(detected)) ipClass = detected;
              }
              updateDerivedOutputs(-1);
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              activeOctetIdx = idx;
              octets[idx] = Math.max(0, octets[idx] - 1);
              if (idx === 0) {
                const detected = getIpClassFromOctet1(octets[0]);
                if (['A', 'B', 'C'].includes(detected)) ipClass = detected;
              }
              updateDerivedOutputs(-1);
            }
          }
        }
      });
      decInputRefs[idx] = decInput;

      const binCode = createElement('code', {
        className: 'binary-code',
        text: toBinary8(val)
      });
      binCodeRefs[idx] = binCode;

      const card = createElement('div', {
        className: `octet-card ${isNetwork ? 'octet-network' : 'octet-host'} ${idx === activeOctetIdx ? 'octet-card-selected' : ''}`,
        events: {
          click: (e) => {
            if (e.target.tagName !== 'INPUT' && activeOctetIdx !== idx) {
              activeOctetIdx = idx;
              updateDerivedOutputs(-1);
            }
          }
        },
        children: [
          roleTag,
          createElement('div', { className: 'octet-num-label', text: `Oktet ${idx + 1}` }),
          createElement('div', {
            className: 'octet-input-wrap',
            children: [decInput]
          }),
          createElement('div', {
            className: 'octet-binary-display',
            children: [
              createElement('span', { className: 'binary-label', text: 'Biner (8-bit):' }),
              binCode
            ]
          })
        ]
      });

      cardRefs[idx] = card;
      octetsContainer.appendChild(card);
    });

    // Step-by-Step 8-Bit Weight Breakdown Card
    breakdownCardRef = createElement('div', {
      className: 'ipv4-bit-breakdown-card card'
    });

    // 32-bit Binary Stream Strip
    binaryStripCodeRef = createElement('code', {
      text: octets.map(toBinary8).join('.')
    });

    const binaryStrip = createElement('div', {
      className: 'ipv4-binary-strip card',
      children: [
        createElement('div', {
          className: 'binary-strip-head',
          innerHTML: `
            <span>Struktur Aliran 32 Bit di Lapisan Fisik:</span>
            <span class="badge badge-neutral">32 Bit (4 Byte)</span>
          `
        }),
        createElement('div', {
          className: 'binary-strip-code',
          children: [binaryStripCodeRef]
        })
      ]
    });

    analysisCardRef = createElement('div', {
      className: 'ipv4-analysis-card'
    });

    container.appendChild(head);
    container.appendChild(presetsBar);
    container.appendChild(octetsContainer);
    container.appendChild(breakdownCardRef);
    container.appendChild(binaryStrip);
    container.appendChild(analysisCardRef);

    updateDerivedOutputs(-1);
  }

  buildInitialDOM();
  return container;
}

export default createIpv4ConverterWidget;
