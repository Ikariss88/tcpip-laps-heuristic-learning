/**
 * Data Modul Pembelajaran Jaringan Dasar Kelas X
 * Fokus Kurikulum:
 * - Modul 1: Prinsip Dasar TCP/IP (4 Section + Studi Kasus LAPS-Heuristik + Kuis 10 Soal)
 * - Modul 2: Internet Protocol / IP (4 Section + Studi Kasus LAPS-Heuristik + Kuis 10 Soal)
 */

export const MODULES_DATA = [
  {
    id: 1,
    slug: 'modul-1',
    category: 'networking',
    sortOrder: 1,
    title: 'Prinsip Dasar TCP/IP',
    subtitle: 'Memahami standar komunikasi jaringan, perbandingan model TCP/IP dan OSI, proses enkapsulasi-dekapsulasi, serta cara kerja sequence number dan three-way handshake pada TCP.',
    estimatedMinutes: 40,
    sectionsSummary: [
      '1. Apa itu TCP/IP dan mengapa perlu standar',
      '2. Model TCP/IP dan model OSI',
      '3. Enkapsulasi dan dekapsulasi',
      '4. TCP: sequence number dan three-way handshake'
    ],
    objectives: [
      'Menjelaskan pengertian protokol TCP/IP serta alasan pentingnya standar komunikasi pada jaringan komputer.',
      'Membandingkan fungsi lapisan pada model referensi OSI (7 lapisan) dengan model TCP/IP (4 lapisan).',
      'Menguraikan tahapan pembungkusan data (enkapsulasi) di sisi pengirim dan pembongkaran data (dekapsulasi) di sisi penerima.',
      'Menganalisis peran nomor urut paket (sequence number) serta tiga tahapan jabat tangan koneksi (three-way handshake) pada protokol TCP.'
    ],
    content: [
      {
        sectionId: 'sec-1-1',
        title: '1. Apa itu TCP/IP dan mengapa perlu standar',
        imageSourceLabel: 'Wikimedia Commons: Basic TCP/IP Network Node',
        imageSourceUrl: 'https://commons.wikimedia.org/wiki/File:Basic_TCP-IP_node-en.svg',
        body: `Bayangkan di dalam satu ruangan berkumpul orang dari berbagai negara: ada yang hanya bisa berbahasa Jepang, Arab, Jerman, dan Indonesia. Jika tidak ada satu bahasa yang disepakati bersama, mereka tidak akan bisa saling bertukar informasi meskipun duduk berhadapan.

Komputer, ponsel pintar, dan perangkat jaringan di seluruh dunia juga menghadapi masalah yang sama. Laptop buatan merek A dengan sistem operasi Windows harus bisa mengirim pesan atau halaman web ke ponsel Android merek B maupun server Linux merek C. Agar semua perangkat yang berbeda merek tersebut dapat saling mengerti, dibutuhkan aturan komunikasi bersama yang disebut **protokol jaringan**.

### Apa Itu TCP/IP?

**TCP/IP** (*Transmission Control Protocol / Internet Protocol*) adalah kumpulan aturan standar yang digunakan oleh miliaran perangkat untuk saling berkomunikasi di jaringan lokal (LAN) maupun di jaringan internet. Nama TCP/IP diambil dari dua protokol utamanya yang paling penting:

<div class="protocol-grid">
<div class="protocol-card"><div class="protocol-card-header"><span class="protocol-badge protocol-badge-ip">IP</span><strong class="protocol-name">Internet Protocol</strong></div><p class="protocol-desc">Bertugas memberi alamat tujuan dan mengarahkan paket data agar sampai ke komputer yang tepat (seperti menulis alamat rumah di amplop surat).</p></div>
<div class="protocol-card"><div class="protocol-card-header"><span class="protocol-badge protocol-badge-tcp">TCP</span><strong class="protocol-name">Transmission Control Protocol</strong></div><p class="protocol-desc">Bertugas memastikan isi data dikirim secara utuh, tidak rusak, dan tersusun sesuai urutan yang benar (seperti kurir ekspedisi yang meminta tanda tangan bukti terima).</p></div>
</div>

![Arsitektur Aliran Protokol TCP/IP di Dalam Sebuah Perangkat Jaringan|Sumber: Wikimedia Commons: Basic TCP/IP Network Node|https://commons.wikimedia.org/wiki/File:Basic_TCP-IP_node-en.svg](/assets/internet/m1_s1_tcpip_communication.png)

### Mengapa Jaringan Komputer Wajib Memiliki Standar?

Pada awal perkembangan komputer sekitar tahun 1960 hingga 1970-an, setiap produsen komputer membuat aturan jaringannya sendiri-sendiri. Akibatnya, komputer merek IBM tidak bisa berbicara dengan komputer merek DEC. Departemen Pertahanan Amerika Serikat (melalui proyek **ARPANET**) kemudian mengembangkan standar terbuka **TCP/IP** yang akhirnya diresmikan sebagai standar utama internet pada tahun 1983.

Standar protokol jaringan sangat diperlukan karena empat alasan utama:

1. **Interoperabilitas:** Ponsel Android, iPhone, laptop Windows, hingga router berbagai merek dapat langsung terhubung ke Wi-Fi yang sama tanpa kendala.
2. **Aturan Format yang Seragam:** Pengirim dan penerima sepakat di mana letak alamat pengirim, di mana letak isi pesan, dan kapan pengiriman dinyatakan selesai.
3. **Kemudahan Troubleshooting:** Saat internet bermasalah, teknisi dapat memeriksa masalah secara terukur mulai dari kabel fisik, alamat jaringan, hingga aplikasi.
4. **Pengembangan Teknologi Lebih Cepat:** Pembuat aplikasi seperti browser atau WhatsApp cukup mengurus aplikasinya saja tanpa perlu memikirkan apakah pengguna memakai kabel tembaga, serat optik, atau sinyal Wi-Fi.

> TCP/IP adalah "bahasa persatuan" jaringan komputer dunia. Tanpa standar TCP/IP, perangkat yang berbeda merek dan sistem operasi tidak dapat saling bertukar data di internet.`
      },
      {
        sectionId: 'sec-1-2',
        title: '2. Model TCP/IP dan model OSI',
        imageSourceLabel: 'Network Supply: The OSI Model Explained',
        imageSourceUrl: 'https://www.network-supply.com/blogs/knowledge/the-osi-model-explained',
        body: `Agar proses pengiriman data di jaringan mudah dipelajari dan dirancang, para ahli membagi tugas komunikasi jaringan menjadi beberapa lapisan (*layer*). Setiap lapisan hanya mengurus satu tugas spesifik lalu menyerahkan hasilnya ke lapisan di atas atau di bawahnya.

Terdapat dua model lapisan jaringan yang wajib dipahami oleh siswa teknik jaringan, yaitu **Model OSI** dan **Model TCP/IP**.

### 1. Model Referensi OSI (7 Lapisan)

**Model OSI** (*Open Systems Interconnection*) disusun berdasarkan tujuh lapisan berurutan, di mana setiap lapisan memiliki fungsi spesifik dan saling bekerja sama dengan lapisan di atas maupun di bawahnya.

Model tujuh lapisan ini membantu kita memvisualisasikan bagaimana berbagai komponen jaringan saling terhubung untuk memastikan aliran data berjalan lancar. Pembelajaran dimulai dari lapisan paling bawah, yaitu **Layer 1 (Physical)** tempat konektivitas kabel dan transmisi data mentah terjadi, lalu naik tahap demi tahap hingga **Layer 7 (Application)** tempat pengguna berinteraksi langsung melalui perangkat lunak:

### Layer 1: Physical Layer (Lapisan Fisik)

Lapisan fisik (*Layer 1*) berurusan langsung dengan koneksi fisik antarperangkat di jaringan. Lapisan ini mencakup media transmisi fisik seperti kabel, serta penentuan definisi sinyal angka biner \`0\` dan \`1\`. Transmisi data dapat dikirimkan melalui sinyal listrik (pada tembaga), sinyal optik/cahaya (pada serat optik), maupun gelombang radio nirkabel.

Contoh perangkat keras dan media fisik pada Layer 1 meliputi kabel **Ethernet (konektor RJ-45)** seperti pada gambar di bawah, kabel serat optik (*fiber optic*), serta pita frekuensi radio Wi-Fi (seperti pita frekuensi 2.4 GHz, 5 GHz, dan 6 GHz).

![Kabel Ethernet RJ-45 dan Media Transmisi Fisik Jaringan|Sumber: TryHackMe: Networking Concepts|https://tryhackme.com/r/room/networkingconcepts](/assets/internet/osi_layer1_physical.png)

### Layer 2: Data Link Layer (Lapisan Tautan Data)

Fungsi utama lapisan tautan data (*Layer 2*) adalah mendefinisikan format data pada jaringan lokal serta memindahkan data masuk dan keluar dari tautan fisik. Lapisan ini memecah paket data dari Layer 3 menjadi satuan yang disebut **frame** agar siap dikirimkan ke lapisan fisik. Layer 2 juga mengelola koneksi antarnode dalam satu jaringan (LAN), menangani kontrol kesalahan, dan mengakhiri koneksi saat sesi selesai.

Lapisan 2 terbagi menjadi dua sub-lapisan penting:
**MAC (*Media Access Control*):** Menempelkan alamat fisik unik perangkat (**MAC Address**) ke dalam header frame. Protokol **ARP** (*Address Resolution Protocol*) bekerja di sini untuk menerjemahkan alamat IP menjadi alamat MAC.
**LLC (*Logical Link Control*):** Mengelola sinkronisasi transmisi dan membantu pengiriman ulang apabila data frame gagal diterima.

Perangkat utama yang beroperasi di Layer 2 adalah **Switch LAN**, yang membaca MAC Address tujuan untuk meneruskan frame hanya ke port komputer yang berhak.

![Alur Kerja Data Link Layer: Menghubungkan Network Layer dengan Media Fisik Jaringan|Sumber: CSPS Protocol: Data Link Layer in OSI Model|https://www.cspsprotocol.com/data-link-layer-osi-model/](/assets/internet/osi_l2_cspsprotocol.png)

### Layer 3: Network Layer (Lapisan Jaringan)

Fungsi utama lapisan jaringan (*Layer 3*) adalah menentukan jalur fisik terbaik yang akan dilalui data melintasi berbagai jaringan yang berbeda. Proses ini disebut **perutean paket (*packet routing*)**. Layer 3 menerima segmen data dari Layer 4 dan membungkusnya menjadi satuan **paket (*packet*)** dengan menambahkan alamat logis **IP Address** pengirim dan tujuan.

Perangkat utama yang beroperasi di Layer 3 adalah **Router**. Router membaca tabel perutean (*Routing Table*) dan nilai **TTL (*Time to Live*)** untuk memastikan paket data sampai ke jaringan tujuan di belahan dunia lain melalui rute tercepat dan paling efisien.

![Perutean Paket Antarkomputer Melalui Jaringan Router pada Network Layer|Sumber: TryHackMe: Networking Concepts (Network Layer)|https://cdn-images.tryhackme.com/user-uploads/5f04259cf9bf5b57aed2c476/room-content/5f04259cf9bf5b57aed2c476-1719848912309.svg](/assets/diagrams/osi_l3_tryhackme.svg)

### Layer 4: Transport Layer (Lapisan Transportasi)

Lapisan transportasi (*Layer 4*) memastikan keandalan, kelengkapan, dan ketepatan urutan setiap pesan yang dipertukarkan antara aplikasi pengirim dan penerima. Lapisan ini bekerja menggunakan tiga mekanisme kunci:
**Segmentasi & Rekonstruksi:** Membagi aliran data besar dari pengirim menjadi segmen-segmen kecil (*segments*), lalu merakitnya kembali secara utuh di sisi penerima.
**Kontrol Aliran (*Flow Control*):** Mengatur kecepatan pengiriman. Jika komputer pengirim berkecepatan tinggi tetapi penerima memiliki koneksi lambat, Layer 4 menurunkan laju transmisi agar memori penerima tidak meluap (*overflow*).
**Pengecekan Kesalahan & Pengiriman Ulang:** Memeriksa integritas paket data. Jika ada segmen yang hilang atau rusak di tengah jalan, lapisan ini otomatis meminta pengiriman ulang (*retransmit*).

Layer 4 mengirimkan data menggunakan dua protokol utama: **TCP** (*Transmission Control Protocol*, andal dan berurutan via jabat tangan 3 arah) dan **UDP** (*User Datagram Protocol*, cepat tanpa jabat tangan untuk streaming atau game).

![Proses Segmentasi, Transmisi, dan Rekonstruksi Data pada Transport Layer|Sumber: Imperva: OSI Model (Transport Layer)|https://www.imperva.com/learn/application-security/osi-model/](/assets/internet/osi_l4_transport.png)

### Layer 5: Session Layer (Lapisan Sesi)

Lapisan sesi (*Layer 5*) bertanggung jawab membuka, mengontrol, menjaga, dan menutup sesi komunikasi antaraplikasi. Lapisan ini memastikan komunikasi berlangsung teratur dengan mengatur interval waktu dan alokasi port agar sumber daya sistem tidak terbuang sia-sia.

Fitur paling krusial pada Layer 5 adalah **sinkronisasi dan titik pemeriksaan (*checkpoints*)**. Bayangkan kamu sedang mengunduh berkas besar berukuran 500 MB. Layer 5 secara berkala memasang checkpoint (misalnya setiap 50 MB). Jika koneksi internet tiba-tiba putus saat mencapai 210 MB, proses unduhan dapat dilanjutkan kembali dari checkpoint 200 MB terakhir tanpa perlu mengulang dari byte pertama!

### Layer 6: Presentation Layer (Lapisan Presentasi)

Lapisan presentasi (*Layer 6*) bertindak sebagai "penerjemah universal" dan pengaman data sebelum dikirimkan ke jaringan atau ditampilkan ke aplikasi. Tiga tugas pokok Layer 6 meliputi:
**Penerjemahan Format (*Data Translation*):** Mengonversi data ke format standar yang dipahami bersama, seperti teks (ASCII, UTF-8), berkas gambar (JPEG, PNG), audio, maupun pertukaran data modern (JSON, XML).
**Enkripsi dan Dekripsi:** Mengamankan data dengan menyandikannya (mengacak pesan) di sisi pengirim menggunakan protokol keamanan seperti **SSL/TLS**, dan membukanya kembali (*dekripsi*) di sisi penerima agar data tidak bisa disadap pihak ketiga.
**Kompresi Data:** Memadatkan dan memperkecil ukuran data untuk meningkatkan efisiensi lebar pita (*bandwidth*) dan mempercepat transmisi.

![Tiga Fungsi Utama Presentation Layer: Enkripsi, Kompresi, dan Translasi Data|Sumber: Walid Mahmoud (Medium): OSI Model Layer 6 (The Presentation Layer)|https://walid-mahmoud.medium.com/osi-model-layer6-the-presentation-layer-15048b00c74f](/assets/internet/osi_l6_presentation.png)

### Layer 7: Application Layer (Lapisan Aplikasi)

Di puncak model OSI terdapat lapisan aplikasi (*Layer 7*). Ini adalah lapisan yang paling dekat dengan pengguna, tempat perangkat lunak berinteraksi langsung untuk mengakses layanan jaringan.

Contoh aplikasi di lapisan ini meliputi peramban web (*Chrome, Firefox, Safari*), aplikasi email (*Outlook, Thunderbird*), dan terminal transfer file. Aplikasi-aplikasi ini berkomunikasi menggunakan protokol populer seperti **HTTP/HTTPS** (menampilkan halaman web), **SMTP/IMAP** (mengirim dan membaca email), **FTP** (mentransfer berkas), serta **DNS** (menerjemahkan nama domain seperti google.com menjadi alamat IP).

![Alur Interaksi Aplikasi dan Pengguna pada Application Layer|Sumber: Imperva: OSI Model (Application Layer)|https://www.imperva.com/learn/application-security/osi-model/](/assets/internet/osi_l7_application.png)

### 2. Model TCP/IP (4 Lapisan) dan Perbandingannya dengan OSI

**Model OSI (7 Lapisan)** adalah peta teori lengkap untuk mempelajari cara kerja jaringan dan mencari letak gangguan secara bertahap. Sementara itu, **Model TCP/IP (4 Lapisan)** adalah aturan praktis yang dipakai langsung di internet dan komputer kita sehari-hari. Agar lebih ringkas saat diterapkan, Model TCP/IP menyederhanakan 7 lapisan OSI menjadi 4 lapisan utama.

![Perbandingan Model OSI (7 Lapisan) dan Model TCP/IP (4 Lapisan)|Sumber: Corero Network Security: What is the OSI Model|https://www.corero.com/what-is-the-osi-model/](/assets/diagrams/osi_model_vs_tcpip_corero.png)

<div class="tcpip-analogy-card"><div class="tcpip-analogy-head"><span class="tcpip-analogy-kicker">ANALOGI SEDERHANA</span><h4 class="tcpip-analogy-title">Proses Mengirim Paket Belanja Online</h4></div><div class="tcpip-analogy-list"><div class="tcpip-analogy-item"><strong>Application Layer (Isi Barang):</strong> Membuka aplikasi dan memilih barang/halaman web yang diminta.</div><div class="tcpip-analogy-item"><strong>Transport Layer (Kardus &amp; Nomor Resi):</strong> Membungkus data dan memberi nomor resi/port agar data sampai utuh dan tidak tertukar.</div><div class="tcpip-analogy-item"><strong>Internet Layer (Alamat Rumah Tujuan):</strong> Menempelkan alamat IP pengirim dan penerima agar paket diarahkan ke tujuan yang benar.</div><div class="tcpip-analogy-item"><strong>Network Access Layer (Kendaraan &amp; Jalan Raya):</strong> Mengirimkan paket secara fisik lewat kabel jaringan (LAN) atau sinyal Wi-Fi.</div></div></div>

### Mengapa Beberapa Lapisan OSI Digabung dalam Model TCP/IP?

<div class="tcpip-merge-summary-grid"><div class="tcpip-merge-point"><strong>3 Lapisan Teratas OSI Digabung Jadi 1 (Application Layer):</strong> Tugas membuka aplikasi, mengatur sesi login, dan menampilkan format halaman web dikerjakan langsung oleh satu aplikasi (seperti browser).</div><div class="tcpip-merge-point"><strong>2 Lapisan Terbawah OSI Digabung Jadi 1 (Network Access Layer):</strong> Tugas mengubah data menjadi sinyal listrik/Wi-Fi sekaligus mengirimkannya lewat kabel/NIC sudah ditangani sekaligus oleh perangkat keras jaringan.</div></div>

<div class="tcpip-layer-cards-stack"><div class="tcpip-layer-card"><div class="tcpip-layer-card-head"><h4 class="tcpip-layer-title">Lapisan 4: Application Layer</h4><span class="tcpip-status-badge is-merged">GABUNGAN OSI 7, 6, 5</span></div><div class="tcpip-layer-rows"><p class="tcpip-layer-row"><strong>Tugas Utama:</strong> Tempat aplikasi berinteraksi dengan jaringan.</p><p class="tcpip-layer-row"><strong>Contoh Protokol/Perangkat:</strong> HTTP/HTTPS (web), DNS (nama domain), SMTP (email).</p></div></div><div class="tcpip-layer-card"><div class="tcpip-layer-card-head"><h4 class="tcpip-layer-title">Lapisan 3: Transport Layer</h4><span class="tcpip-status-badge is-standalone">SETARA OSI LAYER 4</span></div><div class="tcpip-layer-rows"><p class="tcpip-layer-row"><strong>Tugas Utama:</strong> Memecah data menjadi segment, mengatur Nomor Port, dan menjaga keutuhan pengiriman.</p><p class="tcpip-layer-row"><strong>Contoh Protokol/Perangkat:</strong> TCP (andal/berurutan) dan UDP (cepat).</p></div></div><div class="tcpip-layer-card"><div class="tcpip-layer-card-head"><h4 class="tcpip-layer-title">Lapisan 2: Internet Layer</h4><span class="tcpip-status-badge is-standalone">SETARA OSI LAYER 3</span></div><div class="tcpip-layer-rows"><p class="tcpip-layer-row"><strong>Tugas Utama:</strong> Mengatur pengalamatan IP Address dan menentukan rute terbaik lewat Router.</p><p class="tcpip-layer-row"><strong>Contoh Protokol/Perangkat:</strong> IPv4, IPv6, dan ICMP (<code>ping</code>).</p></div></div><div class="tcpip-layer-card"><div class="tcpip-layer-card-head"><h4 class="tcpip-layer-title">Lapisan 1: Network Access Layer</h4><span class="tcpip-status-badge is-merged">GABUNGAN OSI 2, 1</span></div><div class="tcpip-layer-rows"><p class="tcpip-layer-row"><strong>Tugas Utama:</strong> Mengirim sinyal fisik melalui kabel atau Wi-Fi menggunakan MAC Address.</p><p class="tcpip-layer-row"><strong>Contoh Protokol/Perangkat:</strong> NIC, Switch, kabel UTP, dan Wi-Fi.</p></div></div></div>

> **Cara Mudah Mengingat:** Model OSI memiliki **7 lapisan** sebagai peta teori dan panduan *troubleshooting* bertahap, sedangkan Model TCP/IP menyederhanakannya menjadi **4 lapisan** nyata dengan menggabungkan 3 lapisan teratas menjadi **Application Layer** dan 2 lapisan terbawah menjadi **Network Access Layer**.`
      },
      {
        sectionId: 'sec-1-3',
        title: '3. Enkapsulasi dan dekapsulasi',
        imageSourceLabel: 'LearningComNet: Enkapsulasi & Dekapsulasi Data',
        imageSourceUrl: 'http://learningcomnet.blogspot.com/2016/04/enkapsulasi-dekapsulasi-data.html',
        body: `![Ilustrasi Proses Enkapsulasi dan Dekapsulasi Data Beserta Bentuk PDU](/assets/internet/m1_s3_enkapsulasi_dekapsulasi.jpg)

### Proses Enkapsulasi (Sisi Komputer Pengirim)

Saat kamu mengirim pesan atau membuka situs web, data bergerak turun dari lapisan paling atas menuju kabel/Wi-Fi dengan tahapan berikut:

**Data (Application Layer):** Web browser menyiapkan pesan atau permintaan halaman web asli milikmu. Pada tahap awal ini, pesan murni tersebut dinamakan Data.

**Segment (Transport Layer):** Data yang besar dipotong-potong lalu dibungkus dengan Header L4 (TCP/UDP). Label ini mencatat Nomor Port (agar data tidak salah masuk ke aplikasi lain) dan Nomor Urut (*Sequence Number*) agar potongan data nantinya bisa disusun kembali dengan rapi. Bungkusan ini disebut Segment (pada TCP) atau Datagram (pada UDP).

**Packet (Network Layer):** Segment dimasukkan lagi ke bungkusan baru dan ditempeli Header L3 (IP) yang berisi alamat IP Pengirim (*Source IP*) dan IP Tujuan (*Destination IP*). Ibarat paket ekspedisi, label IP ini adalah alamat kota dan rumah tujuan. Bentuk datanya kini disebut Packet.

**Frame (Data Link Layer):** Packet dibungkus lagi dengan Header L2 di bagian depan (berisi MAC Address, yaitu identitas fisik kartu jaringan pengirim dan penerima lokal) serta Trailer (FCS) di bagian paling belakang sebagai segel untuk mengecek apakah paket rusak di jalan. Bungkusan lengkap ini disebut Frame.

**Bits (Physical Layer):** Kartu jaringan mengubah Frame menjadi deretan kode biner 0 dan 1 (Bits) berupa sinyal listrik (pada kabel UTP), cahaya (pada fiber optik), atau gelombang radio (pada Wi-Fi) untuk dikirimkan ke tujuan.

### Proses Dekapsulasi (Sisi Komputer Penerima)

Saat sinyal tiba di komputer tujuan, proses yang terjadi adalah kebalikannya. Data bergerak naik dari lapisan paling bawah ke atas sambil membuka bungkus header satu per satu:

**Bits ke Frame (Physical & Data Link Layer):** Kartu jaringan menangkap sinyal Bits dan menyusunnya kembali menjadi Frame. Komputer mengecek segel belakang (Trailer FCS) untuk memastikan data tidak rusak di jalan, lalu melepas Header L2 (MAC Address).

**Packet (Network Layer):** Komputer memeriksa Header L3 (IP). Jika alamat IP tujuan memang cocok dengan alamat IP miliknya, bungkus Header L3 dilepas sehingga tersisa Segment.

**Segment ke Data (Transport & Application Layer):** Komputer membaca Header L4 untuk mengurutkan kembali potongan Segment dan mengecek nomor Port aplikasi yang dituju. Setelah bungkus terakhir dilepas, Data utuh diserahkan ke web browser sehingga halaman web tampil di layarmu.`
      },
      {
        sectionId: 'sec-1-4',
        title: '4. TCP: sequence number dan three-way handshake',
        imageSourceLabel: 'Wikimedia Commons: TCP Three-Way Handshake',
        imageSourceUrl: 'https://commons.wikimedia.org/wiki/File:Tcp-handshake.svg',
        body: `Ketika kamu mengunduh dokumen pelajaran atau membuka halaman web, tidak boleh ada satu huruf atau gambar pun yang hilang di tengah jalan. Tugas menjaga keutuhan pengiriman tersebut dijalankan oleh protokol **TCP** (*Transmission Control Protocol*) di lapisan Transport.

TCP bersifat *connection-oriented* (berorientasi sambungan), artinya dua komputer wajib membuka kesepakatan sambungan terlebih dahulu sebelum mengirim isi data.

### 1. Peran Sequence Number dan Acknowledgment Number

Karena ukuran file di jaringan sering kali besar, TCP memecah data menjadi banyak potongan kecil (*segment*). Di jalur internet, potongan-potongan ini bisa tiba tidak berurutan atau bahkan tercecer. Untuk mengatasinya, TCP memakai dua penomoran penting:

**Sequence Number (<code>Seq</code>):** Nomor urut yang ditempelkan pada setiap paket TCP agar komputer penerima tahu urutan penyusunan kembali potongan data (misalnya potongan ke-1, ke-2, ke-3).
**Acknowledgment Number (<code>Ack</code>):** Nomor tanda terima yang dikirim balik oleh penerima untuk memberi tahu pengirim: *"Data sampai nomor sekian sudah saya terima dengan selamat, silakan kirim nomor berikutnya!"* Jika tanda terima (<code>Ack</code>) tidak kunjung datang, pengirim otomatis mengirim ulang bagian yang hilang.

### 2. Mekanisme TCP Three-Way Handshake (Jabat Tangan Tiga Langkah)

Sebelum pengiriman data dimulai, komputer Klien dan Server menyinkronkan nomor urut awal mereka melalui tiga langkah perkenalan yang disebut **Three-Way Handshake**:

![Alur Tiga Langkah TCP Three-Way Handshake Beserta Perubahan Nilai Sequence dan Acknowledgment Number](/assets/internet/m1_s4_tcp_handshake.png)

**Langkah 1: <code>SYN</code> (*Synchronize*):**
Komputer **Client** mengirim paket pembuka dengan penanda bendera **SYN** dan nomor urut awal <code>seq = x</code> (misalnya <code>seq = 100</code>).
<span class="handshake-dialogue">Artinya: *"Halo Server, saya ingin membuka koneksi baru mulai dari nomor urut 100."*</span>

**Langkah 2: <code>SYN-ACK</code> (*Synchronize-Acknowledge*):**
**Server** menerima permintaan tersebut lalu membalas dengan bendera **SYN-ACK**. Server mengonfirmasi nomor klien dengan <code>ack = x + 1</code> (101) sekaligus mengirimkan nomor urut awalnya sendiri <code>seq = y</code> (misalnya <code>seq = 300</code>).
<span class="handshake-dialogue">Artinya: *"Halo Client, permintaanmu saya terima (konfirmasi 101), dan nomor urut saya dimulai dari 300."*</span>

**Langkah 3: <code>ACK</code> (*Acknowledge*):**
**Client** membalas konfirmasi terakhir dengan bendera **ACK**, membawa <code>seq = x + 1</code> (101) dan <code>ack = y + 1</code> (301).
<span class="handshake-dialogue">Setelah langkah ketiga ini selesai, sambungan resmi berstatus **ESTABLISHED** (terhubung) dan barulah data mulai dikirimkan!</span>

<div class="module-table-wrapper">
  <table class="module-table">
    <thead>
      <tr>
        <th>Tahap</th>
        <th>Arah Paket</th>
        <th>Bendera (Flag)</th>
        <th>Contoh Nilai Seq & Ack</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Langkah 1</td>
        <td>Client ke Server</td>
        <td><code>SYN</code></td>
        <td><code>Seq = 100</code></td>
      </tr>
      <tr>
        <td>Langkah 2</td>
        <td>Server ke Client</td>
        <td><code>SYN-ACK</code></td>
        <td><code>Seq = 300, Ack = 101</code></td>
      </tr>
      <tr>
        <td>Langkah 3</td>
        <td>Client ke Server</td>
        <td><code>ACK</code></td>
        <td><code>Seq = 101, Ack = 301</code> (Koneksi Terbuka)</td>
      </tr>
    </tbody>
  </table>
</div>

> **Poin Penting:** Nilai <code>Ack</code> pada jabat tangan selalu bertambah **+1** dari nilai <code>Seq</code> lawan bicaranya sebagai tanda bahwa satu langkah sinkronisasi telah diterima dengan benar.`
      }
    ],
    lapsCaseStudy: {
      title: 'Analisis Aliran Paket TCP Handshake dan Web HTTP',
      scenario: 'Seorang pengguna di jaringan lokal melaporkan bahwa peramban webnya membutuhkan waktu lama sebelum memuat halaman beranda server internal (192.168.1.5). Administrator jaringan berhasil menangkap rekaman lalu lintas paket komunikasi antara komputer pengguna (192.168.1.10) dan server tersebut. Sebagai analis jaringan, periksa rekaman paket pada Simulator Wireshark di panel kanan untuk memastikan apakah jalur koneksi TCP berhasil dibangun dengan sah sebelum pertukaran data web berlangsung, lalu temukan bukti kode konfirmasi dari server.',
      packets: [
        {
          no: 1,
          time: '0.000000',
          source: '192.168.1.10',
          destination: '192.168.1.5',
          protocol: 'TCP',
          length: 74,
          info: 'Port 41902 ke 80 [SYN] Seq=0 Win=64240 Len=0 MSS=1460',
          details: [
            'Frame 1: 74 bytes on wire (592 bits), 74 bytes captured (592 bits)',
            'Ethernet II, Src: 08:00:27:95:8c:5e, Dst: 08:00:27:11:b5:44',
            'Internet Protocol Version 4, Src: 192.168.1.10, Dst: 192.168.1.5',
            'Transmission Control Protocol, Src Port: 41902, Dst Port: 80, Seq: 0, Len: 0',
            '  Flags: 0x002 (SYN)'
          ],
          payload: null
        },
        {
          no: 2,
          time: '0.000628',
          source: '192.168.1.5',
          destination: '192.168.1.10',
          protocol: 'TCP',
          length: 74,
          info: 'Port 80 ke 41902 [SYN, ACK] Seq=0 Ack=1 Win=28960 Len=0 MSS=1460',
          details: [
            'Frame 2: 74 bytes on wire (592 bits), 74 bytes captured (592 bits)',
            'Ethernet II, Src: 08:00:27:11:b5:44, Dst: 08:00:27:95:8c:5e',
            'Internet Protocol Version 4, Src: 192.168.1.5, Dst: 192.168.1.10',
            'Transmission Control Protocol, Src Port: 80, Dst Port: 41902, Seq: 0, Ack: 1, Len: 0',
            '  Flags: 0x012 (SYN, ACK)'
          ],
          payload: null
        },
        {
          no: 3,
          time: '0.000696',
          source: '192.168.1.10',
          destination: '192.168.1.5',
          protocol: 'TCP',
          length: 66,
          info: 'Port 41902 ke 80 [ACK] Seq=1 Ack=1 Win=64240 Len=0',
          details: [
            'Frame 3: 66 bytes on wire (528 bits), 66 bytes captured (528 bits)',
            'Ethernet II, Src: 08:00:27:95:8c:5e, Dst: 08:00:27:11:b5:44',
            'Internet Protocol Version 4, Src: 192.168.1.10, Dst: 192.168.1.5',
            'Transmission Control Protocol, Src Port: 41902, Dst Port: 80, Seq: 1, Ack: 1, Len: 0',
            '  Flags: 0x010 (ACK)'
          ],
          payload: null
        },
        {
          no: 4,
          time: '0.000803',
          source: '192.168.1.10',
          destination: '192.168.1.5',
          protocol: 'HTTP',
          length: 417,
          info: 'GET /index.html HTTP/1.1 (Host: 192.168.1.5)',
          details: [
            'Frame 4: 417 bytes on wire (3336 bits), 417 bytes captured (3336 bits)',
            'Ethernet II, Src: 08:00:27:95:8c:5e, Dst: 08:00:27:11:b5:44',
            'Internet Protocol Version 4, Src: 192.168.1.10, Dst: 192.168.1.5',
            'Transmission Control Protocol, Src Port: 41902, Dst Port: 80, Seq: 1, Ack: 1',
            'Hypertext Transfer Protocol: GET /index.html HTTP/1.1',
            '  Host: 192.168.1.5',
            '  User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
          ],
          payload: 'GET /index.html HTTP/1.1\r\nHost: 192.168.1.5\r\nUser-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64)\r\nAccept: text/html\r\n\r\n'
        },
        {
          no: 5,
          time: '0.001250',
          source: '192.168.1.5',
          destination: '192.168.1.10',
          protocol: 'HTTP',
          length: 215,
          info: 'HTTP/1.0 200 OK (text/html)',
          details: [
            'Frame 5: 215 bytes on wire (1720 bits), 215 bytes captured (1720 bits)',
            'Ethernet II, Src: 08:00:27:11:b5:44, Dst: 08:00:27:95:8c:5e',
            'Internet Protocol Version 4, Src: 192.168.1.5, Dst: 192.168.1.10',
            'Transmission Control Protocol, Src Port: 80, Dst Port: 41902',
            'Hypertext Transfer Protocol: HTTP/1.0 200 OK',
            '  Content-Type: text/html',
            '  Content-Length: 128'
          ],
          payload: 'HTTP/1.0 200 OK\r\nServer: SimpleHTTP/0.6 Python/3.8\r\nContent-Type: text/html\r\nContent-Length: 128\r\n\r\n'
        },
        {
          no: 6,
          time: '0.001380',
          source: '192.168.1.5',
          destination: '192.168.1.10',
          protocol: 'HTTP',
          length: 320,
          info: 'HTTP/1.0 200 OK [Isi Berkas Data HTML]',
          details: [
            'Frame 6: 320 bytes on wire (2560 bits), 320 bytes captured (2560 bits)',
            'Ethernet II, Src: 08:00:27:11:b5:44, Dst: 08:00:27:95:8c:5e',
            'Internet Protocol Version 4, Src: 192.168.1.5, Dst: 192.168.1.10',
            'Transmission Control Protocol, Src Port: 80, Dst Port: 41902',
            'Line-based text data: text/html (3 lines)'
          ],
          payload: '<h1>Halaman Beranda Server Internal</h1>\r\n<p>Koneksi TCP berhasil terbentuk!</p>\r\n<p>Here is your flag: ctfa{paket_tcp_andal}</p>'
        }
      ],
      steps: [
        {
          stepNumber: 1,
          phase: 'Memahami Masalah (Understanding the Problem)',
          question: 'Untuk memahami apa yang sedang terjadi pada kasus di atas, amati keseluruhan alur komunikasi pada tabel paket di sebelah kanan. Layanan atau protokol lapisan Transport 3 huruf apakah yang digunakan Client (192.168.1.10) untuk membangun jalur komunikasi andal sebelum meminta halaman web dari Server (192.168.1.5)?',
          answer: 'TCP',
          accept: ['tcp'],
          hint: 'Petunjuk Analisis: Perhatikan kolom Protocol pada tiga baris awal saat flag [SYN] dan [ACK] dipertukarkan antara 192.168.1.10 dan 192.168.1.5 pada Simulator Wireshark di panel kanan.',
          reasoningPrompt: 'Berdasarkan pengamatanmu pada tabel paket, ceritakan apa yang sebenarnya terjadi pada kasus komunikasi jaringan antara Client (192.168.1.10) dan Server (192.168.1.5) dari awal hingga halaman web dimuat!',
          minReasoningLength: 20,
          feedback: 'Tepat sekali! Protokol TCP bertugas mengawali koneksi dengan Three-Way Handshake agar komunikasi data web di atasnya dapat berjalan dengan andal dan utuh.'
        },
        {
          stepNumber: 2,
          phase: 'Merencanakan Pemecahan (Devising a Plan)',
          question: 'Untuk memastikan tahapan Three-Way Handshake berjalan sinkron sebelum pertukaran data web, periksa paket pembuka koneksi ([SYN]) pertama dari Client dan paket balasan ([SYN, ACK]) dari Server pada panel kanan. Berdasarkan aturan konfirmasi nomor urut TCP yang telah dipelajari, berapakah nilai Ack yang dikirimkan Server pada paket [SYN, ACK] tersebut?',
          answer: '1',
          accept: ['1', 'ack=1', 'ack = 1'],
          hint: 'Petunjuk Analisis: Klik baris berstatus [SYN] dari Client pada Simulator Wireshark di panel kanan untuk melihat nilai Seq awalnya, lalu periksa nilai Ack pada baris balasannya ([SYN, ACK]) dari Server.',
          reasoningPrompt: 'Jelaskan bagaimana hubungan antara nilai Seq pada paket [SYN] dan nilai Ack pada paket [SYN, ACK] membuktikan bahwa jalur koneksi sudah siap digunakan!',
          minReasoningLength: 20,
          feedback: 'Sangat tepat! Ack = 0 + 1 = 1, menandakan Server telah menerima paket SYN dan siap menerima paket data berikutnya.'
        },
        {
          stepNumber: 3,
          phase: 'Melaksanakan Rencana (Carrying Out the Plan)',
          question: 'Setelah koneksi terjalin (ESTABLISHED), telusuri baris paket berikutnya di panel kanan hingga kamu menemukan permintaan pengambilan halaman (GET /index.html) dan balasannya (200 OK). Protokol lapisan Aplikasi 4 huruf apakah yang tercatat pada kolom Protocol saat proses transfer berkas halaman web tersebut berlangsung?',
          answer: 'HTTP',
          accept: ['http'],
          hint: 'Petunjuk Analisis: Periksa kolom Protocol pada baris yang menampilkan aktivitas GET /index.html dan balasan 200 OK pada Simulator Wireshark di panel kanan.',
          reasoningPrompt: 'Bagaimana cara kamu membedakan baris paket permintaan dokumen milik Client dan baris paket balasan halaman web milik Server pada tabel tangkapan tersebut?',
          minReasoningLength: 20,
          feedback: 'Benar! Protokol HTTP digunakan pada Paket No. 4 sampai No. 6 untuk meminta dan mengirimkan berkas halaman web index.html.'
        },
        {
          stepNumber: 4,
          phase: 'Meninjau Kembali (Looking Back)',
          question: 'Tinjau kembali hasil penelusuranmu dengan memeriksa isi muatan data pada panel Packet Bytes di sebelah kanan dari paket balasan web terakhir milik Server (192.168.1.5). Verifikasi bahwa dokumen HTML diterima utuh, lalu tuliskan kode bukti (ctfa{...}) yang tercantum di dalamnya!',
          answer: 'ctfa{paket_tcp_andal}',
          accept: ['ctfa{paket_tcp_andal}', 'paket_tcp_andal'],
          hint: 'Petunjuk Analisis: Klik baris paket balasan terakhir HTTP 200 OK dari Server 192.168.1.5 pada Simulator Wireshark di panel kanan, lalu baca teks HTML pada panel Packet Bytes di bagian paling bawah.',
          reasoningPrompt: 'Tuliskan kesimpulan akhir investigasimu dalam 2 kalimat yang menghubungkan keabsahan Three-Way Handshake dengan keberhasilan penerimaan data HTML pada kasus ini!',
          minReasoningLength: 20,
          feedback: 'Luar biasa! Kamu berhasil menganalisis seluruh aliran paket TCP/HTTP secara berurutan dan menemukan Flag ctfa{paket_tcp_andal}!'
        }
      ]
    },
    quiz: [
      {
        id: 1,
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
        id: 2,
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
        id: 3,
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
        id: 4,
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
        id: 5,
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
        id: 6,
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
        id: 7,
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
        id: 8,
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
        id: 9,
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
        id: 10,
        question: 'Apabila Client memulai Three-Way Handshake dengan mengirim paket SYN bernilai Seq = 400, maka nilai konfirmasi (Ack) yang dikirim balik oleh Server pada paket SYN-ACK adalah...',
        options: [
          'Ack = 400',
          'Ack = 401',
          'Ack = 399',
          'Ack = 800'
        ],
        correctIndex: 1,
        explanation: 'Pada TCP Three-Way Handshake, penerima menambahkan +1 pada Sequence Number pengirim (400 + 1 = 401) sebagai bukti sinkronisasi diterima.'
      }
    ]
  },
  {
    id: 2,
    slug: 'modul-2',
    category: 'networking',
    sortOrder: 2,
    title: 'Internet Protocol (IP)',
    subtitle: 'Mempelajari struktur IP header, pembagian Network ID dan Host ID pada alamat IPv4, klasifikasi kelas alamat IP beserta rentangnya, serta perbedaan IP privat dan IP global.',
    estimatedMinutes: 45,
    sectionsSummary: [
      '1. IP header',
      '2. Alamat IP: Network ID dan Host ID',
      '3. Kelas alamat IP dan rentangnya',
      '4. IP privat dan IP global'
    ],
    objectives: [
      'Mengidentifikasi komponen penting di dalam struktur IPv4 Header beserta fungsinya dalam pengiriman paket.',
      'Membedakan bagian Network ID dan Host ID pada suatu alamat IPv4 menggunakan Subnet Mask.',
      'Mengklasifikasikan kelas alamat IPv4 (Kelas A, B, C, D, dan E) berdasarkan rentang nilai oktet pertamanya.',
      'Menjelaskan perbedaan penggunaan alamat IP Privat di jaringan lokal dengan IP Global (Publik) di jaringan internet.'
    ],
    content: [
      {
        sectionId: 'sec-2-1',
        title: '1. IP header',
        imageSourceLabel: 'Wikimedia Commons: IPv4 Packet Header',
        imageSourceUrl: 'https://commons.wikimedia.org/wiki/File:IPv4_Packet-en.svg',
        body: `Ketika paket data dikirimkan melintasi jaringan menggunakan Internet Protocol (IP), data tersebut tidak bisa berjalan sendirian. Di bagian paling depan setiap paket IP ditempelkan sebuah "stiker resi pengiriman" berukuran minimal 20 byte yang disebut IP Header.

Router-router di sepanjang jalur internet (yang bertugas seperti petugas sortir paket) tidak pernah membuka atau membaca isi pesan pribadimu. Router hanya membaca IP Header ini untuk memutuskan ke jalur mana paketmu harus diteruskan agar sampai ke tujuan.

![Struktur Lengkap IPv4 Header Berukuran Dasar 20 Byte / Baris 32-Bit|Sumber: Wikimedia Commons: IPv4 Packet Header|https://commons.wikimedia.org/wiki/File:IPv4_Packet-en.svg](/assets/internet/m2_s1_ipv4_header.png)

### Bagian-Bagian Penting di Dalam IPv4 Header

Mari kita kenali fungsi setiap kolom (field) utama yang ada pada gambar IPv4 Header di atas:

<div class="header-fields-grid">
<div class="header-field-card"><div class="header-field-top"><strong class="header-field-name">Version</strong><span class="header-field-badge">4 bit</span></div><p class="header-field-desc">Menunjukkan versi protokol IP yang dipakai. Untuk jaringan IPv4 nilainya selalu angka 4 (sedangkan untuk IPv6 bernilai 6).</p></div>
<div class="header-field-card"><div class="header-field-top"><strong class="header-field-name">IHL (Header Length)</strong><span class="header-field-badge">4 bit</span></div><p class="header-field-desc">Mencatat ukuran panjang IP Header itu sendiri. Ukuran standarnya adalah 20 byte jika tidak ada opsi informasi tambahan.</p></div>
<div class="header-field-card"><div class="header-field-top"><strong class="header-field-name">Type of Service (TOS)</strong><span class="header-field-badge">8 bit</span></div><p class="header-field-desc">Penanda prioritas layanan paket (ibarat stiker Reguler vs Kilat). Memberi tahu router untuk mendahulukan paket sensitif seperti VoIP.</p></div>
<div class="header-field-card"><div class="header-field-top"><strong class="header-field-name">Total Length</strong><span class="header-field-badge">16 bit</span></div><p class="header-field-desc">Ukuran total keseluruhan satu paket IP (gabungan panjang IP Header ditambah isi data), dengan batas maksimal hingga 65.535 byte.</p></div>
<div class="header-field-card is-full-span"><div class="header-field-top"><strong class="header-field-name">Fragmentasi (ID, Flags, Offset)</strong><span class="header-field-badge">32 bit</span></div><p class="header-field-desc">Tiga kolom yang bekerja sama memberi nomor pecahan saat paket berukuran terlalu besar dipecah (fragmentasi) agar bisa disatukan kembali di tujuan.</p></div>
<div class="header-field-card"><div class="header-field-top"><strong class="header-field-name">Time to Live (TTL)</strong><span class="header-field-badge">8 bit</span></div><p class="header-field-desc">Jatah kuota lompatan paket di jaringan. Nilai TTL dikurangi 1 tiap melewati router; jika habis (0), paket otomatis dibuang agar tidak berputar selamanya.</p></div>
<div class="header-field-card"><div class="header-field-top"><strong class="header-field-name">Protocol &amp; Header Checksum</strong><span class="header-field-badge">8 + 16 bit</span></div><p class="header-field-desc">Menentukan protokol lapisan Transport yang dibawa (1 = ICMP, 6 = TCP, 17 = UDP) serta kode periksa hitung untuk mendeteksi kerusakan IP Header di perjalanan.</p></div>
<div class="header-field-card is-key-field"><div class="header-field-top"><div class="header-field-title-group"><strong class="header-field-name">Source Address</strong><span class="header-field-key-tag">PENTING UNTUK INVESTIGASI</span></div><span class="header-field-badge">32 bit</span></div><p class="header-field-desc">Alamat IP perangkat pengirim paket. Kunci utama analisis forensik dan CTF untuk melacak dari mana asal mula transmisi data.</p></div>
<div class="header-field-card is-key-field"><div class="header-field-top"><div class="header-field-title-group"><strong class="header-field-name">Destination Address</strong><span class="header-field-key-tag">PENTING UNTUK INVESTIGASI</span></div><span class="header-field-badge">32 bit</span></div><p class="header-field-desc">Alamat IP perangkat tujuan paket. Kolom inilah yang selalu dilihat pertama kali oleh router untuk mengarahkan rute menuju komputer penerima.</p></div>
</div>`
      },
      {
        sectionId: 'sec-2-2',
        title: '2. Alamat IP: Network ID dan Host ID',
        imageSourceLabel: 'Wikimedia Commons: IPv4 Dotted-Decimal & Subnetting Concept',
        imageSourceUrl: 'https://commons.wikimedia.org/wiki/File:Ipv4_address.svg',
        body: `Setiap perangkat yang tersambung ke jaringan TCP/IP wajib memiliki alamat pengenal unik yang disebut **IP Address**. Pada **IPv4**, alamat ini panjangnya **32 bit** (32 deret angka biner <code>0</code> atau <code>1</code>) yang dibagi menjadi **4 bagian (oktet)**.

Karena manusia sulit menghafal deretan biner <code>10101100.00010000.11111110.00000001</code>, tiap oktet (8 bit) diterjemahkan ke angka desimal antara 0 sampai 255 dan dipisahkan tanda titik (*dotted-decimal notation*), contohnya <code>172.16.254.1</code> atau <code>192.168.10.5</code>.

![Struktur Alamat IPv4 32-Bit yang Dibagi Menjadi 4 Oktet Masing-Masing 8 Bit](/assets/internet/m2_s2_ipv4_octets.png)

### Dua Bagian Alamat IP: Network ID dan Host ID

Sama seperti alamat rumah *"Perumahan Harmoni, Nomor 15"*, setiap alamat IP selalu terbagi menjadi dua identitas penting:

1. **Network ID (Identitas Jaringan):** Menunjukkan nama kelompok jaringan atau jalan tempat perangkat berada. Semua komputer yang ingin berkomunikasi langsung di satu jaringan lokal (LAN) yang sama wajib memiliki Network ID yang sama persis.
2. **Host ID (Identitas Perangkat):** Menunjukkan nomor unik tiap perangkat (PC, laptop, printer, HP) di dalam jaringan tersebut. Dalam satu jaringan yang sama, Host ID tidak boleh ada yang kembar agar tidak terjadi bentrok alamat (*IP Conflict*).

![Konsep Pembagian Bit Alamat IP Menjadi Network ID dan Host ID](/assets/internet/m2_s2_ipv4_network_host.png)

### Peran Subnet Mask sebagai Penanda Batas

Bagaimana komputer tahu bagian mana yang merupakan *Network ID* dan bagian mana yang *Host ID*? Jawabannya adalah melalui **Subnet Mask**! Angka **255** (biner **11111111**) pada Subnet Mask mengunci bagian **Network ID**, sedangkan angka **0** (biner **00000000**) menandai bagian **Host ID**.

Perhatikan contoh analisis pada alamat IP <code>192.168.10.25</code> dengan Subnet Mask <code>255.255.255.0</code> (sering ditulis singkat **/24**):

<div class="module-table-wrapper">
  <table class="module-table subnet-example-table">
    <thead>
      <tr>
        <th>Komponen</th>
        <th class="col-net-octet">Oktet 1</th>
        <th class="col-net-octet">Oktet 2</th>
        <th class="col-net-octet">Oktet 3</th>
        <th class="col-host-octet">Oktet 4</th>
        <th>Keterangan</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Alamat IP</strong></td>
        <td class="col-net-octet">192</td>
        <td class="col-net-octet">168</td>
        <td class="col-net-octet">10</td>
        <td class="col-host-octet">25</td>
        <td><code>192.168.10.25</code></td>
      </tr>
      <tr>
        <td><strong>Subnet Mask</strong></td>
        <td class="col-net-octet">255</td>
        <td class="col-net-octet">255</td>
        <td class="col-net-octet">255</td>
        <td class="col-host-octet">0</td>
        <td>Tiga oktet pertama = Network, oktet ke-4 = Host</td>
      </tr>
      <tr>
        <td><strong>Pembagian</strong></td>
        <td colspan="3" class="col-net-octet"><strong>Network ID = 192.168.10</strong> (Alamat Jaringan: <code>192.168.10.0</code>)</td>
        <td class="col-host-octet"><strong>Host ID = 25</strong></td>
        <td>PC bernomor <strong>25</strong> di jaringan <code>192.168.10.0</code></td>
      </tr>
    </tbody>
  </table>
</div>

### Aturan Penting pada Host ID

Di dalam satu jaringan (contoh <code>192.168.10.0/24</code>), pembagian alamat pada bagian **Host ID** mengikuti tiga aturan berikut:

<div class="host-rules-cards">
  <div class="host-rule-card is-network">
    <div class="host-rule-left"><code class="host-rule-ip-badge badge-net-id">192.168.10.0</code></div>
    <div class="host-rule-right"><strong>Alamat Network:</strong> Seluruh bit host bernilai <strong>0</strong>. Dipakai sebagai identitas jaringan dan tidak boleh dipasang ke perangkat.</div>
  </div>
  <div class="host-rule-card is-valid">
    <div class="host-rule-left"><code class="host-rule-ip-badge badge-valid-range">192.168.10.1 s/d 192.168.10.254</code></div>
    <div class="host-rule-right"><strong>Rentang Host Valid:</strong> Sebanyak <strong>254</strong> alamat aktif (2<sup>8</sup> - 2) yang boleh dipasang ke komputer/HP pengguna.</div>
  </div>
  <div class="host-rule-card is-broadcast">
    <div class="host-rule-left"><code class="host-rule-ip-badge badge-host-id">192.168.10.255</code></div>
    <div class="host-rule-right"><strong>Alamat Broadcast:</strong> Seluruh bit host bernilai <strong>1</strong> (desimal <strong>255</strong>). Dipakai untuk mengirim pesan siaran ke semua perangkat dalam satu LAN.</div>
  </div>
</div>`
      },
      {
        sectionId: 'sec-2-3',
        title: '3. Kelas alamat IP dan rentangnya',
        imageSourceLabel: 'Wikimedia Commons: IPv4 Address Classes',
        imageSourceUrl: 'https://commons.wikimedia.org/wiki/File:IPv4_classes-en.svg',
        body: `Agar pembagian alamat IPv4 sesuai dengan ukuran organisasi (mulai dari perusahaan raksasa dengan jutaan komputer hingga laboratorium sekolah yang hanya berisi puluhan komputer), sistem pengalamatan IPv4 dibagi menjadi 5 kelas, yaitu **Kelas A, Kelas B, Kelas C, Kelas D, dan Kelas E**.

Perbedaan mendasar pada Kelas A, B, dan C terletak pada berapa banyak bit yang dialokasikan untuk Network ID dan Host ID:

![Perbandingan Pembagian Bit Network Identifier dan Host Identifier pada Kelas Alamat IPv4 Class A, B, dan C](/assets/internet/m2_s3_ipv4_classes.png)

### Penjelasan Lima Kelas Alamat IPv4

1. **Kelas A (Skala Sangat Besar):**
   Bit biner paling kiri selalu dimulai dengan angka <code>0</code>.
   Hanya 1 oktet pertama menjadi *Network ID* dan 3 oktet sisanya (24 bit) menjadi *Host ID* (<code>N.H.H.H</code>).
   Satu jaringan Kelas A mampu menampung hingga 16.777.214 perangkat host.
   *Catatan:* Angka <code>0.x.x.x</code> dicadangkan untuk rute default, dan angka <code>127.x.x.x</code> (contoh <code>127.0.0.1</code>) dicadangkan khusus sebagai alamat **Loopback** (*localhost*) untuk menguji kartu jaringan komputer sendiri.

2. **Kelas B (Skala Menengah / Kampus & Perusahaan Besar):**
   Bit biner paling kiri dimulai dengan <code>10</code>.
   2 oktet pertama menjadi *Network ID* dan 2 oktet terakhir (16 bit) menjadi *Host ID* (<code>N.N.H.H</code>).
   Satu jaringan Kelas B dapat menampung hingga 65.534 perangkat host.

3. **Kelas C (Skala Kecil / Sekolah, Kantor, & Rumah):**
   Bit biner paling kiri dimulai dengan <code>110</code>.
   3 oktet pertama menjadi *Network ID* dan hanya 1 oktet terakhir (8 bit) menjadi *Host ID* (<code>N.N.N.H</code>).
   Satu jaringan Kelas C menampung maksimal 254 perangkat host, yang paling sering kamu jumpai di laboratorium sekolah maupun Wi-Fi rumah.

4. **Kelas D (Khusus Multicast):**
   Bit awal <code>1110</code>. Dipakai untuk siaran ke sekelompok perangkat sekaligus (*Multicast*, misalnya konferensi streaming).

5. **Kelas E (Khusus Eksperimen & Riset):**
   Bit awal <code>1111</code>. Dicadangkan oleh lembaga standar internasional untuk penelitian dan eksperimen masa depan.

### Tabel Lengkap Rentang Kelas Alamat IPv4

Cara tercepat mengenali kelas sebuah alamat IP adalah cukup melihat angka oktet pertamanya (angka paling depan sebelum titik pertama):

<div class="module-table-wrapper">
  <table class="module-table ipv4-classes-table">
    <thead>
      <tr>
        <th style="width: 16%;">Kelas</th>
        <th style="width: 25%;">Rentang Oktet 1</th>
        <th style="width: 21%;">Default Mask</th>
        <th style="width: 18%;">Pola Net.Host</th>
        <th style="width: 20%;">Kapasitas Host</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Kelas A</strong></td>
        <td><code>1 sampai 126</code> <small class="text-muted d-block">(127=Loopback)</small></td>
        <td><code>255.0.0.0</code> (<code>/8</code>)</td>
        <td><code>N.H.H.H</code></td>
        <td>16.777.214</td>
      </tr>
      <tr>
        <td><strong>Kelas B</strong></td>
        <td><code>128 sampai 191</code></td>
        <td><code>255.255.0.0</code> (<code>/16</code>)</td>
        <td><code>N.N.H.H</code></td>
        <td>65.534</td>
      </tr>
      <tr>
        <td><strong>Kelas C</strong></td>
        <td><code>192 sampai 223</code></td>
        <td><code>255.255.255.0</code> (<code>/24</code>)</td>
        <td><code>N.N.N.H</code></td>
        <td>254</td>
      </tr>
      <tr>
        <td><strong>Kelas D</strong></td>
        <td><code>224 sampai 239</code></td>
        <td><em>Tidak ada</em></td>
        <td><em>Multicast</em></td>
        <td>Tidak ada</td>
      </tr>
      <tr>
        <td><strong>Kelas E</strong></td>
        <td><code>240 sampai 255</code></td>
        <td><em>Tidak ada</em></td>
        <td><em>Riset</em></td>
        <td>Tidak ada</td>
      </tr>
    </tbody>
  </table>
</div>

> **Tips Cepat:** Melihat IP <code>10.20.30.1</code>? Oktet pertamanya <code>10</code> (antara 1 sampai 126) → pasti Kelas A! Melihat IP <code>172.16.5.2</code>? Oktet pertamanya <code>172</code> (antara 128 sampai 191) → pasti Kelas B! Melihat IP <code>192.168.1.10</code>? Oktet pertamanya <code>192</code> (antara 192 sampai 223) → pasti Kelas C!`
      },
      {
        sectionId: 'sec-2-4',
        title: '4. IP privat dan IP global',
        imageSourceLabel: 'Wikimedia Commons: Network Address Translation (NAT)',
        imageSourceUrl: 'https://commons.wikimedia.org/wiki/File:NAT_Concept-en.svg',
        body: `Pernahkah kamu bertanya-tanya: total alamat IPv4 di dunia hanya sekitar 4,3 miliar (2³²), padahal jumlah penduduk bumi beserta perangkat di dunia jauh melebihi angka tersebut. Mengapa alamat IPv4 tidak langsung habis total?

Rahasia utamanya adalah pemisahan alamat IP menjadi dua jenis ruang penggunaan: **IP Privat** (*Private IP*) dan **IP Global / Publik** (*Public/Global IP*).

### 1. Apa Itu IP Privat?

**IP Privat** adalah alamat IP yang disediakan untuk digunakan di dalam jaringan lokal tertutup (LAN), seperti di laboratorium komputer sekolah, Wi-Fi rumah, atau jaringan internal kantor.

IP Privat boleh dipakai berulang-ulang oleh jutaan sekolah dan rumah yang berbeda di seluruh dunia tanpa saling bentrok (Lab SMK A boleh memakai <code>192.168.1.10</code>, rumahmu juga boleh memakai <code>192.168.1.10</code>).
Namun, IP Privat tidak dikenal dan tidak bisa melintas langsung di jaringan internet luar.

Berdasarkan standar internasional **RFC 1918**, berikut adalah 3 rentang resmi IP Privat dari Kelas A, B, dan C:

<div class="module-table-wrapper">
  <table class="module-table">
    <thead>
      <tr>
        <th>Kelas</th>
        <th>Rentang Alamat IP Privat (RFC 1918)</th>
        <th>Notasi CIDR</th>
        <th>Contoh Penggunaan Umum</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Kelas A Privat</strong></td>
        <td><code>10.0.0.0</code> s/d <code>10.255.255.255</code></td>
        <td><code>10.0.0.0/8</code></td>
        <td>Jaringan internal perusahaan besar / ISP</td>
      </tr>
      <tr>
        <td><strong>Kelas B Privat</strong></td>
        <td><code>172.16.0.0</code> s/d <code>172.31.255.255</code></td>
        <td><code>172.16.0.0/12</code></td>
        <td>Jaringan kampus, gedung bertingkat, rumah sakit</td>
      </tr>
      <tr>
        <td><strong>Kelas C Privat</strong></td>
        <td><code>192.168.0.0</code> s/d <code>192.168.255.255</code></td>
        <td><code>192.168.0.0/16</code></td>
        <td>Wi-Fi rumah, kafe, dan laboratorium sekolah</td>
      </tr>
    </tbody>
  </table>
</div>

### 2. Apa Itu IP Global (IP Publik)?

**IP Global** (sering disebut **IP Publik**) adalah alamat IP resmi yang unik di seluruh dunia dan dapat dikenali serta diakses langsung melalui jaringan internet.

Tidak boleh ada dua server atau router di dunia yang memakai IP Global yang sama pada waktu bersamaan.
Pembagiannya diatur secara resmi oleh badan pengelola alamat internet dunia (IANA dan APNIC / IDNIC di Indonesia) serta disewakan melalui penyedia layanan internet (ISP).
Contoh IP Global terkenal: <code>8.8.8.8</code> (server DNS Google), <code>1.1.1.1</code> (server Cloudflare).

### 3. Bagaimana Komputer Ber-IP Privat Bisa Internetan? (Peran NAT)

Jika komputer di sekolah memakai IP Privat, bagaimana caranya komputer tersebut tetap bisa membuka web di internet? Jawabannya adalah berkat fitur **NAT** (*Network Address Translation*) pada Router!

![Ilustrasi Translasi Alamat IP Privat di Jaringan Lokal Menjadi IP Global oleh Router NAT](/assets/internet/m2_s4_private_global_nat.png)

Perhatikan cara kerja gambar di atas secara sederhana:
1. Komputer Host di dalam jaringan lokal memiliki IP Privat <code>10.0.0.1</code> dan ingin membuka Server di internet yang ber-IP Global <code>200.100.10.1</code>.
2. Saat paket melewati Router + NAT, router mengganti *Source IP* paket dari IP Privat <code>10.0.0.1</code> menjadi IP Global milik router (<code>150.150.0.1</code>) sebelum dikirim ke internet.
3. Ketika Server <code>200.100.10.1</code> membalas ke <code>150.150.0.1</code>, Router NAT melihat tabel catatannya lalu menerjemahkan kembali *Destination IP* menjadi <code>10.0.0.1</code> agar balasan sampai tepat ke komputer Host di dalam LAN!

> **Analogi Mudah:** IP Privat ibarat **nomor ekstensi telepon kamar hotel** (kamar 101, 102, di mana setiap hotel punya nomor kamar yang sama), sedangkan IP Global ibarat **nomor telepon resmi resepsionis hotel** yang terdaftar di buku telepon nasional. Semua panggilan keluar dan masuk ke jaringan luar dijembatani oleh resepsionis (**Router NAT**).`
      }
    ],
    lapsCaseStudy: {
      title: 'Analisis Header IPv4 dan Alamat IP Jaringan',
      worksheetTitle: 'Latihan Praktik Modul 2: Internet Protocol (IPv4)',
      scenario: 'Sistem pemantau jaringan sekolah mencatat adanya pengiriman berkas konfigurasi (config.html) di dalam jaringan internal. Administrator perlu memastikan apa yang sebenarnya terjadi pada lalu lintas tersebut, apakah berasal dari segmen jaringan lokal yang sah, serta kelas pengalamatan apa yang digunakan. Gunakan Simulator Wireshark di panel kanan untuk membedah rincian lapisan Internet Protocol Version 4 pada tangkapan paket tersebut.',
      packets: [
        {
          no: 1,
          time: '0.000000',
          source: '10.0.5.10',
          destination: '10.0.5.20',
          protocol: 'TCP',
          length: 74,
          info: '[SYN] Seq=0 Win=64240 Len=0',
          details: [
            'Frame 1: 74 bytes on wire (592 bits), 74 bytes captured (592 bits)',
            'Ethernet II, Src: 08:00:27:aa:bb:11, Dst: 08:00:27:cc:dd:22',
            'Internet Protocol Version 4, Src: 10.0.5.10, Dst: 10.0.5.20 (TTL: 64, Proto: TCP)',
            '  Source Address (IP Pengirim)      : 10.0.5.10',
            '  Destination Address (IP Penerima) : 10.0.5.20',
            'Transmission Control Protocol, Src Port: 52140, Dst Port: 80, Seq: 0 [SYN]'
          ],
          payload: null
        },
        {
          no: 2,
          time: '0.000450',
          source: '10.0.5.20',
          destination: '10.0.5.10',
          protocol: 'TCP',
          length: 74,
          info: '[SYN, ACK] Seq=0 Ack=1 Win=28960 Len=0',
          details: [
            'Frame 2: 74 bytes on wire (592 bits), 74 bytes captured (592 bits)',
            'Ethernet II, Src: 08:00:27:cc:dd:22, Dst: 08:00:27:aa:bb:11',
            'Internet Protocol Version 4, Src: 10.0.5.20, Dst: 10.0.5.10 (TTL: 64, Proto: TCP)',
            '  Source Address (IP Pengirim)      : 10.0.5.20',
            '  Destination Address (IP Penerima) : 10.0.5.10',
            'Transmission Control Protocol, Src Port: 80, Dst Port: 52140, Seq: 0, Ack: 1 [SYN, ACK]'
          ],
          payload: null
        },
        {
          no: 3,
          time: '0.000680',
          source: '10.0.5.10',
          destination: '10.0.5.20',
          protocol: 'TCP',
          length: 66,
          info: '[ACK] Seq=1 Ack=1 Win=64240 Len=0',
          details: [
            'Frame 3: 66 bytes on wire (528 bits), 66 bytes captured (528 bits)',
            'Ethernet II, Src: 08:00:27:aa:bb:11, Dst: 08:00:27:cc:dd:22',
            'Internet Protocol Version 4, Src: 10.0.5.10, Dst: 10.0.5.20 (TTL: 64, Proto: TCP)',
            '  Source Address (IP Pengirim)      : 10.0.5.10',
            '  Destination Address (IP Penerima) : 10.0.5.20',
            'Transmission Control Protocol, Src Port: 52140, Dst Port: 80, Seq: 1, Ack: 1 [ACK]'
          ],
          payload: null
        },
        {
          no: 4,
          time: '0.000820',
          source: '10.0.5.10',
          destination: '10.0.5.20',
          protocol: 'HTTP',
          length: 380,
          info: 'GET /config.html HTTP/1.1 (Host: 10.0.5.20)',
          details: [
            'Frame 4: 380 bytes on wire (3040 bits), 380 bytes captured (3040 bits)',
            'Ethernet II, Src: 08:00:27:aa:bb:11, Dst: 08:00:27:cc:dd:22',
            'Internet Protocol Version 4, Src: 10.0.5.10, Dst: 10.0.5.20 (TTL: 64, Proto: TCP)',
            '  Source Address (IP Pengirim)      : 10.0.5.10',
            '  Destination Address (IP Penerima) : 10.0.5.20',
            'Transmission Control Protocol, Src Port: 52140, Dst Port: 80',
            'Hypertext Transfer Protocol: GET /config.html HTTP/1.1'
          ],
          payload: 'GET /config.html HTTP/1.1\r\nHost: 10.0.5.20\r\nUser-Agent: Mozilla/5.0\r\n\r\n'
        },
        {
          no: 5,
          time: '0.001400',
          source: '10.0.5.20',
          destination: '10.0.5.10',
          protocol: 'HTTP',
          length: 310,
          info: 'HTTP/1.1 200 OK (text/html)',
          details: [
            'Frame 5: 310 bytes on wire (2480 bits), 310 bytes captured (2480 bits)',
            'Ethernet II, Src: 08:00:27:cc:dd:22, Dst: 08:00:27:aa:bb:11',
            'Internet Protocol Version 4, Src: 10.0.5.20, Dst: 10.0.5.10 (TTL: 64, Proto: TCP)',
            '  Source Address (IP Pengirim)      : 10.0.5.20',
            '  Destination Address (IP Penerima) : 10.0.5.10',
            'Transmission Control Protocol, Src Port: 80, Dst Port: 52140',
            'Hypertext Transfer Protocol: HTTP/1.1 200 OK (text/html)',
            'Line-based text data: text/html (1 line)'
          ],
          payload: '<html><body><p>Konfigurasi Valid: Rute Berhasil</p><p>Flag: ctfa{ip_rute_tepat}</p></body></html>'
        }
      ],
      steps: [
        {
          stepNumber: 1,
          phase: 'Memahami Masalah (Understanding the Problem)',
          question: 'Untuk memahami konteks pengalamatan pada kasus di atas, pilih salah satu paket pada tabel di sebelah kanan dan amati nilai oktet pertama dari alamat IP perangkat yang sedang berkomunikasi. Termasuk ke dalam klasifikasi IPv4 Kelas apakah jaringan internal yang digunakan pada kasus tersebut (A, B, atau C)?',
          answer: 'A',
          accept: ['a', 'kelas a'],
          hint: 'Petunjuk Analisis: Perhatikan nilai oktet paling depan dari alamat IP pada kolom Source atau Destination pada Simulator Wireshark di panel kanan, lalu cocokkan dengan rentang Kelas A (1–126), Kelas B (128–191), dan Kelas C (192–223).',
          reasoningPrompt: 'Jelaskan apa yang sedang terjadi pada kasus komunikasi jaringan ini: siapa perangkat yang meminta berkas, siapa yang mengirim balasan, serta bagian mana dari alamat IP mereka yang menjadi Network ID dan Host ID (menggunakan aturan subnet mask default kelasnya)!',
          minReasoningLength: 20,
          feedback: 'Tepat sekali! Alamat IP dengan oktet pertama 10 termasuk Kelas A (rentang 1 sampai 126). 10.0.0.0/8 adalah blok IP privat Kelas A.'
        },
        {
          stepNumber: 2,
          phase: 'Merencanakan Pemecahan (Devising a Plan)',
          question: 'Untuk melacak tujuan pengiriman permintaan berkas konfigurasi (GET /config.html), periksa rincian lapisan Internet Protocol Version 4 pada paket permintaan tersebut di sebelah kanan. Tuliskan alamat Destination IP (IP Web Server tujuan) yang dihubungi oleh Client!',
          answer: '10.0.5.20',
          accept: ['10.0.5.20'],
          hint: 'Petunjuk Analisis: Cari baris dengan info GET /config.html pada Simulator Wireshark di panel kanan, klik baris tersebut, lalu periksa alamat pada kolom Destination atau baris Destination Address di panel Packet Details.',
          reasoningPrompt: 'Mengapa kolom Destination IP pada paket permintaan GET tersebut menunjukkan alamat Server dan bukan alamat Client?',
          minReasoningLength: 20,
          feedback: 'Benar! Destination Address pada Paket No. 4 adalah 10.0.5.20, yaitu Web Server tujuan.'
        },
        {
          stepNumber: 3,
          phase: 'Melaksanakan Rencana (Carrying Out the Plan)',
          question: 'Sekarang telusuri paket balasan HTTP/1.1 200 OK pada Simulator Wireshark di panel kanan yang dikirimkan kembali oleh Web Server menuju peminta layanan. Tuliskan alamat Destination IP yang tercatat pada header paket balasan tersebut!',
          answer: '10.0.5.10',
          accept: ['10.0.5.10'],
          hint: 'Petunjuk Analisis: Klik baris paket berstatus HTTP/1.1 200 OK di panel kanan, lalu periksa alamat IP yang tercantum di kolom Destination.',
          reasoningPrompt: 'Jelaskan mengapa posisi Source IP dan Destination IP saling bertukar antara paket permintaan GET dan paket balasan 200 OK!',
          minReasoningLength: 20,
          feedback: 'Sangat tepat! Destination pada Paket No. 5 adalah 10.0.5.10 (komputer Client yang meminta berkas config.html).'
        },
        {
          stepNumber: 4,
          phase: 'Meninjau Kembali (Looking Back)',
          question: 'Verifikasi kembali keutuhan berkas config.html yang diterima oleh Client dengan memeriksa muatan data (Packet Bytes) pada paket balasan 200 OK dari Server 10.0.5.20 di sebelah kanan, lalu tuliskan kode bukti (ctfa{...}) yang kamu temukan!',
          answer: 'ctfa{ip_rute_tepat}',
          accept: ['ctfa{ip_rute_tepat}', 'ip_rute_tepat'],
          hint: 'Petunjuk Analisis: Pastikan kamu mengklik baris paket balasan HTTP/1.1 200 OK pada Simulator Wireshark di panel kanan, lalu baca isi teks ASCII pada panel Packet Bytes di bagian bawah.',
          reasoningPrompt: 'Simpulkan hasil verifikasimu mengenai keabsahan rute alamat IP pengirim dan penerima serta jenis IP (Privat atau Publik) yang digunakan kedua perangkat!',
          minReasoningLength: 20,
          feedback: 'Luar biasa! Kamu berhasil menganalisis alamat IP pengirim, penerima, kelas IP, dan menemukan Flag ctfa{ip_rute_tepat}!'
        }
      ]
    },
    quiz: [
      {
        id: 1,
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
        id: 2,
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
        id: 3,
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
        id: 4,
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
        id: 5,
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
        id: 6,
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
        id: 7,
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
        id: 8,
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
        id: 9,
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
        id: 10,
        question: 'Perbedaan utama antara IP Privat dan IP Global (Publik) serta cara keduanya terhubung ke internet adalah...',
        options: [
          'IP Privat hanya berjalan di lapisan fisik, sedangkan IP Global berjalan di transport',
          'IP Privat dipakai di LAN lalu diterjemahkan NAT router menuju IP Global internet',
          'IP Privat memiliki panjang 48 bit, sedangkan IP Global memiliki panjang 128 bit',
          'IP Privat langsung dirutekan ke internet, sedangkan IP Global hanya untuk jaringan lokal'
        ],
        correctIndex: 1,
        explanation: 'IP Privat digunakan secara lokal di dalam LAN dan boleh dipakai berulang di berbagai tempat, sedangkan untuk keluar ke internet paket diterjemahkan ke IP Global unik menggunakan fitur NAT pada router.'
      }
    ]
  },

  // =========================================================================
  // MODUL 3: PENGENALAN WIRESHARK (INTRODUCTION TO WIRESHARK)
  // =========================================================================
  {
    id: 3,
    slug: 'modul-3',
    category: 'networking',
    sortOrder: 3,
    title: 'Pengenalan Wireshark',
    subtitle: 'Memahami konsep analisis lalu lintas jaringan (network forensics), tiga panel utama antarmuka Wireshark, penyaringan paket dengan Display Filter, serta pembacaan percakapan data melalui Follow TCP Stream.',
    estimatedMinutes: 45,
    sectionsSummary: [
      '1. Apa itu Wireshark dan analisis lalu lintas jaringan',
      '2. Tiga panel utama antarmuka Wireshark',
      '3. Menyaring paket dengan Display Filter',
      '4. Membaca isi paket dengan Follow TCP Stream'
    ],
    objectives: [
      'Menjelaskan pengertian Network Forensics serta fungsi aplikasi Wireshark dalam menganalisis lalu lintas paket jaringan.',
      'Mengidentifikasi peran tiga panel utama pada antarmuka Wireshark: Packet List, Packet Details, dan Packet Bytes.',
      'Menerapkan perintah penyaringan paket (Display Filter) seperti http, tcp, dan ip.addr untuk menemukan paket spesifik.',
      'Menggunakan fitur Follow TCP Stream untuk merangkai kembali pecahan paket menjadi teks percakapan utuh dan menemukan informasi tersembunyi (Flag).'
    ],
    content: [
      {
        sectionId: 'sec-3-1',
        title: '1. Apa itu Wireshark dan analisis lalu lintas jaringan',
        imageSourceLabel: 'CTF Academy: Network Forensics (Opening Capture Files in Wireshark)',
        imageSourceUrl: 'https://ctfacademy.github.io/network/index.htm',
        body: `Setelah kamu mempelajari cara kerja protokol **TCP/IP**, lapisan **OSI**, proses **Enkapsulasi**, hingga struktur **IP Header** pada dua modul sebelumnya, muncul satu pertanyaan menarik: *Apakah kita bisa melihat bentuk nyata paket-paket data tersebut saat sedang melintas di kabel jaringan atau Wi-Fi?*

Jawabannya adalah **bisa!** Di dunia teknik jaringan dan keamanan siber, kegiatan menangkap, merekam, serta memeriksa paket data yang berlalu-lalang di dalam jaringan disebut **Network Forensics** atau **Packet Analysis** (*analisis paket*).

### Mengenal Aplikasi Wireshark

**Wireshark** adalah perangkat lunak *Network Protocol Analyzer* (penganalisis protokol jaringan) bersifat gratis dan terbuka (*open-source*) yang paling banyak digunakan oleh teknisi jaringan maupun spesialis keamanan siber di seluruh dunia.

Ibarat sebuah mikroskop bagi dokter laboratorium, Wireshark memungkinkan kita "mengintip" setiap paket data yang keluar-masuk melalui kartu jaringan komputer secara mendetail. Dengan menganalisis lalu lintas jaringan di Wireshark, seorang analis dapat:

<div class="wireshark-benefits-grid">
<div class="wireshark-benefit-card"><div class="wireshark-benefit-header"><span class="wireshark-benefit-badge">1</span><strong class="wireshark-benefit-title">Mendeteksi Aktivitas Mencurigakan</strong></div><p class="wireshark-benefit-desc">Mengetahui apa yang sedang dilakukan oleh pengguna jahat (<em>hacker</em>) dan ke alamat IP mana mereka terhubung.</p></div>
<div class="wireshark-benefit-card"><div class="wireshark-benefit-header"><span class="wireshark-benefit-badge">2</span><strong class="wireshark-benefit-title">Melacak Komputer yang Terinfeksi</strong></div><p class="wireshark-benefit-desc">Menemukan komputer di dalam jaringan lokal yang diam-diam terinfeksi program jahat (<em>malware</em>) karena mengirim trafik aneh ke luar jaringan.</p></div>
<div class="wireshark-benefit-card"><div class="wireshark-benefit-header"><span class="wireshark-benefit-badge">3</span><strong class="wireshark-benefit-title">Memperbaiki Masalah Jaringan (Troubleshooting)</strong></div><p class="wireshark-benefit-desc">Menemukan penyebab koneksi gagal, misalnya karena <em>TCP Three-Way Handshake</em> yang tidak dibalas oleh server atau alamat IP yang salah konfigurasi.</p></div>
</div>

### Mengenal File Rekaman Paket (.pcap)

Selain menangkap paket secara langsung (*live capture*), hasil tangkapan lalu lintas jaringan dapat disimpan ke dalam sebuah berkas berekstensi **<code>.pcap</code>** (*Packet Capture*) atau **<code>.pcapng</code>**. File <code>.pcap</code> ini sangat berguna karena dapat dibagikan kepada rekan tim atau dianalisis ulang kapan saja.

Untuk membuka berkas rekaman jaringan di Wireshark, kamu cukup mengklik menu **File** di pojok kiri atas aplikasi, lalu memilih **Open** (atau menekan pintasan <code>Ctrl + O</code>), kemudian memilih file <code>.pcap</code> yang ingin dianalisis:

![Membuka Berkas Rekaman Paket (.pcap) Melalui Menu File lalu Open pada Aplikasi Wireshark|Sumber: CTF Academy: Network Forensics|https://ctfacademy.github.io/network/challenge1/answer.htm](/assets/internet/ctfa_openfile.jpg)`
      },
      {
        sectionId: 'sec-3-2',
        title: '2. Tiga panel utama antarmuka Wireshark',
        imageSourceLabel: 'CTF Academy – Network Forensics',
        imageSourceUrl: 'https://ctfacademy.github.io/network/challenge1/answer.htm',
        body: `Saat sebuah berkas <code>.pcap</code> berhasil dibuka di Wireshark, layar utama akan menampilkan daftar paket yang tertangkap. Agar tidak bingung melihat banyaknya angka dan teks, kamu cukup memahami bahwa ruang kerja Wireshark dibagi menjadi **tiga panel utama** (atas, tengah, dan bawah):

![Tampilan Tiga Panel Utama Antarmuka Wireshark Saat Membuka File Rekaman Paket|Sumber: CTF Academy – Network Forensics|https://ctfacademy.github.io/network/challenge1/answer.htm](/assets/internet/ctfa_net1.1.jpg)

### 1. Packet List Pane (Panel Daftar Paket di Bagian Atas)

Panel paling atas menampilkan tabel berisi daftar seluruh paket yang berhasil ditangkap secara berurutan dari paket pertama hingga terakhir. Setiap baris mewakili **satu paket jaringan** dan dibagi menjadi tujuh kolom informasi penting:

<div class="packet-columns-grid">
<div class="packet-column-card"><div class="packet-column-header"><strong class="packet-column-name">No.</strong><span class="packet-column-badge">Nomor Urut</span></div><p class="packet-column-desc">Nomor urut paket di dalam file tangkapan (mulai dari 1, 2, 3, dan seterusnya).</p></div>
<div class="packet-column-card"><div class="packet-column-header"><strong class="packet-column-name">Time</strong><span class="packet-column-badge">Waktu Relatif</span></div><p class="packet-column-desc">Waktu terjadinya pengiriman paket (dihitung dalam satuan detik sejak perekaman dimulai).</p></div>
<div class="packet-column-card"><div class="packet-column-header"><strong class="packet-column-name">Source</strong><span class="packet-column-badge">Alamat Pengirim</span></div><p class="packet-column-desc">Alamat asal pengirim paket (umumnya berupa <em>Source IP Address</em>, contohnya <code>10.0.2.15</code>).</p></div>
<div class="packet-column-card"><div class="packet-column-header"><strong class="packet-column-name">Destination</strong><span class="packet-column-badge">Alamat Penerima</span></div><p class="packet-column-desc">Alamat tujuan penerima paket (umumnya berupa <em>Destination IP Address</em>, contohnya <code>10.0.2.5</code>).</p></div>
<div class="packet-column-card"><div class="packet-column-header"><strong class="packet-column-name">Protocol</strong><span class="packet-column-badge">Tipe Protokol</span></div><p class="packet-column-desc">Nama protokol tertinggi yang dibawa oleh paket tersebut, seperti <code>TCP</code>, <code>HTTP</code>, <code>DNS</code>, atau <code>ARP</code>.</p></div>
<div class="packet-column-card"><div class="packet-column-header"><strong class="packet-column-name">Length</strong><span class="packet-column-badge">Panjang Byte</span></div><p class="packet-column-desc">Ukuran panjang total paket dalam satuan <em>byte</em>.</p></div>
<div class="packet-column-card is-full-span"><div class="packet-column-header"><strong class="packet-column-name">Info</strong><span class="packet-column-badge">Ringkasan Aktivitas</span></div><p class="packet-column-desc">Ringkasan isi atau aktivitas paket. Contohnya pada baris 1 sampai 3 gambar di atas, kamu bisa melihat langsung proses <strong>TCP Three-Way Handshake</strong> nyata: paket 1 mengirim <code>[SYN]</code>, paket 2 membalas <code>[SYN, ACK]</code>, dan paket 3 mengonfirmasi dengan <code>[ACK]</code>!</p></div>
</div>

### 2. Packet Details Pane (Panel Rincian Paket di Bagian Tengah)

Ketika kamu mengklik salah satu baris paket pada panel atas, panel tengah akan menampilkan rincian struktur lapisan (*enkapsulasi*) dari paket tersebut. Bagian ini membuktikan secara nyata teori **Model OSI** dan **TCP/IP** yang telah kamu pelajari:

<div class="packet-layers-stack">
<div class="packet-layer-card"><div class="packet-layer-header"><strong class="packet-layer-name">Frame</strong><span class="packet-layer-badge">Physical Layer</span></div><p class="packet-layer-desc">Menampilkan informasi ukuran total bit dan byte yang melintas di kabel jaringan.</p></div>
<div class="packet-layer-card"><div class="packet-layer-header"><strong class="packet-layer-name">Ethernet II</strong><span class="packet-layer-badge">Data Link Layer</span></div><p class="packet-layer-desc">Menampilkan <strong>MAC Address</strong> pengirim (<em>Src</em>) dan penerima (<em>Dst</em>).</p></div>
<div class="packet-layer-card"><div class="packet-layer-header"><strong class="packet-layer-name">Internet Protocol Version 4</strong><span class="packet-layer-badge">Network Layer</span></div><p class="packet-layer-desc">Menampilkan isi <strong>IPv4 Header</strong> seperti <em>Source IP</em>, <em>Destination IP</em>, serta nilai <em>TTL</em>.</p></div>
<div class="packet-layer-card"><div class="packet-layer-header"><strong class="packet-layer-name">Transmission Control Protocol</strong><span class="packet-layer-badge">Transport Layer</span></div><p class="packet-layer-desc">Menampilkan nomor port pengirim (<em>Src Port</em>), port tujuan (<em>Dst Port</em>, misalnya port <code>80</code> untuk web), nomor urut <em>Sequence Number</em>, dan <em>Acknowledgment Number</em>.</p></div>
<div class="packet-layer-card"><div class="packet-layer-header"><strong class="packet-layer-name">Hypertext Transfer Protocol</strong><span class="packet-layer-badge">Application Layer</span></div><p class="packet-layer-desc">Muncul apabila paket tersebut membawa data halaman web HTTP.</p></div>
</div>

### 3. Packet Bytes Pane (Panel Byte Mentah di Bagian Bawah)

Panel paling bawah menampilkan wujud asli data mentah (*raw data*) dari paket yang sedang dipilih. Sisi sebelah kiri menyajikan data dalam format kode **heksadesimal**, sedangkan sisi sebelah kanan menerjemahkan byte tersebut menjadi karakter teks **ASCII** yang dapat dibaca manusia.`
      },
      {
        sectionId: 'sec-3-3',
        title: '3. Menyaring paket dengan Display Filter',
        imageSourceLabel: 'CTF Academy – Network Forensics (Challenge 2)',
        imageSourceUrl: 'https://ctfacademy.github.io/network/challenge2/answer.htm',
        body: `Di jaringan dunia nyata, dalam waktu beberapa detik saja komputer dapat mengirim dan menerima ratusan hingga ribuan paket dari berbagai protokol sekaligus: ada paket pencarian alamat domain (**DNS**), perkenalan alamat fisik (**ARP**), jabat tangan koneksi (**TCP**), hingga pemuatan halaman web (**HTTP**).

Perhatikan contoh tangkapan lalu lintas jaringan yang berisi campuran berbagai protokol di bawah ini:

![Tangkapan Lalu Lintas Jaringan yang Memuat Berbagai Protokol seperti DNS, TCP, HTTP, dan ARP|Sumber: CTF Academy – Network Forensics (Challenge 2)|https://ctfacademy.github.io/network/challenge2/answer.htm](/assets/internet/ctfa_net2.1.jpg)

Mencari satu informasi penting di antara ribuan paket secara manual tentu ibarat mencari jarum di dalam tumpukan jerami. Oleh karena itu, Wireshark menyediakan kotak **Display Filter** di bagian atas (bertuliskan *Apply a display filter...*) untuk menyaring paket yang ingin kita tampilkan saja.

### Perintah Display Filter yang Wajib Dikuasai

Cukup ketikkan kata kunci filter menggunakan **huruf kecil semua** pada kotak filter di bagian atas, lalu tekan tombol **Enter**:

<div class="protocol-grid">
<div class="protocol-card"><div class="protocol-card-header"><span class="protocol-badge protocol-badge-ip">http</span><strong class="protocol-name">Filter Protokol Web (HTTP)</strong></div><p class="protocol-desc">Menyembunyikan seluruh paket lain dan hanya menampilkan paket permintaan (GET/POST) serta balasan halaman web HTTP. Sangat ampuh saat mencari teks atau halaman web yang tidak dienkripsi.</p></div>
<div class="protocol-card"><div class="protocol-card-header"><span class="protocol-badge protocol-badge-tcp">tcp</span><strong class="protocol-name">Filter Protokol TCP</strong></div><p class="protocol-desc">Hanya menampilkan paket berprotokol TCP, termasuk tahapan jabat tangan SYN, SYN-ACK, ACK, pengiriman segmen data, hingga penutupan koneksi FIN.</p></div>
<div class="protocol-card"><div class="protocol-card-header"><span class="protocol-badge protocol-badge-ip">ip.addr == 10.0.2.5</span><strong class="protocol-name">Filter Alamat Host (IP)</strong></div><p class="protocol-desc">Hanya menampilkan paket yang berasal dari atau menuju alamat IP 10.0.2.5. Sangat penting untuk melacak seluruh pertukaran data spesifik antara klien dan server target.</p></div>
<div class="protocol-card"><div class="protocol-card-header"><span class="protocol-badge protocol-badge-tcp">dns</span><strong class="protocol-name">Filter Protokol DNS</strong></div><p class="protocol-desc">Hanya menampilkan paket kueri dan respons nama domain (Domain Name System) saat komputer menerjemahkan nama host web menjadi alamat IP.</p></div>
</div>

**Menghapus Filter:** Jika kamu ingin kembali melihat seluruh paket secara utuh dari awal, cukup klik tombol tanda silang (**X**) kecil di ujung kanan kotak input filter atau kosongkan kotak filter lalu tekan **Enter**.`
      },
      {
        sectionId: 'sec-3-4',
        title: '4. Membaca isi paket dengan Follow TCP Stream',
        imageSourceLabel: 'CTF Academy: Using Follow TCP Stream in Wireshark',
        imageSourceUrl: 'https://ctfacademy.github.io/network/challenge2/answer.htm',
        body: `Ketika seseorang mengunjungi sebuah halaman web menggunakan protokol **HTTP** (yang belum diamankan dengan enkripsi HTTPS), seluruh teks dan kode **HTML** halaman web tersebut dikirimkan secara terbuka di dalam paket jaringan.

Meskipun kamu bisa mengintip isi teksnya sedikit demi sedikit pada panel bawah (*Packet Bytes Pane*), membaca teks di antara kode heksadesimal sangatlah melelahkan, apalagi jika halaman web tersebut ukurannya besar dan terpotong menjadi banyak segmen TCP.

### Cara Menggunakan Fitur Follow TCP Stream

Wireshark memiliki fitur andalan bernama **Follow TCP Stream** yang berfungsi menyatukan kembali seluruh potongan segmen TCP dalam satu sesi komunikasi menjadi tampilan teks percakapan yang utuh dan rapi.

Ikuti langkah-langkah berikut untuk melakukannya:

**Langkah 1: Temukan Paket HTTP atau TCP yang Ingin Dibaca**
Cari baris paket **HTTP** pada daftar paket (misalnya paket permintaan <code>GET / HTTP/1.1</code> atau paket balasan server <code>HTTP/1.0 200 OK (text/html)</code>).

**Langkah 2: Klik Kanan dan Pilih Menu Follow lalu TCP Stream**
Klik kanan pada baris paket tersebut, arahkan kursor ke menu **Follow**, kemudian klik **TCP Stream** seperti yang ditunjukkan pada gambar di bawah ini:

![Langkah Klik Kanan pada Paket HTTP Lalu Memilih Menu Follow lalu TCP Stream di Wireshark|Sumber: CTF Academy: Network Forensics|https://ctfacademy.github.io/network/challenge2/answer.htm](/assets/internet/ctfa_net2.2.jpg)

**Langkah 3: Analisis Isi Percakapan Klien dan Server**
Seketika, sebuah jendela baru berjudul **Wireshark: Follow TCP Stream** akan muncul di layar dan menampilkan seluruh isi percakapan secara terang benderang:

![Tampilan Jendela Follow TCP Stream yang Memperlihatkan Permintaan Klien (Merah) dan Balasan HTML Server (Biru)|Sumber: CTF Academy: Network Forensics|https://ctfacademy.github.io/network/challenge2/answer.htm](/assets/internet/ctfa_net2.3.jpg)

Perhatikan perbedaan warna teks pada jendela *Follow TCP Stream* di atas:

<div class="tcp-stream-color-grid">
<div class="tcp-stream-card stream-card-request"><div class="stream-card-header"><span class="stream-color-dot stream-dot-red"></span><strong class="stream-card-title">Teks Berwarna Merah (Request Klien)</strong></div><p class="stream-card-desc">Menunjukkan pesan permintaan yang dikirim oleh web browser pengguna ke server, misalnya perintah <code>GET / HTTP/1.1</code> beserta identitas browser (<em>User-Agent</em>) dan alamat <em>Host</em> tujuan.</p></div>
<div class="tcp-stream-card stream-card-response"><div class="stream-card-header"><span class="stream-color-dot stream-dot-blue"></span><strong class="stream-card-title">Teks Berwarna Biru (Response Server)</strong></div><p class="stream-card-desc">Menunjukkan balasan dari server web kepada pengguna, dimulai dari status <code>HTTP/1.0 200 OK</code> diikuti oleh kode sumber <strong>HTML</strong> halaman web (seperti <code>&lt;h1&gt;...&lt;/h1&gt;</code> dan <code>&lt;p&gt;...&lt;/p&gt;</code>). Pada tantangan keamanan siber (<em>Capture The Flag</em> / CTF), informasi penting atau kode <strong>Flag</strong> sering kali ditemukan di dalam isi respons ini!</p></div>
</div>`
      }
    ],
    quiz: [
      {
        id: 1,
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
        id: 2,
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
        id: 3,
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
        id: 4,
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
        id: 5,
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
        id: 6,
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
        id: 7,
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
        id: 8,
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
        id: 9,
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
        id: 10,
        question: 'Mengapa isi halaman web dan teks Flag pada paket berprotokol HTTP biasa dapat langsung terbaca dengan jelas melalui fitur Follow TCP Stream di Wireshark?',
        options: [
          'Karena HTTP mengirim data sebagai teks terbuka (plaintext) tanpa enkripsi',
          'Karena Wireshark mendekripsi sertifikat TLS menggunakan kunci publik milik router',
          'Karena HTTP bekerja di lapisan Data Link tanpa header pengaman',
          'Karena berkas .pcap otomatis mengonversi data biner terenkripsi menjadi ASCII'
        ],
        correctIndex: 0,
        explanation: 'Berbeda dengan HTTPS yang dienkripsi, protokol HTTP standar mentransmisikan data dalam bentuk teks terbuka (plaintext) sehingga seluruh kode HTML dan isinya dapat dibaca langsung pada Follow TCP Stream.'
      }
    ]
  }
];

export default MODULES_DATA;
