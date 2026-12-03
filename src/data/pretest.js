export const PRETEST_ITEMS = [
  {
    id: "pre-01",
    question: "Mengapa perangkat jaringan dari berbagai merek dan sistem operasi memerlukan standar protokol komunikasi seperti TCP/IP?",
    options: [
      { id: "a", text: "Agar hanya komputer dari satu produsen yang dapat mengakses internet" },
      { id: "b", text: "Agar seluruh perangkat dapat saling bertukar data menggunakan aturan dan format paket yang seragam (interoperabilitas)" },
      { id: "c", text: "Menggantikan peran kabel UTP, serat optik, dan perangkat keras switch" },
      { id: "d", text: "Menyimpan cadangan berkas sistem operasi secara otomatis di monitor" },
      { id: "e", text: "Menghilangkan kebutuhan alamat IP pada setiap perangkat di jaringan" }
    ],
    correctAnswer: "b"
  },
  {
    id: "pre-02",
    question: "Urutan perubahan satuan data (PDU) yang tepat pada proses enkapsulasi di komputer pengirim dari lapisan Aplikasi menuju lapisan Fisik adalah...",
    options: [
      { id: "a", text: "Data ➔ Segment ➔ Packet ➔ Frame ➔ Bits" },
      { id: "b", text: "Bits ➔ Frame ➔ Packet ➔ Segment ➔ Data" },
      { id: "c", text: "Data ➔ Packet ➔ Segment ➔ Bits ➔ Frame" },
      { id: "d", text: "Frame ➔ Segment ➔ Data ➔ Packet ➔ Bits" },
      { id: "e", text: "Segment ➔ Data ➔ Frame ➔ Packet ➔ Bits" }
    ],
    correctAnswer: "a"
  },
  {
    id: "pre-03",
    question: "Pada mekanisme TCP Three-Way Handshake, apabila Client mengirim paket pembuka [SYN] dengan nilai Seq = 500, maka Server wajib membalas dengan paket...",
    options: [
      { id: "a", text: "[ACK] dengan nilai Ack = 499" },
      { id: "b", text: "[SYN, ACK] dengan nilai Ack = 501" },
      { id: "c", text: "[SYN] dengan nilai Ack = 500" },
      { id: "d", text: "[FIN, ACK] dengan nilai Ack = 1000" },
      { id: "e", text: "[RST] dengan nilai Ack = 0" }
    ],
    correctAnswer: "b"
  },
  {
    id: "pre-04",
    question: "Jika satu oktet alamat IPv4 memiliki nilai biner 11000000 (bit bobot 128 dan 64 bernilai 1), berapakah nilai angka desimalnya?",
    options: [
      { id: "a", text: "128" },
      { id: "b", text: "192" },
      { id: "c", text: "168" },
      { id: "d", text: "224" },
      { id: "e", text: "255" }
    ],
    correctAnswer: "b"
  },
  {
    id: "pre-05",
    question: "Berdasarkan rumus Usable Host (2ⁿ - 2), mengapa jumlah total alamat IP dalam satu subnet selalu dikurangi 2?",
    options: [
      { id: "a", text: "Karena 2 alamat selalu rusak saat melewati kabel UTP" },
      { id: "b", text: "Karena 1 alamat dipakai sebagai Network Address (semua bit host 0) dan 1 alamat sebagai Broadcast Address (semua bit host 1)" },
      { id: "c", text: "Karena setiap komputer wajib memakai 2 alamat IP sekaligus" },
      { id: "d", text: "Karena router tidak mampu menghitung bilangan genap" },
      { id: "e", text: "Karena protokol TCP menyembunyikan 2 oktet terakhir" }
    ],
    correctAnswer: "b"
  },
  {
    id: "pre-06",
    question: "Manakah di bawah ini yang termasuk ke dalam rentang alamat IP Privat Kelas A menurut standar RFC 1918?",
    options: [
      { id: "a", text: "8.8.8.8" },
      { id: "b", text: "10.0.2.15" },
      { id: "c", text: "172.50.1.1" },
      { id: "d", text: "200.100.10.1" },
      { id: "e", text: "224.0.0.1" }
    ],
    correctAnswer: "b"
  },
  {
    id: "pre-07",
    question: "Pada antarmuka aplikasi Wireshark, panel bagian tengah yang berfungsi membedah struktur header tiap lapisan (Ethernet II, IPv4, TCP, HTTP) dari paket yang dipilih adalah...",
    options: [
      { id: "a", text: "Packet Details Pane" },
      { id: "b", text: "Packet List Pane" },
      { id: "c", text: "Packet Bytes Pane" },
      { id: "d", text: "Status Bar" },
      { id: "e", text: "Capture Interfaces Dialog" }
    ],
    correctAnswer: "a"
  },
  {
    id: "pre-08",
    question: "Perintah Display Filter manakah yang tepat diketikkan pada Wireshark untuk menyaring daftar paket agar hanya menampilkan paket halaman web HTTP?",
    options: [
      { id: "a", text: "SHOW HTTP" },
      { id: "b", text: "http" },
      { id: "c", text: "filter==web" },
      { id: "d", text: "HTTP_ONLY" },
      { id: "e", text: "ip.http == true" }
    ],
    correctAnswer: "b"
  },
  {
    id: "pre-09",
    question: "Fitur pada Wireshark yang menyatukan seluruh potongan segmen TCP dalam satu sesi komunikasi menjadi tampilan teks percakapan utuh antara Client (Merah) dan Server (Biru) adalah...",
    options: [
      { id: "a", text: "Capture > Stop" },
      { id: "b", text: "Follow > TCP Stream" },
      { id: "c", text: "File > Save As" },
      { id: "d", text: "View > Zoom In" },
      { id: "e", text: "Edit > Preferences" }
    ],
    correctAnswer: "b"
  },
  {
    id: "pre-10",
    question: "Dalam metode berpikir kritis LAPS–Heuristik saat menganalisis rekaman paket .pcap, mengapa seorang siswa perlu memeriksa bukti teknis pada Packet Details/Bytes sebelum menarik kesimpulan?",
    options: [
      { id: "a", text: "Agar ukuran berkas .pcap di dalam penyimpanan menjadi lebih besar" },
      { id: "b", text: "Untuk memastikan setiap kesimpulan didasarkan pada bukti paket nyata (IP, Port, Flag, Payload) dan bukan sekadar tebakan" },
      { id: "c", text: "Supaya koneksi internet di laboratorium otomatis terputus" },
      { id: "d", text: "Untuk mengubah alamat fisik MAC Address pada kartu jaringan" },
      { id: "e", text: "Agar tidak perlu membaca deskripsi masalah" }
    ],
    correctAnswer: "b"
  }
];

export const pretestQuestions = PRETEST_ITEMS;
