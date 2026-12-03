/**
 * LAPS Mission Page : Practical Missions & Final CTF Challenge
 * 1. Modul 1 Practical Mission: /misi/modul-1 (Encapsulation & TCP 3-Way Handshake + 4 Tahap LAPS-Heuristik)
 * 2. Modul 2 Practical Mission: /misi/modul-2 (IPv4 Configuration & LAN Troubleshooting + Ping Simulator + 4 Tahap LAPS-Heuristik)
 * 3. Final CTF Challenge: /misi/ctf-wireshark (Wireshark Network Forensics : Challenge 1: Follow the Leader)
 */

import { createElement } from '../utils/dom.js';
import { router } from '../app/router.js';
import { MODULES_DATA } from '../data/modulesData.js';
import {
  areAllSectionsCompleted,
  isPracticeCompleted,
  isModuleFullyCompleted,
  isCtfUnlocked,
  isCtfCompleted,
  markMissionCompleted,
  getModuleSectionState,
  getCtfStageProgress,
  saveCtfStageProgress,
  getLapsStageProgress,
  saveLapsStageProgress,
  isPreviewUnlockAllUser
} from '../utils/studentProgressHelper.js';
import {
  recordLapsStepAttempt,
  markCtfStartedTelemetry,
  recordCtfStageAttempt,
  recordCtfSimulatorActivity,
  markCtfCompletedTelemetry,
  getUserTelemetry
} from '../utils/researchAnalyticsHelper.js';
import {
  attachPageAntiCheatGuard,
  attachReasoningAntiPasteGuard,
  attachAnswerFieldIntegrityGuard,
  attachStudentWatermark,
  detectGibberishOrRepetitiveText
} from '../utils/antiCheat.js';
import {
  getPersonalizedPracticeSteps,
  LAPS_STEPPER_LABELS,
  CTF_CONCEPT_LINKS
} from '../utils/questionVariantsHelper.js';
import { flushActiveTimeSession, lockActiveTimeSession } from '../utils/activeTimeTracker.js';
import { api } from '../api/client.js';
import { getStudentScoreSnapshot, showXpRewardModal } from '../components/XpRewardModal.js';

// Exact 10 packets from FollowTheLeader.pcap (CTF Academy Challenge 1)
const PCAP_PACKETS = [
  {
    no: 1,
    time: '0.000000',
    source: '10.0.2.15',
    destination: '10.0.2.5',
    protocol: 'TCP',
    length: 74,
    info: '41902 ke 80 [SYN] Seq=0 Win=29200 Len=0 MSS=1460',
    details: [
      'Frame 1: 74 bytes on wire (592 bits), 74 bytes captured (592 bits)',
      'Ethernet II, Src: PcsCompu_95:8c:5e (08:00:27:95:8c:5e), Dst: PcsCompu_11:b5:44 (08:00:27:11:b5:44)',
      'Internet Protocol Version 4, Src: 10.0.2.15, Dst: 10.0.2.5 (TTL: 64, Proto: TCP)',
      'Transmission Control Protocol, Src Port: 41902, Dst Port: 80, Seq: 0, Len: 0 [SYN] (TSval=286082833, TSecr=0)'
    ],
    ascii: '....D...^..E.<..@.@.a.......P....c.....r..B........G........'
  },
  {
    no: 2,
    time: '0.000628',
    source: '10.0.2.5',
    destination: '10.0.2.15',
    protocol: 'TCP',
    length: 74,
    info: '80 ke 41902 [SYN, ACK] Seq=0 Ack=1 Win=28960 Len=0 MSS=1460',
    details: [
      'Frame 2: 74 bytes on wire (592 bits), 74 bytes captured (592 bits)',
      'Ethernet II, Src: PcsCompu_11:b5:44 (08:00:27:11:b5:44), Dst: PcsCompu_95:8c:5e (08:00:27:95:8c:5e)',
      'Internet Protocol Version 4, Src: 10.0.2.5, Dst: 10.0.2.15 (TTL: 64, Proto: TCP)',
      'Transmission Control Protocol, Src Port: 80, Dst Port: 41902, Seq: 0, Ack: 1, Len: 0 [SYN, ACK] (TSval=2045371631, TSecr=286082833)'
    ],
    ascii: '.......^..D.E.<..@.@.........P............r..B..............'
  },
  {
    no: 3,
    time: '0.000696',
    source: '10.0.2.15',
    destination: '10.0.2.5',
    protocol: 'TCP',
    length: 66,
    info: '41902 ke 80 [ACK] Seq=1 Ack=1 Win=29312 Len=0',
    details: [
      'Frame 3: 66 bytes on wire (528 bits), 66 bytes captured (528 bits)',
      'Ethernet II, Src: PcsCompu_95:8c:5e (08:00:27:95:8c:5e), Dst: PcsCompu_11:b5:44 (08:00:27:11:b5:44)',
      'Internet Protocol Version 4, Src: 10.0.2.15, Dst: 10.0.2.5 (TTL: 64, Proto: TCP)',
      'Transmission Control Protocol, Src Port: 41902, Dst Port: 80, Seq: 1, Ack: 1, Len: 0 [ACK] (TSval=286082834, TSecr=2045371631)'
    ],
    ascii: '....D...^..E.4..@.@.a.......P....c.....r..B.................'
  },
  {
    no: 4,
    time: '0.000803',
    source: '10.0.2.15',
    destination: '10.0.2.5',
    protocol: 'HTTP',
    length: 417,
    info: 'GET / HTTP/1.1',
    details: [
      'Frame 4: 417 bytes on wire (3336 bits), 417 bytes captured (3336 bits)',
      'Ethernet II, Src: PcsCompu_95:8c:5e (08:00:27:95:8c:5e), Dst: PcsCompu_11:b5:44 (08:00:27:11:b5:44)',
      'Internet Protocol Version 4, Src: 10.0.2.15, Dst: 10.0.2.5 (TTL: 64, Proto: TCP)',
      'Transmission Control Protocol, Src Port: 41902, Dst Port: 80, Seq: 1, Ack: 1, Len: 351',
      'Hypertext Transfer Protocol: GET / HTTP/1.1'
    ],
    ascii: 'GET / HTTP/1.1\nHost: 10.0.2.5\nUser-Agent: Mozilla/5.0 (X11; Linux x86_64; rv:60.0)\nAccept: text/html,application/xhtml+xml\nConnection: keep-alive'
  },
  {
    no: 5,
    time: '0.000844',
    source: '10.0.2.5',
    destination: '10.0.2.15',
    protocol: 'TCP',
    length: 66,
    info: '80 ke 41902 [ACK] Seq=1 Ack=352 Win=30080 Len=0',
    details: [
      'Frame 5: 66 bytes on wire (528 bits), 66 bytes captured (528 bits)',
      'Ethernet II, Src: PcsCompu_11:b5:44 (08:00:27:11:b5:44), Dst: PcsCompu_95:8c:5e (08:00:27:95:8c:5e)',
      'Internet Protocol Version 4, Src: 10.0.2.5, Dst: 10.0.2.15 (TTL: 64, Proto: TCP)',
      'Transmission Control Protocol, Src Port: 80, Dst Port: 41902, Seq: 1, Ack: 352, Len: 0 [ACK] (TSval=2045371631, TSecr=286082834)'
    ],
    ascii: '.......^..D.E.4..@.@.........P.........v..r..B..............'
  },
  {
    no: 6,
    time: '0.052062',
    source: '10.0.2.5',
    destination: '10.0.2.15',
    protocol: 'TCP',
    length: 66,
    info: '80 ke 41902 [ACK] Seq=1 Ack=352 Win=30080 Len=0',
    details: [
      'Frame 6: 66 bytes on wire (528 bits), 66 bytes captured (528 bits)',
      'Ethernet II, Src: PcsCompu_11:b5:44 (08:00:27:11:b5:44), Dst: PcsCompu_95:8c:5e (08:00:27:95:8c:5e)',
      'Internet Protocol Version 4, Src: 10.0.2.5, Dst: 10.0.2.15 (TTL: 64, Proto: TCP)',
      'Transmission Control Protocol, Src Port: 80, Dst Port: 41902, Seq: 1, Ack: 352, Len: 0 [ACK] (TSval=2045371683, TSecr=286082834)'
    ],
    ascii: '.......^..D.E.4..@.@.........P.........v..r..C..............'
  },
  {
    no: 7,
    time: '0.052601',
    source: '10.0.2.5',
    destination: '10.0.2.15',
    protocol: 'HTTP',
    length: 360,
    info: 'HTTP/1.0 200 OK (text/html)',
    details: [
      'Frame 7: 360 bytes on wire (2880 bits), 360 bytes captured (2880 bits)',
      'Ethernet II, Src: PcsCompu_11:b5:44 (08:00:27:11:b5:44), Dst: PcsCompu_95:8c:5e (08:00:27:95:8c:5e)',
      'Internet Protocol Version 4, Src: 10.0.2.5, Dst: 10.0.2.15 (TTL: 64, Proto: TCP)',
      'Transmission Control Protocol, Src Port: 80, Dst Port: 41902, Seq: 1, Ack: 352, Len: 294 [PSH, ACK]',
      'Hypertext Transfer Protocol: HTTP/1.0 200 OK',
      'Line-based text data: text/html (5 lines)'
    ],
    ascii: 'HTTP/1.0 200 OK\nServer: SimpleHTTP/0.6 Python/3.7.3rc1\nContent-Type: text/html\nContent-Length: 105\n\n<h1>My Flag Web Page</h1>\n<p>Hi there! Have a flag!</p>\n<p>Here is your flag: ctfa{terrific_traffic}</p>'
  },
  {
    no: 8,
    time: '0.052627',
    source: '10.0.2.5',
    destination: '10.0.2.15',
    protocol: 'TCP',
    length: 66,
    info: '80 ke 41902 [FIN, ACK] Seq=295 Ack=352 Win=30080 Len=0',
    details: [
      'Frame 8: 66 bytes on wire (528 bits), 66 bytes captured (528 bits)',
      'Ethernet II, Src: PcsCompu_11:b5:44 (08:00:27:11:b5:44), Dst: PcsCompu_95:8c:5e (08:00:27:95:8c:5e)',
      'Internet Protocol Version 4, Src: 10.0.2.5, Dst: 10.0.2.15 (TTL: 64, Proto: TCP)',
      'Transmission Control Protocol, Src Port: 80, Dst Port: 41902, Seq: 295, Ack: 352, Len: 0 [FIN, ACK] (TSval=2045371683, TSecr=286082834)'
    ],
    ascii: '.......^..D.E.4..@.@.........P......*..v..r..C..............'
  },
  {
    no: 9,
    time: '0.052951',
    source: '10.0.2.15',
    destination: '10.0.2.5',
    protocol: 'TCP',
    length: 66,
    info: '41902 ke 80 [FIN, ACK] Seq=352 Ack=295 Win=30336 Len=0',
    details: [
      'Frame 9: 66 bytes on wire (528 bits), 66 bytes captured (528 bits)',
      'Ethernet II, Src: PcsCompu_95:8c:5e (08:00:27:95:8c:5e), Dst: PcsCompu_11:b5:44 (08:00:27:11:b5:44)',
      'Internet Protocol Version 4, Src: 10.0.2.15, Dst: 10.0.2.5 (TTL: 64, Proto: TCP)',
      'Transmission Control Protocol, Src Port: 41902, Dst Port: 80, Seq: 352, Ack: 295, Len: 0 [FIN, ACK] (TSval=286082886, TSecr=2045371682)'
    ],
    ascii: '....D...^..E.4..@.@.a.......P...............'
  },
  {
    no: 10,
    time: '0.053791',
    source: '10.0.2.5',
    destination: '10.0.2.15',
    protocol: 'TCP',
    length: 66,
    info: '80 ke 41902 [ACK] Seq=295 Ack=353 Win=30080 Len=0',
    details: [
      'Frame 10: 66 bytes on wire (528 bits), 66 bytes captured (528 bits)',
      'Ethernet II, Src: PcsCompu_11:b5:44 (08:00:27:11:b5:44), Dst: PcsCompu_95:8c:5e (08:00:27:95:8c:5e)',
      'Internet Protocol Version 4, Src: 10.0.2.5, Dst: 10.0.2.15 (TTL: 64, Proto: TCP)',
      'Transmission Control Protocol, Src Port: 80, Dst Port: 41902, Seq: 295, Ack: 353, Len: 0 [ACK] (TSval=2045371684, TSecr=286082886)'
    ],
    ascii: '.......^..D.E.4..@.@.........P...............'
  }
];

/**
 * Batas minimal jumlah kata & utilitas validasi Pertanyaan 2 (Penalaran LAPS-Heuristik).
 */
const MIN_REASONING_WORDS = 20;
const PRACTICE_MIN_REASONING_WORDS = 10;

const CTF_CASE_DESCRIPTION =
  'Kami berhasil menangkap lalu lintas jaringan dari sebuah situs web internal pada berkas FollowTheLeader.pcap yang diyakini menyimpan sebuah kode rahasia (Flag). Sebagai analis forensik jaringan, tugas utamamu adalah menemukan kode Flag tersebut. Kamu dibebaskan memilih strategi dan fitur analisis pada Simulator Wireshark di panel kanan (baik melalui penyaringan Display Filter, pemeriksaan panel Packet Details / Packet Bytes, maupun rekonstruksi Follow TCP Stream), kemudian uraikan dasar analisis dan langkah berpikirmu pada keempat tahapan berikut.';

function countWords(text) {
  const trimmed = String(text || '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

function normalizeCopyText(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function isCopiedFromCaseDescription(reasoningText, caseDescriptionText) {
  const normReas = normalizeCopyText(reasoningText);
  const normCase = normalizeCopyText(caseDescriptionText);
  if (!normReas || !normCase) return false;

  if (normReas.length >= 20 && normCase.includes(normReas)) {
    return true;
  }

  const caseWords = normCase.split(' ').filter(Boolean);
  const WINDOW = 8;
  if (caseWords.length >= WINDOW) {
    for (let i = 0; i <= caseWords.length - WINDOW; i++) {
      const slice = caseWords.slice(i, i + WINDOW).join(' ');
      if (normReas.includes(slice)) {
        return true;
      }
    }
  }
  return false;
}

function escapeInlineHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wrapFeedbackHtml(htmlContent) {
  const str = String(htmlContent || '').trim();
  if (str.startsWith('<div class="feedback-content')) {
    return str;
  }
  return `<div class="feedback-content leading-relaxed">${str}</div>`;
}

/**
 * Latihan praktik berformat isian singkat (bukan pilihan ganda).
 * Satu pertanyaan per tahap, kolom jawaban mengikuti panjang jawaban (_ _ _).
 */
function buildBlankPattern(answer) {
  const str = String(answer || '').trim();
  if (str.toLowerCase().startsWith('ctfa{') && str.endsWith('}')) {
    const inner = str.slice(5, -1);
    const innerPattern = inner.split('').map(() => '_').join(' ');
    return `_ _ _ _ { ${innerPattern} }`;
  }
  return str
    .split(' ')
    .map(word => word.split('').map(ch => (/[A-Za-z0-9]/.test(ch) ? '_' : ch)).join(' '))
    .join('    ');
}

function buildMaskedSlots(template, inputVal) {
  let val = String(inputVal || '').trim();
  const isFlag = template.toLowerCase().startsWith('ctfa{') && template.endsWith('}');

  if (isFlag) {
    const innerTemplate = template.slice(5, -1);

    // Parse val into prefix chars (for ctfa) and inner chars
    let prefixChars = [];
    let innerChars = [];

    if (/^ctfa\{/i.test(val)) {
      // User typed or pasted with ctfa{
      prefixChars = ['c', 't', 'f', 'a'];
      let rest = val.replace(/^ctfa\{/i, '');
      if (rest.endsWith('}')) {
        rest = rest.slice(0, -1);
      }
      innerChars = rest.split('');
    } else if (val.toLowerCase().startsWith('ctfa')) {
      // User typed ctfa without { yet
      prefixChars = ['c', 't', 'f', 'a'];
      let rest = val.slice(4);
      if (rest.startsWith('{')) rest = rest.slice(1);
      if (rest.endsWith('}')) rest = rest.slice(0, -1);
      innerChars = rest.split('');
    } else if (val.length <= 4 && 'ctfa'.startsWith(val.toLowerCase())) {
      // User is typing prefix char by char: 'c', 'ct', 'ctf'
      prefixChars = val.toLowerCase().split('');
      innerChars = [];
    } else if (val.length > 4 && !val.toLowerCase().startsWith('c')) {
      // User likely typed or pasted the inner payload directly!
      prefixChars = ['c', 't', 'f', 'a'];
      let rest = val;
      if (rest.endsWith('}')) rest = rest.slice(0, -1);
      innerChars = rest.split('');
    } else {
      const allChars = val.split('');
      prefixChars = allChars.slice(0, 4);
      let remaining = allChars.slice(4);
      if (remaining.length > 0 && remaining[0] === '{') {
        remaining = remaining.slice(1);
      }
      if (remaining.length > 0 && remaining[remaining.length - 1] === '}') {
        remaining = remaining.slice(0, -1);
      }
      innerChars = remaining;
    }

    const slots = [];

    // 4 slots for ctfa
    for (let i = 0; i < 4; i++) {
      if (i < prefixChars.length) {
        slots.push({ char: prefixChars[i], type: 'filled' });
      } else {
        slots.push({ char: '_', type: 'empty' });
      }
    }

    // Separator {
    slots.push({ char: '{', type: 'separator' });

    // Inner slots
    let innerIdx = 0;
    for (let i = 0; i < innerTemplate.length; i++) {
      if (innerIdx < innerChars.length) {
        slots.push({ char: innerChars[innerIdx], type: 'filled' });
        innerIdx++;
      } else {
        slots.push({ char: '_', type: 'empty' });
      }
    }

    // Extra chars if user typed longer than template
    while (innerIdx < innerChars.length) {
      slots.push({ char: innerChars[innerIdx], type: 'extra' });
      innerIdx++;
    }

    // Separator }
    slots.push({ char: '}', type: 'separator' });

    return slots;
  }

  const rawChars = val.split('');
  let rawIdx = 0;
  const slots = [];
  const isFillable = (ch) => /[A-Za-z0-9]/.test(ch);

  for (let i = 0; i < template.length; i++) {
    const targetChar = template[i];

    if (!isFillable(targetChar)) {
      if (rawIdx < rawChars.length && (rawChars[rawIdx] === targetChar || (targetChar === ' ' && rawChars[rawIdx] === ' '))) {
        rawIdx++;
      }
      slots.push({ char: targetChar, type: targetChar === ' ' ? 'space' : 'separator' });
    } else {
      if (rawIdx < rawChars.length) {
        while (rawIdx < rawChars.length && !isFillable(rawChars[rawIdx])) {
          rawIdx++;
        }
        if (rawIdx < rawChars.length) {
          const rawChar = rawChars[rawIdx];
          const displayChar = (targetChar.toUpperCase() === targetChar && targetChar.toLowerCase() !== targetChar)
            ? rawChar.toUpperCase()
            : rawChar;
          slots.push({ char: displayChar, type: 'filled' });
          rawIdx++;
        } else {
          slots.push({ char: '_', type: 'empty' });
        }
      } else {
        slots.push({ char: '_', type: 'empty' });
      }
    }
  }

  while (rawIdx < rawChars.length) {
    slots.push({ char: rawChars[rawIdx], type: 'extra' });
    rawIdx++;
  }

  return slots;
}

function cleanAnswer(val) {
  return String(val || '').trim().toLowerCase();
}

function formatIpAnswerForSave(template, rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return '';
  if (!String(template || '').includes('.')) return trimmed;
  if (trimmed.includes('.')) return trimmed;
  const digitsOnly = trimmed.replace(/[^0-9]/g, '');
  if (!digitsOnly) return trimmed;
  const segments = String(template).trim().split('.');
  const totalTemplateDigits = segments.reduce((sum, seg) => sum + seg.length, 0);
  if (digitsOnly.length === totalTemplateDigits) {
    let offset = 0;
    return segments.map((seg) => {
      const part = digitsOnly.slice(offset, offset + seg.length);
      offset += seg.length;
      return part;
    }).join('.');
  }
  if (digitsOnly === '10025') return '10.0.2.5';
  if (digitsOnly === '100215') return '10.0.2.15';
  if (digitsOnly === '100520') return '10.0.5.20';
  if (digitsOnly === '100510') return '10.0.5.10';
  return trimmed;
}

function extractPacketTcpPorts(pkt) {
  const ports = new Set();
  const detailText = Array.isArray(pkt.details) ? pkt.details.join('\n') : '';
  const srcMatch = detailText.match(/Src Port:\s*(\d+)/i);
  const dstMatch = detailText.match(/Dst Port:\s*(\d+)/i);
  if (srcMatch) ports.add(srcMatch[1]);
  if (dstMatch) ports.add(dstMatch[1]);
  const infoMatch = String(pkt.info || '').match(/Port\s+(\d+)\s+ke\s+(\d+)/i);
  if (infoMatch) {
    ports.add(infoMatch[1]);
    ports.add(infoMatch[2]);
  }
  return ports;
}

function packetHasTcpLayer(pkt) {
  if (String(pkt.protocol || '').toLowerCase() === 'tcp') return true;
  if (Array.isArray(pkt.details)) {
    return pkt.details.some(line => /transmission control protocol/i.test(line));
  }
  return false;
}

function evaluatePracticeDisplayFilter(packets, rawFilter) {
  const trimmed = String(rawFilter || '').trim();
  if (!trimmed) {
    return { packets, valid: true, activeFilter: '' };
  }

  const lower = trimmed.toLowerCase();
  const compact = lower.replace(/\s+/g, '');

  // Protocol filters
  if (lower === 'tcp') {
    return { packets: packets.filter(packetHasTcpLayer), valid: true, activeFilter: trimmed };
  }
  if (lower === 'http') {
    return {
      packets: packets.filter(p => String(p.protocol || '').toLowerCase() === 'http'),
      valid: true,
      activeFilter: trimmed
    };
  }
  if (lower === 'http.request') {
    return {
      packets: packets.filter(p => String(p.protocol || '').toLowerCase() === 'http' && /\b(get|post|put|delete|head)\b/i.test(p.info || '')),
      valid: true,
      activeFilter: trimmed
    };
  }
  if (lower === 'http.response') {
    return {
      packets: packets.filter(p => String(p.protocol || '').toLowerCase() === 'http' && /http\/1\.[01]\s+\d{3}/i.test(p.info || '')),
      valid: true,
      activeFilter: trimmed
    };
  }
  if (['icmp', 'udp', 'arp', 'dns', 'tls', 'ssl', 'ftp', 'ssh'].includes(lower)) {
    return {
      packets: packets.filter(p => String(p.protocol || '').toLowerCase() === lower),
      valid: true,
      activeFilter: trimmed
    };
  }

  // IP address filters: ip.addr == X, ip.src == X, ip.dst == X
  const ipAddrMatch = compact.match(/^ip\.addr==([0-9]{1,3}(?:\.[0-9]{1,3}){3})$/);
  if (ipAddrMatch) {
    const targetIp = ipAddrMatch[1];
    return {
      packets: packets.filter(p => p.source === targetIp || p.destination === targetIp),
      valid: true,
      activeFilter: trimmed
    };
  }

  const ipSrcMatch = compact.match(/^ip\.src==([0-9]{1,3}(?:\.[0-9]{1,3}){3})$/);
  if (ipSrcMatch) {
    const targetIp = ipSrcMatch[1];
    return {
      packets: packets.filter(p => p.source === targetIp),
      valid: true,
      activeFilter: trimmed
    };
  }

  const ipDstMatch = compact.match(/^ip\.dst==([0-9]{1,3}(?:\.[0-9]{1,3}){3})$/);
  if (ipDstMatch) {
    const targetIp = ipDstMatch[1];
    return {
      packets: packets.filter(p => p.destination === targetIp),
      valid: true,
      activeFilter: trimmed
    };
  }

  // TCP port filters: tcp.port == N, tcp.srcport == N, tcp.dstport == N
  const tcpPortMatch = compact.match(/^tcp\.port==(\d{1,5})$/);
  if (tcpPortMatch) {
    const targetPort = tcpPortMatch[1];
    return {
      packets: packets.filter(p => extractPacketTcpPorts(p).has(targetPort)),
      valid: true,
      activeFilter: trimmed
    };
  }

  const tcpSrcPortMatch = compact.match(/^tcp\.srcport==(\d{1,5})$/);
  if (tcpSrcPortMatch) {
    const targetPort = tcpSrcPortMatch[1];
    return {
      packets: packets.filter(p => {
        const detailText = Array.isArray(p.details) ? p.details.join('\n') : '';
        const m = detailText.match(/Src Port:\s*(\d+)/i);
        return m ? m[1] === targetPort : false;
      }),
      valid: true,
      activeFilter: trimmed
    };
  }

  const tcpDstPortMatch = compact.match(/^tcp\.dstport==(\d{1,5})$/);
  if (tcpDstPortMatch) {
    const targetPort = tcpDstPortMatch[1];
    return {
      packets: packets.filter(p => {
        const detailText = Array.isArray(p.details) ? p.details.join('\n') : '';
        const m = detailText.match(/Dst Port:\s*(\d+)/i);
        return m ? m[1] === targetPort : false;
      }),
      valid: true,
      activeFilter: trimmed
    };
  }

  return { packets: [], valid: false, activeFilter: trimmed };
}

function createInteractivePcapCard(caseStudy) {
  const packets = caseStudy?.packets;
  if (!packets || !packets.length) return null;

  let selectedNo = packets[0]?.no;
  let draftFilter = '';
  let appliedFilter = '';

  window.selectPcapPacket = (pktNo) => {
    const num = Number(pktNo);
    if (packets.some(p => p.no === num)) {
      selectedNo = num;
      renderCard();
    }
  };

  const container = createElement('div', {
    className: 'pcap-obsidian-card pcap-interactive-card',
    style: {
      overflow: 'hidden'
    }
  });

  function applyFilter() {
    appliedFilter = draftFilter.trim();
    const { packets: nextPackets } = evaluatePracticeDisplayFilter(packets, appliedFilter);
    if (!nextPackets.some(p => p.no === selectedNo)) {
      selectedNo = nextPackets[0]?.no ?? null;
    }
    renderCard();
  }

  function resetFilter() {
    draftFilter = '';
    appliedFilter = '';
    selectedNo = packets[0]?.no ?? null;
    renderCard();
  }

  function renderCard({ preserveScroll = false } = {}) {
    const prevScroll = preserveScroll
      ? (container.querySelector('.pcap-table-wrapper')?.scrollTop || 0)
      : 0;
    container.innerHTML = '';
    const filterResult = evaluatePracticeDisplayFilter(packets, appliedFilter);
    const visiblePackets = filterResult.packets;
    const activePkt = visiblePackets.find(p => p.no === selectedNo) || visiblePackets[0] || null;
    if (activePkt && selectedNo !== activePkt.no) {
      selectedNo = activePkt.no;
    }

    // 1. Header
    const header = createElement('div', {
      className: 'pcap-obsidian-header',
      children: [
        createElement('div', {
          style: { display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' },
          children: [
            createElement('span', { className: 'pcap-obsidian-badge', text: 'SIMULATOR WIRESHARK INTERAKTIF' })
          ]
        }),
        createElement('span', {
          className: 'pcap-obsidian-file',
          text: 'Klik baris paket untuk memeriksa Packet Details dan Packet Bytes'
        })
      ]
    });

    // 2. Display Filter Bar (permanently above Packet List)
    const sampleIp = packets[0]?.destination || '192.168.1.5';
    const filterInput = createElement('input', {
      className: 'pcap-filter-input',
      attributes: {
        type: 'text',
        placeholder: `Masukkan Display Filter (contoh: tcp, http, ip.addr == ${sampleIp})...`,
        value: draftFilter,
        'aria-label': 'Display Filter Wireshark',
        autocomplete: 'off',
        spellcheck: 'false'
      },
      events: {
        input: (e) => {
          draftFilter = e.target.value;
        },
        keydown: (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            applyFilter();
          }
        }
      }
    });

    const applyBtn = createElement('button', {
      className: 'btn btn-primary btn-sm btn-flat-no-shadow pcap-filter-apply-btn',
      attributes: { type: 'button' },
      text: 'Terapkan',
      events: {
        click: applyFilter
      }
    });

    const resetBtn = createElement('button', {
      className: 'btn btn-secondary btn-sm btn-flat-no-shadow pcap-filter-reset-btn',
      attributes: { type: 'button' },
      text: 'Reset',
      events: {
        click: resetFilter
      }
    });

    let statusText = `Menampilkan ${visiblePackets.length} dari ${packets.length} paket`;
    let statusClass = 'pcap-filter-status';
    if (appliedFilter && !filterResult.valid) {
      statusText = `Menampilkan 0 dari ${packets.length} paket. Sintaks filter "${appliedFilter}" tidak dikenali atau tidak cocok dengan paket mana pun (contoh: tcp, http, ip.addr == ${sampleIp}, ip.src == ..., ip.dst == ..., tcp.port == 80).`;
      statusClass = 'pcap-filter-status is-warning';
    } else if (appliedFilter && visiblePackets.length === 0) {
      statusText = `Menampilkan 0 dari ${packets.length} paket. Tidak ada paket yang cocok dengan filter "${appliedFilter}".`;
      statusClass = 'pcap-filter-status is-warning';
    } else if (appliedFilter) {
      statusText = `Menampilkan ${visiblePackets.length} dari ${packets.length} paket (filter aktif: ${appliedFilter})`;
      statusClass = 'pcap-filter-status is-active';
    }

    const filterBar = createElement('div', {
      className: 'pcap-display-filter-bar',
      children: [
        createElement('div', {
          className: 'pcap-filter-controls',
          children: [filterInput, applyBtn, resetBtn]
        }),
        createElement('div', {
          className: statusClass,
          attributes: { role: 'status', 'aria-live': 'polite' },
          text: statusText
        })
      ]
    });

    // 3. Interactive Packet Table (Always visible permanently)
    const tbodyRows = visiblePackets.length > 0
      ? visiblePackets.map(pkt => {
        const isSelected = activePkt && pkt.no === activePkt.no;
        const isHttp = pkt.protocol.toLowerCase() === 'http';

        return createElement('tr', {
          className: `pcap-table-row ${isSelected ? 'row-selected' : ''} ${isHttp ? 'row-http' : ''}`,
          attributes: {
            'data-packet-no': String(pkt.no),
            title: pkt.info,
            role: 'button',
            tabindex: '0',
            'aria-selected': isSelected ? 'true' : 'false'
          },
          events: {
            click: () => {
              selectedNo = pkt.no;
              renderCard({ preserveScroll: true });
            },
            keydown: (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                selectedNo = pkt.no;
                renderCard({ preserveScroll: true });
              }
            }
          },
          children: [
            createElement('td', { className: 'pcap-col-no', style: { width: '36px' }, text: String(pkt.no) }),
            createElement('td', { className: 'pcap-col-src', style: { width: '102px' }, text: pkt.source }),
            createElement('td', { className: 'pcap-col-dst', style: { width: '104px' }, text: pkt.destination }),
            createElement('td', {
              className: `pcap-col-proto ${isHttp ? 'proto-http' : ''}`,
              style: { width: '68px' },
              text: pkt.protocol
            }),
            createElement('td', {
              className: 'pcap-col-info',
              attributes: { title: pkt.info },
              text: pkt.info
            })
          ]
        });
      })
      : [
        createElement('tr', {
          className: 'pcap-table-empty-row',
          children: [
            createElement('td', {
              attributes: { colspan: '5' },
              className: 'pcap-table-empty-cell',
              text: 'Tidak ada paket yang cocok dengan Display Filter saat ini. Klik Reset untuk menampilkan seluruh paket kembali.'
            })
          ]
        })
      ];

    const tableWrap = createElement('div', {
      className: 'pcap-table-wrapper',
      children: [
        createElement('table', {
          className: 'pcap-table',
          children: [
            createElement('thead', {
              className: 'pcap-table-thead',
              children: [
                createElement('tr', {
                  children: [
                    { label: 'No.', width: '36px', align: 'center' },
                    { label: 'Source', width: '102px', align: 'left' },
                    { label: 'Destination', width: '104px', align: 'left' },
                    { label: 'Protocol', width: '68px', align: 'left' },
                    { label: 'Info', width: 'auto', align: 'left' }
                  ].map(col =>
                    createElement('th', {
                      className: 'pcap-table-th',
                      style: {
                        width: col.width,
                        textAlign: col.align
                      },
                      text: col.label
                    })
                  )
                })
              ]
            }),
            createElement('tbody', {
              className: 'pcap-table-tbody',
              children: tbodyRows
            })
          ]
        })
      ]
    });

    // 4. Packet Details Pane (Always visible permanently)
    const detailsPane = createElement('div', {
      className: 'pcap-pane-details',
      children: activePkt
        ? [
          createElement('div', {
            className: 'pcap-pane-title',
            text: `Packet Details: Paket #${activePkt.no} (${activePkt.protocol})`
          }),
          ...activePkt.details.map(line =>
            createElement('div', {
              className: 'pcap-detail-line',
              text: String(line).replace(/\\r\\n|\\n|\r\n/g, '').trimEnd()
            })
          )
        ]
        : [
          createElement('div', {
            className: 'pcap-pane-title',
            text: 'Packet Details: Tidak ada paket yang ditampilkan'
          }),
          createElement('div', {
            className: 'pcap-detail-line',
            text: 'Sesuaikan Display Filter atau klik Reset untuk melihat detail header paket.'
          })
        ]
    });

  // 5. Packet Bytes / Payload Pane (Always visible permanently)
  const bytesPane = createElement('div', {
    className: 'pcap-pane-bytes',
    children: [
      createElement('div', {
        className: 'pcap-bytes-title',
        text: 'Packet Bytes (Teks ASCII / Payload Data):'
      }),
      createElement('pre', {
        className: `pcap-bytes-code ${activePkt?.payload ? 'has-payload' : 'empty-payload'}`,
        text: activePkt
          ? (activePkt.payload
            ? String(activePkt.payload).replace(/\\r\\n|\\n/g, '\n')
            : '(Tidak ada data payload aplikasi pada paket kontrol TCP ini)')
          : '(Tidak ada paket yang ditampilkan pada Display Filter saat ini)'
      })
    ]
  });

  container.appendChild(header);
  container.appendChild(filterBar);
  container.appendChild(tableWrap);
  container.appendChild(detailsPane);
  container.appendChild(bytesPane);

  if (preserveScroll && prevScroll > 0) {
    tableWrap.scrollTop = prevScroll;
  }
}

renderCard();
return container;
}

function createCriticalThinkingStepsList({ caseStudy, missionSlug, onCompleted }) {
  const container = createElement('div', { className: 'laps-steps-list' });
  const savedLaps = getLapsStageProgress(missionSlug);
  const personalizedSteps = getPersonalizedPracticeSteps(missionSlug, caseStudy.steps);

  const draftAnswers = { ...(savedLaps.draftAnswers || {}) };
  const draftReasonings = { ...(savedLaps.draftReasonings || {}) };
  const verifiedSteps = new Set(savedLaps.verifiedStages || []);
  const userEditedSteps = new Set();
  const feedbackMap = {};

  // Sinkronisasi ketat dari MySQL (Single Source of Truth): ganti seluruh state lokal yang tidak cocok dengan database
  api.getProgress({ replaceLocalCache: true }).then((res) => {
    if (!res?.success || res.offline) return;
    const serverLogs = Array.isArray(res.lapsReasoningLogs) ? res.lapsReasoningLogs : [];
    const met = res.sessionMetrics || {};
    const pLockKey = missionSlug === 'modul-1' ? 'praktik1_locked' : (missionSlug === 'modul-2' ? 'praktik2_locked' : null);
    const serverLogsForMission = serverLogs.filter((r) => r.mission_slug === missionSlug);
    const serverByIdx = new Map();
    serverLogsForMission.forEach((row) => {
      const idx = personalizedSteps.findIndex((s) => Number(s.stepNumber) === Number(row.step_number));
      if (idx >= 0) serverByIdx.set(idx, row);
    });

    const isLockedInDb = Boolean(pLockKey && met[pLockKey]);
    verifiedSteps.clear();
    personalizedSteps.forEach((step, idx) => {
      const row = serverByIdx.get(idx);
      const isDoneInDb = Boolean(row?.is_completed || isLockedInDb);
      if (isDoneInDb) {
        verifiedSteps.add(idx);
      }
      if (!userEditedSteps.has(idx)) {
        if (row?.technical_answer) {
          draftAnswers[idx] = row.technical_answer;
        } else if (isDoneInDb) {
          draftAnswers[idx] = step.answer;
        } else {
          delete draftAnswers[idx];
        }

        if (row?.reasoning_text) {
          draftReasonings[idx] = row.reasoning_text;
        } else {
          delete draftReasonings[idx];
        }
      }
    });

    saveLapsStageProgress(missionSlug, draftAnswers, draftReasonings, verifiedSteps);
    if (container.isConnected) {
      renderSteps();
    }
  }).catch(() => { });

  function isCorrect(step, text) {
    const given = cleanAnswer(text);
    if (!given) return false;

    const validAnswers = [step.answer, ...(step.accept || [])].map(cleanAnswer);
    if (validAnswers.includes(given)) return true;

    const flagMatch = String(step.answer).match(/ctfa\{([^}]+)\}/i);
    if (flagMatch) {
      const innerFlag = cleanAnswer(flagMatch[1]);
      if (given === innerFlag || given === `ctfa{${innerFlag}}`) return true;
    }

    const alphaGiven = given.replace(/[^a-z0-9]/g, '');
    for (const a of validAnswers) {
      const alphaValid = a.replace(/[^a-z0-9]/g, '');
      if (alphaValid && alphaValid === alphaGiven) return true;
    }

    return false;
  }

  function renderSteps() {
    container.innerHTML = '';
    const isUnlockAllMode = isPreviewUnlockAllUser();

    personalizedSteps.forEach((step, idx) => {
      const isUnlocked = isUnlockAllMode || idx === 0 || verifiedSteps.has(idx - 1);
      const isVerified = verifiedSteps.has(idx);
      const fb = feedbackMap[idx];
      const minWords = PRACTICE_MIN_REASONING_WORDS;

      const headerChildren = [
        createElement('span', {
          className: 'laps-step-badge',
          text: step.phase
        })
      ];
      if (isVerified) {
        headerChildren.push(createElement('span', { className: 'badge badge-success', text: 'SELESAI' }));
      } else if (!isUnlocked) {
        headerChildren.push(createElement('span', { className: 'badge badge-neutral', text: 'TERKUNCI' }));
      } else {
        headerChildren.push(createElement('span', { className: 'badge badge-primary', text: 'TAHAP AKTIF' }));
      }

      const card = createElement('div', {
        className: `laps-step-card card ${isVerified ? 'step-solved' : ''} ${!isUnlocked ? 'step-locked' : ''}`,
        children: [
          createElement('div', { className: 'laps-step-header', children: headerChildren }),
          step.conceptBadge
            ? createElement('div', {
              className: 'concept-link-badge-row',
              children: [
                createElement('span', {
                  className: 'concept-link-badge',
                  text: step.conceptBadge
                })
              ]
            })
            : null
        ].filter(Boolean)
      });

      if (!isUnlocked) {
        card.appendChild(createElement('div', {
          className: 'laps-step-question laps-step-locked-text',
          style: { color: '#a3a3a3', fontStyle: 'italic' },
          text: 'Selesaikan Pertanyaan 1 dan Pertanyaan 2 pada tahap sebelumnya untuk membuka tahapan penyelidikan ini.'
        }));
        container.appendChild(card);
        return;
      }

      // -------------------------------------------------------------
      // PERTANYAAN 1 (BUKTI TEKNIS)
      // -------------------------------------------------------------
      const q1Label = createElement('div', {
        className: 'laps-question-block-label',
        text: 'Pertanyaan 1'
      });

      const q1Text = createElement('div', {
        className: 'laps-step-question',
        text: step.question
      });

      const ansTrimmed = String(step.answer || '').trim();
      const isSingleChar = ansTrimmed.length === 1;
      const isIpAddress = ansTrimmed.includes('.');
      const isFlag = ansTrimmed.toLowerCase().startsWith('ctfa{');

      let inputPlaceholder = 'Masukkan jawaban...';
      if (isFlag) {
        inputPlaceholder = 'Masukkan format ctfa{...}';
      } else if (isIpAddress) {
        inputPlaceholder = 'Masukkan alamat IPv4...';
      } else if (isSingleChar && /^[A-C]$/i.test(ansTrimmed)) {
        inputPlaceholder = 'Masukkan huruf kelas (A / B / C)';
      } else if (/^\d+$/.test(ansTrimmed)) {
        inputPlaceholder = 'Masukkan nilai angka...';
      } else if (/^[A-Za-z]{2,5}$/.test(ansTrimmed)) {
        inputPlaceholder = 'Masukkan singkatan protokol...';
      }

      let inputClass = 'laps-standard-answer-input';
      if (isVerified) inputClass += ' is-verified';
      else if (fb && !fb.success && !fb.isReasoningWarn) inputClass += ' input-has-error';

      const input = createElement('input', {
        className: inputClass,
        attributes: {
          type: 'text',
          placeholder: inputPlaceholder,
          autocomplete: 'off',
          spellcheck: 'false',
          disabled: isVerified,
          readonly: isVerified,
          tabindex: isVerified ? '-1' : undefined,
          'aria-label': `Pertanyaan 1 Tahap ${step.stepNumber}: ${inputPlaceholder}`,
          value: isVerified ? step.answer : (draftAnswers[idx] || '')
        },
        events: {
          input: (e) => {
            userEditedSteps.add(idx);
            draftAnswers[idx] = e.target.value;
            saveLapsStageProgress(missionSlug, draftAnswers, draftReasonings, verifiedSteps);
            e.target.classList.remove('input-has-error');
          },
          keydown: (e) => {
            if (e.key === 'Enter' && !isVerified) {
              e.preventDefault();
              submit();
            }
          }
        }
      });
      input.value = isVerified ? step.answer : (draftAnswers[idx] || '');
      attachAnswerFieldIntegrityGuard(input, {
        missionSlug,
        stepNumber: step.stepNumber,
        questionLabel: 'Pertanyaan 1 (Bukti Teknis)'
      });

      const q1Row = createElement('div', {
        className: 'laps-standard-input-row',
        children: [input]
      });

      const q1Block = createElement('div', {
        className: 'laps-q1-block',
        children: [q1Label, q1Text, q1Row]
      });
      card.appendChild(q1Block);

      // -------------------------------------------------------------
      // PERTANYAAN 2 (PENALARAN — WAJIB ISI MIN. 20 KATA)
      // -------------------------------------------------------------
      const q2Label = createElement('div', {
        className: 'laps-question-block-label laps-q2-label',
        text: 'Pertanyaan 2'
      });

      const q2Text = createElement('div', {
        className: 'laps-step-question laps-q2-prompt',
        text: step.reasoningPrompt || ''
      });

      const curReas = draftReasonings[idx] || '';
      const curWordCount = countWords(curReas);
      const curCopied = !isVerified && isCopiedFromCaseDescription(curReas, caseStudy.scenario || '');

      const charCounter = createElement('span', {
        className: `laps-char-counter ${curCopied ? 'is-warn' : (curWordCount >= minWords ? 'is-met' : '')}`,
        text: `${curWordCount} / ${minWords} kata minimum`
      });

      const copyWarnEl = createElement('div', {
        className: 'laps-copy-warning',
        html: '<strong>Terdeteksi Salinan Deskripsi Kasus:</strong> Tuliskan penjelasan hasil pengamatanmu menggunakan kalimat analisis sendiri, bukan menyalin teks Deskripsi Kasus di atas.'
      });
      if (!curCopied) {
        copyWarnEl.hidden = true;
      }

      const textarea = createElement('textarea', {
        className: `laps-reasoning-textarea ${isVerified ? 'is-verified' : ''} ${(fb?.isReasoningWarn || curCopied) && !isVerified ? 'textarea-has-error' : ''}`.trim(),
        attributes: {
          rows: '3',
          placeholder: 'Tuliskan uraian pengamatan dan penalaranmu.',
          disabled: isVerified,
          readonly: isVerified,
          tabindex: isVerified ? '-1' : undefined,
          'aria-label': `Pertanyaan 2 Penalaran Tahap ${step.stepNumber}`
        },
        text: curReas,
        events: {
          input: (e) => {
            userEditedSteps.add(idx);
            draftReasonings[idx] = e.target.value;
            saveLapsStageProgress(missionSlug, draftAnswers, draftReasonings, verifiedSteps);
            const wc = countWords(e.target.value);
            const copied = isCopiedFromCaseDescription(e.target.value, caseStudy.scenario || '');
            charCounter.textContent = `${wc} / ${minWords} kata minimum`;
            copyWarnEl.hidden = !copied;
            if (copied) {
              charCounter.classList.remove('is-met');
              charCounter.classList.add('is-warn');
              textarea.classList.add('textarea-has-error');
            } else {
              charCounter.classList.remove('is-warn');
              if (wc >= minWords) {
                charCounter.classList.add('is-met');
                textarea.classList.remove('textarea-has-error');
              } else {
                charCounter.classList.remove('is-met');
              }
            }
          }
        }
      });
      textarea.value = curReas;
      attachReasoningAntiPasteGuard(textarea, {
        missionSlug,
        stepNumber: step.stepNumber
      });

      const q2Children = [q2Label, q2Text, textarea, copyWarnEl];
      if (!isVerified) {
        const q2Footer = createElement('div', {
          className: 'laps-reasoning-footer',
          children: [charCounter]
        });
        q2Children.push(q2Footer);
      }

      const q2Block = createElement('div', {
        className: 'laps-q2-block',
        children: q2Children
      });
      card.appendChild(q2Block);

      function submit() {
        const givenAns = (draftAnswers[idx] || '').trim();
        const givenReas = (draftReasonings[idx] || '').trim();
        const givenWords = countWords(givenReas);
        const correct = isCorrect(step, givenAns);
        const copiedFromScenario = isCopiedFromCaseDescription(givenReas, caseStudy.scenario || '');
        const reasoningValid = !copiedFromScenario && givenWords >= minWords;

        if (!correct) {
          saveLapsStageProgress(missionSlug, draftAnswers, draftReasonings, verifiedSteps);
          recordLapsStepAttempt(missionSlug, step.stepNumber, step.phase, false, {
            technicalAnswer: givenAns,
            reasoningText: givenReas
          });
          const rawHint = (step.hint || '').replace(/^Petunjuk Analisis:\s*/i, '');
          feedbackMap[idx] = {
            success: false,
            isReasoningWarn: false,
            msg: `<strong>Petunjuk Analisis:</strong> ${escapeInlineHtml(rawHint)}`
          };
          renderSteps();
          return;
        }

        if (copiedFromScenario) {
          saveLapsStageProgress(missionSlug, draftAnswers, draftReasonings, verifiedSteps);
          feedbackMap[idx] = {
            success: false,
            isReasoningWarn: true,
            msg: `<strong>Penjelasan Terdeteksi Menyalin Deskripsi Kasus:</strong> Jawaban Pertanyaan 1 sudah tepat (<strong>${escapeInlineHtml(step.answer)}</strong>), namun uraian Pertanyaan 2 tidak boleh menyalin teks Deskripsi Kasus di atas. Tuliskan penjelasan hasil pengamatanmu menggunakan kalimat analisismu sendiri (minimal <strong>${minWords} kata</strong>).`
          };
          renderSteps();
          return;
        }

        const gibberishCheck = detectGibberishOrRepetitiveText(givenReas);
        if (gibberishCheck.isInvalid) {
          saveLapsStageProgress(missionSlug, draftAnswers, draftReasonings, verifiedSteps);
          feedbackMap[idx] = {
            success: false,
            isReasoningWarn: true,
            msg: `<strong>Uraian Penalaran Perlu Diperbaiki:</strong> ${escapeInlineHtml(gibberishCheck.reason)}`
          };
          renderSteps();
          return;
        }

        if (!reasoningValid) {
          saveLapsStageProgress(missionSlug, draftAnswers, draftReasonings, verifiedSteps);
          feedbackMap[idx] = {
            success: false,
            isReasoningWarn: true,
            msg: `<strong>Lengkapi Pertanyaan 2:</strong> Jawaban Pertanyaan 1 sudah tepat (<strong>${escapeInlineHtml(step.answer)}</strong>), namun uraian Pertanyaan 2 wajib diisi minimal <strong>${minWords} kata</strong> (saat ini ${givenWords} kata) sebelum dapat melanjutkan.`
          };
          renderSteps();
          return;
        }

        const beforeSnap = getStudentScoreSnapshot();
        const sessionKey = missionSlug === 'modul-1' ? 'praktik1' : 'praktik2';
        const modNum = missionSlug === 'modul-1' ? 1 : 2;
        const allFourDone = caseStudy.steps.every((_, i) => i === idx || verifiedSteps.has(i));

        // Flush & kunci durasi aktif lebih dahulu sebelum menulis progres tahap ke MySQL
        flushActiveTimeSession({ lock: allFourDone, extra: { sessionKey } });

        verifiedSteps.add(idx);
        draftAnswers[idx] = step.answer;
        saveLapsStageProgress(missionSlug, draftAnswers, draftReasonings, verifiedSteps);
        recordLapsStepAttempt(missionSlug, step.stepNumber, step.phase, true, {
          technicalAnswer: step.answer,
          reasoningText: givenReas
        });

        const afterSnap = getStudentScoreSnapshot();
        const gainedXp = Math.max(40, afterSnap.totalXp - beforeSnap.totalXp);
        const pSession = afterSnap.sessions?.[sessionKey];

        feedbackMap[idx] = { success: true, msg: step.feedback };
        if (allFourDone) {
          onCompleted({
            gainedXp,
            totalXp: afterSnap.totalXp,
            speedBonusXp: pSession?.speedBonusXp || 0
          });
        } else {
          showXpRewardModal({
            categoryBadge: 'TAHAP PRAKTIK SELESAI',
            subtitle: `Tahap ${step.stepNumber} Latihan Praktik Modul ${modNum} selesai.`,
            gainedXp,
            totalXp: afterSnap.totalXp
          });
        }
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        renderSteps();
      }

      if (!isVerified) {
        const submitRow = createElement('div', {
          className: 'laps-submit-row',
          children: [
            createElement('button', {
              className: 'btn btn-primary btn-sm btn-flat-no-shadow',
              attributes: { type: 'button' },
              text: 'Periksa Jawaban',
              events: { click: submit }
            })
          ]
        });
        card.appendChild(submitRow);
      }

      if (fb) {
        card.appendChild(createElement('div', {
          className: `ctf-feedback-box ${fb.success ? 'feedback-success' : 'feedback-error'}`,
          style: { marginTop: '0.75rem' },
          html: wrapFeedbackHtml(fb.msg)
        }));
      } else if (isVerified) {
        card.appendChild(createElement('div', {
          className: 'ctf-feedback-box feedback-success',
          style: { marginTop: '0.75rem' },
          html: wrapFeedbackHtml(step.feedback)
        }));
      }

      container.appendChild(card);
    });

    if (caseStudy.steps.every((_, i) => verifiedSteps.has(i))) {
      const isMod1 = missionSlug === 'modul-1';
      container.appendChild(createElement('div', {
        className: 'practice-next-banner card',
        children: [
          createElement('div', {
            className: 'practice-next-content',
            children: [
              createElement('span', { className: 'badge badge-success', text: 'LATIHAN PRAKTIK SELESAI' }),
              createElement('h3', { text: isMod1 ? 'Modul 1 tuntas!' : 'Modul 2 tuntas!' })
            ]
          }),
          createElement('div', {
            className: 'practice-next-actions',
            style: { display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' },
            children: [
              createElement('button', {
                className: 'btn btn-secondary btn-lg btn-flat-no-shadow',
                attributes: { type: 'button' },
                text: 'Kembali ke Materi',
                events: { click: () => router.navigate(isMod1 ? '/modul/modul-1' : '/modul/modul-2') }
              }),
              createElement('button', {
                className: 'btn btn-primary btn-lg btn-flat-no-shadow',
                attributes: { type: 'button' },
                text: isMod1 ? 'Lanjut ke Internet Protocol' : 'Lanjut ke Pengenalan Wireshark',
                events: { click: () => router.navigate(isMod1 ? '/modul/modul-2' : '/modul/modul-3') }
              })
            ]
          })
        ]
      }));
    }
  }

  renderSteps();
  return container;
}

/**
 * Render Practice Mission for Modul 1 (Split-Screen: Lembar Kerja Kiri + Simulator Wireshark Kanan Sticky)
 */
function createPracticeModule1Page() {
  const container = createElement('div', { className: 'laps-mission-page page-container' });
  const modData = MODULES_DATA.find(m => m.slug === 'modul-1');
  const caseStudy = modData?.lapsCaseStudy;
  attachPageAntiCheatGuard(container, {
    pageContext: '/misi/modul-1',
    pageLabel: 'Latihan Praktik Modul 1 (LAPS–Heuristik)',
    blockSelection: true,
    monitorTabSwitch: true,
    isPracticeOrCtf: true,
    showWatermark: true,
    getActiveContextLabel: () => {
      const p = getLapsStageProgress('modul-1');
      const nextStage = Math.min(4, (p.verifiedStages?.length || 0) + 1);
      return `Tahap ${nextStage} LAPS`;
    }
  });

  function renderLocked() {
    container.innerHTML = `
      <div class="alert alert-warning card" style="max-width: 650px; margin: 3rem auto; text-align: center;">
        <h3>Latihan Praktik Modul 1 Masih Terkunci</h3>
        <p>Kamu harus menyelesaikan seluruh 4 bagian materi dan kuis pada Modul 1 (Prinsip Dasar TCP/IP) terlebih dahulu sebelum dapat mengerjakan Latihan Praktik ini.</p>
        <div style="margin-top: 1.5rem;">
          <button class="btn btn-primary btn-flat-no-shadow" id="btn-back-m1">Kembali ke Materi</button>
        </div>
      </div>
    `;
    container.querySelector('#btn-back-m1')?.addEventListener('click', () => router.navigate('/modul/modul-1'));
  }

  function renderSuccessModal(rewardInfo = null) {
    const snap = getStudentScoreSnapshot();
    const p1 = snap.sessions.praktik1;
    const gainedXp = rewardInfo?.gainedXp ?? Math.max(40, p1.totalXp);
    const totalXp = rewardInfo?.totalXp ?? snap.totalXp;
    const hasSpeedBonus = (rewardInfo?.speedBonusXp ?? p1.speedBonusXp ?? 0) > 0;
    showXpRewardModal({
      categoryBadge: 'LATIHAN PRAKTIK TUNTAS',
      subtitle: hasSpeedBonus
        ? 'Latihan Praktik Modul 1 tuntas dengan bonus ketepatan & kecepatan.'
        : 'Latihan Praktik Modul 1 tuntas.',
      gainedXp,
      totalXp
    });
  }

  function render() {
    container.innerHTML = '';
    attachStudentWatermark(container);

    // 1. Top Navigation
    const topBar = createElement('div', {
      className: 'module-top-nav',
      children: [
        createElement('button', {
          className: 'btn btn-ghost btn-sm nav-back-bold btn-flat-no-shadow',
          attributes: { type: 'button' },
          style: { fontWeight: '700', fontSize: '0.95rem' },
          text: 'Kembali ke Materi',
          events: {
            click: () => router.navigate('/modul/modul-1')
          }
        }),
        createElement('span', {
          className: 'module-step-indicator',
          text: 'Latihan Praktik Modul 1'
        })
      ]
    });

    // 2. Left Column: Case Study Worksheet + 4 LAPS Stages
    const missionHero = createElement('div', {
      className: 'mission-hero-card card',
      innerHTML: `
        <div class="mission-hero-header">
          <span class="mission-badge">LATIHAN PRAKTIK MODUL 1</span>
          <h1 class="mission-title">${caseStudy.title}</h1>
        </div>
        <div class="mission-scenario-wrap">
          <div class="scenario-label"><strong>Deskripsi Kasus:</strong></div>
          <p class="scenario-body">${caseStudy.scenario}</p>
        </div>
      `
    });

    const stepsSection = createElement('div', {
      className: 'practice-container',
      children: [
        createCriticalThinkingStepsList({
          caseStudy,
          missionSlug: 'modul-1',
          onCompleted: async (rewardInfo) => {
            lockActiveTimeSession('praktik1');
            await markMissionCompleted('modul-1', 100);
            renderSuccessModal(rewardInfo);
          }
        })
      ]
    });

    const leftCol = createElement('div', {
      className: 'laps-split-left',
      children: [missionHero, stepsSection]
    });

    // 3. Right Column: Sticky Interactive Wireshark Simulator
    const pcapCard = createInteractivePcapCard(caseStudy);
    const rightCol = createElement('div', {
      className: 'laps-split-right',
      children: pcapCard ? [pcapCard] : []
    });

    const splitLayout = createElement('div', {
      className: 'laps-split-layout',
      children: [leftCol, rightCol]
    });

    container.appendChild(topBar);
    container.appendChild(splitLayout);
  }

  if (!areAllSectionsCompleted('modul-1')) {
    renderLocked();
  } else {
    api.getProgress().catch(() => { });
    render();
  }

  return container;
}

/**
 * Render Practice Mission for Modul 2 (Split-Screen: Lembar Kerja Kiri + Simulator Wireshark Kanan Sticky)
 */
function createPracticeModule2Page() {
  const container = createElement('div', { className: 'laps-mission-page page-container' });
  const modData = MODULES_DATA.find(m => m.slug === 'modul-2');
  const caseStudy = modData?.lapsCaseStudy;
  attachPageAntiCheatGuard(container, {
    pageContext: '/misi/modul-2',
    pageLabel: 'Latihan Praktik Modul 2 (LAPS–Heuristik)',
    blockSelection: true,
    monitorTabSwitch: true,
    isPracticeOrCtf: true,
    showWatermark: true,
    getActiveContextLabel: () => {
      const p = getLapsStageProgress('modul-2');
      const nextStage = Math.min(4, (p.verifiedStages?.length || 0) + 1);
      return `Tahap ${nextStage} LAPS`;
    }
  });

  function renderLocked() {
    container.innerHTML = `
      <div class="alert alert-warning card" style="max-width: 650px; margin: 3rem auto; text-align: center;">
        <h3>Latihan Praktik Modul 2 Masih Terkunci</h3>
        <p>Kamu harus menyelesaikan seluruh materi Modul 1 beserta Latihan Praktiknya, serta seluruh 4 bagian materi Modul 2 (Internet Protocol) terlebih dahulu sebelum dapat mengerjakan Latihan Praktik ini.</p>
        <div style="margin-top: 1.5rem;">
          <button class="btn btn-primary btn-flat-no-shadow" id="btn-back-m2">Kembali ke Materi</button>
        </div>
      </div>
    `;
    container.querySelector('#btn-back-m2')?.addEventListener('click', () => router.navigate('/modul/modul-2'));
  }

  function renderSuccessModal(rewardInfo = null) {
    const snap = getStudentScoreSnapshot();
    const p2 = snap.sessions.praktik2;
    const gainedXp = rewardInfo?.gainedXp ?? Math.max(40, p2.totalXp);
    const totalXp = rewardInfo?.totalXp ?? snap.totalXp;
    const hasSpeedBonus = (rewardInfo?.speedBonusXp ?? p2.speedBonusXp ?? 0) > 0;
    showXpRewardModal({
      categoryBadge: 'LATIHAN PRAKTIK TUNTAS',
      subtitle: hasSpeedBonus
        ? 'Latihan Praktik Modul 2 tuntas dengan bonus ketepatan & kecepatan.'
        : 'Latihan Praktik Modul 2 tuntas.',
      gainedXp,
      totalXp
    });
  }

  function render() {
    container.innerHTML = '';
    attachStudentWatermark(container);

    // 1. Top Navigation
    const topBar = createElement('div', {
      className: 'module-top-nav',
      children: [
        createElement('button', {
          className: 'btn btn-ghost btn-sm nav-back-bold btn-flat-no-shadow',
          attributes: { type: 'button' },
          style: { fontWeight: '700', fontSize: '0.95rem' },
          text: 'Kembali ke Materi',
          events: {
            click: () => router.navigate('/modul/modul-2')
          }
        }),
        createElement('span', {
          className: 'module-step-indicator',
          text: 'Latihan Praktik Modul 2'
        })
      ]
    });

    // 2. Left Column: Case Study Worksheet + 4 LAPS Stages
    const missionHero = createElement('div', {
      className: 'mission-hero-card card',
      innerHTML: `
        <div class="mission-hero-header">
          <span class="mission-badge">LATIHAN PRAKTIK MODUL 2</span>
          <h1 class="mission-title">${caseStudy.title || 'Analisis Header IPv4 dan Alamat IP Jaringan'}</h1>
        </div>
        <div class="mission-scenario-wrap">
          <div class="scenario-label"><strong>Deskripsi Kasus:</strong></div>
          <p class="scenario-body">${caseStudy.scenario}</p>
        </div>
      `
    });

    const stepsSection = createElement('div', {
      className: 'practice-container',
      children: [
        createCriticalThinkingStepsList({
          caseStudy,
          missionSlug: 'modul-2',
          onCompleted: async (rewardInfo) => {
            lockActiveTimeSession('praktik2');
            await markMissionCompleted('modul-2', 100);
            renderSuccessModal(rewardInfo);
          }
        })
      ]
    });

    const leftCol = createElement('div', {
      className: 'laps-split-left',
      children: [missionHero, stepsSection]
    });

    // 3. Right Column: Sticky Interactive Wireshark Simulator
    const pcapCard = createInteractivePcapCard(caseStudy);
    const rightCol = createElement('div', {
      className: 'laps-split-right',
      children: pcapCard ? [pcapCard] : []
    });

    const splitLayout = createElement('div', {
      className: 'laps-split-layout',
      children: [leftCol, rightCol]
    });

    container.appendChild(topBar);
    container.appendChild(splitLayout);
  }

  if (!areAllSectionsCompleted('modul-2')) {
    renderLocked();
  } else {
    api.getProgress().catch(() => { });
    render();
  }

  return container;
}

export const PCAP_CTF_STAGES = [
  {
    id: 1,
    stepNumber: 1,
    phase: 'Memahami Masalah (Understanding the Problem)',
    q1Label: 'Pertanyaan 1 (Bukti Teknis: Menerima Multi-Format Jawaban)',
    question: 'Amati keseluruhan rekaman lalu lintas pada tabel paket di sebelah kanan untuk memahami insiden komunikasi yang sedang berlangsung. Sebutkan pasangan alamat IP perangkat yang bertindak sebagai Client (Peminta Layanan) dan Web Server (Penyedia Halaman) pada kasus tersebut!',
    placeholder: 'Contoh format: 10.0.2.x dan 10.0.2.y (Client & Server)',
    answer: '10.0.2.15 dan 10.0.2.5',
    accept: [
      '10.0.2.5',
      '10.0.2.5:80',
      '10.0.2.15 dan 10.0.2.5',
      '10.0.2.15 - 10.0.2.5',
      '10.0.2.15 & 10.0.2.5',
      '10.0.2.15, 10.0.2.5',
      '10.0.2.15 / 10.0.2.5',
      '10.0.2.5 dan 10.0.2.15',
      '10.0.2.5 - 10.0.2.15'
    ],
    hint: 'Petunjuk Analisis: Perhatikan kolom Source dan Destination pada awal pembukaan koneksi TCP [SYN] dan saat pengiriman permintaan halaman GET / HTTP/1.1 pada Simulator Wireshark di panel kanan.',
    reasoningPrompt: 'Berdasarkan hasil pengamatanmu pada tabel paket, jelaskan apa yang sebenarnya terjadi pada sesi komunikasi jaringan tersebut dan bagaimana kamu membedakan mana perangkat Client dan mana perangkat Web Server!',
    minReasoningLength: 20,
    feedback: 'Analisis Tepat! Perangkat Client (10.0.2.15) menginisiasi koneksi TCP dan meminta halaman web kepada Web Server tujuan (10.0.2.5).'
  },
  {
    id: 2,
    stepNumber: 2,
    phase: 'Merencanakan Pemecahan (Devising a Plan)',
    q1Label: 'Pertanyaan 1 (Pilihan/Input Strategi Eksplorasi: Multi-Jalur Valid)',
    question: 'Untuk menemukan isi halaman web yang menyimpan Flag di antara deretan paket TCP dan HTTP, perintah Display Filter atau fitur apakah pada Simulator Wireshark di panel kanan yang kamu pilih sebagai rencana pencarianmu? Tuliskan nama perintah filter atau nama fitur yang kamu gunakan!',
    placeholder: 'Ketik perintah Display Filter atau fitur analisis yang kamu pilih...',
    answer: 'http',
    multiPathEfficiency: true,
    hint: 'Petunjuk Analisis: Masukkan perintah filter Wireshark yang valid (contoh: http, tcp, ip.addr == 10.0.2.5) atau fitur pada panel kanan yang kamu pakai untuk mempersempit pencarian paket.',
    reasoningPrompt: 'Mengapa kamu memilih strategi/filter tersebut untuk mencari Flag, dan menurutmu apakah cara yang kamu pilih sudah paling efisien dibandingkan memeriksa setiap baris paket dari nomor 1 hingga 10 satu per satu?',
    minReasoningLength: 20,
    feedback: 'Strategi Sangat Efisien! Menyaring langsung dengan \'http\' atau membuka \'Follow TCP Stream\' langsung memangkas paket handshake/penutup koneksi dan memfokuskan layar pada muatan halaman web.'
  },
  {
    id: 3,
    stepNumber: 3,
    phase: 'Melaksanakan Rencana (Carrying Out the Plan)',
    q1Label: 'Pertanyaan 1 (Bukti Teknis Lokasi Paket / Bukti Respons)',
    question: 'Jalankan rencana pencarianmu pada Simulator Wireshark di panel kanan. Pada Paket Nomor berapakah (atau melalui kode status HTTP berapakah) Server mengirimkan balasan halaman web yang memuat teks HTML berisi Flag kepada Client?',
    placeholder: 'Masukkan nomor paket atau kode status HTTP balasan Server...',
    answer: 'Paket 7 (HTTP/1.0 200 OK)',
    accept: [
      '7',
      'paket 7',
      'no. 7',
      'no 7',
      'paket no. 7',
      'paket no 7',
      '#7',
      'paket #7',
      'frame 7',
      '200',
      '200 ok',
      'http/1.0 200 ok',
      'http/1.1 200 ok',
      'http 200',
      'http 200 ok',
      'paket 7 (200 ok)',
      'paket 7 (http/1.0 200 ok)'
    ],
    hint: 'Petunjuk Analisis: Cari baris paket pada panel kanan tempat Server (10.0.2.5) membalas permintaan Client dengan mengirim dokumen (text/html), atau amati bagian teks berwarna biru pada jendela Follow TCP Stream.',
    reasoningPrompt: 'Jelaskan langkah demi langkah bagaimana kamu memeriksa dan mengekstrak isi dokumen HTML dari paket balasan tersebut, serta jelaskan mengapa paket-paket lainnya dalam rekaman tidak memuat kode Flag!',
    minReasoningLength: 20,
    feedback: 'Analisis Tepat! Balasan halaman web yang memuat teks HTML berisi Flag dikirimkan Server pada Paket No. 7 dengan status respons HTTP/1.0 200 OK.'
  },
  {
    id: 4,
    stepNumber: 4,
    phase: 'Meninjau Kembali (Looking Back)',
    q1Label: 'Pertanyaan 1 (Ekstraksi Flag Akhir)',
    question: 'Berdasarkan hasil pelaksanaan rencanamu pada Simulator Wireshark di panel kanan, salin dan masukkan kode Flag rahasia (ctfa{...}) yang berhasil kamu temukan di dalam muatan halaman web tersebut!',
    placeholder: 'Masukkan kode Flag dengan format ctfa{...}',
    answer: 'ctfa{terrific_traffic}',
    accept: ['ctfa{terrific_traffic}', 'terrific_traffic'],
    hint: 'Petunjuk Analisis: Periksa kembali baris terakhir kode HTML <p>Here is your flag: ...</p> pada Paket No. 7 (panel Packet Bytes di sebelah kanan) atau pada teks biru di jendela Follow TCP Stream. Pastikan penulisan huruf kecil dan tanda garis bawah (_) sudah tepat.',
    reasoningPrompt: 'Tinjau kembali seluruh proses penyelesaianmu: jika dihadapkan pada berkas rekaman jaringan baru yang berukuran ribuan paket, cara manakah yang paling cepat dan akurat untuk langsung menemukan isi komunikasi web seperti ini? Jelaskan kesimpulanmu!',
    minReasoningLength: 20,
    feedback: 'LUAR BIASA! SELURUH TAHAPAN FORENSIK CTF SELESAI! Flag ctfa{terrific_traffic} valid dan membuktikan ketajaman analisismu dalam membedah lalu lintas jaringan!'
  }
];

function evaluateCtfStage1Answer(rawInput) {
  const val = cleanAnswer(rawInput);
  if (!val) return false;
  const hasServerIp = /(?:^|[^0-9.])10\.0\.2\.5(?:[^0-9.]|$)/.test(val);
  const hasClientIp = /(?:^|[^0-9.])10\.0\.2\.15(?:[^0-9.]|$)/.test(val);
  const ipTokens = val.match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g) || [];
  if (ipTokens.length === 0) return false;
  const onlyValidIps = ipTokens.every((ip) => ip === '10.0.2.5' || ip === '10.0.2.15');
  if (!onlyValidIps) return false;
  // Terima penulisan pasangan 10.0.2.15 dan 10.0.2.5 dalam urutan/pemisah apa pun, atau IP Server 10.0.2.5 saja
  if (hasServerIp && hasClientIp) return true;
  if (hasServerIp && ipTokens.every((ip) => ip === '10.0.2.5')) return true;
  return false;
}

function evaluateCtfStage2MultiPath(rawInput) {
  const val = cleanAnswer(rawInput).replace(/\s+/g, ' ');
  if (!val || val.includes('41902')) return { valid: false };

  // 1. Jalur Optimal (Hijau — Sangat Efisien)
  const optimalSet = [
    'http',
    'follow tcp stream',
    'follow stream',
    'tcp stream',
    'http / follow tcp stream',
    'http atau follow tcp stream'
  ];
  if (optimalSet.includes(val) || val.includes('follow tcp stream')) {
    return {
      valid: true,
      tier: 'optimal',
      feedbackClass: 'feedback-success',
      badgeLabel: 'SANGAT EFISIEN',
      msg: '<strong>Strategi Sangat Efisien!</strong> Menyaring langsung dengan \'http\' atau membuka \'Follow TCP Stream\' langsung memangkas paket handshake/penutup koneksi dan memfokuskan layar pada muatan halaman web.'
    };
  }

  // 2. Jalur Alternatif Efisien (Biru — Efisien)
  const normalizedIpExpr = val.replace(/\s+/g, '');
  const isAltIpFilter =
    normalizedIpExpr === 'ip.addr==10.0.2.5' ||
    normalizedIpExpr === 'ip.addr==10.0.2.15' ||
    normalizedIpExpr === 'ip.dst==10.0.2.5' ||
    normalizedIpExpr === 'ip.src==10.0.2.5' ||
    normalizedIpExpr === 'ip.src==10.0.2.15' ||
    normalizedIpExpr === 'ip.dst==10.0.2.15' ||
    normalizedIpExpr === 'tcp.port==80' ||
    normalizedIpExpr === 'tcp.stream==0' ||
    val === 'tcp.stream eq 0';
  const altSet = ['tcp', 'http.request', 'http.response', 'ip.addr == 10.0.2.5', 'ip.addr == 10.0.2.15'];
  if (altSet.includes(val) || isAltIpFilter) {
    return {
      valid: true,
      tier: 'efficient',
      feedbackClass: 'feedback-info',
      badgeLabel: 'EFISIEN',
      msg: '<strong>Strategi Valid & Efisien!</strong> Filter ini berhasil mengisolasi aliran komunikasi target, meskipun paket kontrol TCP tanpa payload masih ikut ditampilkan di tabel.'
    };
  }

  // 3. Jalur Manual (Kuning — Kurang Efisien)
  const manualSet = [
    'manual',
    'tanpa filter',
    'manual / tanpa filter',
    'periksa satu per satu',
    'satu per satu',
    'klik manual',
    'packet details',
    'packet bytes'
  ];
  if (manualSet.includes(val) || val.includes('manual') || val.includes('tanpa filter')) {
    return {
      valid: true,
      tier: 'manual',
      feedbackClass: 'feedback-warning',
      badgeLabel: 'KURANG EFISIEN',
      msg: '<strong>Strategi Valid namun Kurang Efisien.</strong> Karena jumlah paket di file ini hanya 10 baris, memeriksa manual masih bisa dilakukan; namun pada jaringan nyata dengan ribuan paket, kamu disarankan memakai filter \'http\' atau fitur \'Follow TCP Stream\'.'
    };
  }

  return { valid: false };
}

function evaluateCtfStage3Answer(rawInput) {
  const val = cleanAnswer(rawInput).replace(/\s+/g, ' ');
  if (!val) return false;
  const stage3Accept = [
    '7',
    'paket 7',
    'no. 7',
    'no 7',
    'paket no. 7',
    'paket no 7',
    '#7',
    'paket #7',
    'frame 7',
    '200',
    '200 ok',
    'http/1.0 200 ok',
    'http/1.1 200 ok',
    'http 200',
    'http 200 ok',
    'paket 7 200 ok',
    '7 (200 ok)',
    'paket 7 (200 ok)',
    'paket 7 (http/1.0 200 ok)'
  ];
  if (stage3Accept.includes(val)) return true;
  if (/\b(paket|no\.?|frame|#)\s*7\b/i.test(val)) return true;
  if (/\b200(\s*ok)?\b/i.test(val)) return true;
  return false;
}

/**
 * Dedicated CTF Challenge Page (Unlocked After Completing All 3 Modules)
 * Split-Screen Layout:
 * - Left Column (.laps-split-left): Deskripsi Kasus + 4 Kartu Tahapan LAPS-Heuristik (2 Pertanyaan per Tahap)
 * - Right Column (.laps-split-right, sticky): Simulator Wireshark FollowTheLeader.pcap tanpa slide bar
 */
function createWiresharkCtfPage() {
  const container = createElement('div', { className: 'laps-mission-page page-container' });

  // Interactive Wireshark State
  let displayFilter = '';
  let appliedDisplayFilter = '';
  let selectedPacketNo = 1;
  let showTcpStreamModal = false;

  attachPageAntiCheatGuard(container, {
    pageContext: '/misi/ctf-wireshark',
    pageLabel: 'Tantangan CTF Akhir: Follow the Leader',
    blockSelection: true,
    monitorTabSwitch: true,
    isPracticeOrCtf: true,
    showWatermark: true,
    getActiveContextLabel: () => {
      const nextStage = Math.min(4, (ctfVerifiedStages?.size || 0) + 1);
      return `Tahap ${nextStage} CTF`;
    }
  });

  // CTF Multi-Stage State (4 Tahapan LAPS dengan Pertanyaan 1 + Pertanyaan 2 — murni disinkronkan dari MySQL)
  markCtfStartedTelemetry();
  const savedCtf = getCtfStageProgress();

  const ctfDraftAnswers = { ...(savedCtf.draftAnswers || {}) };
  const ctfDraftReasonings = { ...(savedCtf.draftReasonings || {}) };
  const ctfVerifiedStages = new Set(
    (savedCtf.verifiedStages || []).filter((idx) => idx >= 0 && idx < PCAP_CTF_STAGES.length)
  );
  const ctfFeedbackMap = {};

  function rebuildCtfFeedbackFromVerified() {
    Object.keys(ctfFeedbackMap).forEach((k) => delete ctfFeedbackMap[k]);
    ctfVerifiedStages.forEach((idx) => {
      const stage = PCAP_CTF_STAGES[idx];
      if (!stage) return;
      if (!ctfDraftAnswers[idx]) {
        ctfDraftAnswers[idx] = stage.answer;
      }
      if (idx === 1) {
        const evalRes = evaluateCtfStage2MultiPath(ctfDraftAnswers[idx]);
        if (evalRes.valid) {
          ctfFeedbackMap[idx] = {
            success: true,
            feedbackClass: evalRes.feedbackClass,
            badgeLabel: evalRes.badgeLabel,
            msg: evalRes.msg
          };
        } else {
          ctfFeedbackMap[idx] = { success: true, feedbackClass: 'feedback-success', msg: stage.feedback };
        }
      } else {
        ctfFeedbackMap[idx] = { success: true, feedbackClass: 'feedback-success', msg: stage.feedback };
      }
    });
  }

  // Bersihkan kunci lama Stage 2 (41902) jika masih tersimpan di cache lama
  if (ctfDraftAnswers[1] && String(ctfDraftAnswers[1]).includes('41902')) {
    ctfDraftAnswers[1] = '';
    ctfVerifiedStages.delete(1);
    saveCtfStageProgress(ctfDraftAnswers, ctfVerifiedStages, ctfDraftReasonings);
  }
  if (ctfDraftAnswers[0] && cleanAnswer(ctfDraftAnswers[0]) === '10025') {
    ctfDraftAnswers[0] = '10.0.2.5';
  }
  rebuildCtfFeedbackFromVerified();

  function validateCtfTechnicalAnswer(idx, rawText) {
    const stage = PCAP_CTF_STAGES[idx];
    if (idx === 0) {
      return {
        correct: evaluateCtfStage1Answer(rawText),
        feedbackClass: 'feedback-success',
        msg: stage.feedback
      };
    }
    if (idx === 1) {
      const res = evaluateCtfStage2MultiPath(rawText);
      return {
        correct: res.valid,
        tier: res.tier || '',
        feedbackClass: res.feedbackClass || 'feedback-success',
        badgeLabel: res.badgeLabel || '',
        msg: res.msg || stage.feedback
      };
    }
    if (idx === 2) {
      return {
        correct: evaluateCtfStage3Answer(rawText),
        feedbackClass: 'feedback-success',
        msg: stage.feedback
      };
    }
    // Stage 4: Flag ctfa{terrific_traffic} (Kunci Jawaban Mutlak)
    const given = cleanAnswer(rawText);
    const isExactFlag = given === 'ctfa{terrific_traffic}';
    return {
      correct: isExactFlag,
      feedbackClass: 'feedback-success',
      msg: stage.feedback
    };
  }

  async function submitCtfStage(idx) {
    const stage = PCAP_CTF_STAGES[idx];
    const givenAns = (ctfDraftAnswers[idx] || '').trim();
    const givenReas = (ctfDraftReasonings[idx] || '').trim();
    const givenWords = countWords(givenReas);
    const minWords = MIN_REASONING_WORDS;
    const copiedFromScenario = isCopiedFromCaseDescription(givenReas, CTF_CASE_DESCRIPTION);

    const techCheck = validateCtfTechnicalAnswer(idx, givenAns);

    if (!techCheck.correct) {
      recordCtfStageAttempt(idx, false, {
        phase: stage.phase,
        technicalAnswer: givenAns,
        reasoningText: givenReas
      });
      const rawHint = (stage.hint || '').replace(/^Petunjuk Analisis:\s*/i, '');
      const safeHint = rawHint.replace(/</g, '&lt;').replace(/>/g, '&gt;');
      ctfFeedbackMap[idx] = {
        success: false,
        isReasoningWarn: false,
        feedbackClass: 'feedback-error',
        msg: `<strong>Petunjuk Analisis:</strong> ${safeHint}`
      };
      render();
      return;
    }

    if (idx === 1 && techCheck.tier) {
      recordCtfSimulatorActivity({ efficiencyTier: techCheck.tier });
    }

    if (copiedFromScenario) {
      saveCtfStageProgress(ctfDraftAnswers, ctfVerifiedStages, ctfDraftReasonings);
      ctfFeedbackMap[idx] = {
        success: false,
        isReasoningWarn: true,
        feedbackClass: 'feedback-error',
        msg: `<strong>Penjelasan Terdeteksi Menyalin Deskripsi Kasus:</strong> Jawaban Pertanyaan 1 sudah valid (<strong>${escapeInlineHtml(givenAns)}</strong>), namun uraian Pertanyaan 2 tidak boleh menyalin teks Deskripsi Kasus di atas. Tuliskan penjelasan hasil pengamatanmu menggunakan kalimat analisismu sendiri (minimal <strong>${minWords} kata</strong>).`
      };
      render();
      return;
    }

    const ctfGibberish = detectGibberishOrRepetitiveText(givenReas);
    if (ctfGibberish.isInvalid) {
      saveCtfStageProgress(ctfDraftAnswers, ctfVerifiedStages, ctfDraftReasonings);
      ctfFeedbackMap[idx] = {
        success: false,
        isReasoningWarn: true,
        feedbackClass: 'feedback-error',
        msg: `<strong>Uraian Penalaran Perlu Diperbaiki:</strong> ${escapeInlineHtml(ctfGibberish.reason)}`
      };
      render();
      return;
    }

    if (givenWords < minWords) {
      saveCtfStageProgress(ctfDraftAnswers, ctfVerifiedStages, ctfDraftReasonings);
      ctfFeedbackMap[idx] = {
        success: false,
        isReasoningWarn: true,
        feedbackClass: 'feedback-error',
        msg: `<strong>Lengkapi Pertanyaan 2 (Penalaran):</strong> Jawaban Pertanyaan 1 sudah valid (<strong>${escapeInlineHtml(givenAns)}</strong>), namun uraian Pertanyaan 2 wajib diisi minimal <strong>${minWords} kata</strong> (saat ini ${givenWords} kata) sebelum dapat melanjutkan.`
      };
      render();
      return;
    }

    const beforeSnap = getStudentScoreSnapshot();
    const allCtfDone = (ctfVerifiedStages.size + (ctfVerifiedStages.has(idx) ? 0 : 1)) === PCAP_CTF_STAGES.length;

    // Flush & kunci durasi aktif CTF sebelum mengirim progres tahap akhir ke MySQL
    flushActiveTimeSession({ lock: allCtfDone, extra: { sessionKey: 'ctf' } });

    ctfVerifiedStages.add(idx);
    if (idx === 3) {
      ctfDraftAnswers[idx] = 'ctfa{terrific_traffic}';
    }
    saveCtfStageProgress(ctfDraftAnswers, ctfVerifiedStages, ctfDraftReasonings);
    recordCtfStageAttempt(idx, true, {
      phase: stage.phase,
      technicalAnswer: ctfDraftAnswers[idx],
      reasoningText: givenReas,
      efficiencyTier: techCheck.tier || ''
    });

    ctfFeedbackMap[idx] = {
      success: true,
      feedbackClass: techCheck.feedbackClass || 'feedback-success',
      badgeLabel: techCheck.badgeLabel || '',
      msg: techCheck.msg
    };

    if (allCtfDone) {
      lockActiveTimeSession('ctf');
      markCtfCompletedTelemetry();
      await markMissionCompleted('ctf-wireshark', 100);
      const afterSnap = getStudentScoreSnapshot();
      const gainedXp = Math.max(60, afterSnap.totalXp - beforeSnap.totalXp);
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      render();
      showSuccessModal({
        gainedXp,
        totalXp: afterSnap.totalXp,
        speedBonusXp: afterSnap.sessions?.ctf?.speedBonusXp || 0,
        strategyXp: afterSnap.sessions?.ctf?.strategyXp || 0
      });
      return;
    }

    const afterSnap = getStudentScoreSnapshot();
    const stageGainedXp = Math.max(60, afterSnap.totalXp - beforeSnap.totalXp);
    showXpRewardModal({
      categoryBadge: 'TAHAP CTF SELESAI',
      subtitle: `Tahap ${idx + 1} Challenge CTF selesai.`,
      gainedXp: stageGainedXp,
      totalXp: afterSnap.totalXp
    });

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    render();
  }

  function showSuccessModal(rewardInfo = null) {
    const snap = getStudentScoreSnapshot();
    const ctf = snap.sessions.ctf;
    const gainedXp = rewardInfo?.gainedXp ?? Math.max(60, ctf.totalXp);
    const totalXp = rewardInfo?.totalXp ?? snap.totalXp;
    const hasSpeedBonus = (rewardInfo?.speedBonusXp ?? ctf.speedBonusXp ?? 0) > 0;
    const hasStrategyBonus = (rewardInfo?.strategyXp ?? ctf.strategyXp ?? 0) > 0;
    const desc = hasSpeedBonus && hasStrategyBonus
      ? 'Challenge CTF tuntas dengan bonus ketepatan, kecepatan & strategi.'
      : hasSpeedBonus
        ? 'Challenge CTF tuntas dengan bonus ketepatan & kecepatan.'
        : hasStrategyBonus
          ? 'Challenge CTF tuntas dengan bonus ketepatan & strategi.'
          : 'Challenge CTF tuntas.';

    showXpRewardModal({
      categoryBadge: 'CHALLENGE CTF TUNTAS',
      subtitle: desc,
      gainedXp,
      totalXp
    });
  }

  async function checkPrerequisites() {
    const unlocked = await isCtfUnlocked();
    if (!unlocked) {
      container.innerHTML = `
        <div class="alert alert-warning card" style="max-width: 650px; margin: 3rem auto; text-align: center;">
          <h3>Tantangan CTF Masih Terkunci</h3>
          <p>Kamu harus menyelesaikan seluruh materi dan latihan praktik pada Modul 1 (Prinsip Dasar TCP/IP), Modul 2 (Internet Protocol), serta Modul 3 (Pengenalan Wireshark) terlebih dahulu sebelum dapat mengerjakan Tantangan CTF ini.</p>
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
      // Sinkronisasi ketat progres CTF murni dari database MySQL (Single Source of Truth)
      try {
        const res = await api.getProgress({ replaceLocalCache: true });
        if (res?.success && !res.offline) {
          const serverLogs = Array.isArray(res.lapsReasoningLogs) ? res.lapsReasoningLogs : [];
          const ctfRows = serverLogs.filter((r) => r.mission_slug === 'ctf-wireshark');
          const ctfByIdx = new Map();
          ctfRows.forEach((row) => {
            const idx = Number(row.step_number) - 1;
            if (idx >= 0 && idx < PCAP_CTF_STAGES.length) ctfByIdx.set(idx, row);
          });
          const ctfDoneInDb = Boolean(
            (Array.isArray(res.ctf) && res.ctf.some((c) => c.ctfId === 'ctf-wireshark' && c.completed)) ||
            res.sessionMetrics?.ctf_locked
          );

          ctfVerifiedStages.clear();
          PCAP_CTF_STAGES.forEach((stage, idx) => {
            const row = ctfByIdx.get(idx);
            const isDone = Boolean(row?.is_completed || ctfDoneInDb);
            if (isDone) ctfVerifiedStages.add(idx);

            if (row?.technical_answer) {
              ctfDraftAnswers[idx] = row.technical_answer;
            } else if (isDone) {
              ctfDraftAnswers[idx] = stage.answer;
            } else {
              delete ctfDraftAnswers[idx];
            }

            if (row?.reasoning_text) {
              ctfDraftReasonings[idx] = row.reasoning_text;
            } else {
              delete ctfDraftReasonings[idx];
            }
          });
          rebuildCtfFeedbackFromVerified();
          saveCtfStageProgress(ctfDraftAnswers, ctfVerifiedStages, ctfDraftReasonings);
        }
      } catch (e) { }
      render();
    }
  }

  function getFilteredPackets() {
    const f = appliedDisplayFilter.trim().toLowerCase();
    if (!f) return PCAP_PACKETS;
    if (f === 'http') {
      return PCAP_PACKETS.filter(p => p.protocol.toLowerCase() === 'http');
    }
    if (f === 'http.request') {
      return PCAP_PACKETS.filter(p => p.protocol.toLowerCase() === 'http' && p.info.toLowerCase().includes('get'));
    }
    if (f === 'http.response') {
      return PCAP_PACKETS.filter(p => p.protocol.toLowerCase() === 'http' && p.info.toLowerCase().includes('200'));
    }
    const compact = f.replace(/\s+/g, '');
    if (f === 'tcp' || f === 'tcp.stream eq 0' || compact === 'tcp.port==80' || compact === 'tcp.port==41902') {
      return PCAP_PACKETS;
    }
    const tcpPortMatch = compact.match(/^tcp\.port==(\d{1,5})$/);
    if (tcpPortMatch) {
      const targetPort = tcpPortMatch[1];
      return PCAP_PACKETS.filter(p => extractPacketTcpPorts(p).has(targetPort));
    }
    const ipAddrMatch = compact.match(/^ip\.addr==([0-9.]+)$/);
    if (ipAddrMatch) {
      const targetIp = ipAddrMatch[1];
      return PCAP_PACKETS.filter(p => p.source === targetIp || p.destination === targetIp);
    }
    const ipSrcMatch = compact.match(/^ip\.src==([0-9.]+)$/);
    if (ipSrcMatch) {
      const targetIp = ipSrcMatch[1];
      return PCAP_PACKETS.filter(p => p.source === targetIp);
    }
    const ipDstMatch = compact.match(/^ip\.dst==([0-9.]+)$/);
    if (ipDstMatch) {
      const targetIp = ipDstMatch[1];
      return PCAP_PACKETS.filter(p => p.destination === targetIp);
    }
    return PCAP_PACKETS.filter(
      p =>
        p.protocol.toLowerCase().includes(f) ||
        p.source.includes(f) ||
        p.destination.includes(f) ||
        p.info.toLowerCase().includes(f)
    );
  }

  function render({ resetTableScroll = false } = {}) {
    const prevTableScrollTop = resetTableScroll
      ? 0
      : (container.querySelector('.wireshark-table-wrapper')?.scrollTop || 0);
    container.innerHTML = '';
    attachStudentWatermark(container);

    // 1. Top Nav
    const topBar = createElement('div', {
      className: 'module-top-nav',
      children: [
        createElement('button', {
          className: 'btn btn-ghost btn-sm nav-back-bold btn-flat-no-shadow',
          attributes: { type: 'button' },
          style: { fontWeight: '700', fontSize: '0.95rem' },
          text: 'Kembali ke Beranda',
          events: {
            click: () => router.navigate('/dashboard')
          }
        }),
        createElement('span', {
          className: 'module-step-indicator',
          text: 'Tantangan CTF Akhir • Network Forensics'
        })
      ]
    });

    // 2. CTF Challenge Hero Banner (Left Column Top: Kotak Deskripsi Kasus)
    const missionHero = createElement('div', {
      className: 'mission-hero-card card',
      innerHTML: `
        <div class="mission-hero-header">
          <span class="mission-badge">TANTANGAN CTF ANALISIS PAKET JARINGAN • WIRESHARK</span>
          <h1 class="mission-title">Challenge 1: Follow the Leader</h1>
        </div>
        <div class="mission-scenario-wrap">
          <div class="scenario-label"><strong>Deskripsi Kasus:</strong></div>
          <p class="scenario-body">
            ${CTF_CASE_DESCRIPTION}
          </p>
          <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; margin-top: 1rem;">
            <a href="/assets/pcap/FollowTheLeader.pcap" download="FollowTheLeader.pcap" class="btn btn-primary btn-sm btn-flat-no-shadow" style="text-decoration: none;">
              Unduh File FollowTheLeader.pcap
            </a>
            <span class="ctf-static-attribution">
              Referensi: CTF Academy Challenge 1
            </span>
          </div>
        </div>
      `
    });

    // 3. Interactive Wireshark Packet Analyzer Widget (Right Column Sticky)
    const filteredPackets = getFilteredPackets();
    const activePacket = filteredPackets.find(p => p.no === selectedPacketNo) || filteredPackets[0] || null;
    if (activePacket && selectedPacketNo !== activePacket.no) {
      selectedPacketNo = activePacket.no;
    }

    const applyCtfFilter = () => {
      appliedDisplayFilter = displayFilter.trim();
      if (appliedDisplayFilter) {
        recordCtfSimulatorActivity({ appliedFilter: appliedDisplayFilter });
      }
      render({ resetTableScroll: true });
    };

    const filterInput = createElement('input', {
      className: 'wireshark-filter-input',
      attributes: {
        type: 'text',
        placeholder: 'Filter paket (contoh: http, tcp, ip.addr == 10.0.2.5)',
        value: displayFilter,
        'aria-label': 'Display Filter Wireshark',
        autocomplete: 'off',
        spellcheck: 'false'
      },
      events: {
        input: (e) => {
          displayFilter = e.target.value;
        },
        keydown: (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            applyCtfFilter();
          }
        }
      }
    });

    const applyFilterBtn = createElement('button', {
      className: 'btn btn-primary btn-sm btn-flat-no-shadow pcap-filter-apply-btn',
      attributes: { type: 'button' },
      text: 'Terapkan',
      events: {
        click: applyCtfFilter
      }
    });

    const clearFilterBtn = createElement('button', {
      className: 'btn btn-secondary btn-sm btn-flat-no-shadow pcap-filter-reset-btn',
      attributes: { type: 'button' },
      text: 'Reset',
      events: {
        click: () => {
          displayFilter = '';
          appliedDisplayFilter = '';
          selectedPacketNo = PCAP_PACKETS[0].no;
          render({ resetTableScroll: true });
        }
      }
    });

    const followTcpStreamBtn = createElement('button', {
      className: 'wireshark-stream-btn btn-flat-no-shadow',
      attributes: { type: 'button' },
      text: 'Follow TCP Stream',
      events: {
        click: () => {
          recordCtfSimulatorActivity({ usedFollowTcpStream: true });
          showTcpStreamModal = true;
          render();
        }
      }
    });

    let ctfFilterStatusText = `Menampilkan ${filteredPackets.length} dari ${PCAP_PACKETS.length} paket`;
    let ctfFilterStatusClass = 'pcap-filter-status';
    if (appliedDisplayFilter && filteredPackets.length === 0) {
      ctfFilterStatusText = `Menampilkan 0 dari ${PCAP_PACKETS.length} paket. Tidak ada paket yang cocok dengan filter "${appliedDisplayFilter}".`;
      ctfFilterStatusClass = 'pcap-filter-status is-warning';
    } else if (appliedDisplayFilter) {
      ctfFilterStatusText = `Menampilkan ${filteredPackets.length} dari ${PCAP_PACKETS.length} paket (filter aktif: ${appliedDisplayFilter})`;
      ctfFilterStatusClass = 'pcap-filter-status is-active';
    }

    // Pane 2: Packet Details (Updated in place on row click to keep table scroll locked)
    const detailsPaneEl = createElement('div', {
      className: 'wireshark-pane-details'
    });

    // Pane 3: Packet Bytes (Updated in place on row click to keep table scroll locked)
    const bytesCodeEl = createElement('pre', {
      className: 'wireshark-bytes-code'
    });
    const bytesPaneEl = createElement('div', {
      className: 'wireshark-pane-bytes',
      children: [
        createElement('div', {
          className: 'wireshark-bytes-title',
          text: 'Packet Bytes (Teks ASCII):'
        }),
        bytesCodeEl
      ]
    });

    function syncSelectedPacketPanes(pkt) {
      detailsPaneEl.innerHTML = '';
      if (pkt) {
        detailsPaneEl.appendChild(createElement('div', {
          className: 'wireshark-pane-title',
          text: `Packet Details: Paket #${pkt.no} (${pkt.protocol})`
        }));
        pkt.details.forEach(line => {
          detailsPaneEl.appendChild(createElement('div', {
            className: 'wireshark-detail-line',
            text: String(line).replace(/\\r\\n|\\n|\r\n/g, '').trimEnd()
          }));
        });
        bytesCodeEl.textContent = String(pkt.ascii || '').replace(/\\r\\n|\\n/g, '\n');
      } else {
        detailsPaneEl.appendChild(createElement('div', {
          className: 'wireshark-pane-title',
          text: 'Packet Details: Tidak ada paket yang ditampilkan'
        }));
        detailsPaneEl.appendChild(createElement('div', {
          className: 'wireshark-detail-line',
          text: 'Sesuaikan Display Filter atau klik Reset untuk melihat rincian header paket.'
        }));
        bytesCodeEl.textContent = '(Tidak ada paket yang ditampilkan pada Display Filter saat ini)';
      }
    }

    syncSelectedPacketPanes(activePacket);

    const wiresharkRows = filteredPackets.length > 0
      ? filteredPackets.map(pkt => {
        const isSelected = activePacket && pkt.no === activePacket.no;
        const isHttp = pkt.protocol.toLowerCase() === 'http';
        const rowClass = `wireshark-row ${isSelected ? 'row-selected' : ''} ${isHttp ? 'row-http' : ''}`;

        return createElement('tr', {
          className: rowClass,
          attributes: {
            'data-packet-no': String(pkt.no),
            title: pkt.info
          },
          events: {
            click: (e) => {
              selectedPacketNo = pkt.no;
              const tbody = e.currentTarget.parentElement;
              if (tbody) {
                tbody.querySelectorAll('.wireshark-row.row-selected').forEach(r => r.classList.remove('row-selected'));
              }
              e.currentTarget.classList.add('row-selected');
              syncSelectedPacketPanes(pkt);
            }
          },
          children: [
            createElement('td', { className: 'wireshark-col-no', text: String(pkt.no) }),
            createElement('td', { className: 'wireshark-col-time', text: pkt.time }),
            createElement('td', { className: 'wireshark-col-source', text: pkt.source }),
            createElement('td', { className: 'wireshark-col-dest', text: pkt.destination }),
            createElement('td', {
              className: `wireshark-col-proto ${isHttp ? 'proto-http' : ''}`,
              text: pkt.protocol
            }),
            createElement('td', { className: 'wireshark-col-len', text: String(pkt.length) }),
            createElement('td', {
              className: 'wireshark-col-info',
              attributes: { title: pkt.info },
              text: pkt.info
            })
          ]
        });
      })
      : [
        createElement('tr', {
          children: [
            createElement('td', {
              attributes: { colspan: '7' },
              className: 'pcap-table-empty-cell',
              text: 'Tidak ada paket yang cocok dengan Display Filter saat ini. Klik Reset untuk menampilkan seluruh paket kembali.'
            })
          ]
        })
      ];

    const tableWrapperEl = createElement('div', {
      className: 'wireshark-table-wrapper',
      children: [
        createElement('table', {
          className: 'wireshark-table',
          children: [
            createElement('thead', {
              children: [
                createElement('tr', {
                  children: [
                    createElement('th', { className: 'wireshark-col-no', text: 'No.' }),
                    createElement('th', { className: 'wireshark-col-time', text: 'Time' }),
                    createElement('th', { className: 'wireshark-col-source', text: 'Source' }),
                    createElement('th', { className: 'wireshark-col-dest', text: 'Destination' }),
                    createElement('th', { className: 'wireshark-col-proto', text: 'Protocol' }),
                    createElement('th', { className: 'wireshark-col-len', text: 'Length' }),
                    createElement('th', { className: 'wireshark-col-info', text: 'Info' })
                  ]
                })
              ]
            }),
            createElement('tbody', {
              children: wiresharkRows
            })
          ]
        })
      ]
    });

    const wiresharkBox = createElement('div', {
      className: 'wireshark-simulator-card',
      children: [
        createElement('div', {
          className: 'wireshark-card-header',
          children: [
            createElement('div', {
              className: 'wireshark-card-title-group',
              children: [
                createElement('span', { className: 'wireshark-badge', text: 'SIMULATOR WIRESHARK' }),
                createElement('span', { className: 'wireshark-file-name', text: 'FollowTheLeader.pcap' })
              ]
            }),
            createElement('div', {
              children: [followTcpStreamBtn]
            })
          ]
        }),

        // Display Filter Bar
        createElement('div', {
          className: 'wireshark-filter-bar wireshark-filter-bar-stacked',
          children: [
            createElement('div', {
              className: 'pcap-filter-controls',
              children: [filterInput, applyFilterBtn, clearFilterBtn]
            }),
            createElement('div', {
              className: ctfFilterStatusClass,
              attributes: { role: 'status', 'aria-live': 'polite' },
              text: ctfFilterStatusText
            })
          ]
        }),

        // Pane 1: Packet List Table (Scrollable max-height 290px, permanently visible)
        tableWrapperEl,

        // Pane 2: Packet Details (Always visible permanently)
        detailsPaneEl,

        // Pane 3: Packet Bytes (Always visible permanently)
        bytesPaneEl
      ]
    });

    // Follow TCP Stream Modal (if active)
    let tcpStreamModalEl = null;
    if (showTcpStreamModal) {
      tcpStreamModalEl = createElement('div', {
        className: 'modal-backdrop-success',
        events: {
          click: (e) => {
            if (e.target === tcpStreamModalEl) {
              showTcpStreamModal = false;
              render();
            }
          }
        },
        children: [
          createElement('div', {
            className: 'wireshark-stream-dialog',
            children: [
              createElement('div', {
                className: 'wireshark-stream-header',
                children: [
                  createElement('strong', {
                    className: 'wireshark-stream-title',
                    text: 'Wireshark - Follow TCP Stream (tcp.stream eq 0) - FollowTheLeader.pcap'
                  }),
                  createElement('button', {
                    className: 'btn btn-secondary btn-sm btn-flat-no-shadow',
                    attributes: { type: 'button' },
                    text: 'Tutup',
                    events: {
                      click: () => {
                        showTcpStreamModal = false;
                        render();
                      }
                    }
                  })
                ]
              }),
              createElement('pre', {
                className: 'wireshark-stream-request',
                text: `GET / HTTP/1.1\nHost: 10.0.2.5\nUser-Agent: Mozilla/5.0 (X11; Linux x86_64; rv:60.0) Gecko/20100101 Firefox/60.0\nAccept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8\nAccept-Language: en-US,en;q=0.5\nAccept-Encoding: gzip, deflate\nConnection: keep-alive\nUpgrade-Insecure-Requests: 1\nPragma: no-cache\nCache-Control: no-cache`
              }),
              createElement('pre', {
                className: 'wireshark-stream-response',
                text: `HTTP/1.0 200 OK\nServer: SimpleHTTP/0.6 Python/3.7.3rc1\nDate: Sun, 14 Jul 2019 02:42:13 GMT\nContent-type: text/html\nContent-Length: 105\nLast-Modified: Sun, 14 Jul 2019 02:41:10 GMT\n\n<h1>My Flag Web Page</h1>\n<p>Hi there! Have a flag!</p>\n<p>Here is your flag: ctfa{terrific_traffic}</p>`
              })
            ]
          })
        ]
      });
    }

    // 4. 4 Kartu Tahapan LAPS-Heuristik (Format 2 Pertanyaan & Multi-Jalur)
    const isUnlockAllMode = isPreviewUnlockAllUser();
    const stagesCards = PCAP_CTF_STAGES.map((stage, idx) => {
      const isUnlocked = isUnlockAllMode || idx === 0 || ctfVerifiedStages.has(idx - 1);
      const isVerified = ctfVerifiedStages.has(idx);
      const fb = ctfFeedbackMap[idx];
      const isFlagStage = idx === PCAP_CTF_STAGES.length - 1;
      const minWords = MIN_REASONING_WORDS;

      const headerChildren = [
        createElement('span', {
          className: 'laps-step-badge',
          text: stage.phase
        })
      ];

      if (isVerified) {
        headerChildren.push(createElement('span', { className: 'badge badge-success', text: 'SELESAI' }));
      } else if (!isUnlocked) {
        headerChildren.push(createElement('span', { className: 'badge badge-neutral', text: 'TERKUNCI' }));
      } else {
        headerChildren.push(createElement('span', { className: 'badge badge-primary', text: 'TAHAP AKTIF' }));
      }

      const conceptLinkText = CTF_CONCEPT_LINKS[stage.stepNumber] || '';
      const card = createElement('div', {
        className: `laps-step-card ctf-stage-card card ${isVerified ? 'step-solved stage-solved' : ''} ${!isUnlocked ? 'step-locked stage-locked' : ''}`,
        children: [
          createElement('div', { className: 'laps-step-header', children: headerChildren }),
          conceptLinkText
            ? createElement('div', {
              className: 'concept-link-badge-row',
              children: [
                createElement('span', {
                  className: 'concept-link-badge',
                  text: conceptLinkText
                })
              ]
            })
            : null
        ].filter(Boolean)
      });

      if (!isUnlocked) {
        card.appendChild(createElement('div', {
          className: 'laps-step-question laps-step-locked-text',
          style: { color: '#a3a3a3', fontStyle: 'italic' },
          text: 'Selesaikan Pertanyaan 1 dan Pertanyaan 2 pada tahap sebelumnya untuk membuka tahapan penyelidikan ini.'
        }));
        return card;
      }

      // -------------------------------------------------------------
      // PERTANYAAN 1 (INPUT TEKNIS / MULTI-JALUR)
      // -------------------------------------------------------------
      const q1Label = createElement('div', {
        className: 'laps-question-block-label',
        text: 'Pertanyaan 1'
      });

      const q1Text = createElement('div', {
        className: 'laps-step-question',
        text: stage.question
      });

      // Tahap 1, 2, 3, 4: Clean Uniform Full-Width Text Input
      const textInput = createElement('input', {
        id: `ctf-stage-${idx}-input`,
        className: `ctf-multipath-input ${isVerified ? 'is-verified' : ''} ${fb && !fb.success && !fb.isReasoningWarn && !isVerified ? 'has-error' : ''}`,
        attributes: {
          type: 'text',
          placeholder: stage.placeholder || 'Ketik jawaban bukti teknismu...',
          autocomplete: 'off',
          spellcheck: 'false',
          disabled: isVerified,
          readonly: isVerified,
          tabindex: isVerified ? '-1' : undefined,
          'aria-label': `Pertanyaan 1 Tahap ${stage.stepNumber}`,
          value: ctfDraftAnswers[idx] || ''
        },
        events: {
          input: (e) => {
            ctfDraftAnswers[idx] = e.target.value;
            saveCtfStageProgress(ctfDraftAnswers, ctfVerifiedStages, ctfDraftReasonings);
          },
          keydown: (e) => {
            if (e.key === 'Enter' && !isVerified) {
              e.preventDefault();
              submitCtfStage(idx);
            }
          }
        }
      });
      textInput.value = ctfDraftAnswers[idx] || '';
      attachAnswerFieldIntegrityGuard(textInput, {
        missionSlug: 'ctf-wireshark',
        stepNumber: stage.stepNumber,
        questionLabel: 'Pertanyaan 1 (Bukti Teknis)'
      });

      const q1InputElement = createElement('div', {
        className: 'ctf-multipath-input-wrap',
        children: [textInput]
      });

      const q1Block = createElement('div', {
        className: 'laps-q1-block',
        children: [q1Label, q1Text, q1InputElement]
      });
      card.appendChild(q1Block);

      // -------------------------------------------------------------
      // PERTANYAAN 2 (PENALARAN — WAJIB ISI MIN. 20 KATA)
      // -------------------------------------------------------------
      const q2Label = createElement('div', {
        className: 'laps-question-block-label laps-q2-label',
        text: 'Pertanyaan 2'
      });

      const q2Text = createElement('div', {
        className: 'laps-step-question laps-q2-prompt',
        text: stage.reasoningPrompt || ''
      });

      const curReas = ctfDraftReasonings[idx] || '';
      const curWordCount = countWords(curReas);
      const curCopied = !isVerified && isCopiedFromCaseDescription(curReas, CTF_CASE_DESCRIPTION);

      const charCounter = createElement('span', {
        className: `laps-char-counter ${curCopied ? 'is-warn' : (curWordCount >= minWords ? 'is-met' : '')}`,
        text: `${curWordCount} / ${minWords} kata minimum`
      });

      const copyWarnEl = createElement('div', {
        className: 'laps-copy-warning',
        html: '<strong>Terdeteksi Salinan Deskripsi Kasus:</strong> Tuliskan penjelasan hasil pengamatanmu menggunakan kalimat analisis sendiri, bukan menyalin teks Deskripsi Kasus di atas.'
      });
      if (!curCopied) {
        copyWarnEl.hidden = true;
      }

      const textarea = createElement('textarea', {
        id: `ctf-stage-${idx}-reasoning`,
        className: `laps-reasoning-textarea ${isVerified ? 'is-verified' : ''} ${(fb?.isReasoningWarn || curCopied) && !isVerified ? 'textarea-has-error' : ''}`.trim(),
        attributes: {
          rows: '3',
          placeholder: 'Tuliskan uraian analisis dan penalaranmu.',
          disabled: isVerified,
          readonly: isVerified,
          tabindex: isVerified ? '-1' : undefined,
          'aria-label': `Pertanyaan 2 Penalaran Tahap ${stage.stepNumber}`
        },
        text: curReas,
        events: {
          input: (e) => {
            ctfDraftReasonings[idx] = e.target.value;
            saveCtfStageProgress(ctfDraftAnswers, ctfVerifiedStages, ctfDraftReasonings);
            const wc = countWords(e.target.value);
            const copied = isCopiedFromCaseDescription(e.target.value, CTF_CASE_DESCRIPTION);
            charCounter.textContent = `${wc} / ${minWords} kata minimum`;
            copyWarnEl.hidden = !copied;
            if (copied) {
              charCounter.classList.remove('is-met');
              charCounter.classList.add('is-warn');
              textarea.classList.add('textarea-has-error');
            } else {
              charCounter.classList.remove('is-warn');
              if (wc >= minWords) {
                charCounter.classList.add('is-met');
                textarea.classList.remove('textarea-has-error');
              } else {
                charCounter.classList.remove('is-met');
              }
            }
          }
        }
      });
      textarea.value = curReas;
      attachReasoningAntiPasteGuard(textarea, {
        missionSlug: 'ctf-wireshark',
        stepNumber: stage.stepNumber
      });

      const q2Children = [q2Label, q2Text, textarea, copyWarnEl];
      if (!isVerified) {
        const q2Footer = createElement('div', {
          className: 'laps-reasoning-footer',
          children: [charCounter]
        });
        q2Children.push(q2Footer);
      }

      const q2Block = createElement('div', {
        className: 'laps-q2-block',
        children: q2Children
      });
      card.appendChild(q2Block);

      if (!isVerified) {
        const submitBtn = createElement('button', {
          className: 'btn btn-primary btn-sm btn-flat-no-shadow',
          attributes: { type: 'button' },
          text: isFlagStage ? 'Kirim Flag CTF' : 'Periksa Jawaban',
          events: {
            click: () => submitCtfStage(idx)
          }
        });
        card.appendChild(createElement('div', {
          className: 'laps-submit-row',
          children: [submitBtn]
        }));
      }

      if (fb) {
        const fbClass = fb.feedbackClass || (fb.success ? 'feedback-success' : 'feedback-error');
        card.appendChild(createElement('div', {
          className: `ctf-stage-feedback-box ctf-feedback-box ${fbClass}`,
          style: { marginTop: '0.85rem' },
          html: wrapFeedbackHtml(fb.msg)
        }));
      } else if (isVerified) {
        card.appendChild(createElement('div', {
          className: 'ctf-stage-feedback-box ctf-feedback-box feedback-success',
          style: { marginTop: '0.85rem' },
          html: wrapFeedbackHtml(stage.feedback)
        }));
      }

      return card;
    });

    const questionsContainer = createElement('div', {
      className: 'laps-steps-list ctf-questions-container',
      children: [...stagesCards]
    });

    if (ctfVerifiedStages.size === PCAP_CTF_STAGES.length) {
      questionsContainer.appendChild(createElement('div', {
        className: 'practice-next-banner card',
        children: [
          createElement('div', {
            className: 'practice-next-content',
            children: [
              createElement('span', { className: 'badge badge-success', text: 'TANTANGAN CTF SELESAI' }),
              createElement('h3', { text: 'Challenge Follow the Leader Tuntas!' })
            ]
          }),
          createElement('div', {
            className: 'practice-next-actions',
            style: { display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' },
            children: [
              createElement('button', {
                className: 'btn btn-primary btn-lg btn-flat-no-shadow',
                attributes: { type: 'button', id: 'btn-ctf-finish-back' },
                text: 'Kembali ke Beranda Belajar',
                events: { click: () => router.navigate('/dashboard') }
              })
            ]
          })
        ]
      }));
    }

    const leftCol = createElement('div', {
      className: 'laps-split-left',
      children: [missionHero, questionsContainer]
    });

    const rightCol = createElement('div', {
      className: 'laps-split-right',
      children: [wiresharkBox]
    });

    const splitLayout = createElement('div', {
      className: 'laps-split-layout',
      children: [leftCol, rightCol]
    });

    container.appendChild(topBar);
    container.appendChild(splitLayout);
    if (prevTableScrollTop > 0) {
      tableWrapperEl.scrollTop = prevTableScrollTop;
    }
    if (tcpStreamModalEl) {
      container.appendChild(tcpStreamModalEl);
    }
  }

  init();
  return container;
}

/**
 * Main Dispatcher for /misi/:id
 */
export function createLapsMissionPage(arg) {
  const missionId = arg?.id || arg?.params?.id || 'ctf-wireshark';

  if (missionId === 'modul-1') {
    return createPracticeModule1Page();
  }
  if (missionId === 'modul-2') {
    return createPracticeModule2Page();
  }
  return createWiresharkCtfPage();
}

export default createLapsMissionPage;
