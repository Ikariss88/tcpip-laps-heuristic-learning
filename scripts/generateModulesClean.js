import fs from 'fs';

// Helper to sanitize body strings (replace any internal backtick with single quote)
function cleanText(str) {
  return str.replace(/`/g, "'").trim();
}

const modules = [
  // 1. MODUL 1
  {
    id: 1,
    slug: 'modul-1',
    category: 'networking',
    sortOrder: 1,
    title: 'Networking Concepts: Model OSI & TCP/IP',
    subtitle: 'Fondasi Lapisan Jaringan, Alamat IP, Subnet, Port, dan Titik Operasi IDS',
    estimatedMinutes: 45,
    referenceRoom: 'TryHackMe: Networking Concepts (https://tryhackme.com/room/networkingconcepts)',
    apaCitation: 'TryHackMe. (2024). Networking Concepts: Understand the OSI and TCP/IP models and how data flows through a network. TryHackMe Cybersecurity Training Platform. https://tryhackme.com/room/networkingconcepts',
    objectives: [
      'Menjelaskan fungsi dan tanggung jawab masing-masing dari 7 lapisan model referensi OSI.',
      'Membandingkan struktur dan penyederhanaan model TCP/IP (4 lapisan) terhadap model OSI.',
      'Menganalisis skema pengalamatan IP (IPv4), Subnet Mask, dan Port Number (0–65535).',
      'Menghubungkan posisi dan mekanisme kerja Intrusion Detection System (IDS) pada lapisan jaringan tertentu.'
    ],
    content: [
      {
        sectionId: 'sec-1-1',
        title: '1. Pengantar: Mengapa Analis Keamanan Wajib Memahami Jaringan?',
        body: 'Sebelum sebuah sistem deteksi intrusi (Intrusion Detection System / IDS) mampu mendeteksi serangan siber, sistem tersebut harus mengamati aliran paket data yang melintasi kabel atau gelombang nirkabel. Tanpa pemahaman mendalam tentang bagaimana data dibungkus (enkapsulasi), diarahkan (routing), dan dibongkar (dekapsulasi), seorang analis keamanan tidak akan mampu membedakan paket jaringan yang sah (legitimate) dari paket jahat (malicious).\n\nDalam konteks keamanan siber SMK TJKT, seorang analis SOC (Security Operations Center) bertugas membaca paket data biner mentah yang diubah menjadi baris log atau peringatan (alert). Semua peringatan IDS bermula dari anomali pada protokol jaringan.'
      },
      {
        sectionId: 'sec-1-2',
        title: '2. Model Referensi OSI (Open Systems Interconnection)',
        body: 'Model OSI dikembangkan oleh International Organization for Standardization (ISO) sebagai kerangka kerja konseptual 7 lapisan yang membagi komunikasi komputer menjadi tugas-tugas spesifik:\n\n1. Layer 7 - Application (Aplikasi): Antarmuka langsung dengan pengguna atau aplikasi akhir (HTTP, HTTPS, DNS, SSH, FTP).\n2. Layer 6 - Presentation (Presentasi): Penerjemahan format data, kompresi, dan enkripsi/dekripsi (misalnya SSL/TLS, ASCII, JPEG).\n3. Layer 5 - Session (Sesi): Membangun, mengelola, dan mengakhiri sesi komunikasi antar aplikasi (RPC, NetBIOS).\n4. Layer 4 - Transport (Transpor): Pengiriman data ujung-ke-ujung (end-to-end), kontrol aliran, dan keandalan. Protokol utama: TCP dan UDP. Satuan data: Segment.\n5. Layer 3 - Network (Jaringan): Pengalamatan logis (IP Address) dan penentuan rute terbaik (routing). Satuan data: Packet.\n6. Layer 2 - Data Link: Pengalamatan fisik (MAC Address) dan transmisi lokal (LAN). Perangkat: Switch. Satuan data: Frame.\n7. Layer 1 - Physical (Fisik): Transmisi bit mentah (0 dan 1) melalui kabel UTP, fiber, atau Wi-Fi. Satuan data: Bits.',
        svgDiagram: '<svg viewBox="0 0 700 240" width="100%" height="220" xmlns="http://www.w3.org/2000/svg" style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;font-family:sans-serif;"><rect x="20" y="20" width="310" height="200" fill="#f8fafc" stroke="#cbd5e1" rx="6"/><text x="175" y="42" font-size="14" font-weight="bold" fill="#0f172a" text-anchor="middle">Model OSI (7 Layer)</text><rect x="35" y="55" width="280" height="20" fill="#0d7377" rx="4"/><text x="175" y="69" font-size="11" fill="#fff" font-weight="bold" text-anchor="middle">7. Application (HTTP, DNS, SSH)</text><rect x="35" y="78" width="280" height="20" fill="#14919b" rx="4"/><text x="175" y="92" font-size="11" fill="#fff" text-anchor="middle">6. Presentation (SSL/TLS, Formats)</text><rect x="35" y="101" width="280" height="20" fill="#29a19c" rx="4"/><text x="175" y="115" font-size="11" fill="#fff" text-anchor="middle">5. Session (NetBIOS, Sockets)</text><rect x="35" y="124" width="280" height="20" fill="#b8860b" rx="4"/><text x="175" y="138" font-size="11" fill="#fff" font-weight="bold" text-anchor="middle">4. Transport (TCP, UDP) [Port]</text><rect x="35" y="147" width="280" height="20" fill="#c53030" rx="4"/><text x="175" y="161" font-size="11" fill="#fff" font-weight="bold" text-anchor="middle">3. Network (IP, ICMP) [Routing]</text><rect x="35" y="170" width="280" height="20" fill="#6c757d" rx="4"/><text x="175" y="184" font-size="11" fill="#fff" text-anchor="middle">2. Data Link (Ethernet, MAC)</text><rect x="35" y="193" width="280" height="20" fill="#495057" rx="4"/><text x="175" y="207" font-size="11" fill="#fff" text-anchor="middle">1. Physical (Bits, Kabel, Wi-Fi)</text><rect x="370" y="20" width="310" height="200" fill="#f8fafc" stroke="#cbd5e1" rx="6"/><text x="525" y="42" font-size="14" font-weight="bold" fill="#0f172a" text-anchor="middle">Model TCP/IP (4 Layer)</text><rect x="385" y="55" width="280" height="66" fill="#0d7377" rx="4"/><text x="525" y="92" font-size="12" fill="#fff" font-weight="bold" text-anchor="middle">Application (Layer 5-7 OSI)</text><rect x="385" y="124" width="280" height="20" fill="#b8860b" rx="4"/><text x="525" y="138" font-size="11" fill="#fff" font-weight="bold" text-anchor="middle">Transport (Host-to-Host)</text><rect x="385" y="147" width="280" height="20" fill="#c53030" rx="4"/><text x="525" y="161" font-size="11" fill="#fff" font-weight="bold" text-anchor="middle">Internet (IP, ICMP, ARP)</text><rect x="385" y="170" width="280" height="43" fill="#495057" rx="4"/><text x="525" y="196" font-size="11" fill="#fff" text-anchor="middle">Network Access (Data Link + Physical)</text></svg>'
      },
      {
        sectionId: 'sec-1-3',
        title: '3. Model TCP/IP dan Proses Enkapsulasi Data',
        body: 'Model TCP/IP adalah implementasi nyata dari internet modern yang menyederhanakan komunikasi ke 4 lapisan: Application, Transport, Internet, dan Network Access.\n\nProses Enkapsulasi:\n- Aplikasi: Data HTTP request mentah dibuat.\n- Transpor: Header TCP ditambahkan (memuat Source & Destination Port) -> Segment.\n- Jaringan: Header IP ditambahkan (memuat Source & Destination IP) -> Packet.\n- Data Link: Header Ethernet & FCS ditambahkan (memuat MAC) -> Frame.\n- Fisik: Diubah menjadi sinyal fisik (Bits).'
      },
      {
        sectionId: 'sec-1-4',
        title: '4. Pengalamatan IP, Subnet Mask, dan Port Number',
        body: '- Alamat IPv4: Pengenal logis 32-bit dalam 4 oktet desimal (contoh: 192.168.1.100).\n- Subnet Mask: Membedakan porsi Network ID dan Host ID (contoh notasi CIDR /24 = 255.255.255.0).\n- Port Number (16-bit, 0–65535): Mengidentifikasi aplikasi/proses spesifik:\n  - Well-Known Ports (0–1023): HTTP (80), HTTPS (443), SSH (22), DNS (53), FTP (21).\n  - Registered Ports (1024–49151): Database MySQL (3306), RDP (3389).\n  - Dynamic Ports (49152–65535): Sesi klien keluar acak.'
      },
      {
        sectionId: 'sec-1-5',
        title: '5. Relevansi Fundamental Jaringan dengan IDS',
        body: 'NIDS beroperasi di Layer 3 (Network) dan Layer 4 (Transport) serta memeriksa payload Layer 7 bila tidak terenkripsi. Sensor NIDS menangkap paket dalam mode promiscuous, membedah IP header untuk memvalidasi sumber/tujuan, membaca TCP/UDP port, dan mencocokkan pola signature pada data aplikasi. Pemahaman layer membantu analis mengetahui batasan inspeksi terhadap enkripsi HTTPS port 443.'
      },
      {
        sectionId: 'sec-1-6',
        title: '6. Studi Kasus Nyata: Port Scanning Reconnaissance',
        body: 'Penyerang mengirim ribuan paket TCP SYN ke server lab sekolah (192.168.10.5) untuk memindai port 21, 22, 80, 443, dan 3306 secara beruntun tanpa menyelesaikan jabat tangan (SYN Stealth Scan).\n\nAnalisis LAPS:\n- Memahami Masalah: Aktivitas terjadi di Layer 4 (Transport). Log firewall mencatat ratusan paket TCP SYN dari IP luar 203.0.113.45.\n- Penanganan: Rule Snort mendeteksi pemindaian berkecepatan tinggi dan memicu peringatan ambang batas threshold scanning.'
      },
      {
        sectionId: 'sec-1-7',
        title: '7. Ringkasan Modul',
        body: '- Model OSI memiliki 7 lapisan; model TCP/IP menyederhanakannya menjadi 4 lapisan.\n- Enkapsulasi membungkus data: Data -> Segment -> Packet -> Frame -> Bits.\n- Port number memisahkan layanan aplikasi dalam satu host.\n- NIDS memanfaatkan metadata Layer 3-4 dan payload Layer 7 untuk mendeteksi ancaman.'
      }
    ],
    quiz: [
      { id: 1, question: 'Pada model referensi OSI, lapisan manakah yang bertanggung jawab melakukan penentuan rute terbaik (routing) dan pengalamatan logis paket data?', options: ['Layer 2 - Data Link Layer', 'Layer 3 - Network Layer', 'Layer 4 - Transport Layer', 'Layer 5 - Session Layer'], correctIndex: 1, explanation: 'Layer 3 (Network Layer) menangani pengalamatan logis berupa IP Address dan penentuan rute terbaik (routing) menggunakan router.' },
      { id: 2, question: 'Satuan data protokol (PDU) yang dihasilkan setelah lapisan Transpor menambahkan header TCP/UDP pada data aplikasi disebut...', options: ['Bits', 'Frame', 'Segment', 'Packet'], correctIndex: 2, explanation: 'Pada Layer 4 (Transport), unit data disebut Segment (atau Datagram pada UDP).' },
      { id: 3, question: 'Manakah dari port berikut yang merupakan port default resmi untuk protokol secure shell (SSH)?', options: ['Port 21', 'Port 22', 'Port 23', 'Port 80'], correctIndex: 1, explanation: 'Port 22 adalah port standar untuk SSH. Port 21 untuk FTP, Port 23 untuk Telnet, dan Port 80 untuk HTTP.' },
      { id: 4, question: 'Bagaimana perbandingan susunan lapisan antara model TCP/IP dengan model referensi OSI?', options: ['Model TCP/IP menggabungkan Layer 5, 6, dan 7 OSI menjadi satu Application Layer', 'Model TCP/IP memiliki 8 lapisan lebih banyak daripada model OSI', 'Model TCP/IP tidak memiliki lapisan pengalamatan jaringan sama sekali', 'Model OSI menggabungkan Layer Transport dan Network menjadi satu lapisan'], correctIndex: 0, explanation: 'Model TCP/IP menyederhanakan tiga lapisan teratas OSI (Session, Presentation, Application) menjadi satu Application Layer tunggal.' },
      { id: 5, question: 'Sebuah perangkat switch jaringan konvensional beroperasi pada lapisan OSI...', options: ['Layer 1 - Physical Layer', 'Layer 2 - Data Link Layer', 'Layer 3 - Network Layer', 'Layer 4 - Transport Layer'], correctIndex: 1, explanation: 'Switch konvensional bekerja pada Layer 2 (Data Link) dengan membaca tabel MAC address untuk meneruskan frame.' },
      { id: 6, question: 'Mengapa Network Intrusion Detection System (NIDS) memerlukan pemeriksaan pada Layer 4 (Transport)?', options: ['Untuk memeriksa kabel fisik jaringan yang putus', 'Untuk mengetahui nomor port sumber dan tujuan yang mengindikasikan jenis layanan aplikasi yang diserang', 'Untuk mengubah alamat MAC perangkat klien secara dinamis', 'Hanya untuk mengenkripsi password pengguna di jaringan'], correctIndex: 1, explanation: 'Layer 4 memuat port number (misal port 80 untuk web, port 22 untuk SSH). NIDS membaca port ini untuk mengidentifikasi layanan target serangan.' },
      { id: 7, question: 'Pada notasi CIDR 192.168.1.0/24, angka /24 memiliki arti bahwa...', options: ['Terdapat 24 perangkat komputer yang terhubung', 'Subnet mask memiliki 24 bit angka biner bernilai 1 (255.255.255.0) sebagai network identifier', 'Jaringan tersebut hanya dapat mengirim 24 paket per detik', 'Port 24 sedang dibuka untuk serangan'], correctIndex: 1, explanation: 'Prefiks /24 menandakan 24 bit pertama bernilai 1, merepresentasikan subnet mask 255.255.255.0 untuk alokasi network prefix.' },
      { id: 8, question: 'Protokol lapisan transpor yang bersifat connection-oriented, melakukan 3-Way Handshake, dan menjamin urutan pengiriman data adalah...', options: ['UDP (User Datagram Protocol)', 'ICMP (Internet Control Message Protocol)', 'TCP (Transmission Control Protocol)', 'ARP (Address Resolution Protocol)'], correctIndex: 2, explanation: 'TCP bersifat connection-oriented, melakukan 3-way handshake (SYN, SYN-ACK, ACK), dan memiliki mekanisme error correction serta packet sequencing.' },
      { id: 9, question: 'Jika seorang penyerang mengirim paket dengan flag TCP SYN secara masif ke banyak port tanpa pernah mengirimkan flag ACK, aktivitas ini dikenal sebagai...', options: ['DNS Spoofing', 'SYN Flood atau SYN Stealth Port Scan', 'Brute Force Password SSH', 'SQL Injection'], correctIndex: 1, explanation: 'Pengiriman paket TCP SYN berulang ke berbagai port tanpa menyelesaikan jabat tangan TCP adalah ciri khas teknik pemindaian SYN Port Scan (reconnaissance).' },
      { id: 10, question: 'Di antara pilihan berikut, manakah alasan utama mengapa NIDS berbasis tanda tangan (signature-based) kesulitan memeriksa konten paket HTTPS murni pada Layer 7?', options: ['Karena HTTPS tidak menggunakan protokol TCP', 'Karena muatan aplikasi (payload) terenkripsi oleh TLS pada Layer 6/7 sehingga NIDS hanya melihat teks acak', 'Karena port 443 otomatis diblokir oleh IDS', 'Karena HTTPS hanya beroperasi pada Layer 1'], correctIndex: 1, explanation: 'Protokol TLS mengenkripsi muatan aplikasi. NIDS jaringan yang tidak memiliki sertifikat dekripsi hanya melihat ciphertext acak dan tidak bisa membaca HTTP payload.' }
    ]
  },

  // 2. MODUL 2
  {
    id: 2,
    slug: 'modul-2',
    category: 'networking',
    sortOrder: 2,
    title: 'Networking Essentials: DHCP, ARP, & Routing',
    subtitle: 'Konfigurasi Otomatis, Pemetaan Alamat Fisik, Diagnostik ICMP, NAT, dan Vektor Ancaman Terkait',
    estimatedMinutes: 50,
    referenceRoom: 'TryHackMe: Networking Essentials (https://tryhackme.com/room/networkingessentials)',
    apaCitation: 'TryHackMe. (2024). Networking Essentials: Learn how devices discover and communicate with each other on local networks and across the Internet. TryHackMe Cybersecurity Training Platform. https://tryhackme.com/room/networkingessentials',
    objectives: [
      'Menjelaskan siklus empat tahap D-O-R-A pada protokol konfigurasi host otomatis (DHCP).',
      'Menganalisis cara kerja Address Resolution Protocol (ARP) dan bahaya serangan ARP Cache Poisoning.',
      'Menggunakan protokol ICMP untuk pemecahan masalah jaringan serta mengidentifikasi serangan ICMP Flood.',
      'Menjelaskan proses Network Address Translation (NAT) dan mekanisme penentuan rute hop-by-hop.'
    ],
    content: [
      {
        sectionId: 'sec-2-1',
        title: '1. DHCP (Dynamic Host Configuration Protocol)',
        body: 'Ketika komputer terhubung ke jaringan lokal, DHCP server secara otomatis memberikan konfigurasi IP, subnet mask, default gateway, dan DNS server.\n\nSiklus DORA (4 Langkah DHCP):\n1. Discover (Broadcast): Klien mencari DHCP server aktif.\n2. Offer (Unicast/Broadcast): Server menawarkan alamat IP yang tersedia beserta masa sewa (lease time).\n3. Request (Broadcast): Klien meminta secara resmi alamat IP yang ditawarkan tersebut.\n4. Acknowledge (Unicast): Server mengonfirmasi dan mencatat alokasi IP ke tabel sewa.'
      },
      {
        sectionId: 'sec-2-2',
        title: '2. ARP (Address Resolution Protocol) dan Resolusi Fisik',
        body: 'Komputer berkomunikasi di tingkat LAN menggunakan MAC Address (Layer 2). ARP menerjemahkan IP Address (Layer 3) ke MAC Address (Layer 2):\n- ARP Request: "Siapa pemilik IP 192.168.1.1? Beritahu MAC Anda ke 192.168.1.50!" (Broadcast).\n- ARP Reply: "Saya pemilik 192.168.1.1, MAC saya 00:1A:2B:3C:4D:5E." (Unicast).\n\nAncaman: ARP Spoofing / Poisoning. Karena protokol ARP tidak memiliki autentikasi, penyerang dapat mengirim ARP Reply palsu mengaku sebagai gateway internet, membelokkan seluruh lalu lintas korban melalui komputer penyerang (Man-in-the-Middle).'
      },
      {
        sectionId: 'sec-2-3',
        title: '3. ICMP (Internet Control Message Protocol) & Diagnostik Jaringan',
        body: 'ICMP bekerja pada Layer 3 untuk diagnostik dan pelaporan kesalahan:\n- Ping (Echo Request Type 8 & Echo Reply Type 0): Menguji ketercapaian host dan latensi round-trip time.\n- Traceroute: Melacak lompatan rute router dengan menaikkan Time-to-Live (TTL) secara bertahap (pesan ICMP Time Exceeded Type 11).\n\nAncaman: ICMP Echo Flood (penyerang membanjiri target dengan jutaan paket ping hingga server lumpuh) dan Ping of Death.'
      },
      {
        sectionId: 'sec-2-4',
        title: '4. Routing dan Network Address Translation (NAT)',
        body: '- Routing: Router membaca routing table untuk meneruskan paket hop-by-hop berdasarkan IP tujuan.\n- NAT (RFC 1918): Memungkinkan ribuan perangkat dengan IP privat (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) berbagi satu alamat IP publik di internet dengan membedakan port sumber (PAT / NAT Overload).'
      },
      {
        sectionId: 'sec-2-5',
        title: '5. Relevansi ke IDS: Mendeteksi Serangan di Jaringan Lokal',
        body: 'Banyak serangan diawali di jaringan lokal:\n- IDS seperti Snort memiliki preprocessor arpspoof untuk memantau jika IP dipetakan ke dua MAC berbeda dalam waktu singkat.\n- IDS mendeteksi anomali volume paket ICMP untuk alert DoS Flood.\n- Analis wajib mengorelasikan log NAT agar dapat melacak komputer internal mana yang sebenarnya terkena malware dari alert IP publik eksternal.'
      },
      {
        sectionId: 'sec-2-6',
        title: '6. Studi Kasus Nyata: Insiden Pembelokan Lalu Lintas di Lab Sekolah',
        body: 'Komputer di lab sekolah mengeluh koneksi lambat dan sertifikat web berubah. Analis memeriksa tabel ARP (arp -a) dan menemukan IP gateway 192.168.1.1 memiliki MAC yang sama persis dengan komputer nomor 12 (08:00:27:fa:33:11). Komputer 12 sedang menjalankan script ARP spoofing. Snort memicu alert ARP Spoofing Detected.'
      },
      {
        sectionId: 'sec-2-7',
        title: '7. Ringkasan Modul',
        body: '- DHCP mengotomatiskan pemberian konfigurasi IP melalui alur DORA.\n- ARP menerjemahkan IP ke MAC address; rentan terhadap serangan ARP Poisoning.\n- ICMP berguna untuk diagnostik (ping, traceroute), namun dapat dieksploitasi untuk DoS Flood.\n- NAT memungkinkan banyak IP privat lokal berbagi satu IP publik internet.'
      }
    ],
    quiz: [
      { id: 1, question: 'Urutan 4 tahap pertukaran pesan pada protokol DHCP saat komputer pertama kali meminta IP address adalah...', options: ['Request -> Discover -> Acknowledge -> Offer', 'Discover -> Offer -> Request -> Acknowledge (DORA)', 'Offer -> Discover -> Request -> Accept', 'Connect -> Authenticate -> Bind -> Ack'], correctIndex: 1, explanation: 'Siklus standar DHCP disingkat DORA: Discover, Offer, Request, Acknowledge.' },
      { id: 2, question: 'Apakah fungsi utama dari Address Resolution Protocol (ARP)?', options: ['Mengubah nama domain website menjadi alamat IP', 'Menerjemahkan alamat IP logis (Layer 3) menjadi alamat fisik MAC (Layer 2) pada jaringan lokal', 'Melakukan enkripsi paket data agar tidak dapat disadap', 'Membagi satu alamat IP publik menjadi banyak IP privat'], correctIndex: 1, explanation: 'ARP bekerja di Layer 2/3 untuk mencari tahu MAC address fisik dari sebuah host berdasarkan IP address pada segmen LAN yang sama.' },
      { id: 3, question: 'Serangan ARP Cache Poisoning (ARP Spoofing) memungkinkan penyerang untuk...', options: ['Menghapus seluruh file sistem operasi di server target', 'Menempatkan dirinya di tengah komunikasi (Man-in-the-Middle) dengan mengklaim MAC miliknya sebagai gateway', 'Meningkatkan kecepatan bandwidth internet korban hingga dua kali lipat', 'Membuat password router menjadi tidak dapat diubah'], correctIndex: 1, explanation: 'Dengan mengirim respon ARP palsu secara berkala, penyerang membuat komputer korban mengirimkan seluruh lalu lintas data ke mesin penyerang (serangan MitM).' },
      { id: 4, question: 'Pesan ICMP tipe apakah yang dikirimkan saat pengguna menjalankan perintah diagnostik ping ke alamat IP target?', options: ['Echo Request (Type 8)', 'Destination Unreachable (Type 3)', 'Redirect Message (Type 5)', 'Router Solicitation (Type 10)'], correctIndex: 0, explanation: 'Perintah ping mengirimkan pesan ICMP Echo Request (Type 8), dan dibalas oleh host dengan ICMP Echo Reply (Type 0).' },
      { id: 5, question: 'Bagaimana utilitas traceroute dapat mengetahui setiap router lompatan (hop) di sepanjang rute ke server tujuan?', options: ['Dengan mengirimkan virus ke setiap router di internet', 'Dengan menaikkan nilai Time To Live (TTL) mulai dari 1 secara bertahap dan menerima pesan ICMP Time Exceeded (Type 11)', 'Dengan meretas konfigurasi tabel routing BGP pada ISP', 'Dengan membaca port DNS server secara langsung'], correctIndex: 1, explanation: 'Traceroute mengirimkan paket dengan nilai TTL=1, 2, 3... Setiap router yang mengurangi TTL menjadi 0 akan membuang paket dan mengirim kembali notifikasi ICMP Time Exceeded.' },
      { id: 6, question: 'Di antara blok alamat IP berikut, manakah yang merupakan rentang alamat IP Privat resmi menurut standar RFC 1918?', options: ['8.8.8.0/24', '192.168.0.0/16 dan 10.0.0.0/8', '1.1.1.0/24', '203.0.113.0/24'], correctIndex: 1, explanation: 'Rentang IP privat RFC 1918 meliputi 10.0.0.0/8, 172.16.0.0/12, dan 192.168.0.0/16.' },
      { id: 7, question: 'Mekanisme yang digunakan oleh router untuk memetakan banyak koneksi perangkat IP privat lokal ke satu alamat IP publik tunggal dengan membedakan nomor port sumber disebut...', options: ['DNS Forwarding', 'PAT (Port Address Translation) / NAT Overload', 'ARP Broadcast', 'VLAN Trunking'], correctIndex: 1, explanation: 'PAT (Port Address Translation) atau NAT Overload memanfaatkan variasi nomor port unik pada Layer 4 untuk membedakan sesi dari ribuan host internal.' },
      { id: 8, question: 'Sebuah IDS mencatat adanya ribuan paket ICMP Echo Request berukuran besar dari ribuan IP acak menuju satu web server hingga kehabisan bandwidth. Serangan ini dinamakan...', options: ['ICMP Echo Flood / Ping Flood', 'Brute Force SSH', 'Cross-Site Scripting (XSS)', 'SQL Injection'], correctIndex: 0, explanation: 'Pengiriman paket ping masif secara serentak untuk menghabiskan sumber daya CPU dan bandwidth jaringan server adalah serangan DoS berbasis ICMP Flood.' },
      { id: 9, question: 'Apa langkah awal pencegahan teknis pada switch jaringan terkelola (managed switch) untuk menggagalkan serangan ARP Spoofing di lab sekolah?', options: ['Mematikan semua kabel jaringan siswa', 'Mengaktifkan fitur Dynamic ARP Inspection (DAI) bersama DHCP Snooping', 'Menghapus protokol TCP dari sistem operasi', 'Mengganti semua kabel UTP menjadi kabel fiber'], correctIndex: 1, explanation: 'Fitur DAI (Dynamic ARP Inspection) bersama DHCP Snooping memverifikasi validitas paket ARP terhadap database resmi.' },
      { id: 10, question: 'Mengapa pemahaman tentang tabel translasi NAT sangat penting bagi seorang analis keamanan ketika melakukan investigasi insiden internal?', options: ['Karena tabel NAT dapat menghapus semua log insiden di server', 'Karena alert IDS dari sisi luar hanya menampilkan IP publik router, sehingga analis memerlukan log NAT untuk mengidentifikasi komputer internal mana yang sebenarnya berkomunikasi dengan server penyerang', 'Karena NAT dapat memecahkan sandi enkripsi SSH secara otomatis', 'Karena NAT membuat virus berhenti menyebar'], correctIndex: 1, explanation: 'Tanpa korelasi log translasi NAT, analis tidak akan bisa menentukan komputer lokal mana yang sesungguhnya terinfeksi malware di balik alamat IP publik sekolah.' }
    ]
  },

  // 3. MODUL 3
  {
    id: 3,
    slug: 'modul-3',
    category: 'networking',
    sortOrder: 3,
    title: 'Networking Core Protocols: DNS, HTTP, FTP, SMTP',
    subtitle: 'Protokol Inti Aplikasi, Port Standar, Bahaya Protokol Cleartext, dan Deteksi DNS Tunneling',
    estimatedMinutes: 55,
    referenceRoom: 'TryHackMe: Networking Core Protocols (https://tryhackme.com/room/networkingcoreprotocols)',
    apaCitation: 'TryHackMe. (2024). Networking Core Protocols: Dive into common application layer protocols like DNS, HTTP, FTP, and email systems. TryHackMe Cybersecurity Training Platform. https://tryhackme.com/room/networkingcoreprotocols',
    objectives: [
      'Menjelaskan hierarki resolusi Domain Name System (DNS) dan tipe record penting (A, AAAA, CNAME, MX, TXT).',
      'Menganalisis siklus permintaan dan tanggapan HTTP serta struktur kode status (2xx, 3xx, 4xx, 5xx).',
      'Mengidentifikasi risiko transmisi teks mentah (cleartext) pada protokol warisan seperti FTP dan Telnet.',
      'Menghubungkan pola anomali protokol aplikasi dengan aturan penulisan signature pada Snort/Suricata.'
    ],
    content: [
      {
        sectionId: 'sec-3-1',
        title: '1. DNS (Domain Name System) — Buku Telepon Internet',
        body: 'DNS menerjemahkan nama domain yang mudah dibaca manusia (smknegeri1.sch.id) ke alamat IP numerik (103.247.12.89) pada port UDP 53.\n\nTipe Record Utama:\n- A: Memetakan nama ke alamat IPv4.\n- AAAA: Memetakan nama ke alamat IPv6.\n- CNAME: Alias nama domain ke domain lain.\n- MX: Menentukan server penerima email untuk domain tersebut.\n- TXT: Menyimpan data teks bebas (verifikasi SPF, DKIM, DMARC).'
      },
      {
        sectionId: 'sec-3-2',
        title: '2. HTTP (HyperText Transfer Protocol) & Struktur Request/Response',
        body: 'HTTP adalah fondasi web di port TCP 80.\n- Method: GET (mengambil data), POST (mengirim data form/login), PUT/PATCH, DELETE.\n- Status Codes: 200 OK (sukses), 301/302 (pengalihan), 400/401/403/404 (kesalahan klien), 500/502 (kesalahan server).\n\nAncaman Web: Parameter request sering disusupi payload SQL Injection atau Cross-Site Scripting (XSS).'
      },
      {
        sectionId: 'sec-3-3',
        title: '3. Protokol File & Email: FTP, SMTP, POP3, IMAP',
        body: '- FTP (Port 20 & 21): Transfer file client-server; mengirim username/password dalam format cleartext tanpa enkripsi!\n- SMTP (Port 25): Mengirim email antar mail server.\n- POP3 (Port 110): Mengunduh email ke perangkat lokal.\n- IMAP (Port 143): Menyinkronkan email secara langsung di server dari berbagai perangkat.'
      },
      {
        sectionId: 'sec-3-4',
        title: '4. Ancaman Lanjutan: DNS Tunneling & Data Exfiltration',
        body: 'Banyak firewall membiarkan port 53 UDP terbuka keluar. Malware memecah data sensitif menjadi teks Base64/Hex dan menjadikannya subdomain pada query DNS keluar (misal: aW5pZGF0YQ.attacker-c2.xyz). Server DNS penyerang menangkap query dan merekonstruksi data curian.\n\nDeteksi IDS: Memantau panjang subdomain (>50 karakter), rasio query TXT berlebih, dan entropi karakter acak.'
      },
      {
        sectionId: 'sec-3-5',
        title: '5. Relevansi ke Rule Snort/Suricata',
        body: 'Signature IDS mendefinisikan port dan kata kunci payload aplikasi:\nalert tcp any any -> 192.168.1.100 80 (msg:"WEB-ATTACK SQL Injection Attempt"; content:"UNION SELECT"; nocase; sid:1000001; rev:1;)\nRule ini mengawasi port 80 dan memeriksa muatan HTTP yang memuat string UNION SELECT tanpa membedakan huruf kapital.'
      },
      {
        sectionId: 'sec-3-6',
        title: '6. Studi Kasus Nyata: Eksfiltrasi Dokumen Rahasia Ujian Sekolah',
        body: 'Server ujian sekolah tidak memiliki akses web keluar, namun port 53 UDP diizinkan ke 8.8.8.8. IDS mencatat 12.000 query DNS dalam 10 menit dengan pola <hex>.exfil-data.xyz. Suricata mendeteksi DNS High Entropy Tunneling dan firewall memblokir domain penyerang.'
      },
      {
        sectionId: 'sec-3-7',
        title: '7. Ringkasan Modul',
        body: '- DNS (port 53) memetakan nama domain ke alamat IP.\n- HTTP (port 80) bekerja berbasis siklus request-response dengan status code informatif.\n- Protokol cleartext seperti FTP dan Telnet membocorkan kredensial ke jaringan.\n- DNS Tunneling menyalahgunakan port 53 untuk eksfiltrasi data menembus firewall.'
      }
    ],
    quiz: [
      { id: 1, question: 'Record DNS manakah yang digunakan untuk memetakan nama domain langsung ke alamat IPv4?', options: ['MX Record', 'A Record', 'AAAA Record', 'CNAME Record'], correctIndex: 1, explanation: 'Record A (Address) memetakan nama host ke alamat IPv4 32-bit.' },
      { id: 2, question: 'Pada protokol web HTTP, respon status code 404 memiliki arti standar bahwa...', options: ['Permintaan berhasil diproses oleh server', 'Sumber daya (file/halaman) yang diminta klien tidak ditemukan di server', 'Terjadi kerusakan internal pada kode program server', 'Koneksi internet klien terputus secara fisik'], correctIndex: 1, explanation: 'Status code 404 Not Found berarti server tidak menemukan file atau rute yang diminta pada URL tersebut.' },
      { id: 3, question: 'Mengapa protokol FTP tradisional (port 21) dan Telnet (port 23) dianggap sangat tidak aman di lingkungan jaringan modern?', options: ['Karena tidak dapat mengirimkan file berukuran lebih dari 10 MB', 'Karena seluruh data, termasuk username dan password, ditransmisikan dalam format teks mentah (cleartext) tanpa enkripsi', 'Karena hanya dapat diakses menggunakan sistem operasi Linux', 'Karena port 21 dan 23 sudah dihapus dari standar internet'], correctIndex: 1, explanation: 'Protokol cleartext mengirim data tanpa enkripsi, sehingga password dapat dibaca langsung oleh siapa pun yang menyadap kabel.' },
      { id: 4, question: 'Port standar yang digunakan oleh protokol DNS untuk melayani query resolusi nama secara cepat melalui UDP adalah...', options: ['Port 25', 'Port 53', 'Port 80', 'Port 443'], correctIndex: 1, explanation: 'DNS beroperasi pada port 53 (UDP untuk query cepat, TCP untuk zone transfer).' },
      { id: 5, question: 'Seorang analis keamanan menemukan ribuan query DNS dengan format dGVzdGRhdGE=.c2VjcmV0.attacker.com keluar dari lab komputer. Teknik serangan ini dinamakan...', options: ['SQL Injection', 'DNS Tunneling / DNS Exfiltration', 'ARP Cache Poisoning', 'SYN Flood Attack'], correctIndex: 1, explanation: 'DNS Tunneling menyisipkan data terenkripsi Base64 sebagai subdomain untuk mengeksfiltrasi data melewati firewall.' },
      { id: 6, question: 'Protokol pengiriman email yang bertugas mentransmisikan pesan antar server surat elektronik (mail transfer) adalah...', options: ['POP3 (Port 110)', 'SMTP (Port 25)', 'IMAP (Port 143)', 'HTTP (Port 80)'], correctIndex: 1, explanation: 'SMTP (Simple Mail Transfer Protocol) digunakan untuk mengirimkan email dari klien ke server atau antar server mail.' },
      { id: 7, question: 'Manakah dari metode HTTP berikut yang paling tepat digunakan ketika seorang siswa mengirimkan data formulir login username dan password ke server?', options: ['GET', 'POST', 'HEAD', 'OPTIONS'], correctIndex: 1, explanation: 'Metode POST menyertakan data sensitif di dalam body request, bukan di URL bar seperti metode GET.' },
      { id: 8, question: 'Dalam penulisan rule Snort untuk mendeteksi serangan web, bagian content:"UNION SELECT"; nocase; memiliki fungsi...', options: ['Menghapus database sekolah secara otomatis', 'Mencocokkan string teks UNION SELECT pada muatan paket tanpa membedakan huruf kapital dan kecil', 'Mengizinkan penyerang masuk tanpa password', 'Menutup port web server selama 1 jam'], correctIndex: 1, explanation: 'Opsi content menentukan pola string biner yang dicari IDS, dan opsi nocase menginstruksikan parser untuk mengabaikan perbedaan huruf besar dan kecil.' },
      { id: 9, question: 'Record DNS bertipe MX (Mail Exchange) berfungsi untuk...', options: ['Menentukan server mana yang ditugaskan menerima surat elektronik untuk sebuah domain', 'Menyimpan kunci enkripsi SSL website', 'Memetakan alamat IP ke nama router gateway', 'Memblokir pengguna yang melanggar aturan jaringan'], correctIndex: 0, explanation: 'Record MX mendefinisikan prioritas dan nama server pengelola email yang berhak menerima surat masuk atas nama domain.' },
      { id: 10, question: 'Ketika sebuah web browser menerima respon HTTP dengan status code 500 Internal Server Error, hal ini menunjukkan bahwa...', options: ['Komputer klien tidak terhubung ke jaringan Wi-Fi', 'Halaman web telah berpindah permanen ke alamat lain', 'Terjadi kegagalan penanganan error atau eksepsi pada script backend di sisi server web', 'Siswa salah memasukkan username dan password'], correctIndex: 2, explanation: 'Rentang 5xx merepresentasikan kesalahan server, menandakan program backend mengalami crash atau kesalahan eksekusi.' }
    ]
  },

  // 4. MODUL 4
  {
    id: 4,
    slug: 'modul-4',
    category: 'networking',
    sortOrder: 4,
    title: 'Networking Secure Protocols: TLS, SSH, VPN',
    subtitle: 'Kriptografi Transport, Handshake TLS, Remote Akses SSH, Terowongan VPN, dan Tantangan Enkripsi bagi IDS',
    estimatedMinutes: 50,
    referenceRoom: 'TryHackMe: Networking Secure Protocols (https://tryhackme.com/room/networkingsecureprotocols)',
    apaCitation: 'TryHackMe. (2024). Networking Secure Protocols: Learn how cryptographic protocols like TLS, SSH, and VPNs secure data in transit. TryHackMe Cybersecurity Training Platform. https://tryhackme.com/room/networkingsecureprotocols',
    objectives: [
      'Menjelaskan prinsip kerahasiaan, integritas, dan autentikasi pada protokol aman.',
      'Menganalisis tahapan TLS Handshake dalam menegosiasikan kunci enkripsi simetris.',
      'Membandingkan pengoperasian protokol SSH (Port 22) terhadap Telnet serta manajemen otentikasi kunci publik/privat.',
      'Mengevaluasi dampak lalu lintas terenkripsi terhadap kapabilitas NIDS dan perlunya kombinasi dengan Host-based IDS (HIDS).'
    ],
    content: [
      {
        sectionId: 'sec-4-1',
        title: '1. Mengapa Enkripsi dalam Transit Mutlak Diperlukan?',
        body: 'Tanpa enkripsi, data rentan terhadap penyadapan (pelanggaran Confidentiality), manipulasi isi (pelanggaran Integrity), dan penyamaran server palsu (pelanggaran Authentication).'
      },
      {
        sectionId: 'sec-4-2',
        title: '2. TLS (Transport Layer Security) & HTTPS (Port 443)',
        body: 'HTTPS mengamankan HTTP menggunakan TLS melalui 4 langkah TLS Handshake:\n1. Client Hello: Menawarkan versi TLS dan daftar Cipher Suites.\n2. Server Hello & Certificate: Memilih cipher dan mengirim Sertifikat Digital dari CA tepercaya.\n3. Key Exchange: Klien memverifikasi sertifikat dan kedua pihak membuat kunci sesi rahasia bersama (Diffie-Hellman/RSA).\n4. Finished: Komunikasi selanjutnya dienkripsi menggunakan kunci simetris (AES-GCM/ChaCha20).'
      },
      {
        sectionId: 'sec-4-3',
        title: '3. SSH (Secure Shell - Port 22) & SFTP',
        body: 'SSH menggantikan Telnet (Port 23) untuk administrasi jarak jauh yang terenkripsi penuh.\nAutentikasi Kunci SSH:\n- Public Key (id_rsa.pub): Diletakkan di server target pada file ~/.ssh/authorized_keys.\n- Private Key (id_rsa): Disimpan sangat rahasia di komputer administrator.\n\nAncaman Populer: Brute Force SSH pada port 22 menggunakan kamus kata sandi umum.'
      },
      {
        sectionId: 'sec-4-4',
        title: '4. VPN (Virtual Private Network): Tunnel Terenkripsi',
        body: 'VPN (OpenVPN, WireGuard, IPsec) membungkus seluruh paket jaringan ke dalam tunnel terenkripsi melintasi internet publik, memungkinkan akses aman ke lab internal sekolah dari rumah.'
      },
      {
        sectionId: 'sec-4-5',
        title: '5. Dilema Keamanan: Keterbatasan NIDS vs Kehadiran HIDS',
        body: 'Ketika lalu lintas terenkripsi oleh HTTPS (port 443) atau SSH (port 22), sensor NIDS di switch tidak dapat membaca payload aplikasi. NIDS hanya melihat metadata (IP, port, domain SNI).\nSolusi: Memasang Host-based IDS (HIDS seperti Wazuh/OSSEC) langsung di dalam sistem operasi server untuk membaca log (/var/log/auth.log) dan memantau integritas file setelah data didekripsi oleh server.'
      },
      {
        sectionId: 'sec-4-6',
        title: '6. Studi Kasus Nyata: Kegagalan NIDS Mendeteksi Web Shell pada HTTPS',
        body: 'Penyerang mengunggah Web Shell PHP melalui koneksi HTTPS (port 443). Snort tidak membunyikan alarm karena payload terenkripsi TLS. HIDS mendeteksi file mencurigakan di /var/www/html/uploads melalui File Integrity Monitoring (FIM).'
      },
      {
        sectionId: 'sec-4-7',
        title: '7. Ringkasan Modul',
        body: '- TLS menyediakan enkripsi end-to-end pada HTTPS (port 443).\n- SSH (port 22) menyediakan remote shell aman menggantikan Telnet.\n- VPN mengenkripsi seluruh lalu lintas jaringan melalui tunnel.\n- NIDS buta terhadap muatan terenkripsi, sehingga HIDS diperlukan untuk visibilitas host internal.'
      }
    ],
    quiz: [
      { id: 1, question: 'Apakah tujuan utama dari proses TLS Handshake sebelum transfer data web dimulai?', options: ['Memformat ulang hard drive server web', 'Mengautentikasi identitas server dan menegosiasikan kunci enkripsi sesi bersama', 'Mengubah alamat IP komputer pengguna menjadi alamat statis', 'Mempercepat kecepatan internet hingga batas maksimal'], correctIndex: 1, explanation: 'TLS Handshake memverifikasi sertifikat digital server dan menegosiasikan kunci enkripsi simetris sesi.' },
      { id: 2, question: 'Pada metode autentikasi kunci SSH (SSH Key-Based Authentication), berkas kunci manakah yang aman dan wajib diletakkan pada server tujuan?', options: ['Private Key (id_rsa)', 'Public Key (id_rsa.pub) pada file ~/.ssh/authorized_keys', 'Root Password file', 'Shadow password file'], correctIndex: 1, explanation: 'Public key aman disebarkan dan diletakkan pada server tujuan di authorized_keys. Private key harus dijaga rahasia oleh klien.' },
      { id: 3, question: 'Port default berapakah yang digunakan oleh web server modern untuk melayani lalu lintas aman HTTPS?', options: ['Port 22', 'Port 80', 'Port 443', 'Port 8080'], correctIndex: 2, explanation: 'Port 443 adalah port resmi internet untuk protokol HTTPS (HTTP over TLS).' },
      { id: 4, question: 'Mengapa sensor Network Intrusion Detection System (NIDS) konvensional tidak dapat mendeteksi payload SQL Injection yang dikirim melalui koneksi HTTPS murni?', options: ['Karena SQL Injection hanya menyerang database, bukan web', 'Karena seluruh isi muatan aplikasi (payload) telah dienkripsi oleh TLS pada jalur transmisi sehingga NIDS hanya melihat ciphertext acak', 'Karena NIDS sengaja dimatikan saat membuka website HTTPS', 'Karena NIDS tidak mendukung protokol TCP'], correctIndex: 1, explanation: 'Enkripsi TLS melindungi muatan data dari penyadapan di jaringan sehingga NIDS hanya melihat ciphertext acak.' },
      { id: 5, question: 'Untuk mengatasi keterbatasan NIDS dalam menginspeksi lalu lintas yang terenkripsi oleh SSH atau HTTPS, arsitektur pertahanan siber melengkapinya dengan...', options: ['Host-based Intrusion Detection System (HIDS) yang memantau log sistem dan integritas berkas langsung di dalam server', 'Menggunakan kabel jaringan yang tidak memiliki isolator', 'Memaksa semua pengguna kembali memakai protokol Telnet dan HTTP teks biasa', 'Menghapus firewall dari jaringan sekolah'], correctIndex: 0, explanation: 'HIDS diinstal langsung di server target, memungkinkan inspeksi log lokal setelah muatan didekripsi oleh sistem operasi.' },
      { id: 6, question: 'Sebuah botnet penyerang mencoba login ke server lab SMK ribuan kali per menit menggunakan ribuan kata sandi dari kamus rockyou.txt pada port 22. Jenis serangan ini dinamakan...', options: ['ARP Spoofing', 'Brute Force / Dictionary Attack SSH', 'Ping of Death', 'DNS Amplification'], correctIndex: 1, explanation: 'Percobaan login berulang dengan menebak kata sandi pada remote SSH (port 22) adalah serangan Brute Force / Dictionary Attack.' },
      { id: 7, question: 'Konsep keamanan siber yang menjamin bahwa data tidak diubah, dirusak, atau disisipi oleh pihak yang tidak berhak selama transmisi disebut...', options: ['Confidentiality (Kerahasiaan)', 'Integrity (Integritas)', 'Availability (Ketersediaan)', 'Non-repudiation'], correctIndex: 1, explanation: 'Integrity menjamin data tidak mengalami perubahan atau manipulasi selama perjalanan transmisi.' },
      { id: 8, question: 'Protokol VPN modern yang terkenal sangat ringan, cepat, dan menggunakan kriptografi state-of-the-art di dalam kernel Linux adalah...', options: ['Telnet', 'WireGuard', 'FTP', 'TFTP'], correctIndex: 1, explanation: 'WireGuard adalah protokol VPN modern berkinerja tinggi dengan basis kode minimalis dan kriptografi mutakhir.' },
      { id: 9, question: 'Ketika sebuah sertifikat SSL/TLS pada website sekolah ditolak oleh browser dengan peringatan Certificate Invalid / Self-Signed, penyebab utamanya adalah...', options: ['Kabel LAN sekolah rusak total', 'Sertifikat tersebut tidak ditandatangani oleh Certificate Authority (CA) tepercaya publik yang terdaftar di repositori browser', 'Komputer siswa belum diinstal antivirus bajakan', 'Port 443 di router sekolah diblokir'], correctIndex: 1, explanation: 'Browser hanya mempercayai sertifikat yang diterbitkan oleh CA resmi publik yang terdaftar.' },
      { id: 10, question: 'Di antara file log berikut pada server Linux Ubuntu, manakah lokasi utama rekaman aktivitas percobaan otentikasi login SSH yang wajib diperiksa oleh analis SOC?', options: ['/var/log/bootstrap.log', '/var/log/auth.log (atau /var/log/secure pada RHEL/CentOS)', '/etc/network/interfaces', '/boot/grub/grub.cfg'], correctIndex: 1, explanation: 'File /var/log/auth.log mencatat seluruh aktivitas otentikasi sistem Linux termasuk login SSH berhasil dan gagal.' }
    ]
  },

  // 5. MODUL 5
  {
    id: 5,
    slug: 'modul-5',
    category: 'ids',
    sortOrder: 5,
    title: 'Arsitektur & Komponen IDS',
    subtitle: 'Sensor Promiscuous, Penempatan Topologi Jaringan, NIDS vs HIDS, dan Engine Deteksi',
    estimatedMinutes: 45,
    referenceRoom: 'TryHackMe: Snort (https://tryhackme.com/room/snort)',
    apaCitation: 'TryHackMe. (2024). Snort: Learn the basics of the open-source Network Intrusion Detection System. TryHackMe Cybersecurity Training Platform. https://tryhackme.com/room/snort',
    objectives: [
      'Menjelaskan komponen struktural IDS: Sensor/Sniffer, Preprocessor, Detection Engine, dan Alerting/Logging.',
      'Membandingkan topologi penempatan sensor IDS: Port Mirroring (SPAN), Network TAP, Inline (IPS).',
      'Menganalisis perbedaan operasional NIDS (Network IDS) dan HIDS (Host IDS).',
      'Menilai kelebihan dan kekurangan penempatan sensor di dalam vs di luar firewall perimeter.'
    ],
    content: [
      {
        sectionId: 'sec-5-1',
        title: '1. Apa itu Intrusion Detection System (IDS)?',
        body: 'IDS adalah sistem keamanan yang memantau aktivitas jaringan atau komputer untuk mendeteksi pelanggaran kebijakan keamanan atau serangan siber. IDS bertindak seperti CCTV dan alarm pintar yang memberikan notifikasi peringatan kepada analis.'
      },
      {
        sectionId: 'sec-5-2',
        title: '2. Empat Komponen Utama Arsitektur IDS',
        body: '1. Packet Sniffer / Sensor: Menangkap salinan lalu lintas jaringan dalam mode promiscuous.\n2. Preprocessor: Menormalisasi paket, menyusun kembali fragmentasi paket IP, dan mendekode TCP stream.\n3. Detection Engine: Membandingkan paket ternormalisasi terhadap basis data rules/signature.\n4. Alerting & Logging System: Menghasilkan catatan log dan memicu alarm ke analis SOC.'
      },
      {
        sectionId: 'sec-5-3',
        title: '3. Topologi Penempatan Sensor: TAP vs SPAN vs Inline',
        body: '- Network TAP: Perangkat keras yang disisipkan di kabel fisik untuk menyalin 100% sinyal data.\n- Port Mirroring (SPAN): Fitur managed switch untuk menyalin aliran paket dari port target ke port sensor IDS.\n- Inline Mode (IPS): Dipasang langsung di tengah jalur komunikasi untuk memblokir (drop) paket secara real-time.'
      },
      {
        sectionId: 'sec-5-4',
        title: '4. Di Luar vs Di Dalam Firewall?',
        body: '- Di Luar Firewall: Melihat semua serangan mentah internet (kebisingan tinggi, banyak serangan tidak relevan).\n- Di Dalam Firewall (Rekomendasi SOC): Hanya melihat paket yang berhasil menembus firewall perimeter (alert lebih bernilai tinggi).'
      },
      {
        sectionId: 'sec-5-5',
        title: '5. Hubungan dengan Pengetahuan Jaringan',
        body: 'Detection engine Snort memeriksa port TCP/UDP (Modul 1), preprocessor menormalisasi ARP/ICMP (Modul 2), rule memeriksa kata kunci HTTP/DNS (Modul 3), dan HIDS melengkapi keterbatasan enkripsi TLS/SSH (Modul 4).'
      },
      {
        sectionId: 'sec-5-6',
        title: '6. Studi Kasus Nyata: Mengapa Alarm IDS Lab Sekolah Tidak Pernah Berbunyi?',
        body: 'Snort dicolokkan ke port switch biasa tanpa konfigurasi Port Mirroring (SPAN). Switch hanya mengirimkan paket unicast yang ditujukan ke MAC Snort. Setelah Port Mirroring diaktifkan, seluruh lalu lintas tersalin dan alert mulai terdeteksi.'
      },
      {
        sectionId: 'sec-5-7',
        title: '7. Ringkasan Modul',
        body: '- Komponen IDS: Sniffer, Preprocessor, Detection Engine, Alerting System.\n- Port Mirroring (SPAN) dan TAP menyalin paket ke sensor.\n- Penempatan sensor di dalam firewall menghasilkan alert yang lebih akurat.\n- HIDS melengkapi NIDS dengan visibilitas host internal.'
      }
    ],
    quiz: [
      { id: 1, question: 'Komponen pada arsitektur IDS yang bertugas membandingkan paket data dengan basis data pola serangan (rules) adalah...', options: ['Packet Sniffer', 'Detection Engine', 'Preprocessor', 'Output Alerting System'], correctIndex: 1, explanation: 'Detection Engine adalah mesin inti yang mengeksekusi logika pencocokan pola serangan.' },
      { id: 2, question: 'Mode kerja pada Network Interface Card (NIC) yang memungkinkan antarmuka membaca semua paket jaringan di segmen kabel disebut...', options: ['Broadcast Mode', 'Promiscuous Mode', 'Half-Duplex Mode', 'Trunking Mode'], correctIndex: 1, explanation: 'Mode promiscuous menginstruksikan kartu jaringan untuk membaca seluruh frame yang lewat tanpa memfilter MAC penerima.' },
      { id: 3, question: 'Apakah fungsi utama modul Preprocessor pada sistem Snort?', options: ['Menghapus log penyerang dari database', 'Menormalisasi data paket, menyusun kembali fragmentasi paket IP, dan mendekode HTTP URI sebelum diinspeksi oleh detection engine', 'Mengirimkan email otomatis ke kepala sekolah', 'Mematikan daya listrik komputer penyerang'], correctIndex: 1, explanation: 'Preprocessor mempersiapkan paket mentah (seperti defragmentasi IP dan normalisasi URI) sebelum diinspeksi engine.' },
      { id: 4, question: 'Metode penyadapan lalu lintas jaringan pada switch yang menyalin seluruh paket dari satu port ke port monitor IDS dinamakan...', options: ['Port Mirroring / SPAN (Switch Port Analyzer)', 'Port Forwarding', 'DHCP Relay', 'Default Routing'], correctIndex: 0, explanation: 'Port Mirroring (SPAN) menyalin aliran paket secara non-destruktif ke port monitor IDS.' },
      { id: 5, question: 'Apa perbedaan mendasar antara IDS dengan IPS?', options: ['IDS hanya memantau dan memberi peringatan pasif, sedangkan IPS dipasang inline dan dapat langsung membuang (drop) paket berbahaya secara aktif', 'IDS lebih mahal daripada IPS', 'IPS tidak memiliki aturan deteksi sama sekali', 'IDS hanya bekerja pada jaringan tanpa kabel (Wi-Fi)'], correctIndex: 0, explanation: 'IDS bersifat pasif (mendeteksi dan melaporkan), sedangkan IPS dipasang inline dan aktif memblokir paket berbahaya.' },
      { id: 6, question: 'Di antara pilihan berikut, manakah keuntungan menempatkan sensor NIDS di belakang (sisi dalam) firewall internal?', options: ['Melihat seluruh serangan jutaan botnet internet yang sebenarnya tidak relevan', 'Jumlah peringatan jauh lebih terfokus dan bernilai tinggi karena paket yang lolos telah melewati filter firewall perimeter', 'Membuat firewall berhenti bekerja', 'Menghilangkan kebutuhan akan alamat IP'], correctIndex: 1, explanation: 'Sensor di balik firewall menyaring kebisingan internet umum, menghasilkan peringatan ancaman yang benar-benar relevan bagi target.' },
      { id: 7, question: 'Manakah dari perangkat lunak berikut yang merupakan contoh implementasi Host-based IDS (HIDS) terpopuler?', options: ['Wazuh / OSSEC', 'Cisco Catalyst 2960', 'VLC Media Player', 'Apache Subversion'], correctIndex: 0, explanation: 'Wazuh dan OSSEC adalah solusi HIDS open-source yang memantau integritas berkas dan audit log sistem host.' },
      { id: 8, question: 'Perangkat keras khusus yang disisipkan langsung ke kabel jaringan fisik untuk menduplikasi 100% sinyal data ke sensor IDS tanpa latency switch disebut...', options: ['Network TAP (Test Access Point)', 'Wireless Access Point', 'Konektor RJ-11', 'Modem ADSL'], correctIndex: 0, explanation: 'Network TAP adalah perangkat fisik yang disisipkan untuk menduplikasi aliran paket data secara pasif/aktif.' },
      { id: 9, question: 'Mengapa serangan penyerang yang memecah paket IP menjadi ukuran kecil-kecil (IP Fragmentation) dapat mengecoh IDS yang tidak memiliki preprocessor yang baik?', options: ['Karena paket kecil otomatis diabaikan oleh router', 'Karena signature serangan terpecah di beberapa paket berbeda sehingga signature tidak cocok jika potongan paket tidak disusun kembali terlebih dahulu', 'Karena ukuran paket kecil membuat kecepatan internet turun drastis', 'Karena sistem operasi tidak mendukung protokol IP'], correctIndex: 1, explanation: 'Jika signature serangan terbelah di antara potongan paket IP, detection engine gagal mendeteksinya tanpa preprocessor defragmentasi.' },
      { id: 10, question: 'Dalam struktur rule Snort alert tcp any any -> 192.168.1.0/24 80 (...), kata kunci alert mendefinisikan...', options: ['Rule Action (tindakan yang diambil bila ada kecocokan paket)', 'Nama pembuat script aturan', 'Protokol lapisan fisik', 'Sandi enkripsi database'], correctIndex: 0, explanation: 'Kata pertama pada rule Snort menentukan Rule Action (misal alert, log, drop, atau pass).' }
    ]
  },

  // 6. MODUL 6
  {
    id: 6,
    slug: 'modul-6',
    category: 'ids',
    sortOrder: 6,
    title: 'Paradigma Deteksi & Trade-Off',
    subtitle: 'Signature-Based vs Anomaly-Based, Heuristik, Ambang Batas Baseline, dan Dilema FP vs FN',
    estimatedMinutes: 50,
    referenceRoom: 'TryHackMe: Network Defense Fundamentals (https://tryhackme.com/room/networkdefense)',
    apaCitation: 'TryHackMe. (2024). Network Defense Fundamentals: Detection methodologies, signatures, and monitoring strategies. TryHackMe Cybersecurity Training Platform. https://tryhackme.com/room/networkdefense',
    objectives: [
      'Menganalisis cara kerja paradigma deteksi berbasis tanda tangan (Signature-Based Detection).',
      'Mengevaluasi cara kerja deteksi berbasis anomali (Anomaly-Based / Statistical Detection).',
      'Menganalisis matriks kompromi (trade-off) antara False Positive (FP) dan False Negative (FN).',
      'Memilih strategi pertahanan yang seimbang sesuai kapasitas operasional tim analis SOC.'
    ],
    content: [
      {
        sectionId: 'sec-6-1',
        title: '1. Dua Paradigma Utama Deteksi Ancaman',
        body: '- Signature-Based: Mencocokkan paket dengan pustaka tanda tangan serangan yang telah dikenal.\n- Anomaly-Based: Membangun baseline perilaku normal dan menandai penyimpangan statistik sebagai potensi serangan.'
      },
      {
        sectionId: 'sec-6-2',
        title: '2. Perbandingan Karakteristik Paradigma',
        body: 'Signature-Based unggul dalam akurasi serangan lama dan rendah alarm palsu, tetapi buta terhadap serangan Zero-Day. Anomaly-Based mampu mendeteksi taktik baru dan zero-day, namun menghasilkan banyak alarm palsu (False Positive) dan beban komputasi lebih tinggi.'
      },
      {
        sectionId: 'sec-6-3',
        title: '3. Konsep Matriks Kebenaran: TP, TN, FP, FN',
        body: '- True Positive (TP): Serangan nyata terdeteksi dengan tepat.\n- True Negative (TN): Lalu lintas normal diizinkan lewat tanpa alarm.\n- False Positive (FP): Aktivitas legal salah dikira serangan (memicu Alert Fatigue).\n- False Negative (FN): Serangan nyata lolos tanpa terdeteksi (kondisi paling berbahaya!).'
      },
      {
        sectionId: 'sec-6-4',
        title: '4. Matriks Kompromi (Trade-Off Dilemma)',
        body: 'Menaikkan sensitivitas menekan FN tetapi melonjakkan FP. Menurunkan sensitivitas menekan FP tetapi meningkatkan risiko serangan menyelinap (FN). Analis harus melakukan Rule Tuning secara berkala.'
      },
      {
        sectionId: 'sec-6-5',
        title: '5. Heuristik dan Deteksi Berbasis Machine Learning',
        body: 'IDS modern menggabungkan analisis heuristik (kombinasi aturan kondisional dan threshold frekuensi) dengan machine learning untuk menjembatani kelemahan signature murni.'
      },
      {
        sectionId: 'sec-6-6',
        title: '6. Studi Kasus Nyata: Kasus Alert Fatigue di RSUD',
        body: 'RSUD mengaktifkan 5.000 rule bawaan tanpa tuning, menghasilkan 84.000 alert dalam satu malam. Analis yang kelelahan mengabaikan seluruh notifikasi. Ransomware berhasil masuk karena alert kritisnya tenggelam di antara ribuan False Positive. Solusi: Rule tuning menonaktifkan rule yang tidak relevan.'
      },
      {
        sectionId: 'sec-6-7',
        title: '7. Ringkasan Modul',
        body: '- Signature-based cepat dan akurat untuk ancaman lama; Anomaly-based unggul untuk serangan baru.\n- False Positive memicu alert fatigue; False Negative berisiko kebocoran data fatal.\n- Penyetelan aturan (Rule Tuning) menjaga keseimbangan sistem deteksi.'
      }
    ],
    quiz: [
      { id: 1, question: 'Metode deteksi IDS yang mencocokkan pola biner paket dengan daftar pola serangan yang sudah diketahui sebelumnya disebut...', options: ['Signature-Based Detection', 'Anomaly-Based Detection', 'Heuristic Exploration', 'Zero-Day Generation'], correctIndex: 0, explanation: 'Signature-based detection mencocokkan karakteristik paket dengan basis data tanda tangan serangan.' },
      { id: 2, question: 'Kelemahan paling fatal dari sistem deteksi berbasis tanda tangan (Signature-Based IDS) adalah...', options: ['Membutuhkan bandwidth internet yang sangat besar', 'Tidak mampu mendeteksi serangan baru yang belum pernah dilihat sebelumnya (Zero-Day Exploit)', 'Hanya dapat berjalan pada komputer buatan Apple', 'Selalu mematikan sistem operasi secara tiba-tiba'], correctIndex: 1, explanation: 'Signature-based engine buta terhadap ancaman varian baru yang belum didaftarkan di pustaka tanda tangan.' },
      { id: 3, question: 'Kondisi di mana IDS membunyikan alarm peringatan darurat, padahal lalu lintas jaringan tersebut adalah aktivitas sah yang tidak berbahaya, disebut...', options: ['True Positive (TP)', 'True Negative (TN)', 'False Positive (FP)', 'False Negative (FN)'], correctIndex: 2, explanation: 'False Positive (FP) adalah alarm palsu yang mengklasifikasikan aktivitas sah sebagai ancaman.' },
      { id: 4, question: 'Di antara keempat skenario evaluasi IDS berikut, kondisi manakah yang paling berbahaya dan berisiko menimbulkan insiden peretasan tanpa disadari?', options: ['True Negative', 'False Positive', 'False Negative (FN)', 'True Positive'], correctIndex: 2, explanation: 'False Negative (FN) berarti serangan berbahaya berhasil menembus target tanpa disadari oleh analis.' },
      { id: 5, question: 'Fenomena psikologis dan operasional di mana analis SOC menjadi kebas dan mengabaikan peringatan keamanan karena terlalu banyaknya alarm palsu yang muncul setiap hari disebut...', options: ['Buffer Overflow', 'Alert Fatigue', 'Zero-Day Vulnerability', 'DNS Poisoning'], correctIndex: 1, explanation: 'Alert fatigue terjadi ketika analis dibanjiri notifikasi alarm palsu berlebih sehingga kehilangan fokus.' },
      { id: 6, question: 'Bagaimana deteksi berbasis anomali (Anomaly-Based Detection) menentukan bahwa suatu aktivitas di jaringan merupakan serangan?', options: ['Dengan membandingkan aktivitas saat ini terhadap batas acuan normal (baseline) yang dibangun sebelumnya', 'Dengan menanyakan langsung ke pengguna komputer', 'Dengan memblokir semua paket yang memiliki port genap', 'Dengan membaca password pengguna di database'], correctIndex: 0, explanation: 'Anomaly-based mendeteksi deviasi perilaku statistik yang menyimpang dari ambang batas acuan normal (baseline).' },
      { id: 7, question: 'Jika tim keamanan menaikkan tingkat sensitivitas IDS setinggi mungkin agar tidak ada serangan yang lolos (menekan False Negative), konsekuensi yang pasti terjadi adalah...', options: ['Jumlah False Positive (alarm palsu) akan melonjak tajam', 'Kabel jaringan akan langsung putus', 'Semua serangan zero-day otomatis musnah', 'IDS tidak lagi membutuhkan memori RAM'], correctIndex: 0, explanation: 'Menaikkan sensitivitas mempersempit toleransi, sehingga variasi wajar aktivitas pengguna akan memicu alarm palsu (lonjakan FP).' },
      { id: 8, question: 'Tindakan menonaktifkan aturan signature yang tidak relevan dan menyesuaikan parameter ambang batas agar sesuai dengan lingkungan server lokal disebut proses...', options: ['Rule Tuning', 'SQL Injection', 'Format String Bug', 'Port Mirroring'], correctIndex: 0, explanation: 'Rule Tuning adalah proses berkala menyesuaikan ruleset dengan arsitektur jaringan lokal demi meminimalkan False Positive.' },
      { id: 9, question: 'Sebuah software akuntansi sekolah melakukan backup harian sebesar 50 GB setiap jam 02.00 pagi. IDS berbasis anomali menandai ini sebagai eksfiltrasi data. Klasifikasi yang tepat untuk alert ini adalah...', options: ['True Positive', 'False Positive (karena ini adalah aktivitas sah terjadwal)', 'False Negative', 'Zero-Day Malicious'], correctIndex: 1, explanation: 'Karena pengiriman data adalah prosedur backup sah yang terjadwal, alert tersebut merupakan False Positive.' },
      { id: 10, question: 'Mengapa pendekatan hybrid (gabungan Signature-Based dan Anomaly-Based) menjadi standar implementasi IDS komersial saat ini?', options: ['Untuk memanfaatkan keunggulan akurasi signature pada ancaman terkenal sekaligus memanfaatkan kepekaan anomali terhadap serangan baru', 'Agar biaya langganan internet menjadi gratis', 'Karena aturan hukum mengharuskan adanya dua software', 'Agar tidak memerlukan analis manusia sama sekali'], correctIndex: 0, explanation: 'Model gabungan meminimalisir kelemahan masing-masing: signature memberikan kepastian cepat, sementara anomali menangkap taktik baru.' }
    ]
  },

  // 7. MODUL 7
  {
    id: 7,
    slug: 'modul-7',
    category: 'ids',
    sortOrder: 7,
    title: 'Triase Alert & True Positive vs False Positive',
    subtitle: 'Metodologi Analisis Peringatan, Verifikasi Bukti Objektif, dan Penilaian Severity',
    estimatedMinutes: 50,
    referenceRoom: 'TryHackMe: Alert Triage (https://tryhackme.com/room/alerttriage)',
    apaCitation: 'TryHackMe. (2024). Alert Triage: Learn the core workflow of a SOC analyst in validating and investigating security alerts. TryHackMe Cybersecurity Training Platform. https://tryhackme.com/room/alerttriage',
    objectives: [
      'Menerapkan alur kerja triase keamanan SOC: Triage -> Verifikasi -> Eskalasi -> Penutupan.',
      'Memverifikasi keabsahan alert menggunakan kerangka kerja 7 Konteks Infrastruktur.',
      'Mengklasifikasikan notifikasi peringatan menjadi True Positive (TP), False Positive (FP), atau Need More Evidence (NME).',
      'Menetapkan tingkat keparahan (Severity Level: Low, Medium, High, Critical) berdasarkan dampak operasional.'
    ],
    content: [
      {
        sectionId: 'sec-7-1',
        title: '1. Apa itu Alert Triage di Lingkungan SOC?',
        body: 'Triase adalah proses penilaian cepat dan sistematis untuk memilah apakah sebuah alert merupakan ancaman nyata yang harus ditangani segera, alarm palsu yang dapat ditutup, atau membutuhkan pengumpulan bukti log tambahan.'
      },
      {
        sectionId: 'sec-7-2',
        title: '2. Kerangka Kerja 7 Konteks Infrastruktur',
        body: 'Verifikasi bukti objektif melalui 7 konteks:\n1. IP Sumber: Eksternal berbahaya vs staf internal sah?\n2. IP Tujuan: Apakah target memang menjalankan layanan yang diserang?\n3. Port & Protokol: Port terbuka dan aktif?\n4. Muatan Paket: Sintaks serangan valid?\n5. Respon Server: 200 OK (berhasil) vs 404/403/500 (gagal)?\n6. Konteks Waktu & Reputasi IP (Threat Intelligence).\n7. Riwayat Host di HIDS.'
      },
      {
        sectionId: 'sec-7-3',
        title: '3. Tiga Hasil Akhir Klasifikasi Triase',
        body: '- True Positive (TP): Ancaman terkonfirmasi bukti objektif -> eskalasi mitigasi.\n- False Positive (FP): Terpicu oleh aktivitas sah -> tutup tiket dan tuning rule.\n- Need More Evidence (NME): Bukti tidak mencukupi untuk menarik kesimpulan valid -> kumpulkan log tambahan.'
      },
      {
        sectionId: 'sec-7-4',
        title: '4. Penentuan Tingkat Keparahan (Severity Scoring)',
        body: '- Critical: Eksploitasi berhasil pada server produksi vital.\n- High: Serangan terarah aktif berbahaya.\n- Medium: Pemindaian atau exploit yang gagal mengeksekusi muatan.\n- Low/Informational: Aktivitas rekonesans ringan atau event rutin.'
      },
      {
        sectionId: 'sec-7-5',
        title: '5. Menghindari Bias Konfirmasi dalam Investigasi',
        body: 'Analis LAPS-Heuristik menghindari kesimpulan prematur hanya dari membaca judul rule. Analis memverifikasi bukti log respon server secara tenang dan objektif.'
      },
      {
        sectionId: 'sec-7-6',
        title: '6. Studi Kasus Nyata: Triase Alert SQL Injection in Search Query',
        body: 'Alert: Possible SQL Injection Attempt on /cari.php dengan parameter q=buku OR 1=1. Respon web server: 200 OK dengan ukuran respon melonjak 15x lipat membuktikan dump database berhasil. Klasifikasi: True Positive (TP) dengan severity Critical.'
      },
      {
        sectionId: 'sec-7-7',
        title: '7. Ringkasan Modul',
        body: '- Triase memilah alert menjadi TP, FP, atau NME.\n- Analis wajib memverifikasi 7 elemen konteks infrastruktur.\n- Keputusan diambil berdasarkan bukti log respon server objektif.'
      }
    ],
    quiz: [
      { id: 1, question: 'Langkah pertama yang wajib dilakukan analis SOC saat menerima notifikasi alert keamanan baru adalah...', options: ['Langsung memformat hard disk server yang dilaporkan', 'Melakukan triase (triage) untuk memverifikasi keaslian dan relevansi alert berdasarkan bukti objektif', 'Mengumumkan kebocoran data ke media sosial', 'Mengabaikan alert karena sebagian besar pasti alarm palsu'], correctIndex: 1, explanation: 'Triase adalah tahapan investigasi awal yang sistematis untuk memvalidasi bukti objektif sebelum mengambil tindakan mitigasi.' },
      { id: 2, question: 'Sebuah alert IDS mendeteksi upaya eksploitasi celah Apache Log4j yang diarahkan ke IP 192.168.1.10. Server tersebut menjalankan OS Windows dengan IIS (tanpa Java). Klasifikasi yang paling tepat adalah...', options: ['True Positive Critical yang melumpuhkan sistem', 'Non-Malicious Event / Benign Attack (Target tidak rentan terhadap vektor serangan tersebut)', 'Kegagalan perangkat keras switch', 'Serangan fisik pada kabel jaringan'], correctIndex: 1, explanation: 'Karena server tidak menjalankan teknologi target yang rentan, tidak ada dampak bahaya nyata pada sistem.' },
      { id: 3, question: 'Dalam investigasi serangan aplikasi web, elemen apakah yang paling menentukan apakah upaya penyerang berhasil mengeksekusi kodenya atau gagal?', options: ['Warna tampilan antarmuka IDS', 'Kode respon server (HTTP Status Code) dan ukuran data balasan (Response Length)', 'Merek kabel LAN yang digunakan klien', 'Kecepatan kipas prosesor server'], correctIndex: 1, explanation: 'Melihat status code (misal 200 OK vs 403 Forbidden) dan ukuran panjang respons membuktikan apakah payload penyerang berhasil dieksekusi.' },
      { id: 4, question: 'Jika bukti log yang tersedia saat ini tidak memadai untuk menyimpulkan apakah sebuah alert berbahaya atau normal, analis harus memberi status...', options: ['True Positive', 'Need More Evidence (NME)', 'System Clean', 'False Alarm'], correctIndex: 1, explanation: 'Status Need More Evidence (NME) diberikan bila analis memerlukan data tambahan sebelum menarik kesimpulan.' },
      { id: 5, question: 'Guru mata pelajaran keamanan siber menjalankan software Nessus untuk memindai kerentanan lab sekolah dalam rangka praktikum resmi. Alert IDS yang berbunyi akibat aktivitas ini diklasifikasikan sebagai...', options: ['False Positive / Authorized Benign Activity', 'Serangan teroris siber internasional', 'False Negative', 'Zero-Day Threat'], correctIndex: 0, explanation: 'Pemindaian resmi yang disetujui untuk audit atau edukasi diklasifikasikan sebagai authorized/benign activity.' },
      { id: 6, question: 'Tingkat keparahan (Severity) tertinggi yang diberikan pada insiden di mana penyerang telah berhasil memperoleh akses root/administrator pada database utama sekolah adalah...', options: ['Low', 'Medium', 'Informational', 'Critical'], correctIndex: 3, explanation: 'Severity Critical dialokasikan untuk insiden di mana integritas, kerahasiaan, atau kontrol sistem vital telah dikompromikan.' },
      { id: 7, question: 'Mengapa seorang analis keamanan dilarang hanya membaca baris judul pesan (Rule Message) saat menyimpulkan insiden keamanan?', options: ['Karena judul pesan dibuat secara acak oleh komputer', 'Karena judul hanya menjelaskan apa yang dicari aturan, bukan apa yang sebenarnya terjadi pada sistem target secara utuh', 'Karena membaca judul melanggar hak cipta pembuat IDS', 'Karena judul pesan ditulis menggunakan bahasa rahasia'], correctIndex: 1, explanation: 'Rule message hanya mendeskripsikan trigger signature. Tanpa memeriksa payload dan respon server, analis tidak tahu apakah serangan berhasil atau gagal.' },
      { id: 8, question: 'Sebuah permintaan HTTP POST ke /admin/login menghasilkan respon 401 Unauthorized dengan ukuran respon standar 1.200 bytes. Hal ini membuktikan bahwa percobaan login penyerang...', options: ['Telah berhasil menembus akun admin', 'Gagal (kredensial yang dimasukkan salah)', 'Membuat server database rusak permanen', 'Menghapus akun pengguna dari database'], correctIndex: 1, explanation: 'HTTP 401 Unauthorized berarti server secara tegas menolak otentikasi karena kredensial tidak valid.' },
      { id: 9, question: 'Dalam kerangka 7 Konteks Infrastruktur, fungsi pengecekan reputasi IP sumber pada Threat Intelligence (seperti AbuseIPDB / VirusTotal) adalah untuk...', options: ['Melihat riwayat apakah IP tersebut sering dilaporkan terlibat serangan jahat secara global', 'Mempercepat kecepatan download file', 'Menghapus nama domain website sekolah', 'Mengubah alamat IP siswa menjadi IP publik'], correctIndex: 0, explanation: 'Pengecekan Threat Intelligence memberikan konteks reputasi historis global mengenai kebiasaan jahat IP sumber penyerang.' },
      { id: 10, question: 'Sikap berpikir kritis regulasi diri (self-regulation) pada analis SOC saat melakukan triase tercermin dari perilaku...', options: ['Langsung percaya pada dugaan pertama tanpa mengecek kembali bukti log', 'Mengevaluasi kembali proses penalaran diri sendiri untuk memastikan tidak ada bukti objektif yang terlewat atau bias yang mempengaruhi keputusan', 'Menyerahkan semua keputusan ke software otomatis tanpa verifikasi', 'Menutup semua tiket triase agar jam kerja cepat selesai'], correctIndex: 1, explanation: 'Regulasi diri adalah kemampuan metakognitif untuk memantau, memeriksa ulang, dan mengoreksi proses analisis sendiri secara objektif.' }
    ]
  },

  // 8. MODUL 8
  {
    id: 8,
    slug: 'modul-8',
    category: 'ids',
    sortOrder: 8,
    title: 'Investigasi Insiden & Korelasi Multi-Log',
    subtitle: 'Rekonstruksi Cyber Kill Chain, Korelasi Timestamp, Indikator Kompromi (IOC), dan Pelaporan Mitigasi',
    estimatedMinutes: 55,
    referenceRoom: 'TryHackMe: Incident Handling (https://tryhackme.com/room/incidenthandlingwithsplunk)',
    apaCitation: 'TryHackMe. (2024). Incident Handling & Investigation: Correlate artifacts across firewalls, IDS, and host logs to build an incident timeline. TryHackMe Cybersecurity Training Platform. https://tryhackme.com/room/incidenthandlingwithsplunk',
    objectives: [
      'Merekonsiliasi artefak bukti dari berbagai sumber log: IDS alerts, firewall traffic, web access logs, dan host auth.log.',
      'Menyusun linimasa kejadian (Incident Timeline) berbasis sinkronisasi stempel waktu (Timestamp).',
      'Mengidentifikasi Indikator Kompromi (IOC: IP, Hash File, Domain, User-Agent) untuk perburuan ancaman.',
      'Menyusun rekomendasi penanggulangan insiden teknis (containment, eradication, recovery) dan refleksi preventif.'
    ],
    content: [
      {
        sectionId: 'sec-8-1',
        title: '1. Mengapa Korelasi Multi-Log Mutlak Diperlukan?',
        body: 'Insiden siber nyata melintasi banyak lapisan: firewall merekam TCP handshake, IDS merekam anomali muatan, web server mencatat URI path, dan sistem operasi mencatat eskalasi privilege atau pembuatan backdoor. Mengkorelasikan log memberi visibilitas utuh atas rantai serangan (Cyber Kill Chain).'
      },
      {
        sectionId: 'sec-8-2',
        title: '2. Menyusun Linimasa Kronologis (Incident Timeline)',
        body: 'Sinkronisasi waktu (NTP) krusial untuk menyelaraskan linimasa serangan multi-vektor:\n1. 10:00:15 - Reconnaissance port scan di Firewall log.\n2. 10:04:30 - Initial Access web exploit di Snort & Apache log.\n3. 10:06:12 - Download reverse shell di Apache log 200 OK.\n4. 10:08:45 - Privilege Escalation sudo di /var/log/auth.log.\n5. 10:12:00 - Exfiltration data keluar via koneksi DNS/HTTPS.'
      },
      {
        sectionId: 'sec-8-3',
        title: '3. Identifikasi Indikator Kompromi (Indicators of Compromise / IOC)',
        body: '- Network IOC: IP penyerang, Domain C2, Port non-standar.\n- Host IOC: Hash SHA-256 berkas malware, script backdoor (shell.php), cronjob asing di /etc/crontab.'
      },
      {
        sectionId: 'sec-8-4',
        title: '4. Empat Tahap Penanganan Insiden (NIST SP 800-61)',
        body: '1. Preparation: Penyiapan sensor IDS dan pelatihan LAPS.\n2. Detection & Analysis: Triase alert dan korelasi log.\n3. Containment, Eradication & Recovery: Isolasi jaringan, hapus malware/backdoor, pulihkan dari backup bersih.\n4. Post-Incident Activity: Lessons learned dan pembaruan aturan keamanan.'
      },
      {
        sectionId: 'sec-8-5',
        title: '5. Jembatan Menuju Praktik CTF Investigasi',
        body: 'Modul 1-4 melengkapi fondasi jaringan; Modul 5-8 melengkapi metodologi deteksi dan korelasi log. Siswa kini siap menguji penalaran kritis pada 3 Skenario Real-Case CTF berbasis model LAPS-Heuristik.'
      },
      {
        sectionId: 'sec-8-6',
        title: '6. Studi Kasus Nyata: Investigasi Pelanggaran Data Akademik Sekolah',
        body: 'Analis mengkorelasikan 4 sumber log: Alert Suricata mencatat SQL injection jam 21:15; log MariaDB mencatat query export nilai.csv jam 21:16; Apache mencatat pengunduhan nilai.csv jam 21:18; dan log host mencatat penghapusan file nilai.csv jam 21:19. Serangan berhasil direkonstruksi 100%.'
      },
      {
        sectionId: 'sec-8-7',
        title: '7. Ringkasan Modul',
        body: '- Korelasi multi-log memadukan perspektif jaringan, aplikasi, dan host.\n- Sinkronisasi waktu (Timestamp) adalah kunci rekonstruksi kronologi linimasa insiden.\n- IOC didokumentasikan untuk tindakan containment dan pencegahan masa depan.\n- Siklus penanganan insiden mengacu pada standar NIST SP 800-61.'
      }
    ],
    quiz: [
      { id: 1, question: 'Mengapa seorang analis keamanan wajib mengkorelasikan log dari berbagai sumber (multi-log) saat menyelidiki insiden siber?', options: ['Agar ukuran file laporan menjadi sangat tebal', 'Karena tidak ada satu jenis log pun yang mencatat seluruh tahapan serangan siber secara lengkap dari awal hingga akhir', 'Karena aturan undang-undang melarang melihat satu log saja', 'Agar dapat menggunakan banyak monitor komputer sekaligus'], correctIndex: 1, explanation: 'Mengkorelasikan firewall, IDS, web, dan host logs memberikan gambaran menyeluruh atas seluruh alur serangan.' },
      { id: 2, question: 'Protokol jaringan yang wajib diaktifkan pada semua perangkat infrastruktur untuk memastikan seluruh catatan waktu (timestamp) pada log seragam dan akurat adalah...', options: ['NTP (Network Time Protocol)', 'FTP (File Transfer Protocol)', 'SMTP (Simple Mail Transfer Protocol)', 'DHCP (Dynamic Host Configuration Protocol)'], correctIndex: 0, explanation: 'NTP menyinkronkan jam internal komputer dengan acuan waktu global, krusial agar linimasa insiden presisi.' },
      { id: 3, question: 'Contoh artefak yang dikategorikan sebagai Network Indicator of Compromise (Network IOC) adalah...', options: ['Hash SHA-256 dari file malware lokal', 'Alamat IP Command & Control (C2) server penyerang dan domain jahat', 'Kapasitas kapasitas hard disk komputer klien', 'Nomor seri monitor komputer admin'], correctIndex: 1, explanation: 'Network IOC berkaitan dengan jejak pada jaringan, seperti IP address penyerang atau domain C2 jahat.' },
      { id: 4, question: 'Ketika sebuah workstation di lab komputer sekolah terbukti positif terinfeksi worm yang sedang menyebar aktif ke komputer lain, tindakan isolasi (containment) pertama yang harus segera dilakukan adalah...', options: ['Mematikan listrik seluruh gedung sekolah', 'Memutus koneksi jaringan perangkat (mencabut kabel LAN atau mematikan adapter nirkabel)', 'Mengirim email ke pembuat worm meminta berhenti', 'Menghapus sistem operasi Windows tanpa menyimpan bukti'], correctIndex: 1, explanation: 'Network isolation menghentikan penyebaran lateral worm ke komputer lain tanpa mematikan memori RAM yang menyimpan bukti forensik.' },
      { id: 5, question: 'Urutan 4 tahapan siklus penanganan insiden keamanan menurut standar NIST SP 800-61 adalah...', options: ['Preparation -> Detection & Analysis -> Containment, Eradication & Recovery -> Post-Incident Activity', 'Attack -> Defense -> Defeat -> Surrender', 'Install -> Delete -> Reboot -> Format', 'Download -> Scan -> Block -> Report'], correctIndex: 0, explanation: 'Standar kerangka kerja penanganan insiden NIST SP 800-61 terdiri dari 4 fase: Persiapan, Deteksi & Analisis, Penahanan/Pemberantasan/Pemulihan, dan Aktivitas Pasca-Insiden.' },
      { id: 6, question: 'Jika log web mencatat akses /upload/cmd.php?c=whoami dengan status 200 OK, disusul log sistem auth.log mencatat sudo su oleh user www-data, tahapan serangan yang sedang terjadi adalah...', options: ['Pengenalan pasif tanpa dampak', 'Eksekusi Web Shell yang diikuti peningkatan hak akses (Privilege Escalation)', 'Pencadangan rutin data sekolah', 'Pemeriksaan koneksi kabel switch'], correctIndex: 1, explanation: 'Pemanggilan web shell yang disusul eksekusi sudo menandakan penyerang sedang merebut akses root (privilege escalation).' },
      { id: 7, question: 'Fungsi utama dari tahap Lessons Learned pada akhir penanganan insiden adalah...', options: ['Mencari siapa yang bersalah untuk dihukum di depan kelas', 'Mengevaluasi kelemahan pertahanan yang ada dan menyusun perbaikan kebijakan serta aturan IDS agar insiden serupa tidak terulang di masa depan', 'Menghapus seluruh file dokumentasi insiden', 'Mengganti nama sekolah'], correctIndex: 1, explanation: 'Fase Lessons Learned berfokus pada evaluasi metakognitif dan perbaikan pencegahan jangka panjang.' },
      { id: 8, question: 'Sebuah hash berkas kriptografis (misal SHA-256) bernilai e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 yang ditemukan pada sistem korban berfungsi sebagai...', options: ['Host Indicator of Compromise (Host IOC) untuk mengidentifikasi keberadaan malware secara unik', 'Password akun root server', 'Alamat IP baru bagi router sekolah', 'Nomor telepon analis SOC'], correctIndex: 0, explanation: 'Hash kriptografis file adalah sidik jari biner unik sebuah program (Host IOC).' },
      { id: 9, question: 'Dalam investigasi insiden, konsep Chain of Custody (Rantai Bukti) menjamin bahwa...', options: ['Semua bukti digital disimpan di flashdisk yang sama dengan lagu MP3', 'Integritas, keaslian, dan kronologi perpindahan bukti digital terdokumentasi secara legal dan tidak terkontaminasi atau dimanipulasi', 'Bukti log boleh diubah oleh siswa mana pun', 'Semua data insiden disebarkan ke publik secara bebas'], correctIndex: 1, explanation: 'Chain of custody mencatat siapa yang mengambil bukti, kapan, bagaimana diamankan, dan verifikasi hash untuk membuktikan bukti tidak terkontaminasi.' },
      { id: 10, question: 'Bagaimana model pembelajaran LAPS-Heuristik membantu siswa SMK TJKT saat menghadapi investigasi insiden siber yang kompleks?', options: ['Membuat siswa menghafal semua perintah Linux tanpa mengerti fungsinya', 'Membimbing siswa berpikir sistematis melalui 4 pertanyaan heuristik terarah: memahami masalah secara objektif, merencanakan alternatif hipotesis, mengeksekusi analisis log, dan meninjau kembali keputusan', 'Menggantikan peran komputer dengan kertas ujian biasa', 'Membuat siswa tidak perlu mempelajari jaringan dasar'], correctIndex: 1, explanation: 'Model LAPS-Heuristik melatih pemecahan masalah bertahap dengan pertanyaan penuntun heuristik, mencegah tebakan acak dalam triase keamanan siber.' }
    ]
  }
];

const fileContent = `/**
 * Data Modul Pembelajaran — Fundamental Networking (Modul 1-4) & IDS (Modul 5-8)
 * v2.0 Clean Generated
 */

export const MODULES_DATA = ${JSON.stringify(modules, null, 2)};

export default MODULES_DATA;
`;

fs.writeFileSync('src/data/modulesData.js', fileContent);
console.log('Successfully generated clean src/data/modulesData.js');
