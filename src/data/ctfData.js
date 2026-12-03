/**
 * 3 Skenario Real-Case CTF IDS berbasis LAPS-Heuristik & Indikator Berpikir Kritis
 * 1. CTF-1 (Mudah): Brute Force SSH pada Server Lab
 * 2. CTF-2 (Sedang): SQL Injection pada Web Sekolah
 * 3. CTF-3 (Sulit): Serangan Multi-Vektor (DNS Tunneling & Lateral Movement)
 */

export const CTF_DATA = [
  // =========================================================================
  // CTF 1: BRUTE FORCE SSH PADA SERVER LAB (TINGKAT: MUDAH)
  // =========================================================================
  {
    id: 'ctf-easy',
    slug: 'ctf-easy',
    difficulty: 'Mudah',
    badgeClass: 'badge-success',
    title: 'Brute Force SSH pada Server Lab',
    estimatedMinutes: 30,
    targetSystem: 'Ubuntu Server 22.04 LTS (IP: 192.168.10.5, Port 22 SSH)',
    context: 'Server lab komputer SMK mendadak mengalami lonjakan beban CPU dan aktivitas jaringan mencurigakan pada larut malam. Firewall perimeter melaporkan ribuan koneksi TCP menuju port 22.',
    flagValue: 'FLAG{SSH_BRUTE_FORCE_BLOCKED_198.51.100.45}',

    artifacts: [
      {
        id: 'auth_log',
        name: 'auth.log (Server Lab)',
        type: 'host_log',
        content: `Oct 08 22:15:01 server-lab sshd[14201]: Failed password for invalid user admin from 198.51.100.45 port 41230 ssh2
Oct 08 22:15:03 server-lab sshd[14205]: Failed password for invalid user root from 198.51.100.45 port 41234 ssh2
Oct 08 22:15:05 server-lab sshd[14209]: Failed password for invalid user guru from 198.51.100.45 port 41238 ssh2
Oct 08 22:15:07 server-lab sshd[14213]: Failed password for invalid user siswa from 198.51.100.45 port 41242 ssh2
Oct 08 22:15:09 server-lab sshd[14217]: Failed password for invalid user labkom from 198.51.100.45 port 41246 ssh2
Oct 08 22:15:11 server-lab sshd[14221]: Failed password for invalid user guest from 198.51.100.45 port 41250 ssh2
Oct 08 22:15:14 server-lab sshd[14225]: Failed password for lab_operator from 198.51.100.45 port 41254 ssh2
Oct 08 22:15:17 server-lab sshd[14229]: Failed password for lab_operator from 198.51.100.45 port 41258 ssh2
Oct 08 22:15:20 server-lab sshd[14233]: Accepted password for lab_operator from 198.51.100.45 port 41262 ssh2
Oct 08 22:15:21 server-lab sshd[14233]: pam_unix(sshd:session): session opened for user lab_operator by (uid=0)
Oct 08 22:15:45 server-lab sudo: lab_operator : TTY=pts/0 ; PWD=/home/lab_operator ; USER=root ; COMMAND=/usr/bin/cat /etc/shadow`
      },
      {
        id: 'snort_alert',
        name: 'alert.ids (Snort Alert)',
        type: 'ids_alert',
        content: `[**] [1:2001219:4] ET SCAN Potential SSH Brute Force Attack [**]
[Classification: Attempted Administrator Privilege Gain] [Priority: 1]
10/08-22:15:12.190422 198.51.100.45:41246 -> 192.168.10.5:22
TCP TTL:54 TOS:0x0 ID:34211 IpLen:20 DgmLen:84 DF
***AP*** Seq: 0x34AF12D1  Ack: 0x88BC0211  Win: 0x7210  TcpLen: 32

[**] [1:2003068:2] ET POLICY SSH Successful Logon Following Multiple Failures [**]
[Classification: Potentially Bad Traffic] [Priority: 1]
10/08-22:15:20.891230 198.51.100.45:41262 -> 192.168.10.5:22
TCP TTL:54 TOS:0x0 ID:34299 IpLen:20 DgmLen:128 DF
***AP*** Seq: 0x34AF19AA  Ack: 0x88BC09EE  Win: 0x7210  TcpLen: 32`
      }
    ],

    lapsStages: [
      {
        stageIndex: 1,
        stageKey: 'understand',
        title: 'Tahap 1: Memahami Masalah',
        heuristicQuestion: 'Apa masalahnya?',
        cognitiveIndicator: 'Interpretasi & Analisis',
        prompt: 'Baca artefak auth.log dan alert.ids di panel sebelah. Interpretasikan fakta objektif apa yang terjadi pada server lab.',
        tasks: [
          {
            id: 't1_1',
            type: 'input',
            label: '1. Alamat IP sumber manakah yang melakukan serangan koneksi berulang?',
            placeholder: 'Contoh: 198.51.100.45',
            expectedAnswer: '198.51.100.45',
            hint: 'Periksa kolom IP sumber setelah kata "from" pada auth.log atau sebelum -> pada alert Snort.'
          },
          {
            id: 't1_2',
            type: 'select',
            label: '2. Protokol dan port layanan target apakah yang menjadi sasaran serangan?',
            options: [
              'HTTP Port 80',
              'SSH Port 22',
              'DNS Port 53',
              'FTP Port 21'
            ],
            correctIndex: 1,
            hint: 'Lihat nomor port tujuan (22) dan daemon sshd pada log.'
          },
          {
            id: 't1_3',
            type: 'select',
            label: '3. Berdasarkan pola log auth.log, apa karakteristik pola serangan ini?',
            options: [
              'Pengiriman query DNS berukuran raksasa',
              'Percobaan tebak password beruntun terhadap akun umum lalu akun pengguna riil dengan interval sangat singkat (Brute Force/Dictionary Attack)',
              'Penyusupan virus melalui kabel USB secara fisik',
              'Pengiriman email spam keluar'
            ],
            correctIndex: 1,
            hint: 'Perhatikan serangkaian baris "Failed password for invalid user..." yang terjadi tiap 2 detik.'
          }
        ]
      },
      {
        stageIndex: 2,
        stageKey: 'plan',
        title: 'Tahap 2: Merencanakan Pemecahan',
        heuristicQuestion: 'Adakah alternatif pemecahan masalah?',
        cognitiveIndicator: 'Evaluasi & Inferensi',
        prompt: 'Evaluasi dampak serangan dan rancang rencana investigasi prioritas untuk membatasi kerusakan sistem.',
        tasks: [
          {
            id: 't2_1',
            type: 'select',
            label: '1. Apakah serangan penyerang pada akhirnya berhasil (kompromi akun)? Evaluasi baris log!',
            options: [
              'Tidak, semua percobaan gagal total',
              'Ya, penyerang berhasil login ke akun "lab_operator" pada 22:15:20 dan membuka sesi root via sudo',
              'Tidak tahu karena log terpotong',
              'Hanya pemindaian port biasa tanpa login'
            ],
            correctIndex: 1,
            hint: 'Cari baris "Accepted password for lab_operator" disusul "session opened".'
          },
          {
            id: 't2_2',
            type: 'select',
            label: '2. Tindakan respons darurat manakah yang memiliki prioritas utama (paling mendesak)?',
            options: [
              'Membiarkan penyerang mengeksplorasi server untuk mengamati tingkah lakunya',
              'Segera putus sesi aktif, ubah password/kunci lab_operator, dan blokir IP penyerang pada iptables/firewall',
              'Membuat website baru dari awal',
              'Mematikan monitor komputer di lab'
            ],
            correctIndex: 1,
            hint: 'Prinsip containment: isolasi akses penyerang terlebih dahulu sebelum kerusakan meluas.'
          }
        ]
      },
      {
        stageIndex: 3,
        stageKey: 'execute',
        title: 'Tahap 3: Melaksanakan Rencana',
        heuristicQuestion: 'Bagaimana sebaiknya mengerjakannya?',
        cognitiveIndicator: 'Analisis & Klasifikasi Bukti',
        prompt: 'Klasifikasikan alert IDS dan tentukan perintah firewall teknis untuk memitigasi serangan.',
        tasks: [
          {
            id: 't3_1',
            type: 'select',
            label: '1. Klasifikasikan alert Snort [1:2003068:2] berdasarkan bukti log otentikasi nyata:',
            options: [
              'False Positive (Alarm palsu)',
              'True Positive (Ancaman nyata berhasil terkonfirmasi bukti log)',
              'Need More Evidence (Tidak ada bukti sama sekali)',
              'Authorized Benign Event'
            ],
            correctIndex: 1,
            hint: 'Alert sesuai dengan baris auth.log yang membuktikan keberhasilan login setelah kegagalan beruntun.'
          },
          {
            id: 't3_2',
            type: 'select',
            label: '2. Aturan firewall Linux iptables manakah yang tepat untuk memblokir IP penyerang secara permanen pada port SSH?',
            options: [
              'iptables -A INPUT -s 198.51.100.45 -p tcp --dport 22 -j DROP',
              'iptables -A INPUT -p tcp --dport 80 -j ACCEPT',
              'iptables -F',
              'rm -rf /var/log/auth.log'
            ],
            correctIndex: 0,
            hint: 'Gunakan flag -s (source IP), -p tcp --dport 22, dan target -j DROP.'
          },
          {
            id: 't3_3',
            type: 'input',
            label: '3. Masukkan kode flag mitigasi verifikasi CTF:',
            placeholder: 'FLAG{...}',
            expectedAnswer: 'FLAG{SSH_BRUTE_FORCE_BLOCKED_198.51.100.45}',
            hint: 'Format flag: FLAG{SSH_BRUTE_FORCE_BLOCKED_198.51.100.45}'
          }
        ]
      },
      {
        stageIndex: 4,
        stageKey: 'review',
        title: 'Tahap 4: Meninjau Kembali',
        heuristicQuestion: 'Apakah solusi ini tepat? Bagaimana kita bisa mengeceknya?',
        cognitiveIndicator: 'Eksplanasi & Regulasi Diri',
        prompt: 'Susun refleksi metakognisi dan evaluasi rekomendasi penguatan sistem jangka panjang.',
        tasks: [
          {
            id: 't4_1',
            type: 'textarea',
            label: '1. Eksplanasi: Mengapa memblokir satu IP penyerang saja belum menjadi solusi tuntas permanen?',
            expectedKeywords: ['ip dinamis', 'ganti ip', 'vpn', 'botnet', 'fail2ban', 'kunci ssh'],
            placeholder: 'Jelaskan alasan mengapa penyerang dapat berpindah IP atau menggunakan proxy/botnet...',
            sampleExplanation: 'Penyerang dapat dengan mudah berganti IP menggunakan proxy, VPN, atau botnet terdistribusi. Oleh karena itu, proteksi fundamental harus diterapkan pada server itu sendiri (misalnya menonaktifkan password login dan mewajibkan SSH Key, mengganti port default 22, serta memasang Fail2Ban).'
          },
          {
            id: 't4_2',
            type: 'select',
            label: '2. Regulasi Diri: Rekomendasi hardening manakah yang paling efektif mencegah insiden brute force serupa di masa depan?',
            options: [
              'Tetap memakai password sederhana tetapi diubah tiap 10 tahun',
              'Nonaktifkan Password Authentication pada sshd_config, wajibkan SSH Public Key, dan pasang fail2ban untuk auto-ban IP nakal',
              'Membuka port SSH ke internet tanpa password',
              'Menghapus layanan SSH selamanya'
            ],
            correctIndex: 1,
            hint: 'Kombinasi SSH Key authentication + fail2ban adalah best practice hardening SSH.'
          }
        ]
      }
    ]
  },

  // =========================================================================
  // CTF 2: SQL INJECTION PADA WEB SEKOLAH (TINGKAT: SEDANG)
  // =========================================================================
  {
    id: 'ctf-medium',
    slug: 'ctf-medium',
    difficulty: 'Sedang',
    badgeClass: 'badge-primary',
    title: 'SQL Injection pada Web Sekolah',
    estimatedMinutes: 45,
    targetSystem: 'Web Portal Nilai Siswa (Apache 2.4, PHP 8.1, MariaDB, IP: 192.168.1.10)',
    context: 'Portal informasi nilai siswa dilaporkan mengalami kebocoran data nilai rapor ke internet. NIDS Suricata memicu sejumlah alert aplikasi web, sementara log akses web mencatat parameter URL yang tidak biasa.',
    flagValue: 'FLAG{SQLI_DATA_EXFILTRATION_PREVENTED_203.0.113.88}',

    artifacts: [
      {
        id: 'access_log',
        name: 'access.log (Apache Web Server)',
        type: 'web_log',
        content: `203.0.113.88 - - [08/Oct/2026:14:02:11 +0700] "GET /index.php HTTP/1.1" 200 4521 "Mozilla/5.0"
203.0.113.88 - - [08/Oct/2026:14:02:45 +0700] "GET /profil.php?id=1 HTTP/1.1" 200 3210 "Mozilla/5.0"
203.0.113.88 - - [08/Oct/2026:14:03:15 +0700] "GET /profil.php?id=1' HTTP/1.1" 500 892 "Mozilla/5.0"
203.0.113.88 - - [08/Oct/2026:14:03:52 +0700] "GET /profil.php?id=1' OR '1'='1 HTTP/1.1" 200 12840 "Mozilla/5.0"
203.0.113.88 - - [08/Oct/2026:14:04:30 +0700] "GET /profil.php?id=1 UNION SELECT 1,table_name,3,4 FROM information_schema.tables-- - HTTP/1.1" 200 18450 "Mozilla/5.0"
203.0.113.88 - - [08/Oct/2026:14:05:12 +0700] "GET /profil.php?id=1 UNION SELECT 1,concat(username,0x3a,password),3,4 FROM users-- - HTTP/1.1" 200 24100 "Mozilla/5.0"
192.168.1.25 - - [08/Oct/2026:14:05:40 +0700] "GET /profil.php?id=2 HTTP/1.1" 200 3220 "Mozilla/5.0"`
      },
      {
        id: 'suricata_alert',
        name: 'suricata.log (IDS Alert)',
        type: 'ids_alert',
        content: `10/08-14:03:52.128441 [**] [1:2014881:3] ET WEB_SERVER SQL Injection Attempt (OR 1=1) [**]
[Classification: Web Application Attack] [Priority: 1]
{TCP} 203.0.113.88:51234 -> 192.168.1.10:80

10/08-14:04:30.884112 [**] [1:2009214:5] ET WEB_SERVER Possible SQL Injection UNION SELECT [**]
[Classification: Web Application Attack] [Priority: 1]
{TCP} 203.0.113.88:51235 -> 192.168.1.10:80

10/08-14:05:12.441299 [**] [1:2009215:4] ET WEB_SERVER SQL Injection information_schema or credential extraction [**]
[Classification: Web Application Attack] [Priority: 1]
{TCP} 203.0.113.88:51236 -> 192.168.1.10:80`
      },
      {
        id: 'mysql_error_log',
        name: 'mariadb.log (Database Log)',
        type: 'db_log',
        content: `2026-10-08 14:03:15 14 [Warning] MariaDB: Syntax error near '' at line 1 in query: SELECT * FROM siswa WHERE id = '1''
2026-10-08 14:05:12 14 [Query] SELECT * FROM siswa WHERE id = '1' UNION SELECT 1,concat(username,0x3a,password),3,4 FROM users-- -`
      }
    ],

    lapsStages: [
      {
        stageIndex: 1,
        stageKey: 'understand',
        title: 'Tahap 1: Memahami Masalah',
        heuristicQuestion: 'Apa masalahnya?',
        cognitiveIndicator: 'Interpretasi & Analisis',
        prompt: 'Pilah bukti log dari Apache, Suricata, dan MariaDB. Identifikasi vektor serangan dan data relevan.',
        tasks: [
          {
            id: 'm1_1',
            type: 'input',
            label: '1. Alamat IP sumber eksternal manakah yang mengirimkan payload SQL Injection?',
            placeholder: 'Contoh: 203.0.113.88',
            expectedAnswer: '203.0.113.88',
            hint: 'Lihat IP sumber pada baris-baris exploit di access.log dan alert Suricata.'
          },
          {
            id: 'm1_2',
            type: 'select',
            label: '2. Skrip URL dan parameter apakah yang memiliki celah kerentanan SQL Injection?',
            options: [
              '/index.php tanpa parameter',
              '/profil.php pada parameter "id"',
              '/admin/login.php pada password',
              '/style.css'
            ],
            correctIndex: 1,
            hint: 'Lihat baris /profil.php?id=1\' yang menghasilkan error database.'
          },
          {
            id: 'm1_3',
            type: 'select',
            label: '3. Apa arti indikator respon `500` pada jam 14:03:15 yang diikuti lonjakan respon bytes pada 14:04:30?',
            options: [
              'Server mati karena listrik padam',
              'Karakter petik tunggal (\') memecah query SQL sehingga menghasilkan database syntax error (500), yang kemudian dimanfaatkan penyerang untuk merancang payload UNION SELECT yang sukses (200 OK dengan respons besar)',
              'Klien mengunggah video berukuran 500 MB',
              'Router memblokir port web'
            ],
            correctIndex: 1,
            hint: 'Syntax error 500 membuktikan celah ada, lalu UNION SELECT mengembalikan data ekstra sehingga ukuran bytes melonjak drastis.'
          }
        ]
      },
      {
        stageIndex: 2,
        stageKey: 'plan',
        title: 'Tahap 2: Merencanakan Pemecahan',
        heuristicQuestion: 'Adakah alternatif pemecahan masalah?',
        cognitiveIndicator: 'Evaluasi & Inferensi',
        prompt: 'Evaluasi data apa saja yang berhasil diekstraksi penyerang dan rumuskan hipotesis dampak insiden.',
        tasks: [
          {
            id: 'm2_1',
            type: 'select',
            label: '1. Berdasarkan query MariaDB pada jam 14:05:12, tabel dan kolom sensitif apakah yang berhasil di-dump oleh penyerang?',
            options: [
              'Tabel jadwal piket kebersihan lab',
              'Tabel "users" kolom "username" dan "password"',
              'Hanya gambar banner website sekolah',
              'Tidak ada data yang diambil'
            ],
            correctIndex: 1,
            hint: 'Lihat query: UNION SELECT 1,concat(username,0x3a,password),3,4 FROM users-- -'
          },
          {
            id: 'm2_2',
            type: 'select',
            label: '2. Dari sudut pandang prioritas risiko keamanan, mengapa kebocoran hash password tabel users sangat kritis?',
            options: [
              'Karena akan menghabiskan ruang hard disk server',
              'Karena penyerang dapat memecahkan hash kata sandi dan mengambil alih akun administrator web',
              'Karena tidak ada pengaruhnya sama sekali',
              'Karena website otomatis berubah warna'
            ],
            correctIndex: 1,
            hint: 'Kredensial pengguna memungkinkan pengambilalihan akun secara penuh.'
          }
        ]
      },
      {
        stageIndex: 3,
        stageKey: 'execute',
        title: 'Tahap 3: Melaksanakan Rencana',
        heuristicQuestion: 'Bagaimana sebaiknya mengerjakannya?',
        cognitiveIndicator: 'Analisis & Penilaian Solusi',
        prompt: 'Tentukan langkah perbaikan kode dan masukkan flag verifikasi investigasi.',
        tasks: [
          {
            id: 'm3_1',
            type: 'select',
            label: '1. Solusi perbaikan kode PHP/MariaDB manakah yang secara permanen dan tuntas menutup celah SQL Injection?',
            options: [
              'Menghapus spasi dari input pengguna menggunakan regex biasa',
              'Menggunakan Prepared Statements (Parameterized Queries) dengan PDO/MySQLi sehingga input pengguna tidak pernah dieksekusi sebagai perintah SQL',
              'Membuat halaman web hanya bisa dibuka dari satu komputer',
              'Mengubah nama database sekolah setiap hari'
            ],
            correctIndex: 1,
            hint: 'Prepared statement memisahkan instruksi SQL dari parameter data, menghentikan manipulasi struktur query.'
          },
          {
            id: 'm3_2',
            type: 'input',
            label: '2. Masukkan kode flag verifikasi penanganan CTF SQL Injection:',
            placeholder: 'FLAG{...}',
            expectedAnswer: 'FLAG{SQLI_DATA_EXFILTRATION_PREVENTED_203.0.113.88}',
            hint: 'Format flag: FLAG{SQLI_DATA_EXFILTRATION_PREVENTED_203.0.113.88}'
          }
        ]
      },
      {
        stageIndex: 4,
        stageKey: 'review',
        title: 'Tahap 4: Meninjau Kembali',
        heuristicQuestion: 'Apakah solusi ini tepat? Bagaimana kita bisa mengeceknya?',
        cognitiveIndicator: 'Eksplanasi & Regulasi Diri',
        prompt: 'Lakukan evaluasi refleksi sistemik dan langkah mitigasi menyeluruh.',
        tasks: [
          {
            id: 'm4_1',
            type: 'textarea',
            label: '1. Eksplanasi: Mengapa Web Application Firewall (WAF) saja tidak cukup jika kode aplikasi tidak diperbaiki?',
            expectedKeywords: ['bypass', 'encoding', 'waf', 'obfuscation', 'akar masalah', 'prepared statement'],
            placeholder: 'Jelaskan mengapa penyerang dapat melakukan bypass WAF menggunakan teknik encoding atau obfuscation...',
            sampleExplanation: 'WAF hanya bertindak sebagai pelindung perimeter luar dengan mencocokkan pattern. Penyerang berpengalaman dapat melakukan bypass WAF menggunakan teknik encoding (seperti hex, double URL encode, atau SQL comment obfuscation). Jika kode backend tidak menggunakan prepared statement, celah tetap terbuka dan dapat dieksploitasi.'
          },
          {
            id: 'm4_2',
            type: 'select',
            label: '2. Regulasi Diri: Pasca insiden kebocoran tabel users ini, langkah darurat apakah yang wajib dilakukan bagi seluruh pengguna?',
            options: [
              'Menyembunyikan insiden agar tidak dimarahi guru',
              'Melakukan reset paksa kata sandi (Forced Password Reset) untuk seluruh akun dan menerapkan salted hashing (bcrypt/argon2)',
              'Membiarkan pengguna memakai password lama',
              'Menghapus mata pelajaran TJKT'
            ],
            correctIndex: 1,
            hint: 'Karena data username & password sudah dieksfiltrasi, kredensial lama harus segera dianggap hangus.'
          }
        ]
      }
    ]
  },

  // =========================================================================
  // CTF 3: MULTI-VECTOR ATTACK (TINGKAT: SULIT)
  // =========================================================================
  {
    id: 'ctf-hard',
    slug: 'ctf-hard',
    difficulty: 'Sulit',
    badgeClass: 'badge-danger',
    title: 'Serangan Multi-Vektor: DNS Tunneling & Lateral Movement',
    estimatedMinutes: 60,
    targetSystem: 'Infrastruktur Jaringan Sekolah (Router Gateway, Server Database, Workstation Guru)',
    context: 'Server data sekolah yang tidak memiliki akses internet langsung dilaporkan mengalami anomali. Sistem SIEM menerima lusinan alert terpisah: query DNS berukuran tidak wajar, koneksi aneh antar host internal (lateral movement), dan scanning. Analis harus memisahkan bukti relevan dari red herring (pengalih perhatian).',
    flagValue: 'FLAG{MULTI_VECTOR_ADVANCED_KILLCHAIN_CORRELATED_9941}',

    artifacts: [
      {
        id: 'dns_log',
        name: 'named_dns.log (Internal DNS Server)',
        type: 'dns_log',
        content: `08-Oct-2026 16:10:02.112 client @0x7f11 192.168.10.15#52101 (guru-laptop.smk.local): query: www.google.com IN A + (192.168.1.1)
08-Oct-2026 16:10:45.334 client @0x7f11 192.168.10.88#53210 (workstation-lab3.smk.local): query: 61646d696e3a736563726574.tunnel.c2-command.xyz IN TXT + (192.168.1.1)
08-Oct-2026 16:10:46.402 client @0x7f11 192.168.10.88#53211 (workstation-lab3.smk.local): query: 646174615f73697377615f32303236.tunnel.c2-command.xyz IN TXT + (192.168.1.1)
08-Oct-2026 16:10:47.881 client @0x7f11 192.168.10.88#53212 (workstation-lab3.smk.local): query: 70617373776f72645f6261636b7570.tunnel.c2-command.xyz IN TXT + (192.168.1.1)
08-Oct-2026 16:11:05.101 client @0x7f11 192.168.10.15#52109 (guru-laptop.smk.local): query: mail.kemdikbud.go.id IN A + (192.168.1.1)`
      },
      {
        id: 'firewall_log',
        name: 'firewall_traffic.log (PFSense)',
        type: 'fw_log',
        content: `Oct  8 16:05:12 pfsense filterlog: 5,,,1000000103,em0,match,block,in,4,0x0,,64,0,0,DF,6,tcp,60,198.51.100.99,192.168.1.1,51100,23,0,S,1234567,,1024,,  [RED HERRING: Telnet scan blocked by perimeter firewall]
Oct  8 16:08:22 pfsense filterlog: 5,,,1000000104,em1,match,pass,in,4,0x0,,64,0,0,DF,6,tcp,60,192.168.10.88,192.168.10.5,49112,445,0,S,234123,,1024,, [SMB probe internal]
Oct  8 16:09:10 pfsense filterlog: 5,,,1000000105,em1,match,pass,in,4,0x0,,64,0,0,DF,6,tcp,60,192.168.10.88,192.168.10.5,49114,22,0,S,445123,,1024,, [SSH connection internal]
Oct  8 16:10:45 pfsense filterlog: 5,,,1000000106,em1,match,pass,out,4,0x0,,64,0,0,DF,17,udp,128,192.168.10.88,8.8.8.8,53210,53,108`
      },
      {
        id: 'suricata_multi',
        name: 'suricata_ids.alert',
        type: 'ids_alert',
        content: `10/08-16:05:12.991201 [**] [1:2001211:2] ET SCAN Telnet Connection Attempt from External [**]
[Priority: 3] {TCP} 198.51.100.99:51100 -> 192.168.1.1:23

10/08-16:08:22.410921 [**] [1:2024101:3] ET POLICY Possible Internal Lateral Movement SMB Exec [**]
[Priority: 1] {TCP} 192.168.10.88:49112 -> 192.168.10.5:445

10/08-16:10:45.334110 [**] [1:2027218:4] ET TROJAN Suspicious High Entropy TXT DNS Tunneling Query [**]
[Priority: 1] {UDP} 192.168.10.88:53210 -> 192.168.1.1:53`
      },
      {
        id: 'host_syslog',
        name: 'syslog (Database Server 192.168.10.5)',
        type: 'host_log',
        content: `Oct  8 16:09:11 db-server sshd[3211]: Accepted publickey for backup_user from 192.168.10.88 port 49114 ssh2: RSA SHA256:d8a9bc...
Oct  8 16:09:40 db-server tar[3290]: creating archive /tmp/db_dump.tar.gz from /var/lib/mysql
Oct  8 16:10:01 db-server scp[3312]: sending file /tmp/db_dump.tar.gz to 192.168.10.88`
      }
    ],

    lapsStages: [
      {
        stageIndex: 1,
        stageKey: 'understand',
        title: 'Tahap 1: Memahami Masalah',
        heuristicQuestion: 'Apa masalahnya?',
        cognitiveIndicator: 'Interpretasi & Analisis (Memilah Noise)',
        prompt: 'Menganalisis 4 artefak log yang saling berkaitan dan memisahkan bukti relevan dari serangan pengalih perhatian (Red Herring).',
        tasks: [
          {
            id: 'h1_1',
            type: 'select',
            label: '1. Manakah dari peristiwa berikut yang merupakan RED HERRING (gangguan umum tidak relevan yang sudah diblokir firewall)?',
            options: [
              'Query DNS ke domain c2-command.xyz',
              'Koneksi internal port 445 dan port 22 dari host 192.168.10.88',
              'Upaya koneksi Telnet port 23 dari IP publik 198.51.100.99 yang diblokir di firewall perimeter',
              'Pengambilan arsip db_dump.tar.gz'
            ],
            correctIndex: 2,
            hint: 'Periksa log firewall: baris Telnet port 23 statusnya adalah BLOCK dan tidak terhubung ke jaringan internal.'
          },
          {
            id: 'h1_2',
            type: 'input',
            label: '2. Workstation internal manakah (IP Address) yang bertindak sebagai mesin yang terkompromi (patient zero / pivot)?',
            placeholder: 'Contoh: 192.168.10.88',
            expectedAnswer: '192.168.10.88',
            hint: 'IP ini melakukan probe SMB, SSH ke server DB, dan mengirimkan query DNS tunneling.'
          },
          {
            id: 'h1_3',
            type: 'input',
            label: '3. Domain C2 eksternal manakah yang digunakan sebagai server tujuan DNS Tunneling?',
            placeholder: 'Contoh: c2-command.xyz',
            expectedAnswer: 'c2-command.xyz',
            hint: 'Periksa nama domain di akhir query TXT pada named_dns.log.'
          }
        ]
      },
      {
        stageIndex: 2,
        stageKey: 'plan',
        title: 'Tahap 2: Merencanakan Pemecahan',
        heuristicQuestion: 'Adakah alternatif pemecahan masalah?',
        cognitiveIndicator: 'Inferensi & Rekonstruksi Kill Chain',
        prompt: 'Petakan rantai serangan (Cyber Kill Chain) dan bandingkan skenario serangan bertahap ini.',
        tasks: [
          {
            id: 'h2_1',
            type: 'select',
            label: '1. Urutan rekonstruksi tahapan serangan (Kill Chain) yang paling akurat dari bukti kronologis adalah...',
            options: [
              'Exfiltration duluan → Scan Telnet → Mati lampu',
              'Workstation internal terinfeksi (192.168.10.88) → Lateral Movement ke server DB (192.168.10.5) via SSH key → Backup database dicuri → Eksfiltrasi data via DNS Tunneling TXT query ke c2-command.xyz',
              'Penyerang langsung masuk ke database tanpa melalui workstation internal',
              'Serangan virus flu komputer'
            ],
            correctIndex: 1,
            hint: 'Bandingkan timestamp dari 16:08 (SMB/SSH) hingga 16:10 (tar dump lalu DNS queries).'
          },
          {
            id: 'h2_2',
            type: 'select',
            label: '2. Mengapa penyerang menggunakan DNS Tunneling (Port 53 UDP) untuk mengeluarkan data, bukan menggunakan HTTP/HTTPS biasa?',
            options: [
              'Karena DNS lebih cepat 100 kali lipat daripada HTTP',
              'Karena server internal tidak memiliki akses keluar HTTP/HTTPS ke internet (diisolasi firewall), tetapi query port 53 DNS dibiarkan lolos untuk name resolution',
              'Karena penyerang tidak tahu cara menggunakan web browser',
              'Karena port 53 gratis'
            ],
            correctIndex: 1,
            hint: 'Teknik evasi firewall: DNS diizinkan keluar agar workstation bisa meresolusi nama domain.'
          }
        ]
      },
      {
        stageIndex: 3,
        stageKey: 'execute',
        title: 'Tahap 3: Melaksanakan Rencana',
        heuristicQuestion: 'Bagaimana sebaiknya mengerjakannya?',
        cognitiveIndicator: 'Analisis Korelasi & Validasi Flag',
        prompt: 'Dekode muatan data curian, tentukan aturan mitigasi rule DNS, dan validasi flag akhir.',
        tasks: [
          {
            id: 'h3_1',
            type: 'select',
            label: '1. Analisis hex string subdomain `61646d696e3a736563726574`: jika dikonversi dari Hexadecimal ke ASCII String, apakah teks aslinya?',
            options: [
              'admin:secret',
              'root:password123',
              'halo:dunia',
              'error:notfound'
            ],
            correctIndex: 0,
            hint: '61=a, 64=d, 6d=m, 69=i, 6e=n, 3a=:, 73=s, 65=e, 63=c, 72=r, 65=e, 74=t.'
          },
          {
            id: 'h3_2',
            type: 'select',
            label: '2. Konfigurasi kontrol keamanan jaringan apakah yang wajib diterapkan pada DNS Resolver internal untuk memblokir DNS Tunneling?',
            options: [
              'Mengizinkan seluruh query DNS ke resolver publik apa saja di dunia',
              'Terapkan DNS Sinkholing / RPZ (Response Policy Zone) untuk domain berbahaya, blokir direct egress port 53 UDP selain dari server DNS resmi, dan pantau anomali ukuran TXT record',
              'Menonaktifkan seluruh kabel komputer di sekolah',
              'Menghapus sistem operasi database'
            ],
            correctIndex: 1,
            hint: 'DNS sinkholing dan pembatasan egress traffic port 53 adalah standar penangkal DNS C2 exfiltration.'
          },
          {
            id: 'h3_3',
            type: 'input',
            label: '3. Masukkan kode flag verifikasi investigasi CTF Multi-Vektor:',
            placeholder: 'FLAG{...}',
            expectedAnswer: 'FLAG{MULTI_VECTOR_ADVANCED_KILLCHAIN_CORRELATED_9941}',
            hint: 'Format flag: FLAG{MULTI_VECTOR_ADVANCED_KILLCHAIN_CORRELATED_9941}'
          }
        ]
      },
      {
        stageIndex: 4,
        stageKey: 'review',
        title: 'Tahap 4: Meninjau Kembali',
        heuristicQuestion: 'Apakah solusi ini tepat? Bagaimana kita bisa mengeceknya?',
        cognitiveIndicator: 'Eksplanasi Komprehensif & Regulasi Diri',
        prompt: 'Susun laporan investigasi terstruktur dan evaluasi strategi pertahanan berlapis (Defense-in-Depth).',
        tasks: [
          {
            id: 'h4_1',
            type: 'textarea',
            label: '1. Eksplanasi: Bagaimana konsep pertahanan berlapis (Defense-in-Depth) dapat menggagalkan setiap mata rantai serangan ini?',
            expectedKeywords: ['segmentasi', 'vlan', 'least privilege', 'edr', 'dns sinkhole', 'defense in depth'],
            placeholder: 'Jelaskan peran segmentasi VLAN, pembatasan hak akses (least privilege), pemantauan EDR/HIDS, dan filtering DNS...',
            sampleExplanation: 'Penerapan Defense-in-Depth: (1) Segmentasi jaringan/VLAN membatasi workstation lab agar tidak bisa langsung berkomunikasi ke server database (mencegah lateral movement); (2) Prinsip Least Privilege memastikan akun backup tidak memiliki izin SSH shell interaktif; (3) HIDS/EDR di server mendeteksi pembuatan arsip tar yang tidak biasa; (4) Firewall egress filtering dan DNS sinkholing memblokir exfiltration via port 53.'
          },
          {
            id: 'h4_2',
            type: 'select',
            label: '2. Regulasi Diri: Refleksikan proses penalaran Anda: apa bahaya paling krusial jika seorang analis langsung terdistraksi oleh log Red Herring (Telnet scan)?',
            options: [
              'Analis akan mendapatkan promosi kenaikan gaji',
              'Analis menghabiskan waktu menangani pemindaian yang sudah di-drop oleh firewall, sementara serangan lateral movement dan pencurian data yang sesungguhnya di jaringan internal berlangsung tanpa hambatan',
              'Server otomatis reboot sendiri',
              'Tidak ada bahayanya sama sekali'
            ],
            correctIndex: 1,
            hint: 'Red herring sengaja dirancang atau terjadi sebagai kebisingan untuk mengalihkan fokus analis dari intrusi kritis internal.'
          }
        ]
      }
    ]
  }
];

export default CTF_DATA;
