/**
 * Interactive Widget: Simulasi Enkapsulasi & Dekapsulasi dalam SATU Frame Proses Utuh
 * Dirancang ulang berdasarkan masukan wawancara Guru Produktif TJKT (Bapak Nono Suwarno)
 * dan kuesioner siswa Kelas X TJKT 2 SMK Negeri 4 Kota Bandung:
 * - Menampilkan alur lengkap End-to-End dalam SATU layar terpadu:
 *   Sisi Kiri (Komputer Pengirim / Enkapsulasi) - Tengah (Media Transmisi) - Sisi Kanan (Komputer Penerima / Dekapsulasi)
 * - Kontrol Putar Otomatis & Step-by-Step (Langkah 1 s/d 9)
 * - Lencana angka urutan langkah murni 1-9 tanpa awalan huruf L
 * - Sorotan warna tiap header lapisan TCP/IP (Data Aplikasi, TCP Header, IP Header, MAC Header + FCS, Bits 0101...)
 * - Responsif: Horizontal 3-kolom di Desktop, otomatis menjadi alur vertikal di Smartphone (360px-480px).
 */

import { createElement } from '../../utils/dom.js';

const UNIFIED_STEPS = [
  {
    step: 1,
    side: 'sender',
    activeLayer: 'app',
    phaseBadge: 'Pengirim • Enkapsulasi (Lapisan 4)',
    title: 'Langkah 1: Aplikasi Membuat Data Pesan (PDU: Data)',
    layer: 'Application Layer (Pengirim)',
    pdu: 'Data',
    highlightColor: 'layer-app',
    desc: 'Pengguna membuka browser untuk meminta halaman web. Aplikasi menghasilkan Data pesan HTTP mentah yang belum memiliki label port maupun alamat pengiriman.',
    activeTags: ['Data (HTTP GET)']
  },
  {
    step: 2,
    side: 'sender',
    activeLayer: 'transport',
    phaseBadge: 'Pengirim • Enkapsulasi (Lapisan 3)',
    title: 'Langkah 2: Dibungkus TCP Header Menjadi Segment (PDU: Segment)',
    layer: 'Transport Layer (Pengirim)',
    pdu: 'Segment',
    highlightColor: 'layer-tcp',
    desc: 'Protokol TCP membungkus Data dengan TCP Header berisi Port Asal (41902), Port Tujuan (80/HTTP), dan Sequence Number (Seq) agar data terjamin utuh dan berurutan.',
    activeTags: ['TCP Header (Port 80, Seq#)', 'Data (HTTP)']
  },
  {
    step: 3,
    side: 'sender',
    activeLayer: 'internet',
    phaseBadge: 'Pengirim • Enkapsulasi (Lapisan 2)',
    title: 'Langkah 3: Dibungkus IP Header Menjadi Packet (PDU: Packet)',
    layer: 'Internet Layer (Pengirim)',
    pdu: 'Packet',
    highlightColor: 'layer-ip',
    desc: 'Protokol IP menambahkan IP Header (20 byte) berisi Source IP (10.0.2.15), Destination IP (10.0.2.5), dan TTL (64) agar paket dapat diarahkan oleh Router.',
    activeTags: ['IP Header (Src/Dst IP)', 'TCP Header', 'Data (HTTP)']
  },
  {
    step: 4,
    side: 'sender',
    activeLayer: 'link',
    phaseBadge: 'Pengirim • Enkapsulasi (Lapisan 1)',
    title: 'Langkah 4: Dibungkus MAC Header & FCS Menjadi Frame (PDU: Frame)',
    layer: 'Network Access / Data Link (Pengirim)',
    pdu: 'Frame',
    highlightColor: 'layer-mac',
    desc: 'Lapisan Data Link menempelkan Ethernet MAC Header (Alamat MAC Pengirim & Penerima) di depan serta segel pemeriksa error Trailer FCS di belakang paket.',
    activeTags: ['MAC Header', 'IP Header', 'TCP Header', 'Data (HTTP)', 'FCS']
  },
  {
    step: 5,
    side: 'media',
    activeLayer: 'bits',
    phaseBadge: 'Media Transmisi • Sinyal Fisik',
    title: 'Langkah 5: Frame Dikonversi Menjadi Bits (0101...) & Melintasi Media Jaringan',
    layer: 'Physical Layer & Media Transmisi (Kabel UTP / Fiber / Wi-Fi)',
    pdu: 'Bits (0 & 1)',
    highlightColor: 'layer-bits',
    desc: 'Kartu jaringan (NIC) pengirim mengubah seluruh Frame menjadi deretan sinyal biner 0 dan 1 (pulsa listrik/cahaya/gelombang radio) yang meluncur melalui kabel atau Wi-Fi menuju komputer penerima.',
    activeTags: ['01101001 01101110 01110100 01100101 01110010 01101110 01100101 01110100']
  },
  {
    step: 6,
    side: 'receiver',
    activeLayer: 'link',
    phaseBadge: 'Penerima • Dekapsulasi (Lapisan 1)',
    title: 'Langkah 6: Bits Diterima Menjadi Frame (Cek MAC & FCS Lalu Dilepas)',
    layer: 'Network Access / Data Link (Penerima)',
    pdu: 'Frame ke Packet',
    highlightColor: 'layer-mac',
    desc: 'NIC penerima menangkap sinyal Bits dan merakitnya menjadi Frame. Komputer memverifikasi apakah MAC Address tujuan cocok dan segel FCS bebas error, lalu melepas MAC Header & FCS.',
    activeTags: ['[MAC Dilepas]', 'IP Header', 'TCP Header', 'Data (HTTP)', '[FCS Dilepas]']
  },
  {
    step: 7,
    side: 'receiver',
    activeLayer: 'internet',
    phaseBadge: 'Penerima • Dekapsulasi (Lapisan 2)',
    title: 'Langkah 7: Cek IP Tujuan pada Packet (IP Header Dilepas)',
    layer: 'Internet Layer (Penerima)',
    pdu: 'Packet ke Segment',
    highlightColor: 'layer-ip',
    desc: 'Sistem operasi penerima memeriksa Destination IP (10.0.2.5) pada IP Header. Karena alamat IP cocok dengan miliknya, IP Header dilepas dan menyisakan Segment TCP.',
    activeTags: ['[IP Header Dilepas]', 'TCP Header (Port 80, Seq#)', 'Data (HTTP)']
  },
  {
    step: 8,
    side: 'receiver',
    activeLayer: 'transport',
    phaseBadge: 'Penerima • Dekapsulasi (Lapisan 3)',
    title: 'Langkah 8: Cek Port TCP & Urutan Seq pada Segment (TCP Header Dilepas)',
    layer: 'Transport Layer (Penerima)',
    pdu: 'Segment ke Data',
    highlightColor: 'layer-tcp',
    desc: 'Protokol TCP memeriksa Sequence Number agar potongan data tersusun urut serta membaca Port Tujuan (Port 80 = Layanan Web). TCP Header dilepas dan isi data diserahkan ke aplikasi.',
    activeTags: ['[TCP Header Dilepas]', 'Data (HTTP)']
  },
  {
    step: 9,
    side: 'receiver',
    activeLayer: 'app',
    phaseBadge: 'Penerima • Dekapsulasi (Lapisan 4)',
    title: 'Langkah 9: Data Utuh Terbaca di Aplikasi Tujuan!',
    layer: 'Application Layer (Penerima)',
    pdu: 'Data Utuh',
    highlightColor: 'layer-app',
    desc: 'Seluruh pembungkus header telah dilepas dengan sukses! Aplikasi server/browser tujuan kini membaca Data pesan HTTP secara utuh sama persis seperti yang dikirim.',
    activeTags: ['Data HTTP Utuh Diterima Aplikasi Tujuan']
  }
];

export function createEncapsulationWidget() {
  const container = createElement('div', {
    className: 'interactive-widget-card encapsulation-widget unified-encap-widget',
    attributes: { 'aria-label': 'Simulator Terpadu 1-Frame Enkapsulasi dan Dekapsulasi Data TCP/IP' }
  });

  let currentStep = 0; // index 0..8 (Langkah 1..9)
  let autoPlayTimer = null;

  function stopAutoPlay() {
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  }

  function toggleAutoPlay() {
    if (autoPlayTimer) {
      stopAutoPlay();
      render();
      return;
    }
    if (currentStep >= UNIFIED_STEPS.length - 1) {
      currentStep = 0;
    }
    render();
    autoPlayTimer = setInterval(() => {
      if (!document.body.contains(container)) {
        stopAutoPlay();
        return;
      }
      if (currentStep < UNIFIED_STEPS.length - 1) {
        currentStep += 1;
        render();
      } else {
        stopAutoPlay();
        render();
      }
    }, 2200);
  }

  function buildCapsuleHtml(stepIndex) {
    // Visual tumpukan header berwarna sesuai tahapan 1..9
    const s = stepIndex + 1;
    if (s === 1) {
      return `
        <div class="pdu-capsule-row">
          <span class="pdu-chip chip-data is-focus">Data (HTTP/Aplikasi)</span>
        </div>
      `;
    }
    if (s === 2) {
      return `
        <div class="pdu-capsule-row">
          <span class="pdu-chip chip-tcp is-focus">+ TCP Header (Port 80, Seq)</span>
          <span class="pdu-chip chip-data">Data (HTTP)</span>
        </div>
      `;
    }
    if (s === 3) {
      return `
        <div class="pdu-capsule-row">
          <span class="pdu-chip chip-ip is-focus">+ IP Header (10.0.2.15 ke 10.0.2.5)</span>
          <span class="pdu-chip chip-tcp">TCP Header</span>
          <span class="pdu-chip chip-data">Data (HTTP)</span>
        </div>
      `;
    }
    if (s === 4) {
      return `
        <div class="pdu-capsule-row">
          <span class="pdu-chip chip-mac is-focus">+ MAC Header</span>
          <span class="pdu-chip chip-ip">IP Header</span>
          <span class="pdu-chip chip-tcp">TCP Header</span>
          <span class="pdu-chip chip-data">Data (HTTP)</span>
          <span class="pdu-chip chip-fcs is-focus">+ FCS</span>
        </div>
      `;
    }
    if (s === 5) {
      return `
        <div class="pdu-capsule-row bits-stream-row">
          <span class="pdu-chip chip-bits is-focus">Bits Transmisi: 01101001 01101110 01110100 01100101 ...</span>
        </div>
      `;
    }
    if (s === 6) {
      return `
        <div class="pdu-capsule-row">
          <span class="pdu-chip chip-stripped">MAC Dilepas</span>
          <span class="pdu-chip chip-ip is-focus">IP Header</span>
          <span class="pdu-chip chip-tcp">TCP Header</span>
          <span class="pdu-chip chip-data">Data (HTTP)</span>
          <span class="pdu-chip chip-stripped">FCS Dilepas</span>
        </div>
      `;
    }
    if (s === 7) {
      return `
        <div class="pdu-capsule-row">
          <span class="pdu-chip chip-stripped">IP Header Dilepas</span>
          <span class="pdu-chip chip-tcp is-focus">TCP Header (Cek Port 80)</span>
          <span class="pdu-chip chip-data">Data (HTTP)</span>
        </div>
      `;
    }
    if (s === 8) {
      return `
        <div class="pdu-capsule-row">
          <span class="pdu-chip chip-stripped">TCP Header Dilepas</span>
          <span class="pdu-chip chip-data is-focus">Data (HTTP) Diserahkan ke Aplikasi</span>
        </div>
      `;
    }
    return `
      <div class="pdu-capsule-row">
        <span class="pdu-chip chip-data chip-done is-focus">Data Utuh Terbaca di Aplikasi Penerima</span>
      </div>
    `;
  }

  function render() {
    container.innerHTML = '';
    const stepInfo = UNIFIED_STEPS[currentStep];
    const stepNum = stepInfo.step; // 1..9
    const isLastStep = currentStep === UNIFIED_STEPS.length - 1;

    // 1. Header Widget
    const head = createElement('div', {
      className: 'widget-header',
      innerHTML: `
        <div class="widget-title-group">
          <span class="widget-badge">SIMULATOR INTERAKTIF 1-FRAME UTUH</span>
          <h3 class="widget-heading">Alur Terpadu Enkapsulasi & Dekapsulasi Data (End-to-End)</h3>
          <p class="widget-sub">Amati perjalanan paket data secara utuh dalam satu layar: mulai dari pembungkusan header di <strong>Komputer Pengirim (Kiri)</strong>, pengiriman sinyal <strong>Bits di Media Transmisi (Tengah)</strong>, hingga pembongkaran header di <strong>Komputer Penerima (Kanan)</strong>.</p>
        </div>
      `
    });

    // 2. Stepper 1-9 Bar
    const progressTrack = createElement('div', {
      className: 'widget-step-track unified-nine-track',
      children: UNIFIED_STEPS.map((st, idx) => {
        const isCurrent = idx === currentStep;
        const isPast = idx < currentStep;
        return createElement('button', {
          className: `widget-step-dot ${isCurrent ? 'current' : ''} ${isPast ? 'past' : ''} dot-side-${st.side}`,
          attributes: {
            type: 'button',
            title: `Langkah ${st.step}: ${st.title}`
          },
          innerHTML: `<span>${st.step}</span><small>${st.pdu}</small>`,
          events: {
            click: () => {
              stopAutoPlay();
              currentStep = idx;
              render();
            }
          }
        });
      })
    });

    // 3. SATU FRAME VISUAL TERPADU (PENGIRIM - MEDIA TRANSMISI - PENERIMA)
    const senderLayers = [
      { id: 'app', stepIdx: 0, num: '1', name: 'Application Layer', pdu: 'Data', tag: 'Data HTTP', color: 'layer-color-app' },
      { id: 'transport', stepIdx: 1, num: '2', name: 'Transport Layer', pdu: 'Segment', tag: '+ TCP Header | Data', color: 'layer-color-tcp' },
      { id: 'internet', stepIdx: 2, num: '3', name: 'Internet Layer', pdu: 'Packet', tag: '+ IP Header | TCP | Data', color: 'layer-color-ip' },
      { id: 'link', stepIdx: 3, num: '4', name: 'Network Access', pdu: 'Frame', tag: '+ MAC | IP | TCP | Data | FCS', color: 'layer-color-mac' }
    ];

    const receiverLayers = [
      { id: 'app', stepIdx: 8, num: '9', name: 'Application Layer', pdu: 'Data Utuh', tag: 'Data HTTP Terbaca Utuh', color: 'layer-color-app' },
      { id: 'transport', stepIdx: 7, num: '8', name: 'Transport Layer', pdu: 'Segment ke Data', tag: 'Cek Port 80 & Lepas TCP', color: 'layer-color-tcp' },
      { id: 'internet', stepIdx: 6, num: '7', name: 'Internet Layer', pdu: 'Packet ke Segment', tag: 'Cek IP Tujuan & Lepas IP', color: 'layer-color-ip' },
      { id: 'link', stepIdx: 5, num: '6', name: 'Network Access', pdu: 'Frame ke Packet', tag: 'Cek MAC/FCS & Lepas Frame', color: 'layer-color-mac' }
    ];

    const unifiedFrame = createElement('div', {
      className: 'encap-unified-frame',
      innerHTML: `
        <div class="encap-frame-grid">
          <!-- KOLOM KIRI: KOMPUTER PENGIRIM (ENKAPSULASI) -->
          <div class="encap-node-column sender-column ${stepInfo.side === 'sender' ? 'column-active' : (stepNum > 4 ? 'column-done' : '')}">
            <div class="encap-node-header">
              <span class="node-role-badge badge-sender">1. SISI KIRI - PENGIRIM</span>
              <h4 class="node-title">Enkapsulasi (Bungkus Data)</h4>
              <span class="node-ip-meta">Client: <code>10.0.2.15</code></span>
            </div>
            <div class="encap-layers-stack">
              ${senderLayers.map((ly) => {
                const isActive = currentStep === ly.stepIdx;
                const isDone = currentStep > ly.stepIdx;
                return `
                  <button type="button" class="encap-layer-node ${ly.color} ${isActive ? 'is-current-node' : ''} ${isDone ? 'is-passed-node' : ''}" data-jump-step="${ly.stepIdx}">
                    <div class="layer-node-top">
                      <span class="layer-step-circle">${ly.num}</span>
                      <strong class="layer-node-name">${ly.name}</strong>
                      <span class="layer-pdu-pill">${ly.pdu}</span>
                    </div>
                    <div class="layer-node-formula"><code>${ly.tag}</code></div>
                  </button>
                `;
              }).join('')}
            </div>
            <div class="node-flow-arrow" aria-hidden="true">Turun ke Lapisan Fisik (Bits)</div>
          </div>

          <!-- KOLOM TENGAH: MEDIA TRANSMISI JARINGAN (BITS 0101...) -->
          <div class="encap-media-bridge ${currentStep === 4 ? 'media-active' : (currentStep > 4 ? 'media-done' : '')}">
            <button type="button" class="media-bridge-card" data-jump-step="4">
              <span class="node-role-badge badge-media">2. TENGAH - MEDIA JARINGAN</span>
              <strong class="media-bridge-title">Langkah 5: Transmisi Bits</strong>
              <span class="media-channel-label">Kabel UTP / Fiber / Wi-Fi</span>
              <div class="media-animated-wire">
                <span class="wire-endpoint">TX</span>
                <div class="wire-bit-track">
                  <span class="moving-bits">01011010 11001010</span>
                </div>
                <span class="wire-endpoint">RX</span>
              </div>
              <div class="media-direction-caption">Pengirim - Media - Penerima</div>
            </button>
          </div>

          <!-- KOLOM KANAN: KOMPUTER PENERIMA (DEKAPSULASI) -->
          <div class="encap-node-column receiver-column ${stepInfo.side === 'receiver' ? 'column-active' : (stepNum === 9 ? 'column-done' : '')}">
            <div class="encap-node-header">
              <span class="node-role-badge badge-receiver">3. SISI KANAN - PENERIMA</span>
              <h4 class="node-title">Dekapsulasi (Buka Header)</h4>
              <span class="node-ip-meta">Web Server: <code>10.0.2.5</code></span>
            </div>
            <div class="encap-layers-stack">
              ${receiverLayers.map((ly) => {
                const isActive = currentStep === ly.stepIdx;
                const isDone = currentStep > ly.stepIdx;
                return `
                  <button type="button" class="encap-layer-node ${ly.color} ${isActive ? 'is-current-node' : ''} ${isDone ? 'is-passed-node' : ''}" data-jump-step="${ly.stepIdx}">
                    <div class="layer-node-top">
                      <span class="layer-step-circle">${ly.num}</span>
                      <strong class="layer-node-name">${ly.name}</strong>
                      <span class="layer-pdu-pill">${ly.pdu}</span>
                    </div>
                    <div class="layer-node-formula"><code>${ly.tag}</code></div>
                  </button>
                `;
              }).join('')}
            </div>
            <div class="node-flow-arrow" aria-hidden="true">Naik dari Lapisan Fisik ke Aplikasi</div>
          </div>
        </div>

        <!-- BARIS SOROTAN STRUKTUR HEADER PAKET AKTIF -->
        <div class="encap-active-pdu-strip">
          <div class="pdu-strip-label">Wujud Struktur Paket pada Langkah ${stepNum}:</div>
          ${buildCapsuleHtml(currentStep)}
        </div>
      `
    });

    unifiedFrame.querySelectorAll('[data-jump-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopAutoPlay();
        const target = parseInt(btn.getAttribute('data-jump-step'), 10);
        if (!isNaN(target)) {
          currentStep = target;
          render();
        }
      });
    });

    // 4. Kotak Penjelasan Detail Langkah Aktif (Pil 1 Baris Ringkas)
    const detailBox = createElement('div', {
      className: 'widget-detail-box unified-detail-box',
      innerHTML: `
        <div class="detail-header">
          <span class="detail-step-badge">Langkah ${stepNum}/9 • ${stepInfo.phaseBadge}</span>
          <h4 class="detail-title">${stepInfo.title}</h4>
        </div>
        <div class="detail-meta">
          <span class="detail-pill">Posisi: <strong>${stepInfo.layer}</strong></span>
          <span class="detail-pill">Satuan PDU: <strong>${stepInfo.pdu}</strong></span>
        </div>
        <p class="detail-desc">${stepInfo.desc}</p>
      `
    });

    // 5. Kontrol Navigasi (Putar Otomatis + Step-by-Step 1-9 + Mulai Ulang tanpa duplikasi)
    const controls = createElement('div', {
      className: 'widget-controls unified-encap-controls',
      children: [
        createElement('div', {
          className: 'widget-control-left',
          children: [
            createElement('button', {
              className: 'btn btn-secondary btn-sm',
              attributes: { type: 'button' },
              text: 'Mulai Ulang',
              events: {
                click: () => {
                  stopAutoPlay();
                  currentStep = 0;
                  render();
                }
              }
            }),
            createElement('button', {
              className: `btn ${autoPlayTimer ? 'btn-warning' : 'btn-outline'} btn-sm`,
              attributes: { type: 'button' },
              text: autoPlayTimer ? 'Jeda Simulasi' : 'Putar Otomatis (1–9)',
              events: {
                click: () => toggleAutoPlay()
              }
            })
          ]
        }),
        createElement('div', {
          className: 'widget-control-nav',
          children: [
            createElement('button', {
              className: 'btn btn-secondary btn-sm encap-btn-prev',
              attributes: { type: 'button' },
              text: 'Langkah Sebelumnya',
              disabled: currentStep === 0,
              events: {
                click: () => {
                  stopAutoPlay();
                  if (currentStep > 0) {
                    currentStep--;
                    render();
                  }
                }
              }
            }),
            createElement('button', {
              className: 'btn btn-primary btn-sm encap-btn-next btn-flat-no-shadow',
              attributes: { type: 'button' },
              text: isLastStep ? 'Selesai (9/9)' : `Langkah Selanjutnya (${stepNum + 1}/9)`,
              disabled: isLastStep,
              events: {
                click: () => {
                  if (isLastStep) return;
                  stopAutoPlay();
                  currentStep++;
                  render();
                }
              }
            })
          ]
        })
      ]
    });

    container.appendChild(head);
    container.appendChild(progressTrack);
    container.appendChild(unifiedFrame);
    container.appendChild(detailBox);
    container.appendChild(controls);
  }

  render();
  return container;
}

export default createEncapsulationWidget;
