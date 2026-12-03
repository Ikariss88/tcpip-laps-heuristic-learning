export const POSTTEST_ITEMS = [
  {
    id: "post-01",
    question: "Saat menganalisis rekaman paket di Wireshark, terlihat Paket #1 berstatus [SYN] Seq=0 ke Port 80 dan Paket #2 berstatus [SYN, ACK] Seq=0 Ack=1. Apa kesimpulan teknis yang paling tepat?",
    options: [
      { id: "a", text: "Client dan Web Server sedang membuka sesi koneksi TCP Three-Way Handshake secara sinkron menuju layanan web HTTP (Port 80)" },
      { id: "b", text: "Server menolak koneksi dari Client karena memori penuh" },
      { id: "c", text: "Kabel jaringan mengalami kerusakan fisik pada Layer 1" },
      { id: "d", text: "Paket tersebut merupakan pengiriman sinyal siaran UDP tanpa koneksi" },
      { id: "e", text: "Alamat IP Client dan Server mengalami bentrok (IP Conflict)" }
    ],
    correctAnswer: "a"
  },
  {
    id: "post-02",
    question: "Dalam simulasi 1-frame Enkapsulasi dan Dekapsulasi, apa yang dilakukan oleh lapisan Network Access (Data Link) di komputer penerima sesaat setelah menerima sinyal Bits dari media kabel?",
    options: [
      { id: "a", text: "Merakit Bits menjadi Frame, memeriksa kecocokan Destination MAC & keutuhan Trailer FCS, lalu melepas header frame untuk diserahkan ke Internet Layer" },
      { id: "b", text: "Langsung menampilkan kode biner 0101 ke layar browser pengguna" },
      { id: "c", text: "Menambahkan Header TCP dan IP baru ke dalam paket" },
      { id: "d", text: "Mengubah alamat IP tujuan menjadi alamat Loopback 127.0.0.1" },
      { id: "e", text: "Menghapus isi Data HTTP agar paket menjadi kosong" }
    ],
    correctAnswer: "a"
  },
  {
    id: "post-03",
    question: "Pada IPv4 Header berukuran 20 byte, apa fungsi kritis dari field Time to Live (TTL) saat paket melintasi banyak router di jaringan?",
    options: [
      { id: "a", text: "Membatasi jumlah lompatan router (dikurangi 1 tiap router) agar paket yang tersesat tidak berputar selamanya (routing loop)" },
      { id: "b", text: "Menentukan kecepatan putaran kipas pada perangkat router" },
      { id: "c", text: "Menyimpan teks halaman web HTML di dalam header" },
      { id: "d", text: "Menggandakan jumlah paket setiap kali melewati switch LAN" },
      { id: "e", text: "Mengunci alamat MAC agar tidak terbaca oleh Wireshark" }
    ],
    correctAnswer: "a"
  },
  {
    id: "post-04",
    question: "Pada berkas FollowTheLeader.pcap tercatat komunikasi antara 10.0.2.15 dan 10.0.2.5. Evaluasi kritis manakah yang benar berdasarkan klasifikasi IPv4 dan standar RFC 1918?",
    options: [
      { id: "a", text: "Keduanya adalah alamat IP Privat Kelas A (blok 10.0.0.0/8) karena oktet pertamanya bernilai 10 (rentang 1–126) dan digunakan untuk jaringan internal" },
      { id: "b", text: "Keduanya adalah alamat IP Global/Publik Kelas C milik server internet luar" },
      { id: "c", text: "Alamat 10.0.2.5 adalah Broadcast Address sehingga tidak boleh mengirim paket" },
      { id: "d", text: "Kedua alamat tersebut termasuk Kelas D (Multicast)" },
      { id: "e", text: "Oktet pertama 10 menunjukkan bahwa alamat tersebut berformat IPv6 128-bit" }
    ],
    correctAnswer: "a"
  },
  {
    id: "post-05",
    question: "Sebuah komputer memiliki nilai oktet IPv4 dengan bit biner 11000000.10101000.00000001.00001010. Jika dikonversi menggunakan penjumlahan bobot bit (128, 64, 32, 16, 8, 4, 2, 1), alamat desimalnya adalah...",
    options: [
      { id: "a", text: "192.168.1.10" },
      { id: "b", text: "172.16.1.10" },
      { id: "c", text: "10.0.2.15" },
      { id: "d", text: "192.168.10.1" },
      { id: "e", text: "255.255.255.0" }
    ],
    correctAnswer: "a"
  },
  {
    id: "post-06",
    question: "Laboratorium SMK X TJKT 2 membutuhkan jaringan subnet dengan prefix /26 (sisa bit host n = 6 bit). Berapakah jumlah Usable Host (2ⁿ - 2) dan mengapa seorang siswa yang menjawab 64 dianggap belum tepat?",
    options: [
      { id: "a", text: "Jumlah Usable Host adalah 62; jawaban 64 belum tepat karena lupa mengurangi 2 alamat cadangan (-1 Network Address .0 dan -1 Broadcast Address .63)" },
      { id: "b", text: "Jumlah Usable Host adalah 64; semua alamat dari .0 sampai .63 boleh dipasang ke PC" },
      { id: "c", text: "Jumlah Usable Host adalah 10; karena rumus yang dipakai adalah 2 × 6 - 2" },
      { id: "d", text: "Jumlah Usable Host adalah 254; semua prefix selalu menghasilkan 254 host" },
      { id: "e", text: "Jumlah Usable Host adalah 30; karena 6 bit host hanya bernilai 32" }
    ],
    correctAnswer: "a"
  },
  {
    id: "post-07",
    question: "Mengapa pada Paket Permintaan (GET / HTTP/1.1) dan Paket Balasan (HTTP/1.0 200 OK) di Wireshark, alamat pada kolom Source IP dan Destination IP saling bertukar posisi?",
    options: [
      { id: "a", text: "Karena saat meminta halaman, Client bertindak sebagai pengirim (Source) ke Server (Destination); sedangkan saat membalas, Server menjadi pengirim (Source) kembali ke Client (Destination)" },
      { id: "b", text: "Karena Wireshark mengalami kesalahan pengurutan kolom secara acak" },
      { id: "c", text: "Karena router NAT menghapus alamat IP asli di dalam satu LAN" },
      { id: "d", text: "Karena protokol HTTP mengubah nomor kelas alamat IP setiap 1 detik" },
      { id: "e", text: "Karena kabel jaringan dipasang terbalik pada port switch" }
    ],
    correctAnswer: "a"
  },
  {
    id: "post-08",
    question: "Jika kamu dihadapkan pada file rekaman .pcap berisi 5.000 paket dan diminta menemukan isi halaman web HTML yang memuat kode Flag secepat mungkin, strategi manakah yang paling efisien pada tahap Merencanakan Pemecahan (Plan)?",
    options: [
      { id: "a", text: "Mengetik Display Filter 'http' atau langsung membuka fitur 'Follow TCP Stream' pada paket HTTP untuk mengisolasi muatan halaman web dari ribuan paket kontrol TCP" },
      { id: "b", text: "Memeriksa Packet Bytes dari paket nomor 1 sampai 5.000 satu per satu secara manual tanpa filter" },
      { id: "c", text: "Menghapus seluruh paket berprotokol TCP agar tabel menjadi kosong" },
      { id: "d", text: "Mengubah ekstensi berkas .pcap menjadi .mp4" },
      { id: "e", text: "Mengetik filter dengan huruf kapital 'HTTP_FLAG' pada bilah filter" }
    ],
    correctAnswer: "a"
  },
  {
    id: "post-09",
    question: "Mengapa paket nomor 1 ([SYN]), nomor 2 ([SYN, ACK]), dan nomor 3 ([ACK]) pada berkas FollowTheLeader.pcap tidak memuat teks kode Flag?",
    options: [
      { id: "a", text: "Karena ketiga paket tersebut adalah paket kontrol lapisan Transport (TCP Handshake dengan Len=0) yang bertugas membuka koneksi sebelum data aplikasi HTTP dikirimkan" },
      { id: "b", text: "Karena ketiga paket tersebut sudah terhapus oleh firewall" },
      { id: "c", text: "Karena kode Flag hanya disimpan di dalam MAC Address Ethernet" },
      { id: "d", text: "Karena paket nomor 1 sampai 3 menggunakan protokol enkripsi tingkat tinggi" },
      { id: "e", text: "Karena Server menolak mengirimkan halaman web pada paket ke-7" }
    ],
    correctAnswer: "a"
  },
  {
    id: "post-10",
    question: "Di dalam jendela Follow TCP Stream pada Wireshark, bagaimana cara membedakan pesan yang dikirim oleh Client dan balasan halaman HTML yang dikirim oleh Web Server?",
    options: [
      { id: "a", text: "Teks berwarna Merah adalah Request dari Client (GET / HTTP/1.1), sedangkan teks berwarna Biru adalah Response dari Web Server (HTTP/1.0 200 OK beserta kode HTML)" },
      { id: "b", text: "Teks berwarna Merah adalah paket rusak, sedangkan teks berwarna Biru adalah paket cadangan" },
      { id: "c", text: "Semua teks milik Client dan Server ditampilkan dengan warna hitam tanpa pembeda" },
      { id: "d", text: "Teks berwarna Merah adalah alamat MAC, sedangkan Biru adalah nilai TTL" },
      { id: "e", text: "Teks berwarna Biru adalah perintah ping ICMP dari router" }
    ],
    correctAnswer: "a"
  },
  {
    id: "post-11",
    question: "Mengapa seluruh teks HTML dan kode Flag ctfa{terrific_traffic} pada paket HTTP dapat langsung terbaca terang benderang di panel Packet Bytes maupun Follow TCP Stream?",
    options: [
      { id: "a", text: "Karena protokol HTTP standar mengirimkan payload aplikasi dalam bentuk teks terbuka (plaintext) tanpa enkripsi SSL/TLS" },
      { id: "b", text: "Karena Wireshark secara otomatis membobol enkripsi HTTPS tanpa kunci" },
      { id: "c", text: "Karena komputer pengirim dan penerima tidak menggunakan protokol TCP" },
      { id: "d", text: "Karena alamat IP Privat selalu menerjemahkan sandi secara otomatis" },
      { id: "e", text: "Karena nilai TTL paket tersebut bernilai 64" }
    ],
    correctAnswer: "a"
  },
  {
    id: "post-12",
    question: "Pernyataan manakah yang paling mencerminkan penerapan 4 tahapan berpikir kritis LAPS–Heuristik saat menyelesaikan investigasi paket jaringan di Wireshark?",
    options: [
      { id: "a", text: "'Saya mengidentifikasi pasangan IP Client-Server terlebih dahulu (Understand), memilih strategi filter http/Follow TCP Stream (Plan), mengekstrak bukti pada paket 200 OK (Execute), dan memverifikasi keutuhan Flag serta efisiensi cara kerja saya (Review).'" },
      { id: "b", text: "'Saya langsung menebak kode Flag tanpa membuka tabel paket maupun membaca deskripsi kasus.'" },
      { id: "c", text: "'Saya menyalin mentah-mentah teks deskripsi soal ke dalam kotak penalaran tanpa memeriksa Simulator Wireshark.'" },
      { id: "d", text: "'Jika ada 10 paket di tabel, saya cukup melihat nomor paket terakhir tanpa memeriksa protokolnya.'" },
      { id: "e", text: "'Analisis jaringan tidak memerlukan pemahaman TCP/IP maupun IPv4 Header.'" }
    ],
    correctAnswer: "a"
  }
];

export const posttestQuestions = POSTTEST_ITEMS;
