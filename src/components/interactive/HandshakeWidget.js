/**
 * Interactive Widget: TCP Three-Way Handshake Simulator
 * Simulasi jabat tangan tiga arah (SYN -> SYN-ACK -> ACK) lengkap dengan kalkulasi Seq & Ack (+1).
 */

import { createElement } from '../../utils/dom.js';
import { getDeterministicSimulatorCaseIndex } from '../../utils/antiCheat.js';
import { recordModuleDrillMetric } from '../../utils/activeTimeTracker.js';
import { getStudentScoreSnapshot, showXpRewardModal } from '../XpRewardModal.js';
import {
  isHandshakeChallengeSolved,
  getHandshakeChallengeAnswer,
  markHandshakeChallengeSolved
} from '../../utils/studentProgressHelper.js';

const HANDSHAKE_CHALLENGES = [
  { clientSeq: 740, serverSeq: 1200, expectedAck: 741, deviceLabel: 'laptop klien' },
  { clientSeq: 315, serverSeq: 890, expectedAck: 316, deviceLabel: 'PC Lab TJKT' },
  { clientSeq: 528, serverSeq: 1410, expectedAck: 529, deviceLabel: 'komputer siswa' },
  { clientSeq: 1042, serverSeq: 2300, expectedAck: 1043, deviceLabel: 'workstation Multimedia' },
  { clientSeq: 619, serverSeq: 950, expectedAck: 620, deviceLabel: 'perangkat klien' },
  { clientSeq: 884, serverSeq: 1760, expectedAck: 885, deviceLabel: 'laptop Ruang Guru' },
  { clientSeq: 450, serverSeq: 1125, expectedAck: 451, deviceLabel: 'komputer Tata Usaha' },
  { clientSeq: 1290, serverSeq: 2640, expectedAck: 1291, deviceLabel: 'PC uji koneksi' },
  { clientSeq: 963, serverSeq: 1880, expectedAck: 964, deviceLabel: 'klien Perpustakaan' },
  { clientSeq: 207, serverSeq: 775, expectedAck: 208, deviceLabel: 'laptop praktik' }
];

export function createHandshakeWidget(options = {}) {
  const {
    initialSolved = isHandshakeChallengeSolved(),
    initialAnswer = '',
    onSolved = null
  } = options || {};

  const container = createElement('div', {
    className: 'interactive-widget-card handshake-widget',
    attributes: { 'aria-label': 'Simulator Interaktif TCP Three-Way Handshake' }
  });

  let clientSeq = 100;
  let serverSeq = 500;
  let currentStage = 0; // 0 = idle, 1 = SYN sent, 2 = SYN-ACK sent, 3 = ACK sent (ESTABLISHED)

  const personalChallengeIdx = getDeterministicSimulatorCaseIndex(
    HANDSHAKE_CHALLENGES.length,
    'handshake_formula_v1'
  );
  const activeChallenge = HANDSHAKE_CHALLENGES[personalChallengeIdx];
  const expectedAckStr = String(activeChallenge.expectedAck);

  // Interactive Quiz state
  let testAnswer = initialSolved
    ? (initialAnswer || getHandshakeChallengeAnswer() || expectedAckStr)
    : '';
  let testResult = initialSolved ? true : null; // null | true | false | 'empty'

  function render() {
    container.innerHTML = '';

    // Header
    const head = createElement('div', {
      className: 'widget-header',
      innerHTML: `
        <div class="widget-title-group">
          <span class="widget-badge">SIMULATOR INTERAKTIF</span>
          <h3 class="widget-heading">TCP Three-Way Handshake Simulator</h3>
          <p class="widget-sub">Saksikan bagaimana komputer Klien dan Server bertukar nomor urut (Sequence Number) dan tanda terima (Acknowledgment Number) sebelum data dapat dikirim.</p>
        </div>
      `
    });

    // Sequence Number Configuration inputs
    const configBar = createElement('div', {
      className: 'handshake-config-bar',
      innerHTML: `
        <div class="handshake-input-group">
          <label>Nomor Urut Awal Klien (ISN Client):</label>
          <input type="number" id="hs-client-seq" class="form-input form-input-sm" value="${clientSeq}" min="1" max="9999" ${currentStage > 0 ? 'disabled' : ''} />
        </div>
        <div class="handshake-input-group">
          <label>Nomor Urut Awal Server (ISN Server):</label>
          <input type="number" id="hs-server-seq" class="form-input form-input-sm" value="${serverSeq}" min="1" max="9999" ${currentStage > 0 ? 'disabled' : ''} />
        </div>
      `
    });

    const cInput = configBar.querySelector('#hs-client-seq');
    const sInput = configBar.querySelector('#hs-server-seq');
    if (cInput) {
      cInput.addEventListener('change', (e) => {
        clientSeq = parseInt(e.target.value, 10) || 100;
      });
    }
    if (sInput) {
      sInput.addEventListener('change', (e) => {
        serverSeq = parseInt(e.target.value, 10) || 500;
      });
    }

    // Handshake Graphic Canvas
    const canvas = createElement('div', { className: 'handshake-canvas' });

    const serverAckVal = clientSeq + 1;
    const clientAckVal = serverSeq + 1;

    // Determine Client & Server dynamic state badge classes & text
    let clientStateText = 'CLOSED';
    let clientStateClass = 'state-closed';
    if (currentStage === 1 || currentStage === 2) {
      clientStateText = 'SYN-SENT';
      clientStateClass = 'state-pending';
    } else if (currentStage === 3) {
      clientStateText = 'ESTABLISHED';
      clientStateClass = 'state-established';
    }

    let serverStateText = 'LISTEN';
    let serverStateClass = 'state-listen';
    if (currentStage === 1 || currentStage === 2) {
      serverStateText = 'SYN-RECEIVED';
      serverStateClass = 'state-pending';
    } else if (currentStage === 3) {
      serverStateText = 'ESTABLISHED';
      serverStateClass = 'state-established';
    }

    canvas.innerHTML = `
      <div class="handshake-endpoints">
        <div class="endpoint client-endpoint">
          <div class="endpoint-icon-circle" aria-label="Ikon Laptop Siswa">
            <svg class="endpoint-svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/>
            </svg>
          </div>
          <div class="endpoint-name">Client (Laptop Siswa)</div>
          <div class="endpoint-state ${clientStateClass}">
            Status: ${clientStateText}
          </div>
        </div>

        <div class="endpoint-wire-area">
          <!-- Step 1: SYN Packet -->
          <div class="packet-arrow arrow-step-1 ${currentStage >= 1 ? 'packet-active packet-anim' : ''}">
            <div class="packet-tag ${currentStage === 1 ? 'pulse-tag' : ''}">
              <strong>1. SYN</strong> <span>Seq = ${clientSeq}</span>
            </div>
            <div class="packet-line to-right" aria-hidden="true">
              <span class="packet-shaft"></span>
              <svg class="packet-head" width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M1 1.5L10.5 6L1 10.5V1.5Z" fill="currentColor"/>
              </svg>
            </div>
          </div>

          <!-- Step 2: SYN-ACK Packet -->
          <div class="packet-arrow arrow-step-2 ${currentStage >= 2 ? 'packet-active packet-anim' : ''}">
            <div class="packet-tag ${currentStage === 2 ? 'pulse-tag' : ''}">
              <strong>2. SYN-ACK</strong> <span>Seq = ${serverSeq}, Ack = ${serverAckVal}</span>
            </div>
            <div class="packet-line to-left" aria-hidden="true">
              <svg class="packet-head" width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M11 1.5L1.5 6L11 10.5V1.5Z" fill="currentColor"/>
              </svg>
              <span class="packet-shaft"></span>
            </div>
          </div>

          <!-- Step 3: ACK Packet -->
          <div class="packet-arrow arrow-step-3 ${currentStage >= 3 ? 'packet-active packet-anim' : ''}">
            <div class="packet-tag ${currentStage === 3 ? 'pulse-tag' : ''}">
              <strong>3. ACK</strong> <span>Seq = ${serverAckVal}, Ack = ${clientAckVal}</span>
            </div>
            <div class="packet-line to-right" aria-hidden="true">
              <span class="packet-shaft"></span>
              <svg class="packet-head" width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M1 1.5L10.5 6L1 10.5V1.5Z" fill="currentColor"/>
              </svg>
            </div>
          </div>
        </div>

        <div class="endpoint server-endpoint">
          <div class="endpoint-icon-circle" aria-label="Ikon Server Sekolah">
            <svg class="endpoint-svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <rect width="20" height="8" x="2" y="2" rx="2" ry="2"/>
              <rect width="20" height="8" x="2" y="14" rx="2" ry="2"/>
              <line x1="6" x2="6.01" y1="6" y2="6"/>
              <line x1="6" x2="6.01" y1="18" y2="18"/>
            </svg>
          </div>
          <div class="endpoint-name">Server (Web Sekolah)</div>
          <div class="endpoint-state ${serverStateClass}">
            Status: ${serverStateText}
          </div>
        </div>
      </div>
    `;

    // Action Step Controls (1 Tombol Tunggal Statis + Reset Koneksi)
    const nextButtonLabels = [
      'Langkah Selanjutnya (1/3): Kirim SYN',
      'Langkah Selanjutnya (2/3): Balas SYN-ACK',
      'Langkah Selanjutnya (3/3): Kirim ACK',
      'Koneksi Terbuka (3/3)'
    ];
    const isEstablished = currentStage >= 3;

    const actionControls = createElement('div', {
      className: 'handshake-actions',
      children: [
        createElement('button', {
          className: 'btn btn-outline btn-sm hs-reset-btn btn-flat-no-shadow',
          attributes: { type: 'button' },
          text: 'Reset Koneksi',
          disabled: currentStage === 0,
          events: {
            click: () => {
              currentStage = 0;
              render();
            }
          }
        }),
        createElement('button', {
          className: 'btn btn-primary btn-sm hs-next-btn btn-flat-no-shadow',
          attributes: { type: 'button' },
          text: nextButtonLabels[currentStage] || nextButtonLabels[3],
          disabled: isEstablished,
          events: {
            click: () => {
              if (currentStage < 3) {
                currentStage += 1;
                render();
              }
            }
          }
        })
      ]
    });

    // Explanation Card for Active Step
    const explanations = [
      'Koneksi masih tertutup. Tentukan nilai Initial Sequence Number (ISN) lalu klik tombol <strong>"Langkah Selanjutnya"</strong> untuk memulai jabat tangan.',
      `<strong>Langkah 1 (SYN):</strong> Klien mengirim paket SYN dengan <code>Seq = ${clientSeq}</code>. Klien berkata: <em>"Halo Server, saya ingin membuka koneksi, ini nomor urut awal saya!"</em>`,
      `<strong>Langkah 2 (SYN-ACK):</strong> Server menerima pesan klien lalu membalas SYN-ACK dengan <code>Seq = ${serverSeq}</code> dan <code>Ack = ${serverAckVal}</code> (${clientSeq} + 1). Server berkata: <em>"Halo Klien, saya terima Seq ${clientSeq} kamu! Ini nomor urut awal saya, tolong konfirmasi!"</em>`,
      `<strong>Langkah 3 (ACK):</strong> Klien mengonfirmasi balik dengan <code>Ack = ${clientAckVal}</code> (${serverSeq} + 1). Status koneksi kini <strong>ESTABLISHED</strong>! Keduanya sekarang dapat saling mengirim data pesan HTTP secara aman dan berurutan.`
    ];

    const explanationCard = createElement('div', {
      className: `handshake-step-explanation ${currentStage === 3 ? 'connection-success' : ''}`,
      innerHTML: `
        <div class="explanation-text">${explanations[currentStage]}</div>
      `
    });

    const isSolved = testResult === true;

    // Mini Practice Challenge Box (1 Kasus Unik per Akun Siswa)
    const challengeBox = createElement('div', {
      className: `handshake-challenge card ${isSolved ? 'is-challenge-solved' : ''}`,
      innerHTML: `
        <div class="challenge-header">
          <div class="challenge-header-title">
            <h4>Uji Pemahaman Rumus +1 Handshake</h4>
          </div>
          ${isSolved ? '<span class="badge badge-success challenge-verified-badge">TERVERIFIKASI</span>' : '<span class="badge badge-warning challenge-required-badge">WAJIB DIISI</span>'}
        </div>
        <p class="challenge-desc">Jika sebuah ${activeChallenge.deviceLabel} memulai jabat tangan dengan nomor <code class="challenge-code-badge">Seq = ${activeChallenge.clientSeq}</code> dan Server memiliki nomor awal <code class="challenge-code-badge">Seq = ${activeChallenge.serverSeq}</code>, berapakah nilai <strong>Acknowledgment (Ack)</strong> yang dikirim Server pada paket SYN-ACK?</p>
        ${!isSolved ? '<p class="challenge-required-note" style="font-size: 0.82rem; color: var(--color-text-muted); margin: -0.5rem 0 0.85rem 0;">Bagian ini wajib diisi dan dijawab benar untuk mendapatkan poin XP serta melanjutkan ke materi selanjutnya.</p>' : ''}
        <div class="challenge-action-row">
          <div class="challenge-input-group ${isSolved ? 'is-solved' : ''}">
            <label for="hs-test-input" class="challenge-addon">Ack =</label>
            <input type="text" id="hs-test-input" class="challenge-input" placeholder="Masukkan nilai" value="${testAnswer}" autocomplete="off" ${isSolved ? 'disabled readonly' : ''} />
          </div>
          ${!isSolved ? '<button type="button" id="hs-test-btn" class="btn btn-primary btn-sm btn-flat-no-shadow">Periksa Hasil</button>' : ''}
        </div>
        <div id="hs-test-feedback" class="challenge-feedback" style="${testResult === null ? 'display:none' : ''}">
          ${testResult === true
          ? `<div class="challenge-feedback-msg is-correct">Jawaban tepat! Server mengonfirmasi penerimaan Sequence Number Klien dengan nilai Ack = <strong>${expectedAckStr}</strong>.</div>`
          : (testResult === 'empty'
            ? '<div class="challenge-feedback-msg is-warning">Silakan ketik angka jawaban terlebih dahulu sebelum memeriksa hasil.</div>'
            : '<div class="challenge-feedback-msg is-wrong">Belum tepat. Petunjuk: Nilai Ack pada paket balasan selalu dihitung dari Sequence Number pengirim (Klien) yang ditambah 1. Periksa kembali nomor Seq milik Klien!</div>')
        }
        </div>
      `
    });

    function submitChallengeAnswer() {
      if (testResult === true || isHandshakeChallengeSolved()) return;
      const currentInput = container.querySelector('#hs-test-input');
      const val = (currentInput?.value || '').trim();
      if (!val) {
        testResult = 'empty';
        render();
        container.querySelector('#hs-test-input')?.focus();
        return;
      }
      testAnswer = val;
      const isCorrect = testAnswer === expectedAckStr;
      testResult = isCorrect;
      if (isCorrect) {
        const beforeSnap = getStudentScoreSnapshot();
        markHandshakeChallengeSolved(testAnswer);
        const syncPromise = recordModuleDrillMetric('modul1', { drillSolved: true });
        const afterSnap = getStudentScoreSnapshot();
        const gainedXp = Math.max(15, afterSnap.totalXp - beforeSnap.totalXp);

        Promise.resolve(syncPromise)
          .then((res) => {
            const syncedTotalXp =
              res && typeof res.totalXp === 'number' ? res.totalXp : afterSnap.totalXp;
            showXpRewardModal({
              categoryBadge: 'UJI PEMAHAMAN MODUL 1',
              subtitle: 'Uji pemahaman TCP Three-Way Handshake selesai.',
              gainedXp,
              totalXp: syncedTotalXp
            });
          })
          .catch(() => {
            showXpRewardModal({
              categoryBadge: 'UJI PEMAHAMAN MODUL 1',
              subtitle: 'Uji pemahaman TCP Three-Way Handshake selesai.',
              gainedXp,
              totalXp: afterSnap.totalXp
            });
          });
      } else {
        recordModuleDrillMetric('modul1', { wrongDelta: 1 });
      }
      render();
      if (isCorrect) {
        if (typeof onSolved === 'function') {
          onSolved(testAnswer);
        }
      } else {
        container.querySelector('#hs-test-input')?.focus();
      }
    }

    const testInput = challengeBox.querySelector('#hs-test-input');
    const testBtn = challengeBox.querySelector('#hs-test-btn');
    if (testInput && !isSolved) {
      if (testBtn) {
        testBtn.addEventListener('click', submitChallengeAnswer);
      }
      testInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          submitChallengeAnswer();
        }
      });
    }

    container.appendChild(head);
    container.appendChild(configBar);
    container.appendChild(canvas);
    container.appendChild(actionControls);
    container.appendChild(explanationCard);
    container.appendChild(challengeBox);
  }

  render();
  return container;
}

export default createHandshakeWidget;

