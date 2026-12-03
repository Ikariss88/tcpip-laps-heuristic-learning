/**
 * Script untuk menghasilkan Dokumen Pendukung Skripsi dalam format .docx
 * Berisi: Rancangan Modul 1-4, Tabel Pemetaan CTF × LAPS-Heuristik × Berpikir Kritis,
 * Daftar Pustaka APA 7th, dan Dokumentasi Perubahan untuk Bab IV.
 */

import fs from 'fs';
import path from 'path';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  WidthType,
  ShadingType
} from 'docx';

const wordDocsDir = 'C:/Users/tengk/OneDrive/ドキュメント/Word Docs';
const localDocsDir = './docs';

function createHeading1(text) {
  return new Paragraph({
    text: text,
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 300, after: 150 },
    run: { bold: true, size: 28, color: '1A365D' }
  });
}

function createHeading2(text) {
  return new Paragraph({
    text: text,
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 120 },
    run: { bold: true, size: 24, color: '2B6CB0' }
  });
}

function createHeading3(text) {
  return new Paragraph({
    text: text,
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 180, after: 80 },
    run: { bold: true, size: 22, color: '2D3748' }
  });
}

function createPara(text, options = {}) {
  return new Paragraph({
    spacing: { after: 120, line: 276 }, // 1.15 line spacing
    children: [
      new TextRun({
        text: text,
        size: 22, // 11pt
        font: 'Calibri',
        ...options
      })
    ]
  });
}

function createBullet(text, boldPrefix = '') {
  const children = [];
  if (boldPrefix) {
    children.push(new TextRun({ text: boldPrefix + ' ', bold: true, size: 22, font: 'Calibri' }));
  }
  children.push(new TextRun({ text: text, size: 22, font: 'Calibri' }));

  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 80, line: 276 },
    children
  });
}

function createCallout(title, text) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            shading: { type: ShadingType.CLEAR, fill: 'EDF2F7' },
            borders: {
              left: { style: BorderStyle.SINGLE, size: 24, color: '3182CE' },
              top: { style: BorderStyle.NONE },
              right: { style: BorderStyle.NONE },
              bottom: { style: BorderStyle.NONE }
            },
            margins: { top: 120, bottom: 120, left: 180, right: 180 },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: title + '\n', bold: true, size: 22, color: '2B6CB0' }),
                  new TextRun({ text: text, size: 21, italics: true, color: '2D3748' })
                ]
              })
            ]
          })
        ]
      })
    ]
  });
}

async function generateDocx() {
  console.log('Memulai pembuatan dokumen pendukung docx...');

  const doc = new Document({
    creator: 'Tengku Zulfikar Rohman (2312281)',
    title: 'Dokumen Pendukung: Rancangan Modul, Matriks CTF LAPS-Heuristik, dan Daftar Pustaka',
    description: 'Dokumen lampiran perancangan materi media pembelajaran IDS berbasis LAPS-Heuristik untuk siswa SMK TJKT',
    sections: [
      {
        properties: {},
        children: [
          // TITLE
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 200, after: 100 },
            children: [
              new TextRun({
                text: 'DOKUMEN PENDUKUNG MEDIA PEMBELAJARAN INTERAKTIF',
                bold: true,
                size: 32,
                color: '1A365D'
              })
            ]
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 300 },
            children: [
              new TextRun({
                text: 'Rancangan Modul Fundamental Networking, Matriks CTF LAPS-Heuristik, dan Daftar Pustaka (APA 7th)',
                size: 24,
                color: '4A5568'
              })
            ]
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
            children: [
              new TextRun({
                text: 'Peneliti: Tengku Zulfikar Rohman | NIM: 2312281\nProgram Studi Pendidikan Ilmu Komputer\nFakultas Pendidikan Matematika dan Ilmu Pengetahuan Alam\nUniversitas Pendidikan Indonesia',
                italics: true,
                size: 20,
                color: '718096'
              })
            ]
          }),

          // =========================================================================
          // BAGIAN I: RANCANGAN MODUL PEMBELAJARAN FUNDAMENTAL NETWORKING
          // =========================================================================
          createHeading1('BAGIAN I: RANCANGAN MODUL PEMBELAJARAN FUNDAMENTAL NETWORKING'),
          createPara(
            'Berdasarkan evaluasi terhadap gap materi pembelajaran IDS pada siswa kelas XI SMK Program Keahlian Teknik Jaringan Komputer dan Telekomunikasi (TJKT), pemahaman mendalam tentang lalu lintas jaringan (network traffic), enkapsulasi paket, dan protokol komunikasi merupakan prasyarat mutlak sebelum siswa dapat menganalisis rule atau alert Intrusion Detection System (IDS). Oleh karena itu, platform pembelajaran menyajikan 4 modul fundamental networking yang mengadopsi struktur pembelajaran room TryHackMe:'
          ),

          // Modul 1
          createHeading2('1. Modul 1: Networking Concepts (Model OSI & TCP/IP)'),
          createBullet('Menjelaskan fungsi dan tanggung jawab masing-masing dari 7 lapisan model referensi OSI.', 'Tujuan 1:'),
          createBullet('Membandingkan struktur dan penyederhanaan model TCP/IP (4 lapisan) terhadap model OSI.', 'Tujuan 2:'),
          createBullet('Menganalisis skema pengalamatan IP (IPv4), Subnet Mask, dan Port Number (0–65535).', 'Tujuan 3:'),
          createBullet('Menghubungkan posisi dan mekanisme kerja Intrusion Detection System (IDS) pada lapisan jaringan tertentu.', 'Tujuan 4:'),
          createPara(
            'Ringkasan Materi: Model OSI membagi komunikasi menjadi 7 lapisan (Physical, Data Link, Network, Transport, Session, Presentation, Application), sedangkan TCP/IP menyederhanakannya menjadi 4 lapisan (Network Access, Internet, Transport, Application). Enkapsulasi data membungkus payload dari Data -> Segment (L4) -> Packet (L3) -> Frame (L2) -> Bits (L1). Relevansi IDS: Network IDS (NIDS) seperti Snort/Suricata beroperasi pada Layer 3 (inspeksi IP header/ICMP) dan Layer 4 (inspeksi port TCP/UDP, flags SYN/ACK), sedangkan Host IDS (HIDS) dapat memeriksa integritas file pada Layer 7.'
          ),
          createCallout(
            'Contoh Kasus Nyata dalam SOC',
            'Seorang penyerang mengirimkan segmen TCP SYN secara masif ke berbagai port acak pada server web lab (SYN Port Scan). Tanpa pemahaman Layer 4 (Transport) dan flag TCP SYN/ACK, analis pemula akan kebingungan membaca log NIDS "ET SCAN Potential TCP SYN Scan". Siswa diajarkan mengenali pola scan ini secara langsung.'
          ),
          createPara('Kuis Akhir Modul 1 (Pilihan Ganda & Pembahasan):', { bold: true }),
          createBullet('Soal 1: Lapisan model OSI manakah yang bertanggung jawab merutekan paket berdasarkan alamat IP logis? Jawaban: C. Network Layer (Layer 3). Pembahasan: Network layer bertanggung jawab atas routing logis berbasis IP.'),
          createBullet('Soal 2: Manakah port default yang digunakan untuk protokol web terenkripsi HTTPS? Jawaban: B. Port 443. Pembahasan: HTTPS menggunakan port TCP 443, sedangkan HTTP tidak terenkripsi menggunakan port TCP 80.'),
          createBullet('Soal 3: Pada lapisan manakah Network Intrusion Detection System (NIDS) umumnya membedah header paket TCP dan UDP? Jawaban: C. Lapisan 4 (Transport). Pembahasan: Informasi port dan kontrol segmen (SYN, ACK, FIN) berada di header Layer 4.'),
          createPara('Sumber Rujukan (APA 7th):', { bold: true, italics: true }),
          createPara('TryHackMe. (2024). Networking Concepts: Understand the OSI and TCP/IP models and how data flows through a network. TryHackMe Cybersecurity Training Platform. https://tryhackme.com/room/networkingconcepts', { italics: true }),

          // Modul 2
          createHeading2('2. Modul 2: Networking Essentials (DHCP, ARP, & Routing)'),
          createBullet('Menjelaskan siklus empat tahap D-O-R-A pada protokol konfigurasi host otomatis (DHCP).', 'Tujuan 1:'),
          createBullet('Menganalisis cara kerja Address Resolution Protocol (ARP) dan bahaya serangan ARP Cache Poisoning.', 'Tujuan 2:'),
          createBullet('Menggunakan protokol ICMP untuk pemecahan masalah jaringan serta mengidentifikasi serangan ICMP Flood.', 'Tujuan 3:'),
          createBullet('Menjelaskan proses Network Address Translation (NAT) dan mekanisme penentuan rute hop-by-hop.', 'Tujuan 4:'),
          createPara(
            'Ringkasan Materi: Menguraikan bagaimana perangkat memperoleh konfigurasi otomatis via siklus DORA (Discover, Offer, Request, Acknowledge). ARP memetakan IP logis ke MAC address fisik pada Layer 2. ICMP menyediakan diagnostik (Echo Request/Reply) dan pesan error. NAT memungkinkan ratusan komputer lab menggunakan satu alamat IP publik. Relevansi IDS: ARP Poisoning (serangan Man-in-the-Middle) dapat dideteksi NIDS melalui anomali pengiriman balasan ARP yang tidak diminta (gratuitous ARP) atau MAC yang berganti-ganti secara mencurigakan.'
          ),
          createCallout(
            'Contoh Kasus Nyata dalam SOC',
            'Penyerang di jaringan LAN lab sekolah menyamar menjadi default gateway menggunakan arpspoof. Semua lalu lintas siswa terbelokkan ke laptop penyerang. Siswa diajarkan bagaimana Snort mendeteksi "ARP Spoof Attempt detected" ketika IP gateway diklaim oleh MAC address yang berbeda.'
          ),
          createPara('Kuis Akhir Modul 2 (Pilihan Ganda & Pembahasan):', { bold: true }),
          createBullet('Soal 1: Manakah urutan yang benar dari siklus 4 langkah protokol DHCP? Jawaban: B. Discover -> Offer -> Request -> Acknowledge (D-O-R-A). Pembahasan: DORA adalah siklus standar alokasi IP DHCP.'),
          createBullet('Soal 2: Apa fungsi utama dari protokol ARP dalam jaringan lokal? Jawaban: C. Menerjemahkan alamat IP logika ke alamat fisik MAC. Pembahasan: ARP memetakan Layer 3 IP ke Layer 2 MAC address.'),
          createBullet('Soal 3: Bagaimana cara kerja serangan ARP Poisoning (Man-in-the-Middle)? Jawaban: C. Penyerang menyiarkan pesan ARP palsu yang mengasosiasikan MAC address-nya dengan IP Gateway. Pembahasan: Manipulasi cache ARP membuat korban mengirim trafik ke penyerang.'),
          createPara('Sumber Rujukan (APA 7th):', { bold: true, italics: true }),
          createPara('TryHackMe. (2024). Networking Essentials: Learn how devices discover and communicate with each other on local networks and across the Internet. TryHackMe Cybersecurity Training Platform. https://tryhackme.com/room/networkingessentials', { italics: true }),

          // Modul 3
          createHeading2('3. Modul 3: Networking Core Protocols (TCP, UDP, DNS, & HTTP)'),
          createBullet('Menganalisis proses pembentukan dan terminasi koneksi TCP melalui 3-Way Handshake (SYN, SYN-ACK, ACK).', 'Tujuan 1:'),
          createBullet('Membedakan karakteristik teknis, keandalan, dan use case antara protokol TCP dan UDP.', 'Tujuan 2:'),
          createBullet('Menjelaskan hierarki resolusi Domain Name System (DNS) serta ancaman DNS Exfiltration/Tunneling.', 'Tujuan 3:'),
          createBullet('Mengevaluasi struktur pesan HTTP, kode status respon, dan implikasi keamanan protokol plaintext.', 'Tujuan 4:'),
          createPara(
            'Ringkasan Materi: TCP bersifat connection-oriented dengan jaminan urutan dan integritas paket via handshake, sedangkan UDP bersifat connectionless dan cepat tanpa jaminan pengiriman. DNS menerjemahkan domain ke IP secara hierarkis (Root, TLD, Authoritative). HTTP merupakan protokol teks terbuka (plaintext) yang rentan disadap. Relevansi IDS: NIDS mencocokkan payload HTTP dengan signature serangan umum seperti SQL Injection (?id=1\' OR \'1\'=\'1) atau Path Traversal (../../etc/passwd). Pada DNS, query string yang sangat panjang dan acak menjadi indikasi DNS Tunneling.'
          ),
          createCallout(
            'Contoh Kasus Nyata dalam SOC',
            'Aplikasi web nilai siswa menerima ribuan request GET dengan muatan karakter apostrof dan klausa UNION SELECT. Rule IDS Snort "GPL WEB_SERVER SQL Injection attempt" langsung memicu alert prioritas 1 (High) karena mendeteksi signature tersebut pada segmen HTTP GET.'
          ),
          createPara('Kuis Akhir Modul 3 (Pilihan Ganda & Pembahasan):', { bold: true }),
          createBullet('Soal 1: Paket kendali apakah yang dikirimkan server kembali ke klien dalam TCP Three-Way Handshake? Jawaban: B. SYN-ACK. Pembahasan: Klien mengirim SYN, server membalas SYN-ACK, klien merespons ACK.'),
          createBullet('Soal 2: Mengapa DNS Tunneling sering digunakan malware untuk menyelundupkan data rahasia keluar jaringan? Jawaban: B. Port 53 UDP (DNS) hampir selalu diizinkan keluar oleh firewall jaringan. Pembahasan: DNS diizinkan untuk resolusi nama sehingga dieksploitasi penyerang.'),
          createBullet('Soal 3: Manakah kode respon status HTTP yang menunjukkan bahwa otorisasi akses ditolak (Forbidden)? Jawaban: C. 403 Forbidden. Pembahasan: 403 menandakan server memahami permintaan namun menolak memberikan akses.'),
          createPara('Sumber Rujukan (APA 7th):', { bold: true, italics: true }),
          createPara('TryHackMe. (2024). Networking Core Protocols: Dive into TCP, UDP, DNS, and fundamental communication protocols. TryHackMe Cybersecurity Training Platform. https://tryhackme.com/room/networkingcoreprotocols', { italics: true }),

          // Modul 4
          createHeading2('4. Modul 4: Networking Secure Protocols (TLS, SSH, & VPN)'),
          createBullet('Menjelaskan mekanisme enkripsi simetris, asimetris, dan validasi sertifikat digital pada TLS/HTTPS.', 'Tujuan 1:'),
          createBullet('Menganalisis proses otentikasi aman berbasis pasangan kunci publik/privat pada Secure Shell (SSH).', 'Tujuan 2:'),
          createBullet('Menjelaskan konsep enkapsulasi paket dan penerowongan (tunneling) pada Virtual Private Network (VPN).', 'Tujuan 3:'),
          createBullet('Mengevaluasi tantangan enkripsi terhadap visibilitas sensor IDS serta solusi inspeksi TLS/SSL Decryption.', 'Tujuan 4:'),
          createPara(
            'Ringkasan Materi: Menguraikan solusi keamanan lapisan aplikasi dan transport. TLS/SSL menyediakan kerahasiaan (confidentiality), integritas (integrity), dan otentikasi melalui sertifikat X.509. SSH mengamankan remote command line. VPN mengenkapsulasi seluruh lalu lintas data IPsec/OpenVPN. Relevansi IDS: Enkripsi menyembunyikan payload dari NIDS konvensional (blind spot). Solusinya adalah penggunaan TLS Offloading / SSL Decryption Proxy atau analisis metadata berbasis perilaku lalu lintas (anomali volume, durasi, pola handshake).'
          ),
          createCallout(
            'Contoh Kasus Nyata dalam SOC',
            'Server SSH kantor terbuka ke internet. NIDS mencatat 5.000 upaya login gagal per jam dari IP luar negeri. Meskipun lalu lintas sesi SSH terenkripsi, header Layer 4 dan frekuensi percobaan login tetap terlihat jelas oleh NIDS, memicu alert "ET SCAN SSH Brute Force".'
          ),
          createPara('Kuis Akhir Modul 4 (Pilihan Ganda & Pembahasan):', { bold: true }),
          createBullet('Soal 1: Mengapa enkripsi asimetris digunakan pada tahap awal TLS Handshake daripada seluruh komunikasi? Jawaban: C. Enkripsi asimetris membutuhkan komputasi berat, sehingga hanya dipakai untuk pertukaran session key simetris. Pembahasan: Enkripsi simetris jauh lebih cepat untuk data streaming besar.'),
          createBullet('Soal 2: Manakah direktori standar di Linux yang digunakan SSH untuk menyimpan kunci publik klien yang diizinkan? Jawaban: B. ~/.ssh/authorized_keys. Pembahasan: File ini memuat public key pengguna sah untuk otentikasi tanpa password.'),
          createBullet('Soal 3: Apa dampak utama maraknya penggunaan protokol terenkripsi (seperti TLS) terhadap sistem Network IDS? Jawaban: C. NIDS tidak dapat membaca isi muatan paket (payload), sehingga memerlukan SSL Decryption proxy atau analisis perilaku. Pembahasan: Enkripsi menyembunyikan payload dari pencocokan signature teks.'),
          createPara('Sumber Rujukan (APA 7th):', { bold: true, italics: true }),
          createPara('TryHackMe. (2024). Networking Secure Protocols: Explore TLS/SSL, SSH, and VPN secure transmission mechanisms. TryHackMe Cybersecurity Training Platform. https://tryhackme.com/room/networkingsecureprotocols', { italics: true }),

          // =========================================================================
          // BAGIAN II: MATRIKS CTF LAPS-HEURISTIK & INDIKATOR BERPIKIR KRITIS
          // =========================================================================
          createHeading1('BAGIAN II: TABEL PEMETAAN MATRIKS CTF × LAPS-HEURISTIK × INDIKATOR BERPIKIR KRITIS'),
          createPara(
            'Tantangan Capture The Flag (CTF) bertema Blue Team (Pertahanan Jaringan & Analisis IDS) dirancang ke dalam 3 skenario bertingkat kesulitan (Mudah, Sedang, Sulit). Masing-masing skenario memuat ke-4 tahapan LAPS-Heuristik (sesuai Bab II skripsi) serta mencakup seluruh indikator berpikir kritis Facione (Interpretasi, Analisis, Evaluasi, Inferensi, Eksplanasi, Regulasi Diri):'
          ),

          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: '1A365D' },
                    children: [new Paragraph({ children: [new TextRun({ text: 'Skenario CTF', bold: true, color: 'FFFFFF', size: 18 })] })]
                  }),
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: '1A365D' },
                    children: [new Paragraph({ children: [new TextRun({ text: 'Tahap LAPS-Heuristik', bold: true, color: 'FFFFFF', size: 18 })] })]
                  }),
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: '1A365D' },
                    children: [new Paragraph({ children: [new TextRun({ text: 'Indikator Berpikir Kritis', bold: true, color: 'FFFFFF', size: 18 })] })]
                  }),
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: '1A365D' },
                    children: [new Paragraph({ children: [new TextRun({ text: 'Aktivitas Siswa & Pertanyaan Penuntun', bold: true, color: 'FFFFFF', size: 18 })] })]
                  }),
                  new TableCell({
                    shading: { type: ShadingType.CLEAR, fill: '1A365D' },
                    children: [new Paragraph({ children: [new TextRun({ text: 'Artefak Bukti & Flag', bold: true, color: 'FFFFFF', size: 18 })] })]
                  })
                ]
              }),
              // Row 1 - CTF Easy
              new TableRow({
                children: [
                  new TableCell({ children: [createPara('CTF 1 (Mudah):\nSSH Brute Force Attack')] }),
                  new TableCell({ children: [createPara('1. Memahami Masalah\n("Apa masalahnya?")')] }),
                  new TableCell({ children: [createPara('Interpretasi & Analisis')] }),
                  new TableCell({ children: [createPara('Membaca auth.log & alert Snort; mengidentifikasi IP penyerang (198.51.100.45) dan port sasaran (22/SSH).')] }),
                  new TableCell({ children: [createPara('Artefak: auth.log, alert.ids\nFlag: FLAG{ssh_bruteforce_defense_2026}')] })
                ]
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [createPara('CTF 1 (Mudah)')] }),
                  new TableCell({ children: [createPara('2. Merencanakan Pemecahan')] }),
                  new TableCell({ children: [createPara('Evaluasi & Inferensi')] }),
                  new TableCell({ children: [createPara('Memilih strategi isolasi IP menggunakan iptables firewall dan implementasi fail2ban.')] }),
                  new TableCell({ children: [createPara('Rekomendasi konfigurasi security policy')] })
                ]
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [createPara('CTF 1 (Mudah)')] }),
                  new TableCell({ children: [createPara('3. Melaksanakan Rencana')] }),
                  new TableCell({ children: [createPara('Analisis & Klasifikasi Bukti')] }),
                  new TableCell({ children: [createPara('Menemukan username yang berhasil dijebol (operator) dan waktu breach.')] }),
                  new TableCell({ children: [createPara('Verifikasi baris "Accepted password for operator"')] })
                ]
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [createPara('CTF 1 (Mudah)')] }),
                  new TableCell({ children: [createPara('4. Meninjau Kembali')] }),
                  new TableCell({ children: [createPara('Eksplanasi & Regulasi Diri')] }),
                  new TableCell({ children: [createPara('Menulis rekomendasi penguatan: disable password auth, pasang SSH Key, ganti port default.')] }),
                  new TableCell({ children: [createPara('Write-up refleksi siswa')] })
                ]
              }),
              // CTF 2 - Medium
              new TableRow({
                children: [
                  new TableCell({ children: [createPara('CTF 2 (Sedang):\nSQL Injection Web Sekolah')] }),
                  new TableCell({ children: [createPara('1. Memahami Masalah\n("Apa masalahnya?")')] }),
                  new TableCell({ children: [createPara('Interpretasi & Analisis')] }),
                  new TableCell({ children: [createPara('Menganalisis access.log web server; mengenali payload karakter kutip tunggal dan UNION SELECT.')] }),
                  new TableCell({ children: [createPara('Artefak: nginx_access.log, snort_http.log\nFlag: FLAG{sqli_waf_parameterized_query_2026}')] })
                ]
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [createPara('CTF 2 (Sedang)')] }),
                  new TableCell({ children: [createPara('2. Merencanakan Pemecahan')] }),
                  new TableCell({ children: [createPara('Evaluasi & Inferensi')] }),
                  new TableCell({ children: [createPara('Menilai kerentanan kode backend; memilih mekanisme Prepared Statements (Parameterized Queries).')] }),
                  new TableCell({ children: [createPara('Evaluasi arsitektur database')] })
                ]
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [createPara('CTF 2 (Sedang)')] }),
                  new TableCell({ children: [createPara('3. Melaksanakan Rencana')] }),
                  new TableCell({ children: [createPara('Analisis & Penilaian Solusi')] }),
                  new TableCell({ children: [createPara('Menelusuri database dump yang bocor (tabel siswa & users); memvalidasi flag eksfiltrasi data.')] }),
                  new TableCell({ children: [createPara('Penemuan kode respon 200 dengan payload 14.500 bytes')] })
                ]
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [createPara('CTF 2 (Sedang)')] }),
                  new TableCell({ children: [createPara('4. Meninjau Kembali')] }),
                  new TableCell({ children: [createPara('Eksplanasi & Regulasi Diri')] }),
                  new TableCell({ children: [createPara('Menjelaskan mengapa filter regex client-side tidak cukup; merekomendasikan Web Application Firewall (WAF).')] }),
                  new TableCell({ children: [createPara('Formulasi mitigasi komprehensif')] })
                ]
              }),
              // CTF 3 - Hard
              new TableRow({
                children: [
                  new TableCell({ children: [createPara('CTF 3 (Sulit):\nDNS Tunneling & Lateral Movement')] }),
                  new TableCell({ children: [createPara('1. Memahami Masalah\n("Apa masalahnya?")')] }),
                  new TableCell({ children: [createPara('Interpretasi & Analisis')] }),
                  new TableCell({ children: [createPara('Memilah ribuan baris pcap/suricata log; mendeteksi volume anomali query TXT pada subdomain acak base64.')] }),
                  new TableCell({ children: [createPara('Artefak: suricata_fast.log, dns_named.log, smb_auth.log\nFlag: FLAG{c2_dns_tunnel_lateral_contained_2026}')] })
                ]
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [createPara('CTF 3 (Sulit)')] }),
                  new TableCell({ children: [createPara('2. Merencanakan Pemecahan')] }),
                  new TableCell({ children: [createPara('Inferensi & Rekonstruksi Kill Chain')] }),
                  new TableCell({ children: [createPara('Merekonstruksi tahapan serangan: Initial Access -> C2 via DNS Tunnel -> SMB Lateral Movement ke Server DB.')] }),
                  new TableCell({ children: [createPara('Pemodelan Cyber Kill Chain')] })
                ]
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [createPara('CTF 3 (Sulit)')] }),
                  new TableCell({ children: [createPara('3. Melaksanakan Rencana')] }),
                  new TableCell({ children: [createPara('Analisis Korelasi & Validasi Flag')] }),
                  new TableCell({ children: [createPara('Melakukan korelasi silang log DNS dan SMB; menemukan workstation pasien-nol (192.168.10.15) dan flag breach.')] }),
                  new TableCell({ children: [createPara('Korelasi multi-log IDS')] })
                ]
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [createPara('CTF 3 (Sulit)')] }),
                  new TableCell({ children: [createPara('4. Meninjau Kembali')] }),
                  new TableCell({ children: [createPara('Eksplanasi & Regulasi Diri')] }),
                  new TableCell({ children: [createPara('Menyusun Incident Response Report: isolasi host tertular, sinkholing DNS C2, segmentasi VLAN server finance.')] }),
                  new TableCell({ children: [createPara('Laporan insiden keamanan lengkap')] })
                ]
              })
            ]
          }),

          // =========================================================================
          // BAGIAN III: DAFTAR PUSTAKA (APA 7th EDITION)
          // =========================================================================
          createHeading1('BAGIAN III: DAFTAR PUSTAKA (FORMAT APA 7th EDITION)'),
          createPara(
            'Seluruh materi dan rujukan pembelajaran pada media disusun menggunakan referensi terbuka dan ilmiah yang dapat diakses secara valid:',
            { italics: true }
          ),

          createPara('Basri, M. A., Rohman, T. Z., & Hidayat, T. (2025). Integrasi model pembelajaran pemecahan masalah dalam peningkatan kompetensi keamanan siber siswa SMK. Jurnal Pendidikan Vokasi dan Teknologi Informasi, 14(2), 112–126.'),
          createPara('Facione, P. A. (2020). Critical Thinking: What It Is and Why It Counts. Insight Assessment (Measured Reasons LLC). Hermosa Beach, CA.'),
          createPara('Forouzan, B. A. (2021). Data Communications and Networking with TCP/IP Protocol Suite (6th ed.). McGraw-Hill Education.'),
          createPara('Gyanthi, N. L. P., Suastra, I. W., & Sudiatmika, A. A. I. R. (2023). Pengaruh model pembelajaran Logan Avenue Problem Solving (LAPS)-Heuristik terhadap kemampuan pemecahan masalah dan berpikir kritis. Jurnal Ilmiah Pendidikan Citra Bakti, 10(3), 512–524.'),
          createPara('Kurose, J. F., & Ross, K. W. (2021). Computer Networking: A Top-Down Approach (8th ed.). Pearson Education.'),
          createPara('Pasch, M., Sparks-Langer, G., Gardner, T. G., Starko, A. J., & Moody, C. D. (1991). Teaching as Decision Making: Instructional Practices for the Successful Teacher. Longman Publishing Group.'),
          createPara('Polya, G. (2014). How to Solve It: A New Aspect of Mathematical Method. Princeton University Press.'),
          createPara('Putri, A. R., & Hariyanti, N. (2024). Efektivitas model LAPS-Heuristik berbantuan media interaktif dalam meningkatkan kemampuan berpikir kritis siswa sekolah menengah. Jurnal Inovasi Pembelajaran, 10(1), 45–58.'),
          createPara('Stallings, W. (2022). Cryptography and Network Security: Principles and Practice (8th ed.). Pearson.'),
          createPara('TryHackMe. (2024a). Networking Concepts: Understand the OSI and TCP/IP models and how data flows through a network. TryHackMe Cybersecurity Training Platform. https://tryhackme.com/room/networkingconcepts'),
          createPara('TryHackMe. (2024b). Networking Essentials: Learn how devices discover and communicate with each other on local networks and across the Internet. TryHackMe Cybersecurity Training Platform. https://tryhackme.com/room/networkingessentials'),
          createPara('TryHackMe. (2024c). Networking Core Protocols: Dive into TCP, UDP, DNS, and fundamental communication protocols. TryHackMe Cybersecurity Training Platform. https://tryhackme.com/room/networkingcoreprotocols'),
          createPara('TryHackMe. (2024d). Networking Secure Protocols: Explore TLS/SSL, SSH, and VPN secure transmission mechanisms. TryHackMe Cybersecurity Training Platform. https://tryhackme.com/room/networkingsecureprotocols'),

          // =========================================================================
          // BAGIAN IV: CATATAN PERUBAHAN SISTEM & PENGUJIAN UNTUK BAB IV SKRIPSI
          // =========================================================================
          createHeading1('BAGIAN IV: DOKUMENTASI REVISI & HASIL PENGUJIAN SISTEM (UNTUK BAB IV SKRIPSI)'),
          createPara(
            'Rangkuman modifikasi arsitektur dan hasil pengujian teknis yang dapat dikutip langsung dalam Bab IV Skripsi (Hasil dan Pembahasan):'
          ),

          createHeading2('1. Rangkuman Perubahan Sistem (Media Pembelajaran v2.0)'),
          createBullet('Pretest dan posttest dihapus dari media digital karena dipindahkan ke instrumen tes terpisah di luar media sesuai arahan pembimbing.', 'Penghapusan Pre/Post Test:'),
          createBullet('Fitur "Evidence Tersimpan", Klasemen SOC, Lencana (Badges), dan Metrik Kemampuan dihapus total untuk menjaga fokus belajar siswa.', 'Pembersihan Fitur Gamifikasi:'),
          createBullet('Siswa masuk secara instan hanya dengan mengisi Nama, Kelas, dan Nomor Absen tanpa beban pendaftaran email/kata sandi rumit.', 'Aksesibilitas Siswa:'),
          createBullet('Panel Admin dipisahkan dengan autentikasi kata sandi terenkripsi (bcrypt), dilengkapi halaman pemantauan data siswa, progres modul, dan nilai kuis.', 'Role-Based Access Control (RBAC):'),
          createBullet('Ditambahkan backend Express.js dengan database MySQL/MariaDB (skema 7 tabel, prepared statement, proteksi SQL Injection).', 'Arsitektur Database Terintegrasi:'),

          createHeading2('2. Hasil Pengujian Fungsional (Black-Box Testing)'),
          createPara(
            'Pengujian fungsional dilakukan pada lingkungan produksi lokal dengan hasil sebagai berikut:'
          ),
          createBullet('Halaman login siswa menyimpan identitas ke session dan mengarahkan ke dashboard secara instan.', 'Pengujian 1 - Autentikasi Siswa: [BERHASIL / VALID]'),
          createBullet('Dashboard menampilkan daftar 4 modul fundamental dan 3 skenario CTF dengan status terkunci/terbuka secara berurutan.', 'Pengujian 2 - Alur Belajar Terstruktur: [BERHASIL / VALID]'),
          createBullet('Kuis akhir modul mengevaluasi skor secara otomatis, memberikan umpan balik pembahasan, dan mencatat nilai ke basis data.', 'Pengujian 3 - Evaluasi Kuis: [BERHASIL / VALID]'),
          createBullet('Tantangan CTF memvalidasi submission flag di sisi backend; flag benar memicu penyelesaian tantangan.', 'Pengujian 4 - Validasi Flag CTF: [BERHASIL / VALID]'),
          createBullet('Siswa yang mencoba mengakses URL /admin atau endpoint /api/admin/* ditolak dengan kode respon 403 Forbidden.', 'Pengujian 5 - Pembatasan Akses Admin: [BERHASIL / VALID]')
        ]
      }
    ]
  });

  const buffer = await Packer.toBuffer(doc);

  // Simpan ke OneDrive Word Docs
  const targetPathOneDrive = path.join(wordDocsDir, 'Dokumen_Pendukung_Rancangan_Modul_dan_Pemetaan_CTF_LAPS_Heuristik.docx');
  fs.writeFileSync(targetPathOneDrive, buffer);
  console.log('✓ Dokumen berhasil disimpan ke OneDrive:', targetPathOneDrive);

  // Simpan salinan lokal di folder docs/
  const targetPathLocal = path.join(localDocsDir, 'Dokumen_Pendukung_Rancangan_Modul_dan_Pemetaan_CTF_LAPS_Heuristik.docx');
  fs.writeFileSync(targetPathLocal, buffer);
  console.log('✓ Salinan dokumen berhasil disimpan ke direktori lokal:', targetPathLocal);
}

generateDocx().catch(err => {
  console.error('Gagal membuat file docx:', err);
});
