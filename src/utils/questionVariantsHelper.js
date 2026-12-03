/**
 * Per-Student Question & LAPS Practice Variant Engine
 * Memastikan setiap siswa di Kelas X TJKT 2 mendapatkan:
 * 1. Variasi butir soal kuis pemahaman materi (Modul 1, Modul 2, Modul 3) yang berbeda-beda
 *    antar siswa (skenario, angka Seq/Ack, alamat IP/Subnet, atau filter Wireshark yang berbeda),
 *    namun tetap mengukur indikator berpikir kritis dan materi pokok bahasan yang sama persis.
 * 2. Pengacakan urutan pilihan jawaban secara deterministik per akun siswa.
 * 3. Variasi redaksi & titik fokus pertanyaan pada Latihan Praktik LAPS–Heuristik (4 langkah LAPS)
 *    beserta Concept Link Badge yang menghubungkan setiap tahap dengan konsep Modul 1–3.
 */

import { getActiveStudentIdentity, getDeterministicVariantIndex, deterministicShuffle } from './antiCheat.js';

/**
 * Bank Variasi Soal Kuis per Modul & Nomor Soal (id: 1..10)
 * Setiap soal memiliki beberapa varian setara; varian ke-0 adalah soal standar,
 * varian ke-1 dan ke-2 memiliki skenario/angka berbeda pada konsep yang sama.
 */
const MODULE_QUIZ_VARIANTS = {
  'modul-1': {
    1: [
      {
        question: 'Alasan utama mengapa jaringan komputer memerlukan standar protokol seperti TCP/IP adalah...',
        options: [
          'Agar hanya perangkat dari satu vendor tertentu yang dapat mengakses jaringan lokal',
          'Agar perangkat beda merek dan sistem operasi saling bertukar data secara seragam',
          'Agar koneksi internet berjalan tanpa memerlukan pengalamatan IPv4 maupun MAC Address',
          'Agar seluruh komunikasi antarkomputer berlangsung tanpa melewati perangkat switch dan router'
        ],
        correctIndex: 1,
        explanation: 'Standar TCP/IP menciptakan aturan komunikasi bersama (interoperabilitas) sehingga perangkat dari berbagai merek dan sistem operasi dapat saling bertukar data.'
      },
      {
        question: 'Di laboratorium SMK X TJKT 2 terdapat laptop Windows, ponsel Android, dan server Linux. Ketiganya bisa saling bertukar data di jaringan yang sama karena adanya...',
        options: [
          'Penggunaan alamat MAC yang dibuat identik pada setiap antarmuka jaringan perangkat',
          'Pengaturan nomor port yang sama persis untuk seluruh layanan aplikasi lokal',
          'Standar protokol terbuka TCP/IP yang disepakati seluruh sistem operasi jaringan',
          'Pemakaian subnet mask yang mengabaikan pembagian Network ID dan Host ID'
        ],
        correctIndex: 2,
        explanation: 'Standar protokol TCP/IP menjamin interoperabilitas lintas perangkat dan sistem operasi (Windows, Android, Linux) di dalam jaringan.'
      },
      {
        question: 'Apa yang akan terjadi apabila setiap produsen komputer membuat aturan komunikasi jaringannya sendiri tanpa standar TCP/IP?',
        options: [
          'Perangkat beda vendor gagal saling memahami format paket sehingga komunikasi terputus',
          'Seluruh perangkat jaringan otomatis memperoleh IP publik tanpa peran router NAT',
          'Proses enkapsulasi langsung melewati lapisan Transport menuju lapisan Physical',
          'Setiap kartu jaringan komputer wajib mengganti alamat MAC setiap kali mengirim frame'
        ],
        correctIndex: 0,
        explanation: 'Tanpa protokol standar seperti TCP/IP, perangkat beda vendor tidak memiliki kesepakatan format paket sehingga gagal saling berkomunikasi.'
      }
    ],
    2: [
      {
        question: 'Dua protokol inti yang menjadi asal penamaan suite protokol TCP/IP adalah...',
        options: [
          'Transfer Cable Protocol dan Internal Port',
          'Terminal Control Process dan Intranet Protocol',
          'Transport Channel Protocol dan Interconnect Port',
          'Transmission Control Protocol dan Internet Protocol'
        ],
        correctIndex: 3,
        explanation: 'TCP/IP merupakan singkatan dari Transmission Control Protocol (pengatur keandalan pengiriman segmen) dan Internet Protocol (pengatur pengalamatan dan rute paket).'
      },
      {
        question: 'Di dalam arsitektur TCP/IP, pembagian tugas yang tepat antara protokol IP dan protokol TCP adalah...',
        options: [
          'IP mengatur urutan nomor segmen aplikasi, sedangkan TCP memetakan alamat MAC lokal',
          'IP menerjemahkan nama domain menjadi angka, sedangkan TCP memilih kabel penghubung fisik',
          'IP memeriksa keutuhan bit pada frame, sedangkan TCP menetapkan subnet mask jaringan',
          'IP memberi alamat dan merutekan paket, sedangkan TCP menjaga keutuhan urutan segmen'
        ],
        correctIndex: 3,
        explanation: 'Internet Protocol (IP) menangani pengalamatan logis dan pemilihan rute, sedangkan Transmission Control Protocol (TCP) menjamin keutuhan dan urutan segmen data.'
      }
    ],
    3: [
      {
        question: 'Berapakah jumlah lapisan pada Model Referensi OSI dan Model TCP/IP secara berturut-turut?',
        options: [
          '4 lapisan pada OSI dan 7 lapisan pada TCP/IP',
          '5 lapisan pada OSI dan 5 lapisan pada TCP/IP',
          '7 lapisan pada OSI dan 4 lapisan pada TCP/IP',
          '8 lapisan pada OSI dan 3 lapisan pada TCP/IP'
        ],
        correctIndex: 2,
        explanation: 'Model Referensi OSI terdiri atas 7 lapisan konseptual, sedangkan Model TCP/IP menyederhanakannya menjadi 4 lapisan praktis.'
      },
      {
        question: 'Perbandingan struktur lapisan yang benar antara Model Referensi OSI dan Model Praktis TCP/IP adalah...',
        options: [
          'Model OSI memiliki 7 lapisan referensi detail, sedangkan Model TCP/IP meringkasnya menjadi 4 lapisan praktis',
          'Model OSI memiliki 4 lapisan operasional internet, sedangkan Model TCP/IP membagi menjadi 7 lapisan teori',
          'Model OSI menggabungkan tiga lapisan atas, sedangkan Model TCP/IP memisahkannya menjadi lima lapisan terpisah',
          'Model OSI berfokus pada pengalamatan MAC, sedangkan Model TCP/IP menghapus seluruh fungsi lapisan Transport'
        ],
        correctIndex: 0,
        explanation: 'Model OSI membagi komunikasi menjadi 7 lapisan konseptual, sementara Model TCP/IP meringkasnya menjadi 4 lapisan yang digunakan langsung di internet.'
      }
    ],
    4: [
      {
        question: 'Pada Model TCP/IP, tiga lapisan teratas dari Model OSI (Application, Presentation, dan Session) digabungkan menjadi satu lapisan, yaitu...',
        options: [
          'Application Layer',
          'Transport Layer',
          'Internet Layer',
          'Network Access Layer'
        ],
        correctIndex: 0,
        explanation: 'Application Layer pada model TCP/IP merangkum tugas Application, Presentation, dan Session dari model OSI.'
      },
      {
        question: 'Lapisan Network Access pada Model TCP/IP (4 Lapisan) merupakan gabungan dari dua lapisan terbawah pada Model OSI, yaitu...',
        options: [
          'Application Layer (Layer 7) dan Presentation Layer (Layer 6)',
          'Transport Layer (Layer 4) dan Session Layer (Layer 5)',
          'Data Link Layer (Layer 2) dan Physical Layer (Layer 1)',
          'Network Layer (Layer 3) dan Transport Layer (Layer 4)'
        ],
        correctIndex: 2,
        explanation: 'Network Access Layer pada Model TCP/IP mencakup fungsi Data Link Layer (Frame/MAC) dan Physical Layer (transmisi bit fisik) dari Model OSI.'
      }
    ],
    5: [
      {
        question: 'Lapisan pada Model OSI yang bertugas menentukan jalur (routing) terbaik menggunakan alamat logis (IP Address) adalah...',
        options: [
          'Layer 1: Physical',
          'Layer 2: Data Link',
          'Layer 3: Network',
          'Layer 4: Transport'
        ],
        correctIndex: 2,
        explanation: 'Layer 3 (Network Layer) mengurus pengalamatan IP dan pemilihan rute paket antar jaringan melalui perangkat Router.'
      },
      {
        question: 'Perangkat Switch LAN yang membaca MAC Address tujuan untuk meneruskan frame bekerja pada lapisan Model OSI ke...',
        options: [
          'Layer 7: Application Layer',
          'Layer 5: Session Layer',
          'Layer 3: Network Layer',
          'Layer 2: Data Link Layer'
        ],
        correctIndex: 3,
        explanation: 'Switch LAN bekerja pada Layer 2 (Data Link Layer) dengan membaca alamat fisik MAC Address pada header frame Ethernet.'
      }
    ],
    6: [
      {
        question: 'Urutan perubahan satuan data (PDU) yang benar saat proses ENKAPSULASI dari lapisan atas ke lapisan bawah adalah...',
        options: [
          'Bits - Frame - Packet - Segment - Data',
          'Data - Segment - Packet - Frame - Bits',
          'Data - Packet - Segment - Frame - Bits',
          'Segment - Data - Frame - Packet - Bits'
        ],
        correctIndex: 1,
        explanation: 'Saat enkapsulasi (pengirim), Data dibungkus menjadi Segment (L4), lalu Packet (L3), kemudian Frame (L2), dan akhirnya dikirim sebagai sinyal Bits (L1).'
      },
      {
        question: 'Ketika komputer penerima melakukan proses DEKAPSULASI dari kabel jaringan menuju aplikasi web browser, urutan perubahan bentuk PDU yang terjadi adalah...',
        options: [
          'Bits - Frame - Packet - Segment - Data',
          'Data - Segment - Packet - Frame - Bits',
          'Frame - Bits - Segment - Packet - Data',
          'Packet - Frame - Bits - Data - Segment'
        ],
        correctIndex: 0,
        explanation: 'Pada sisi penerima (dekapsulasi), sinyal Bits disusun menjadi Frame, dibuka menjadi Packet, lalu Segment, hingga akhirnya menjadi Data aplikasi utuh.'
      }
    ],
    7: [
      {
        question: 'Apa yang dimaksud dengan proses dekapsulasi pada komputer penerima?',
        options: [
          'Proses menambahkan header tiap lapisan sebelum paket dikirim menuju media fisik',
          'Proses memecah payload menjadi beberapa segmen sebelum melewati perangkat router jaringan',
          'Proses menerjemahkan alamat privat lokal menjadi alamat publik pada gerbang router',
          'Proses membuka bungkus header secara bertahap hingga menjadi data aplikasi utuh'
        ],
        correctIndex: 3,
        explanation: 'Dekapsulasi bekerja di sisi penerima dengan membuka header dari luar ke dalam (Bits - Frame - Packet - Segment - Data).'
      },
      {
        question: 'Mengapa pada proses enkapsulasi di komputer pengirim, setiap lapisan TCP/IP perlu menambahkan header (dan trailer FCS pada Layer 2)?',
        options: [
          'Untuk menghapus identitas port asal sebelum segmen dikirim ke transport layer',
          'Untuk mengubah seluruh muatan payload HTTP menjadi enkripsi asimetris di jaringan lokal',
          'Untuk menyertakan informasi kontrol port, IP Address, MAC Address, serta pengecekan FCS',
          'Untuk menggabungkan frame dari beberapa router berbeda menjadi satu alamat broadcast tunggal'
        ],
        correctIndex: 2,
        explanation: 'Setiap header lapisan membawa informasi pengalamatan dan kontrol spesifik (Port TCP di L4, IP di L3, MAC & FCS di L2) agar data sampai dengan utuh.'
      }
    ],
    8: [
      {
        question: 'Pada lapisan manakah Header IP ditambahkan sehingga satuan data berubah dari Segment menjadi Packet?',
        options: [
          'Network atau Internet Layer',
          'Transport atau Session Layer',
          'Data Link atau Frame Layer',
          'Application atau Presentation Layer'
        ],
        correctIndex: 0,
        explanation: 'Header IP (berisi Source IP dan Destination IP) ditambahkan pada Network Layer (OSI) atau Internet Layer (TCP/IP), mengubah Segment menjadi Packet.'
      },
      {
        question: 'Saat Data dari Application Layer turun ke Transport Layer dan ditempeli Header TCP (berisi Port Asal, Port Tujuan, dan Sequence Number), satuan datanya (PDU) berubah menjadi...',
        options: [
          'Frame',
          'Segment',
          'Packet',
          'Bits'
        ],
        correctIndex: 1,
        explanation: 'Pada Transport Layer (L4), penambahan Header TCP mengubah Data aplikasi menjadi satuan PDU bernama Segment.'
      }
    ],
    9: [
      {
        question: 'Urutan pertukaran pesan yang tepat pada proses TCP Three-Way Handshake adalah...',
        options: [
          'SYN - ACK - SYN-ACK',
          'ACK - SYN-ACK - SYN',
          'SYN - SYN-ACK - ACK',
          'SYN-ACK - SYN - ACK'
        ],
        correctIndex: 2,
        explanation: 'Klien memulai dengan mengirim SYN, Server membalas dengan SYN-ACK, dan Klien mengonfirmasi dengan ACK hingga status koneksi terbentuk.'
      },
      {
        question: 'Tujuan utama protokol TCP menjalankan Three-Way Handshake sebelum browser mengirimkan permintaan halaman web HTTP adalah...',
        options: [
          'Menetapkan rute statis router sebelum paket IPv4 dikirim keluar jaringan lokal',
          'Mengonversi alamat fisik MAC Address tujuan menjadi alamat IP privat baru',
          'Menghitung ulang nilai checksum header Ethernet agar ukuran MTU paket berkurang',
          'Memastikan kesiapan koneksi dan menyinkronkan Sequence Number awal secara andal'
        ],
        correctIndex: 3,
        explanation: 'Three-Way Handshake memastikan kesiapan Client dan Server sekaligus menyepakati Sequence Number awal sebelum transfer data dimulai.'
      }
    ],
    10: [
      {
        question: 'Apabila Client memulai Three-Way Handshake dengan mengirim paket SYN bernilai Seq = 400, maka nilai konfirmasi (Ack) yang dikirim balik oleh Server pada paket SYN-ACK adalah...',
        options: [
          'Ack = 400',
          'Ack = 401',
          'Ack = 399',
          'Ack = 800'
        ],
        correctIndex: 1,
        explanation: 'Pada TCP Three-Way Handshake, penerima menambahkan +1 pada Sequence Number pengirim (400 + 1 = 401) sebagai bukti sinkronisasi diterima.'
      },
      {
        question: 'Jika komputer siswa memulai jabat tangan TCP dengan mengirim paket SYN bernilai Seq = 850, berapakah nilai Acknowledgment (Ack) yang wajib dikirimkan Server pada paket balasan SYN-ACK?',
        options: [
          'Ack = 851',
          'Ack = 850',
          'Ack = 849',
          'Ack = 1700'
        ],
        correctIndex: 0,
        explanation: 'Sesuai aturan konfirmasi TCP Handshake (Ack = Seq + 1), Server membalas Seq = 850 dengan nilai Ack = 850 + 1 = 851.'
      },
      {
        question: 'Pada tahap kedua Three-Way Handshake, Server membalas paket SYN-ACK dengan nilai Ack = 1201. Berapakah nilai Sequence Number (Seq) awal yang dikirim oleh Client pada paket SYN pertama?',
        options: [
          'Seq = 1201',
          'Seq = 1202',
          'Seq = 600',
          'Seq = 1200'
        ],
        correctIndex: 3,
        explanation: 'Karena Ack = Seq_Client + 1 = 1201, maka nilai Sequence Number awal yang dikirim Client pada paket SYN adalah 1201 - 1 = 1200.'
      }
    ]
  },

  'modul-2': {
    1: [
      {
        question: 'Berapakah ukuran panjang dasar (minimum tanpa opsi tambahan) dari sebuah IPv4 Header?',
        options: [
          '4 byte',
          '8 byte',
          '20 byte',
          '60 byte'
        ],
        correctIndex: 2,
        explanation: 'Ukuran standar minimum sebuah IPv4 Header adalah 20 byte (terdiri dari 5 baris × 32 bit / 4 byte per baris).'
      },
      {
        question: 'Mengapa pada paket jaringan IPv4 selalu ditempelkan IPv4 Header berukuran minimal 20 byte di bagian depannya?',
        options: [
          'Menyimpan data alamat IP asal, IP tujuan, TTL, serta jenis protokol untuk router',
          'Menyimpan alamat fisik MAC asal dan trailer FCS bagi perangkat switch LAN lokal',
          'Menentukan nomor urut segmen dan ukuran jendela penerimaan pada lapisan Transport',
          'Menyisipkan konten HTML dan status respon kode HTTP pada lapisan Aplikasi penerima'
        ],
        correctIndex: 0,
        explanation: 'IPv4 Header (20 byte) memuat informasi krusial seperti Source IP, Destination IP, dan TTL yang dibaca router untuk merutekan paket.'
      }
    ],
    2: [
      {
        question: 'Kolom (field) pada IP Header yang nilainya selalu dikurangi 1 setiap melewati router agar paket tidak berputar selamanya di jaringan adalah...',
        options: [
          'Version',
          'TTL (Time to Live)',
          'Total Length',
          'Header Checksum'
        ],
        correctIndex: 1,
        explanation: 'TTL (Time to Live) membatasi umur lompatan paket. Setiap melewati satu router, TTL berkurang 1; jika mencapai 0, paket dibuang.'
      },
      {
        question: 'Dua field berukuran 32-bit pada IPv4 Header yang paling krusial dalam investigasi jaringan untuk mengetahui siapa pengirim dan siapa penerima paket adalah...',
        options: [
          'Version dan Header Length',
          'Type of Service dan Flags',
          'Fragment Offset dan Checksum',
          'Source Address dan Destination Address'
        ],
        correctIndex: 3,
        explanation: 'Source Address mencatat alamat IP pengirim paket, sedangkan Destination Address mencatat alamat IP tujuan paket.'
      }
    ],
    3: [
      {
        question: 'Berapakah total panjang bit pada satu alamat IPv4 dan dibagi menjadi berapa oktet?',
        options: [
          '16 bit dibagi menjadi 2 oktet',
          '48 bit dibagi menjadi 6 oktet',
          '128 bit dibagi menjadi 8 oktet',
          '32 bit dibagi menjadi 4 oktet'
        ],
        correctIndex: 3,
        explanation: 'Alamat IPv4 memiliki panjang 32 bit yang dibagi menjadi 4 oktet (masing-masing 8 bit bernilai desimal 0 sampai 255).'
      },
      {
        question: 'Jika satu oktet alamat IPv4 bernilai biner 11000000 (bit 128 dan bit 64 menyala), berapakah nilai angka desimalnya?',
        options: [
          '128',
          '168',
          '192',
          '224'
        ],
        correctIndex: 2,
        explanation: 'Pada biner 11000000, dua bit paling kiri bernilai 1 yaitu bobot 128 dan 64, sehingga 128 + 64 = 192.'
      }
    ],
    4: [
      {
        question: 'Sebuah komputer memiliki alamat IP 192.168.50.34 dengan Subnet Mask 255.255.255.0. Manakah yang merupakan Network ID dan Host ID komputer tersebut?',
        options: [
          'Network ID = 192.168.50 | Host ID = 34',
          'Network ID = 192 | Host ID = 168.50.34',
          'Network ID = 192.168 | Host ID = 50.34',
          'Network ID = 255.255.255 | Host ID = 0'
        ],
        correctIndex: 0,
        explanation: 'Pada Subnet Mask 255.255.255.0, tiga oktet pertama menunjukkan Network ID (192.168.50) dan oktet keempat menunjukkan Host ID (34).'
      },
      {
        question: 'Komputer praktik di Lab TJKT memiliki alamat IP 192.168.12.75 dengan Subnet Mask 255.255.255.0 (/24). Bagian manakah yang menunjukkan Network ID dan Host ID?',
        options: [
          'Network ID = 192 | Host ID = 168.12.75',
          'Network ID = 192.168 | Host ID = 12.75',
          'Network ID = 192.168.12 | Host ID = 75',
          'Network ID = 75 | Host ID = 192.168.12'
        ],
        correctIndex: 2,
        explanation: 'Subnet Mask 255.255.255.0 (/24) mengunci 3 oktet pertama sebagai Network ID (192.168.12) dan menyisakan oktet ke-4 sebagai Host ID (75).'
      }
    ],
    5: [
      {
        question: 'Mengapa alamat 192.168.1.0 dan 192.168.1.255 pada jaringan bersubnet mask 255.255.255.0 tidak boleh dipasang pada komputer pengguna?',
        options: [
          'Karena alamat tersebut khusus dipakai sebagai gerbang default oleh perangkat router lokal',
          'Karena kedua angka tersebut otomatis dialokasikan sebagai alamat Loopback perangkat host',
          'Karena .0 adalah Network Address dan .255 adalah Broadcast Address pada subnet',
          'Karena kedua alamat tersebut hanya digunakan sebagai IP Global di jaringan publik'
        ],
        correctIndex: 2,
        explanation: 'Dalam setiap subnet, alamat dengan seluruh bit host 0 (.0) digunakan sebagai Network Address, sedangkan seluruh bit host 1 (.255) digunakan sebagai Broadcast Address.'
      },
      {
        question: 'Berdasarkan rumus Usable Host (2ⁿ - 2), berapakah jumlah maksimal komputer/host yang dapat dipasang alamat IP pada jaringan dengan prefix /26 (sisa bit host n = 6)?',
        options: [
          '64 host',
          '62 host',
          '30 host',
          '254 host'
        ],
        correctIndex: 1,
        explanation: 'Dengan n = 6 bit host, total kombinasi IP adalah 2⁶ = 64. Dikurangi 2 (1 Network Address & 1 Broadcast Address), diperoleh 64 - 2 = 62 usable host.'
      }
    ],
    6: [
      {
        question: 'Rentang nilai oktet pertama untuk alamat IPv4 Kelas B adalah...',
        options: [
          '1 sampai 126',
          '128 sampai 191',
          '192 sampai 223',
          '224 sampai 239'
        ],
        correctIndex: 1,
        explanation: 'Rentang oktet pertama Kelas A adalah 1 sampai 126, Kelas B adalah 128 sampai 191, Kelas C adalah 192 sampai 223, Kelas D adalah 224 sampai 239, dan Kelas E adalah 240 sampai 255.'
      },
      {
        question: 'Rentang nilai oktet pertama untuk alamat IPv4 Kelas C yang paling sering dijumpai di jaringan LAN sekolah dan rumah adalah...',
        options: [
          '1 sampai 126',
          '128 sampai 191',
          '224 sampai 239',
          '192 sampai 223'
        ],
        correctIndex: 3,
        explanation: 'Alamat IPv4 Kelas C memiliki nilai oktet pertama antara 192 sampai 223 dengan default subnet mask 255.255.255.0 (/24).'
      }
    ],
    7: [
      {
        question: 'Alamat IP 10.15.20.5 termasuk ke dalam kelas alamat IP...',
        options: [
          'Kelas A',
          'Kelas B',
          'Kelas C',
          'Kelas D'
        ],
        correctIndex: 0,
        explanation: 'Oktet pertamanya adalah 10, yang berada di dalam rentang 1 sampai 126 sehingga termasuk ke dalam alamat IPv4 Kelas A.'
      },
      {
        question: 'Server internal pada rekaman paket memiliki alamat IP 10.0.2.5. Berdasarkan nilai oktet pertamanya (10), alamat IP tersebut termasuk ke dalam...',
        options: [
          'Kelas B (rentang oktet pertama 128 sampai 191)',
          'Kelas A (rentang oktet pertama 1 sampai 126)',
          'Kelas C (rentang oktet pertama 192 sampai 223)',
          'Kelas D (rentang oktet pertama 224 sampai 239)'
        ],
        correctIndex: 1,
        explanation: 'Angka oktet pertama 10 berada pada rentang 1 sampai 126, sehingga 10.0.2.5 merupakan alamat IPv4 Kelas A.'
      }
    ],
    8: [
      {
        question: 'Kelas alamat IPv4 yang secara khusus dicadangkan untuk keperluan pengiriman grup (Multicast) adalah...',
        options: [
          'Kelas A',
          'Kelas B',
          'Kelas C',
          'Kelas D'
        ],
        correctIndex: 3,
        explanation: 'Kelas D (oktet pertama 224 sampai 239) digunakan khusus untuk komunikasi Multicast, sedangkan Kelas E (240 sampai 255) dicadangkan untuk eksperimen/riset.'
      },
      {
        question: 'Alamat IP khusus 127.0.0.1 (oktet pertama 127) tidak dipakai untuk jaringan komputer biasa karena dicadangkan untuk...',
        options: [
          'Alamat Broadcast global untuk menyebarkan paket ke seluruh router jaringan',
          'Alamat gerbang standar untuk menerjemahkan IP Privat menuju jaringan internet',
          'Alamat Loopback lokal untuk menguji fungsi antarmuka jaringan perangkat sendiri',
          'Alamat Multicast khusus untuk mengirim paket menuju grup server video'
        ],
        correctIndex: 2,
        explanation: 'Blok 127.x.x.x (seperti 127.0.0.1) dicadangkan sebagai alamat Loopback (localhost) untuk pengujian internal tumpukan TCP/IP pada perangkat itu sendiri.'
      }
    ],
    9: [
      {
        question: 'Manakah di bawah ini yang BUKAN termasuk rentang alamat IP Privat resmi menurut standar RFC 1918?',
        options: [
          '10.0.0.0 sampai 10.255.255.255',
          '172.16.0.0 sampai 172.31.255.255',
          '8.8.8.0 sampai 8.8.8.255',
          '192.168.0.0 sampai 192.168.255.255'
        ],
        correctIndex: 2,
        explanation: '8.8.8.0/24 adalah alamat IP Global (Publik) milik Google di internet. Tiga blok resmi IP Privat RFC 1918 adalah 10.0.0.0/8, 172.16.0.0/12, dan 192.168.0.0/16.'
      },
      {
        question: 'Pada studi kasus Wireshark terlihat komunikasi antara IP 10.0.2.15 dan 10.0.2.5. Menurut standar RFC 1918, kedua alamat IP tersebut merupakan...',
        options: [
          'Alamat IP Privat Kelas A pada blok jaringan lokal 10.0.0.0/8',
          'Alamat IP Global Kelas A pada jaringan penyedia layanan internet',
          'Alamat IP Multicast Kelas D untuk pengiriman grup siaran terpusat',
          'Alamat IP Loopback lokal untuk menguji kartu jaringan internal host'
        ],
        correctIndex: 0,
        explanation: 'Sesuai RFC 1918, rentang 10.0.0.0 hingga 10.255.255.255 (10.0.0.0/8) adalah blok alamat IP Privat Kelas A yang digunakan di dalam jaringan lokal.'
      }
    ],
    10: [
      {
        question: 'Perbedaan utama antara IP Privat dan IP Global (Publik) serta cara keduanya terhubung ke internet adalah...',
        options: [
          'IP Privat hanya berjalan di lapisan fisik, sedangkan IP Global berjalan di transport',
          'IP Privat dipakai di LAN lalu diterjemahkan NAT router menuju IP Global internet',
          'IP Privat memiliki panjang 48 bit, sedangkan IP Global memiliki panjang 128 bit',
          'IP Privat langsung dirutekan ke internet, sedangkan IP Global hanya untuk jaringan lokal'
        ],
        correctIndex: 1,
        explanation: 'IP Privat digunakan secara lokal di dalam LAN dan boleh dipakai berulang di berbagai tempat, sedangkan untuk keluar ke internet paket diterjemahkan ke IP Global unik menggunakan fitur NAT pada router.'
      },
      {
        question: 'Fitur pada Router yang bertugas menerjemahkan alamat IP Privat komputer di laboratorium sekolah menjadi IP Global/Publik saat mengakses internet adalah...',
        options: [
          'FCS (Frame Check Sequence)',
          'TTL (Time to Live)',
          'ARP (Address Resolution Protocol)',
          'NAT (Network Address Translation)'
        ],
        correctIndex: 3,
        explanation: 'NAT (Network Address Translation) menerjemahkan Source IP Privat perangkat LAN menjadi IP Global milik Router agar dapat berkomunikasi di jaringan internet.'
      }
    ]
  },

  'modul-3': {
    1: [
      {
        question: 'Proses menangkap, merekam, dan menganalisis paket data yang melintas di jaringan komputer untuk mengetahui peristiwa yang terjadi disebut...',
        options: [
          'Network Forensics (Analisis Lalu Lintas Jaringan)',
          'Subnetting Jaringan (Pembagian Blok Alamat IPv4)',
          'Dynamic Routing (Penentuan Jalur Paket Antar-Router)',
          'Address Translation (Penerjemahan IP Privat ke Publik)'
        ],
        correctIndex: 0,
        explanation: 'Network Forensics adalah proses menganalisis data dan lalu lintas paket jaringan (misalnya menggunakan Wireshark) untuk mengetahui aktivitas atau insiden yang terjadi di jaringan.'
      },
      {
        question: 'Peran utama aplikasi Wireshark bagi seorang siswa dan teknisi jaringan komputer adalah...',
        options: [
          'Sebagai DHCP Server untuk membagikan alamat IP privat otomatis ke klien',
          'Sebagai Firewall Router untuk menerjemahkan alamat IP privat menjadi publik',
          'Sebagai Switch Layer 2 untuk meneruskan frame berdasarkan tabel MAC Address',
          'Sebagai Network Protocol Analyzer untuk membedah isi paket jaringan secara detail'
        ],
        correctIndex: 3,
        explanation: 'Wireshark adalah Network Protocol Analyzer yang digunakan untuk memantau dan menganalisis struktur paket jaringan lapis demi lapis.'
      }
    ],
    2: [
      {
        question: 'Format ekstensi berkas standar yang digunakan untuk menyimpan hasil tangkapan paket jaringan agar dapat dibuka dan dianalisis di aplikasi Wireshark adalah...',
        options: [
          '.txt atau .csv',
          '.json atau .xml',
          '.pcap atau .pcapng',
          '.log atau .conf'
        ],
        correctIndex: 2,
        explanation: 'Berkas hasil rekaman tangkapan paket jaringan disimpan dalam format .pcap (Packet Capture) atau .pcapng dan dapat dibuka melalui menu File > Open di Wireshark.'
      },
      {
        question: 'Berkas rekaman tantangan seperti FollowTheLeader.pcap dapat dibuka kapan saja di Wireshark karena ekstensi .pcap berfungsi untuk...',
        options: [
          'Menyimpan tabel rute statis milik seluruh perangkat router di internet',
          'Menyimpan rekaman paket jaringan lengkap beserta header dan muatan datanya',
          'Menyimpan daftar alokasi IP statis dan subnet mask server DHCP lokal',
          'Menyimpan konfigurasi aturan penyaringan firewall pada antarmuka jaringan'
        ],
        correctIndex: 1,
        explanation: 'File .pcap (Packet Capture) menyimpan salinan paket jaringan yang tertangkap sehingga dapat diinvestigasi ulang secara akurat.'
      }
    ],
    3: [
      {
        question: 'Bagian antarmuka Wireshark di posisi paling atas yang menampilkan daftar tabel seluruh paket lengkap dengan kolom No, Time, Source, Destination, Protocol, Length, dan Info adalah...',
        options: [
          'Packet Bytes Pane',
          'Display Filter Toolbar',
          'Packet Details Pane',
          'Packet List Pane'
        ],
        correctIndex: 3,
        explanation: 'Packet List Pane berada di bagian paling atas dan menyajikan daftar tabel baris demi baris untuk setiap paket yang tertangkap.'
      },
      {
        question: 'Jika kamu ingin melihat nomor urut paket, alamat IP pengirim (Source), alamat IP penerima (Destination), serta ringkasan flag [SYN] atau GET / HTTP/1.1 dalam bentuk tabel, panel Wireshark yang kamu amati adalah...',
        options: [
          'Packet Details Pane (Panel Struktur Header)',
          'Packet Bytes Pane (Panel Byte Heksadesimal)',
          'Packet List Pane (Panel Daftar Paket)',
          'Follow TCP Stream (Jendela Rekonstruksi Teks)'
        ],
        correctIndex: 2,
        explanation: 'Packet List Pane menampilkan tabel ringkasan setiap paket dengan kolom No., Time, Source, Destination, Protocol, Length, dan Info.'
      }
    ],
    4: [
      {
        question: 'Jika kamu ingin memeriksa rincian pembungkusan (enkapsulasi) satu paket mulai dari Ethernet II (MAC Address), IPv4 Header, TCP Port, hingga HTTP, panel Wireshark manakah yang harus kamu perhatikan?',
        options: [
          'Packet List Pane (Panel Atas)',
          'Packet Details Pane (Panel Tengah)',
          'Packet Bytes Pane (Panel Bawah)',
          'Display Filter Toolbar (Bilah Saring)'
        ],
        correctIndex: 1,
        explanation: 'Packet Details Pane di bagian tengah membedah struktur header tiap lapisan OSI/TCP-IP dari satu paket yang sedang diklik pada daftar.'
      },
      {
        question: 'Panel paling bawah pada Wireshark yang menampilkan wujud data mentah (raw data) dalam format kode heksadesimal dan terjemahan karakter ASCII adalah...',
        options: [
          'Packet Bytes Pane',
          'Packet List Pane',
          'Packet Details Pane',
          'Filter Expression Bar'
        ],
        correctIndex: 0,
        explanation: 'Packet Bytes Pane menampilkan isi byte mentah paket dalam bentuk heksadesimal dan teks ASCII.'
      }
    ],
    5: [
      {
        question: 'Pada kolom Info di Packet List Pane Wireshark, terlihat tiga paket pertama berturut-turut bertuliskan [SYN], [SYN, ACK], dan [ACK]. Aktivitas apakah yang sedang berlangsung pada ketiga paket tersebut?',
        options: [
          'Pengiriman permintaan data web HTTP menggunakan protokol datagram UDP',
          'Pemutusan sesi koneksi TCP empat arah memakai flag kontrol FIN',
          'Pembukaan koneksi TCP Three-Way Handshake antara klien dan server',
          'Resolusi alamat fisik MAC Address melalui siaran protokol ARP'
        ],
        correctIndex: 2,
        explanation: 'Urutan paket [SYN], [SYN, ACK], dan [ACK] pada protokol TCP adalah proses jabat tangan tiga langkah (Three-Way Handshake) untuk membuka sesi koneksi.'
      },
      {
        question: 'Ketika kamu mengklik Paket #1 berstatus [SYN] di Wireshark lalu membuka bagian Transmission Control Protocol pada Packet Details Pane, informasi dari Modul 1 apakah yang dapat kamu temukan di sana?',
        options: [
          'Source IP Address, Destination IP Address, dan nilai Time to Live (TTL)',
          'Source MAC Address, Destination MAC Address, dan trailer pengecekan FCS',
          'Isi dokumen HTML halaman web beserta kode status HTTP 200 OK',
          'Source Port, Destination Port (80), Sequence Number (Seq), dan Flag SYN'
        ],
        correctIndex: 3,
        explanation: 'Pada rincian header TCP di Packet Details Pane, kita dapat melihat langsung Src Port, Dst Port (80), nilai Seq/Ack, dan bendera kontrol TCP.'
      }
    ],
    6: [
      {
        question: 'Sebuah file tangkapan jaringan berisi ribuan paket dari berbagai protokol. Kata kunci apakah yang harus diketikkan pada kotak Display Filter Wireshark jika kita hanya ingin menampilkan paket halaman web HTTP?',
        options: [
          'http',
          'HTTP',
          'tcp.port',
          'dns'
        ],
        correctIndex: 0,
        explanation: 'Mengetikkan nama protokol dengan huruf kecil seperti "http" pada kotak Display Filter lalu menekan Enter akan menyaring tampilan sehingga hanya paket HTTP yang muncul.'
      },
      {
        question: 'Mengapa penulisan perintah Display Filter di Wireshark seperti "http" atau "tcp" wajib diketik menggunakan huruf kecil semua?',
        options: [
          'Karena kata kunci huruf kapital hanya dipakai untuk menyaring alamat fisik MAC',
          'Karena sintaks Display Filter Wireshark bersifat case-sensitive terhadap nama protokol huruf kecil',
          'Karena kotak filter Wireshark otomatis memblokir seluruh paket jika berisi huruf besar',
          'Karena protokol lapisan Transport dan Aplikasi hanya bekerja pada huruf kapital'
        ],
        correctIndex: 1,
        explanation: 'Sintaks Display Filter di Wireshark bersifat case-sensitive untuk kata kunci protokol, sehingga wajib ditulis dengan huruf kecil seperti http, tcp, atau dns.'
      }
    ],
    7: [
      {
        question: 'Apabila seorang analis jaringan hanya ingin menampilkan paket yang berasal dari atau menuju alamat IP 10.0.2.5 di antara ribuan paket lainnya, perintah apakah yang harus diketikkan pada kotak Display Filter Wireshark?',
        options: [
          'IP.ADDR == 10.0.2.5',
          'ip.addr == 10.0.2.5',
          'ip.src = 10.0.2.5',
          'tcp.addr == 10.0.2.5'
        ],
        correctIndex: 1,
        explanation: 'Tepat sekali! Perintah ip.addr == 10.0.2.5 (ditulis dengan huruf kecil semua) digunakan untuk menyaring dan menampilkan paket yang berasal dari maupun menuju alamat IP 10.0.2.5.'
      },
      {
        question: 'Jika kamu ingin menyaring daftar paket di Wireshark agar hanya menampilkan trafik yang melibatkan komputer Client ber-IP 10.0.2.15, perintah Display Filter yang benar adalah...',
        options: [
          'IP.ADDR == 10.0.2.15',
          'ip.src = 10.0.2.15',
          'ip.addr == 10.0.2.15',
          'tcp.host == 10.0.2.15'
        ],
        correctIndex: 2,
        explanation: 'Filter ip.addr == 10.0.2.15 menampilkan seluruh paket yang memiliki Source IP maupun Destination IP bernilai 10.0.2.15.'
      }
    ],
    8: [
      {
        question: 'Fitur pada Wireshark yang berfungsi merangkai kembali seluruh paket dalam satu percakapan TCP sehingga isi teks permintaan klien dan balasan HTML server dapat dibaca secara utuh adalah...',
        options: [
          'Capture Stop Trace',
          'Export HTTP Objects',
          'Find Packet Filter',
          'Follow TCP Stream'
        ],
        correctIndex: 3,
        explanation: 'Fitur klik kanan lalu Follow TCP Stream menyatukan kembali seluruh segmen TCP pada percakapan tersebut menjadi jendela teks utuh yang mudah dibaca.'
      },
      {
        question: 'Kapan fitur Follow TCP Stream lebih efisien digunakan dibandingkan memeriksa Packet Bytes satu per satu?',
        options: [
          'Ketika ingin mengubah alamat IP sumber paket yang sudah terekam',
          'Ketika ingin membaca dialog permintaan dan balasan HTML secara utuh dalam satu jendela',
          'Ketika ingin menyaring paket berdasarkan rentang nomor port tujuan tertentu',
          'Ketika ingin memblokir lalu lintas jaringan yang mencurigakan secara otomatis'
        ],
        correctIndex: 1,
        explanation: 'Follow TCP Stream menyatukan seluruh potongan segmen dalam satu aliran koneksi TCP sehingga dialog permintaan klien dan balasan HTML server langsung terbaca utuh.'
      }
    ],
    9: [
      {
        question: 'Di dalam jendela Follow TCP Stream pada Wireshark, apakah arti dari teks yang ditampilkan dengan warna merah dan warna biru?',
        options: [
          'Merah menandai lalu lintas UDP, sedangkan biru menandai lalu lintas TCP',
          'Merah menandai paket korup, sedangkan biru menandai paket lulus uji checksum',
          'Merah menandai permintaan Client, sedangkan biru menandai balasan dari Server',
          'Merah menandai IP Privat, sedangkan biru menandai IP Global publik'
        ],
        correctIndex: 2,
        explanation: 'Pada jendela Follow TCP Stream Wireshark, warna merah menandai trafik dari pengirim/klien (Request), sedangkan warna biru menandai trafik balasan dari server (Response).'
      },
      {
        question: 'Saat membuka jendela Follow TCP Stream pada berkas FollowTheLeader.pcap, di bagian manakah kode HTML balasan server dan teks Flag rahasia ditampilkan?',
        options: [
          'Pada blok teks merah yang diawali baris permintaan GET / HTTP/1.1',
          'Pada blok teks biru yang diawali status balasan HTTP/1.0 200 OK',
          'Pada paket pembuka koneksi [SYN] pertama sebelum pertukaran data web',
          'Pada paket penutup koneksi [FIN, ACK] tanpa muatan data aplikasi'
        ],
        correctIndex: 1,
        explanation: 'Teks berwarna biru pada Follow TCP Stream menunjukkan respons yang dikirim oleh Web Server (HTTP/1.0 200 OK beserta dokumen HTML berisi Flag).'
      }
    ],
    10: [
      {
        question: 'Mengapa isi halaman web dan teks Flag pada paket berprotokol HTTP biasa dapat langsung terbaca dengan jelas melalui fitur Follow TCP Stream di Wireshark?',
        options: [
          'Karena HTTP mengirim data sebagai teks terbuka (plaintext) tanpa enkripsi',
          'Karena Wireshark mendekripsi sertifikat TLS menggunakan kunci publik milik router',
          'Karena HTTP bekerja di lapisan Data Link tanpa header pengaman',
          'Karena berkas .pcap otomatis mengonversi data biner terenkripsi menjadi ASCII'
        ],
        correctIndex: 0,
        explanation: 'Berbeda dengan HTTPS yang dienkripsi, protokol HTTP standar mentransmisikan data dalam bentuk teks terbuka (plaintext) sehingga seluruh kode HTML dan isinya dapat dibaca langsung pada Follow TCP Stream.'
      },
      {
        question: 'Mengapa paket nomor 1 ([SYN]), nomor 2 ([SYN, ACK]), dan nomor 3 ([ACK]) tidak memuat teks kode Flag halaman web?',
        options: [
          'Karena ketiga paket tersebut berasal dari protokol UDP tanpa mekanisme koneksi',
          'Karena ketiga paket tersebut hanya memakai alamat MAC tanpa header IPv4',
          'Karena server langsung menutup koneksi memakai flag RST pada paket pertama',
          'Karena ketiga paket tersebut hanya sinyal kontrol handshake tanpa payload HTTP'
        ],
        correctIndex: 3,
        explanation: 'Paket 1 sampai 3 adalah paket kontrol TCP Three-Way Handshake (Len=0) untuk membangun koneksi, sehingga belum membawa payload dokumen HTML aplikasi.'
      }
    ]
  }
};

/**
 * Bank Variasi Tambahan per Soal agar setiap akun siswa mendapat variasi lebih luas
 * (minimal 3 varian berbeda per nomor soal pada Modul 1, Modul 2, dan Modul 3).
 */
const EXTRA_MODULE_QUIZ_VARIANTS = {
  'modul-1': {
    2: [
      {
        question: 'Jika sebuah paket web tiba di komputer siswa dalam kondisi utuh dan berurutan, protokol manakah dari pasangan TCP/IP yang bertanggung jawab mengatur keutuhan serta urutan segmennya?',
        options: [
          'Internet Protocol (IP)',
          'Transmission Control Protocol (TCP)',
          'Address Resolution Protocol (ARP)',
          'Domain Name System (DNS)'
        ],
        correctIndex: 1,
        explanation: 'TCP (Transmission Control Protocol) menjamin paket/segmen tiba dengan lengkap, bebas duplikasi, dan tersusun sesuai urutan.'
      }
    ],
    3: [
      {
        question: 'Manakah pernyataan yang akurat mengenai fungsi perbandingan antara Model OSI (7 Lapisan) dan Model TCP/IP (4 Lapisan)?',
        options: [
          'Model OSI berfungsi sebagai acuan konseptual rinci, sedangkan Model TCP/IP menjadi standar operasional',
          'Model OSI dipakai khusus untuk jaringan nirkabel, sedangkan Model TCP/IP khusus untuk kabel UTP',
          'Model OSI menyatukan seluruh fungsi alamat IP, sedangkan Model TCP/IP memisahkan setiap port TCP',
          'Model OSI memiliki empat lapisan utama, sedangkan Model TCP/IP memperluasnya menjadi tujuh lapisan'
        ],
        correctIndex: 0,
        explanation: 'Model OSI (7 lapisan) dipakai sebagai acuan konseptual dan pemecahan masalah, sedangkan Model TCP/IP (4 lapisan) adalah standar operasional internet.'
      }
    ],
    4: [
      {
        question: 'Pada arsitektur TCP/IP (4 Lapisan), lapisan yang berfungsi membungkus segmen dengan alamat IP pengirim dan tujuan serta memilih jalur rute disebut...',
        options: [
          'Application Layer',
          'Transport Layer',
          'Internet Layer',
          'Network Access Layer'
        ],
        correctIndex: 2,
        explanation: 'Internet Layer pada Model TCP/IP (setara Network Layer pada OSI) bertugas menangani pengalamatan logis IP dan routing paket.'
      }
    ],
    5: [
      {
        question: 'Kabel UTP Cat6, konektor RJ-45, dan sinyal cahaya pada kabel serat optik berada pada lapisan Model OSI yang paling dasar, yaitu...',
        options: [
          'Layer 1: Physical Layer',
          'Layer 2: Data Link Layer',
          'Layer 3: Network Layer',
          'Layer 4: Transport Layer'
        ],
        correctIndex: 0,
        explanation: 'Layer 1 (Physical Layer) menangani media transmisi fisik dan pengiriman bit-bit sinyal listrik, cahaya, atau gelombang radio.'
      }
    ],
    6: [
      {
        question: 'Saat data aplikasi turun melalui proses enkapsulasi di komputer pengirim, bentuk satuan data (PDU) tepat setelah ditambahkan Header TCP di Transport Layer adalah...',
        options: [
          'Bits',
          'Frame',
          'Packet',
          'Segment'
        ],
        correctIndex: 3,
        explanation: 'Di Transport Layer (L4), Data aplikasi dibungkus Header TCP sehingga berubah menjadi Segment sebelum dikirim ke Network Layer.'
      }
    ],
    7: [
      {
        question: 'Pada lapisan Data Link (Layer 2), selain menambahkan header berisi alamat MAC, ditambahkan pula bagian akhir bernama FCS (Frame Check Sequence) yang berfungsi untuk...',
        options: [
          'Mengonversi nama domain menjadi alamat IPv4 tujuan secara otomatis',
          'Mendeteksi kerusakan bit pada frame akibat gangguan selama transmisi fisik',
          'Memperbarui nilai Time to Live sebelum melewati perangkat router',
          'Menetapkan nomor port tujuan layanan web HTTP atau HTTPS'
        ],
        correctIndex: 1,
        explanation: 'Trailer FCS (Frame Check Sequence) pada Frame Layer 2 dipakai penerima untuk memverifikasi keutuhan bit frame terhadap gangguan transmisi.'
      }
    ],
    8: [
      {
        question: 'Sebuah Frame di Layer 2 dibuka bungkus Ethernet-nya saat proses dekapsulasi di komputer penerima. Lapisan berikutnya yang membaca Header IPv4 dari paket tersebut adalah...',
        options: [
          'Physical Layer (L1)',
          'Network / Internet Layer (L3)',
          'Transport Layer (L4)',
          'Application Layer (L7)'
        ],
        correctIndex: 1,
        explanation: 'Saat dekapsulasi dari bawah ke atas, setelah Layer 2 membuka Frame Ethernet, Packet diteruskan ke Network / Internet Layer (L3) untuk memeriksa IPv4 Header.'
      }
    ],
    9: [
      {
        question: 'Di dalam tiga tahap TCP Three-Way Handshake, flag kontrol yang dikirimkan kembali oleh Server pada langkah kedua sebagai tanda persetujuan membuka sesi koneksi adalah...',
        options: [
          'SYN',
          'FIN-ACK',
          'SYN-ACK',
          'RST-ACK'
        ],
        correctIndex: 2,
        explanation: 'Langkah kedua Three-Way Handshake adalah Server membalas permintaan SYN dari Client dengan mengirim paket ber-flag SYN-ACK.'
      }
    ]
  },

  'modul-2': {
    1: [
      {
        question: 'Di antara pilihan berikut, berapakah ukuran standar minimum IPv4 Header tanpa opsi tambahan jika dinyatakan dalam satuan bit?',
        options: [
          '32 bit',
          '64 bit',
          '160 bit',
          '256 bit'
        ],
        correctIndex: 2,
        explanation: 'Ukuran dasar IPv4 Header adalah 20 byte; karena 1 byte = 8 bit, maka panjang minimumnya adalah 20 x 8 = 160 bit.'
      }
    ],
    2: [
      {
        question: 'Ketika menganalisis file tangkapan jaringan, kamu melihat field Time to Live (TTL) di IPv4 Header bernilai 64 pada saat dikirim dan berubah menjadi 62 saat tiba di server tujuan. Hal ini menandakan paket telah melewati...',
        options: [
          '2 perangkat Router pada jalur rute jaringan',
          '2 buah perangkat Switch pada jaringan lokal',
          '62 segmen TCP yang dikirim dari server',
          '64 bit alamat MAC pada lapisan Ethernet'
        ],
        correctIndex: 0,
        explanation: 'Nilai TTL dikurangi 1 oleh setiap Router yang dilewati paket, sehingga penurunan dari 64 ke 62 menunjukkan paket melewati 2 Router.'
      }
    ],
    3: [
      {
        question: 'Jika satu oktet alamat IPv4 memiliki nilai desimal 255, maka wujud bilangan biner 8-bit dari oktet tersebut adalah...',
        options: [
          '00000000',
          '10101010',
          '11110000',
          '11111111'
        ],
        correctIndex: 3,
        explanation: 'Seluruh 8 bit menyala (128+64+32+16+8+4+2+1 = 255) dituliskan dalam biner 8-bit sebagai 11111111.'
      }
    ],
    4: [
      {
        question: 'Sebuah server sekolah memakai IP 192.168.88.10 dengan Subnet Mask 255.255.255.0 (/24). Manakah alamat komputer lain yang masih berada pada satu jaringan lokal (Network ID yang sama)?',
        options: [
          '192.168.89.10',
          '192.168.88.45',
          '172.16.88.10',
          '10.168.88.10'
        ],
        correctIndex: 1,
        explanation: 'Dengan Subnet Mask /24 (255.255.255.0), tiga oktet awal (192.168.88) harus sama persis agar dua perangkat berada dalam satu jaringan lokal.'
      }
    ],
    5: [
      {
        question: 'Pada subnet 192.168.20.0/27 (memiliki 5 bit host), total blok alamat adalah 32 (dari .0 hingga .31). Rentang IP Host Valid yang boleh dipasang ke komputer siswa adalah...',
        options: [
          '192.168.20.0 s/d 192.168.20.31',
          '192.168.20.1 s/d 192.168.20.30',
          '192.168.20.1 s/d 192.168.20.31',
          '192.168.20.0 s/d 192.168.20.30'
        ],
        correctIndex: 1,
        explanation: 'Alamat .0 adalah Network Address dan .31 adalah Broadcast Address, sehingga host valid yang boleh dipakai perangkat adalah .1 s/d .30 (30 host).'
      }
    ],
    6: [
      {
        question: 'Perhatikan alamat IP berikut: 172.24.10.5. Berdasarkan nilai oktet pertamanya (172), alamat IP ini termasuk dalam kelas...',
        options: [
          'Kelas A (1 sampai 126)',
          'Kelas B (128 sampai 191)',
          'Kelas C (192 sampai 223)',
          'Kelas D (224 sampai 239)'
        ],
        correctIndex: 1,
        explanation: 'Angka oktet pertama 172 berada pada rentang 128 sampai 191, sehingga termasuk alamat IPv4 Kelas B.'
      }
    ],
    7: [
      {
        question: 'Sekolah memiliki sebuah router dengan IP 192.168.45.1. Dilihat dari nilai oktet pertamanya (192), alamat IP tersebut tergolong IPv4...',
        options: [
          'Kelas A',
          'Kelas B',
          'Kelas C',
          'Kelas E'
        ],
        correctIndex: 2,
        explanation: 'Oktet pertama bernilai 192 berada dalam rentang 192 sampai 223, yang merupakan ciri alamat IPv4 Kelas C.'
      }
    ],
    8: [
      {
        question: 'Sedangkan blok alamat IPv4 Kelas E (rentang oktet pertama 240 sampai 255) tidak digunakan pada jaringan komputer umum karena dicadangkan untuk...',
        options: [
          'Keperluan pengiriman siaran grup Multicast',
          'Keperluan eksperimen serta riset pengembangan jaringan',
          'Keperluan pengujian alamat Loopback antarmuka lokal',
          'Keperluan pembagian alamat IP Privat di LAN'
        ],
        correctIndex: 1,
        explanation: 'IPv4 Kelas E (oktet pertama 240 sampai 255) dicadangkan khusus untuk penelitian dan eksperimen.'
      }
    ],
    9: [
      {
        question: 'Manakah di antara alamat IP berikut yang merupakan alamat IP Privat Kelas B sesuai standar RFC 1918 (rentang 172.16.0.0 sampai 172.31.255.255)?',
        options: [
          '172.15.10.5',
          '172.20.5.14',
          '172.32.1.1',
          '192.0.2.10'
        ],
        correctIndex: 1,
        explanation: 'Blok IP Privat Kelas B menurut RFC 1918 hanya mencakup 172.16.0.0 sampai 172.31.255.255, sehingga 172.20.5.14 valid sebagai IP Privat Kelas B.'
      }
    ],
    10: [
      {
        question: 'Mengapa beberapa laboratorium SMK yang berbeda bisa memakai blok IP Privat yang sama persis (misalnya sama-sama 192.168.1.0/24) tanpa bentrok di internet?',
        options: [
          'Karena IP Privat bersifat lokal dan diterjemahkan NAT router saat keluar ke internet',
          'Karena alamat 192.168.1.0/24 otomatis diubah oleh switch menjadi alamat MAC publik',
          'Karena setiap subnet mask Kelas C memblokir seluruh trafik menuju port TCP 80',
          'Karena router penyedia layanan langsung mengarahkan IP Privat antargedung tanpa NAT'
        ],
        correctIndex: 0,
        explanation: 'IP Privat RFC 1918 bersifat lokal dan tidak diteruskan langsung oleh router internet publik; untuk keluar ke internet, router menjalankan translasi NAT ke IP Global unik.'
      }
    ]
  },

  'modul-3': {
    1: [
      {
        question: 'Ketika jaringan sekolah mengalami koneksi sangat lambat atau mencurigakan, mengapa teknisi menggunakan Wireshark dibandingkan menebak-nebak?',
        options: [
          'Karena Wireshark otomatis menutup seluruh port TCP yang tidak terpakai pada router',
          'Karena Wireshark menampilkan rekaman bukti lalu lintas paket jaringan secara akurat',
          'Karena Wireshark membagikan ulang alamat IP privat ke seluruh komputer klien',
          'Karena Wireshark langsung mengonversi sinyal kabel UTP menjadi gelombang Wi-Fi'
        ],
        correctIndex: 1,
        explanation: 'Wireshark menampilkan rekaman nyata lalu lintas paket sehingga penyebab masalah atau aktivitas jaringan dapat dibuktikan secara objektif.'
      }
    ],
    2: [
      {
        question: 'Jika kamu memiliki berkas bukti lalu lintas jaringan bernama analisis_lab.pcapng, aplikasi apakah yang paling tepat digunakan untuk membuka dan membedah paket di dalamnya?',
        options: [
          'Cisco Packet Tracer',
          'Winbox MikroTik',
          'Wireshark Analyzer',
          'PuTTY Terminal'
        ],
        correctIndex: 2,
        explanation: 'Berkas berekstensi .pcap atau .pcapng dirancang khusus untuk dibuka dan dianalisis lapis demi lapis di aplikasi Wireshark.'
      }
    ],
    3: [
      {
        question: 'Pada tabel daftar paket (Packet List Pane) di Wireshark, kolom manakah yang memperlihatkan ringkasan penting seperti flag [SYN], [ACK], atau perintah GET / HTTP/1.1?',
        options: [
          'Kolom Length',
          'Kolom Time',
          'Kolom Protocol',
          'Kolom Info'
        ],
        correctIndex: 3,
        explanation: 'Kolom Info di sisi kanan Packet List Pane merangkum pesan utama paket, seperti status handshake TCP atau metode permintaan HTTP.'
      }
    ],
    4: [
      {
        question: 'Saat mengklik salah satu paket pada daftar atas lalu ingin melihat apakah nilai TTL-nya 64 serta Port tujuannya 80, panel Wireshark manakah yang perlu diperluas?',
        options: [
          'Packet Details Pane (Panel Tengah)',
          'Packet List Pane (Panel Atas)',
          'Packet Bytes Pane (Panel Bawah)',
          'Display Filter Toolbar (Bilah Filter)'
        ],
        correctIndex: 0,
        explanation: 'Packet Details Pane di bagian tengah mengurai header tiap lapisan protokol secara berstruktur (IPv4 TTL, TCP Src/Dst Port, HTTP).'
      }
    ],
    5: [
      {
        question: 'Pada file tangkapan Wireshark, kamu menemukan paket ber-protocol TCP ke Port 80 yang kolom Info-nya berisi [SYN] Seq=0, lalu disusul [SYN, ACK] Seq=0 Ack=1. Apa makna peristiwa tersebut?',
        options: [
          'Server memutus sambungan TCP karena menerima flag FIN dari klien',
          'Router melakukan translasi NAT dari alamat IP privat ke IP global',
          'Client dan Server sedang menjalankan jabat tangan TCP Three-Way Handshake',
          'Client meminta terjemahan nama domain web melalui layanan server DNS'
        ],
        correctIndex: 2,
        explanation: 'Pertukaran [SYN] dan [SYN, ACK] ke Port 80 menandai proses pembentukan sambungan TCP Three-Way Handshake untuk layanan web HTTP.'
      }
    ],
    6: [
      {
        question: 'Di antara ribuan paket DNS, ARP, dan TCP di layar Wireshark, kamu hanya ingin melihat paket lalu lintas web tidak terenkripsi. Display Filter paling ringkas yang diketik di kotak filter adalah...',
        options: [
          'HTTP_VIEW',
          'http',
          'tcp.web',
          'dns'
        ],
        correctIndex: 1,
        explanation: 'Mengetikkan http dengan huruf kecil semua di kotak Display Filter menyaring tampilan agar hanya paket HTTP yang muncul.'
      }
    ],
    7: [
      {
        question: 'Berbeda dengan filter umum http, jika kamu ingin melihat SEMUA aktivitas (baik TCP handshake maupun HTTP) khusus yang berkaitan dengan alamat IP 10.0.2.5, filter yang tepat adalah...',
        options: [
          'http == 10.0.2.5',
          'tcp.ip = 10.0.2.5',
          'port == 10.0.2.5',
          'ip.addr == 10.0.2.5'
        ],
        correctIndex: 3,
        explanation: 'Display Filter ip.addr == 10.0.2.5 menyaring seluruh paket (TCP maupun HTTP) yang memiliki Source IP atau Destination IP bernilai 10.0.2.5.'
      }
    ],
    8: [
      {
        question: 'Setelah menemukan baris permintaan GET / HTTP/1.1 di Wireshark, cara tercepat untuk membaca seluruh dialog permintaan Client hingga balasan halaman HTML lengkap dari Server dalam satu jendela teks adalah...',
        options: [
          'Mengubah format kolom Time menjadi nilai waktu relatif detik',
          'Mengklik kanan pada paket lalu membuka fitur Follow TCP Stream',
          'Mengetik ulang filter DNS pada bilah Display Filter bagian atas',
          'Mengosongkan kolom Info pada pengaturan Packet List Pane'
        ],
        correctIndex: 1,
        explanation: 'Follow TCP Stream merangkai ulang keseluruhan aliran komunikasi pada satu sesi TCP menjadi teks utuh yang mudah dibaca.'
      }
    ],
    9: [
      {
        question: 'Dalam tampilan teks Follow TCP Stream, baris pembuka bertuliskan GET / HTTP/1.1 Host: ... biasanya tampil berwarna merah karena...',
        options: [
          'Paket tersebut gagal melewati pemeriksaan trailer FCS di Layer 2',
          'Paket tersebut dikirimkan menggunakan protokol datagram UDP tanpa sesi',
          'Teks tersebut berasal dari sisi pengirim Client (Request ke Server)',
          'Alamat IP pengirim pada paket tersebut tergolong IP Global publik'
        ],
        correctIndex: 2,
        explanation: 'Wireshark memberi warna merah pada aliran data Request dari Client dan warna biru pada aliran Response dari Server.'
      }
    ],
    10: [
      {
        question: 'Jika sebuah situs web menggunakan protokol HTTPS (terenkripsi TLS) alih-alih HTTP biasa, apa yang akan terlihat ketika analis membuka jendela Follow TCP Stream?',
        options: [
          'Seluruh isi halaman web berubah otomatis menjadi format huruf kapital',
          'Nomor port tujuan paket otomatis berganti menjadi protokol ICMP',
          'Paket header IPv4 tidak lagi memiliki kolom TTL dan checksum',
          'Muatan aplikasi terenkripsi sehingga tidak terbaca sebagai teks HTML terbuka'
        ],
        correctIndex: 3,
        explanation: 'HTTP mengirim data secara terbuka (plaintext) sehingga terbaca langsung di Follow TCP Stream, sedangkan HTTPS mengenkripsi muatan aplikasinya.'
      }
    ]
  }
};

/**
 * Menghasilkan soal kuis yang sudah dipersonalisasi per akun siswa (varian soal + urutan opsi teracak deterministik)
 */
export function getPersonalizedModuleQuizQuestion(moduleSlug, baseQuestion) {
  if (!baseQuestion) return baseQuestion;
  const identity = getActiveStudentIdentity();
  const baseList = MODULE_QUIZ_VARIANTS[moduleSlug]?.[baseQuestion.id] || [];
  const extraList = EXTRA_MODULE_QUIZ_VARIANTS[moduleSlug]?.[baseQuestion.id] || [];
  const variantsList = [...baseList, ...extraList];
  const studentSeed = identity.id ? `${identity.id}::${identity.username}` : identity.username;

  let chosenVariant = baseQuestion;
  let variantIdx = 0;
  if (variantsList.length > 0) {
    variantIdx = getDeterministicVariantIndex(variantsList.length, `${moduleSlug}::q_${baseQuestion.id}`, studentSeed);
    chosenVariant = {
      ...baseQuestion,
      ...variantsList[variantIdx]
    };
  }

  // Acak urutan pilihan ganda secara deterministik per siswa (kecuali akun preview Tzuii agar kunci dasar mudah diinspeksi)
  const isTzuii = String(identity.username || '').toLowerCase().includes('tzuii');
  const rawOptions = (chosenVariant.options || []).map((optText, idx) => ({
    text: optText,
    isCorrect: idx === chosenVariant.correctIndex
  }));

  const finalOptionsObjs = isTzuii
    ? rawOptions
    : deterministicShuffle(rawOptions, `${moduleSlug}::q_${baseQuestion.id}::opts`, studentSeed);

  const newCorrectIndex = finalOptionsObjs.findIndex((o) => o.isCorrect);

  return {
    ...chosenVariant,
    id: baseQuestion.id,
    variantIndex: variantIdx + 1,
    totalVariants: Math.max(1, variantsList.length),
    options: finalOptionsObjs.map((o) => o.text),
    correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : chosenVariant.correctIndex
  };
}

/**
 * Menghasilkan daftar soal untuk satu sub-bab dengan:
 * 1. Varian soal unik per siswa (getPersonalizedModuleQuizQuestion)
 * 2. Urutan pilihan ganda (A-D) teracak per siswa
 * 3. Urutan soal di dalam sub-bab teracak secara deterministik per siswa
 */
export function getPersonalizedSectionQuizQuestions(moduleSlug, sectionIdx, baseQuestions = []) {
  const list = Array.isArray(baseQuestions) ? baseQuestions : [];
  if (list.length === 0) return [];
  const personalized = list.map((q) => getPersonalizedModuleQuizQuestion(moduleSlug, q));
  const identity = getActiveStudentIdentity();
  const isTzuii = String(identity.username || '').toLowerCase().includes('tzuii');
  if (isTzuii || personalized.length <= 1) {
    return personalized;
  }
  const studentSeed = identity.id ? `${identity.id}::${identity.username}` : identity.username;
  return deterministicShuffle(personalized, `${moduleSlug}::sec_${sectionIdx}::qorder`, studentSeed);
}

/**
 * Concept Link Badges & Variasi Soal Berpikir Kritis untuk Latihan Praktik LAPS–Heuristik (Modul 1 & Modul 2)
 * serta Challenge CTF Akhir.
 * Memastikan setiap siswa mendapatkan fokus pertanyaan berpikir kritis yang bervariasi
 * namun tetap pada paket .pcap dan 4 tahapan LAPS–Heuristik yang sama.
 */
export const LAPS_STEPPER_LABELS = [
  { num: 1, short: '1. Pahami Masalah', full: 'Memahami Masalah (Understanding the Problem)' },
  { num: 2, short: '2. Susun Rencana', full: 'Merencanakan Pemecahan (Devising a Plan)' },
  { num: 3, short: '3. Eksekusi & Alasan', full: 'Melaksanakan Rencana (Carrying Out the Plan)' },
  { num: 4, short: '4. Cek Kembali', full: 'Meninjau Kembali (Looking Back)' }
];

const PRACTICE_LAPS_VARIANTS = {
  'modul-1': {
    1: [
      {
        conceptBadge: 'Koneksi Materi Modul 1 (Bagian 1 & 4): Protokol Transport TCP & Keandalan Koneksi',
        question: 'Untuk memahami apa yang sedang terjadi pada kasus di atas, amati keseluruhan alur komunikasi pada tabel paket di sebelah kanan. Layanan atau protokol lapisan Transport 3 huruf apakah yang digunakan Client (192.168.1.10) untuk membangun jalur komunikasi andal sebelum meminta halaman web dari Server (192.168.1.5)?',
        reasoningPrompt: 'Berdasarkan pengamatanmu pada tabel paket, ceritakan apa yang sebenarnya terjadi pada kasus komunikasi jaringan antara Client (192.168.1.10) dan Server (192.168.1.5) dari awal hingga halaman web dimuat!'
      },
      {
        conceptBadge: 'Koneksi Materi Modul 1 (Bagian 2 & 4): Transport Layer (L4) & Three-Way Handshake',
        question: 'Perhatikan Paket #1 hingga Paket #3 pada Simulator Wireshark di panel kanan sebelum permintaan halaman web dikirimkan. Protokol Transport Layer (3 huruf) apakah yang bertugas melakukan jabat tangan [SYN], [SYN, ACK], dan [ACK] antara 192.168.1.10 dan 192.168.1.5?',
        reasoningPrompt: 'Mengapa Client (192.168.1.10) tidak langsung mengirim permintaan halaman web pada Paket #1, melainkan memulai dengan tiga paket protokol tersebut lebih dulu? Jelaskan berdasarkan hasil pengamatanmu!'
      },
      {
        conceptBadge: 'Koneksi Materi Modul 1 (Bagian 1 & 3): Standar Protokol TCP/IP & Pembentukan Sesi',
        question: 'Amati kolom Protocol dan Info pada tiga baris paket pertama di Simulator Wireshark sebelah kanan. Protokol berorientasi sambungan (3 huruf) apakah yang digunakan komputer 192.168.1.10 untuk membuka sesi menuju Port 80 di Server 192.168.1.5?',
        reasoningPrompt: 'Jelaskan peran protokol tersebut dalam menjamin keutuhan pengiriman halaman web dari Server 192.168.1.5 ke Client 192.168.1.10!'
      }
    ],
    2: [
      {
        conceptBadge: 'Koneksi Materi Modul 1 (Bagian 4): Rumus Sinkronisasi Sequence & Acknowledgment (+1)',
        question: 'Untuk memastikan tahapan Three-Way Handshake berjalan sinkron sebelum pertukaran data web, periksa paket pembuka koneksi ([SYN]) pertama dari Client dan paket balasan ([SYN, ACK]) dari Server pada panel kanan. Berdasarkan aturan konfirmasi nomor urut TCP yang telah dipelajari, berapakah nilai Ack yang dikirimkan Server pada paket [SYN, ACK] tersebut?',
        reasoningPrompt: 'Jelaskan bagaimana hubungan antara nilai Seq pada paket [SYN] dan nilai Ack pada paket [SYN, ACK] membuktikan bahwa jalur koneksi sudah siap digunakan!'
      },
      {
        conceptBadge: 'Koneksi Materi Modul 1 (Bagian 4): Validasi Nomor Urut TCP (Seq & Ack)',
        question: 'Susun rencana verifikasi koneksi dengan memeriksa Paket #1 ([SYN]) dan Paket #2 ([SYN, ACK]) pada panel kanan. Jika Client membuka koneksi dengan Seq = 0, berapakah angka Ack yang tercantum pada paket balasan [SYN, ACK] dari Server 192.168.1.5?',
        reasoningPrompt: 'Analisislah mengapa nilai Ack pada Paket #2 bertambah +1 dari nilai Seq Paket #1, dan apa artinya bagi kesiapan pengiriman data antara Client dan Server!'
      },
      {
        conceptBadge: 'Koneksi Materi Modul 1 (Bagian 4): Konfirmasi Langkah Kedua Three-Way Handshake',
        question: 'Klik Paket #2 berstatus [SYN, ACK] dari Server 192.168.1.5 pada Simulator Wireshark di panel kanan. Berapakah nilai Acknowledgment Number (Ack) yang dikirim Server untuk mengonfirmasi paket [SYN] Seq=0 milik Client?',
        reasoningPrompt: 'Uraikan bagaimana mekanisme penomoran Seq dan Ack pada Paket #1 hingga Paket #3 memastikan koneksi mencapai status ESTABLISHED!'
      }
    ],
    3: [
      {
        conceptBadge: 'Koneksi Materi Modul 1 (Bagian 2 & 3): Enkapsulasi Application Layer (L7)',
        question: 'Setelah koneksi terjalin (ESTABLISHED), telusuri baris paket berikutnya di panel kanan hingga kamu menemukan permintaan pengambilan halaman (GET /index.html) dan balasannya (200 OK). Protokol lapisan Aplikasi 4 huruf apakah yang tercatat pada kolom Protocol saat proses transfer berkas halaman web tersebut berlangsung?',
        reasoningPrompt: 'Bagaimana cara kamu membedakan baris paket permintaan dokumen milik Client dan baris paket balasan halaman web milik Server pada tabel tangkapan tersebut?'
      },
      {
        conceptBadge: 'Koneksi Materi Modul 1 (Bagian 2 & 3): Protokol Aplikasi Web & Dekapsulasi PDU',
        question: 'Jalankan pemeriksaan pada Paket #4 hingga Paket #6 di panel kanan saat pertukaran berkas index.html berlangsung di atas koneksi TCP Port 80. Protokol Application Layer (4 huruf) apakah yang tertulis pada kolom Protocol untuk paket-paket tersebut?',
        reasoningPrompt: 'Jelaskan perbedaan isi kolom Info dan arah alamat IP (Source/Destination) antara Paket #4 (permintaan Client) dan Paket #5–#6 (balasan Server)!'
      },
      {
        conceptBadge: 'Koneksi Materi Modul 1 (Bagian 2): Layanan Web pada Application Layer',
        question: 'Periksa Paket #4 (GET /index.html) dan Paket #5–#6 (200 OK) pada Simulator Wireshark di panel kanan. Nama protokol lapisan Aplikasi (4 huruf) apakah yang bertugas meminta dan mengirimkan dokumen HTML tersebut?',
        reasoningPrompt: 'Berdasarkan rincian Packet Details pada Paket #4 dan #6, jelaskan bagaimana protokol Aplikasi tersebut bekerja di atas sambungan TCP Port 80!'
      }
    ],
    4: [
      {
        conceptBadge: 'Koneksi Materi Modul 1 (Bagian 3): Dekapsulasi Data Aplikasi pada Packet Bytes',
        question: 'Tinjau kembali hasil penelusuranmu dengan memeriksa isi muatan data pada panel Packet Bytes di sebelah kanan dari paket balasan web terakhir milik Server (192.168.1.5). Verifikasi bahwa dokumen HTML diterima utuh, lalu tuliskan kode bukti (ctfa{...}) yang tercantum di dalamnya!',
        reasoningPrompt: 'Tuliskan kesimpulan akhir investigasimu dalam 2 kalimat yang menghubungkan keabsahan Three-Way Handshake dengan keberhasilan penerimaan data HTML pada kasus ini!'
      },
      {
        conceptBadge: 'Koneksi Materi Modul 1 (Bagian 3 & 4): Verifikasi Akhir Payload HTML & Bukti Koneksi',
        question: 'Klik Paket #6 (HTTP/1.0 200 OK [Isi Berkas Data HTML]) pada panel kanan dan periksa panel Packet Bytes di bagian bawah. Salin dan masukkan kode bukti (ctfa{...}) yang membuktikan halaman beranda server berhasil diterima utuh oleh Client!',
        reasoningPrompt: 'Simpulkan mengapa proses dekapsulasi pada Paket #6 dapat menampilkan teks HTML dan kode Flag secara utuh setelah tahapan Three-Way Handshake selesai!'
      }
    ]
  },

  'modul-2': {
    1: [
      {
        conceptBadge: 'Koneksi Materi Modul 2 (Bagian 3 & 4): Klasifikasi Kelas IPv4 & Blok IP Privat RFC 1918',
        question: 'Untuk memahami konteks pengalamatan pada kasus di atas, pilih salah satu paket pada tabel di sebelah kanan dan amati nilai oktet pertama dari alamat IP perangkat yang sedang berkomunikasi. Termasuk ke dalam klasifikasi IPv4 Kelas apakah jaringan internal yang digunakan pada kasus tersebut (A, B, atau C)?',
        reasoningPrompt: 'Jelaskan apa yang sedang terjadi pada kasus komunikasi jaringan ini: siapa perangkat yang meminta berkas, siapa yang mengirim balasan, serta bagian mana dari alamat IP mereka yang menjadi Network ID dan Host ID (menggunakan aturan subnet mask default kelasnya)!'
      },
      {
        conceptBadge: 'Koneksi Materi Modul 2 (Bagian 2 & 3): Analisis Oktet Pertama & Subnet Mask Default Kelas IPv4',
        question: 'Amati alamat IP pengirim (10.0.5.10) dan penerima (10.0.5.20) pada Simulator Wireshark di panel kanan. Berdasarkan nilai oktet pertamanya (angka 10, rentang 1–126), termasuk ke dalam IPv4 Kelas apakah kedua alamat IP tersebut (A, B, atau C)?',
        reasoningPrompt: 'Jelaskan apa yang sedang terjadi pada kasus komunikasi jaringan ini: siapa perangkat yang meminta berkas, siapa yang mengirim balasan, serta bagian mana dari alamat IP mereka yang menjadi Network ID dan Host ID (menggunakan aturan subnet mask default kelasnya)!'
      }
    ],
    2: [
      {
        conceptBadge: 'Koneksi Materi Modul 2 (Bagian 1): Pemetaan Source & Destination Address pada IPv4 Header',
        question: 'Untuk melacak tujuan pengiriman permintaan berkas konfigurasi (GET /config.html), periksa rincian lapisan Internet Protocol Version 4 pada paket permintaan tersebut di sebelah kanan. Tuliskan alamat Destination IP (IP Web Server tujuan) yang dihubungi oleh Client!',
        reasoningPrompt: 'Mengapa kolom Destination IP pada paket permintaan GET tersebut menunjukkan alamat Server dan bukan alamat Client?'
      },
      {
        conceptBadge: 'Koneksi Materi Modul 2 (Bagian 1): Pelacakan Destination IP pada Paket Request',
        question: 'Periksa Paket #4 (GET /config.html HTTP/1.1) pada Simulator Wireshark di panel kanan. Berdasarkan baris Internet Protocol Version 4 pada Packet Details, berapakah alamat Destination Address (IP Server tujuan) yang menerima permintaan berkas tersebut?',
        reasoningPrompt: 'Jelaskan peran field Destination Address berukuran 32-bit pada IPv4 Header saat paket permintaan dikirimkan dari Client menuju Web Server!'
      }
    ],
    3: [
      {
        conceptBadge: 'Koneksi Materi Modul 2 (Bagian 1 & 2): Pertukaran Peran Source & Destination IP pada Paket Balasan',
        question: 'Sekarang telusuri paket balasan HTTP/1.1 200 OK pada Simulator Wireshark di panel kanan yang dikirimkan kembali oleh Web Server menuju peminta layanan. Tuliskan alamat Destination IP yang tercatat pada header paket balasan tersebut!',
        reasoningPrompt: 'Jelaskan mengapa posisi Source IP dan Destination IP saling bertukar antara paket permintaan GET dan paket balasan 200 OK!'
      },
      {
        conceptBadge: 'Koneksi Materi Modul 2 (Bagian 1): Verifikasi Alamat Tujuan pada Paket Respons Server',
        question: 'Klik Paket #5 (HTTP/1.1 200 OK) pada panel kanan saat Server mengirimkan balasan halaman config.html. Berapakah alamat Destination IP (penerima balasan) yang tertulis pada IPv4 Header paket ke-5 tersebut?',
        reasoningPrompt: 'Bandingkan Source IP dan Destination IP pada Paket #4 dengan Paket #5, lalu jelaskan secara kritis mengapa kedua alamat tersebut bertukar posisi!'
      }
    ],
    4: [
      {
        conceptBadge: 'Koneksi Materi Modul 2 (Bagian 1–4): Verifikasi Akhir Rute IP Privat & Payload Paket',
        question: 'Verifikasi kembali keutuhan berkas config.html yang diterima oleh Client dengan memeriksa muatan data (Packet Bytes) pada paket balasan 200 OK dari Server 10.0.5.20 di sebelah kanan, lalu tuliskan kode bukti (ctfa{...}) yang kamu temukan!',
        reasoningPrompt: 'Simpulkan hasil verifikasimu mengenai keabsahan rute alamat IP pengirim dan penerima serta jenis IP (Privat atau Publik) yang digunakan kedua perangkat!'
      }
    ]
  }
};

export const CTF_CONCEPT_LINKS = {
  1: 'Konsep Modul 1 & 2: Pembukaan Koneksi TCP & Pengalamatan IP Privat',
  2: 'Konsep Modul 3: Strategi Penyaringan & Analisis Lalu Lintas Wireshark',
  3: 'Konsep Modul 1 & 3: Dekapsulasi Payload & Inspeksi Paket Aplikasi',
  4: 'Konsep Modul 1–3: Ekstraksi Bukti Forensik Jaringan (Flag) & Evaluasi Efisiensi Strategi Analisis'
};

/**
 * Mengambil konfigurasi tahap Latihan Praktik LAPS yang sudah dipersonalisasi per siswa
 */
export function getPersonalizedPracticeSteps(missionSlug, baseSteps = []) {
  const identity = getActiveStudentIdentity();
  const slugVariants = PRACTICE_LAPS_VARIANTS[missionSlug] || {};

  return baseSteps.map((step) => {
    const stepVariants = slugVariants[step.stepNumber];
    if (!Array.isArray(stepVariants) || stepVariants.length === 0) {
      return {
        ...step,
        conceptBadge: `Koneksi Materi ${missionSlug === 'modul-1' ? 'Modul 1 (TCP/IP)' : 'Modul 2 (IPv4)'}`
      };
    }
    const vIdx = getDeterministicVariantIndex(
      stepVariants.length,
      `laps_practice::${missionSlug}::step_${step.stepNumber}`,
      identity.username
    );
    const chosen = stepVariants[vIdx];
    return {
      ...step,
      ...chosen,
      variantIndex: vIdx + 1,
      totalVariants: stepVariants.length
    };
  });
}
