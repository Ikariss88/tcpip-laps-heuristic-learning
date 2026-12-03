# TCP/IP Learning Lab

**Web Pembelajaran Interaktif Berbasis Model *LAPS-Heuristik* dengan Tantangan *CTF Wireshark Network Forensics* pada Materi TCP/IP**

[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![MySQL](https://img.shields.io/badge/Database-MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white)](https://www.mysql.com)
[![Target](https://img.shields.io/badge/Target-SMK%20Kelas%20X%20TJKT-1F4E79?style=flat-square)](https://github.com/Ikariss88/tcpip-laps-heuristic-learning)
[![License](https://img.shields.io/badge/License-MIT-22C55E?style=flat-square)](LICENSE)

Media pembelajaran berbasis web ini dikembangkan untuk melatih kemampuan berpikir kritis peserta didik kelas X SMK Program Keahlian Teknik Jaringan Komputer dan Telekomunikasi (TJKT) pada **materi TCP/IP**, dilengkapi pengalamatan IPv4 dan praktik analisis paket jaringan menggunakan simulator *Wireshark* berbasis peramban.

---

## Ringkasan Penelitian

- **Peneliti**: Tengku Zulfikar Rohman (NIM 2312281)
- **Program Studi**: Pendidikan Ilmu Komputer, FPMIPA, Universitas Pendidikan Indonesia
- **Mata Pelajaran**: Dasar-Dasar Teknik Jaringan Komputer dan Telekomunikasi (Fase E, Elemen Media dan Jaringan Telekomunikasi)
- **Model Pembelajaran**: *Logan Avenue Problem Solving* (*LAPS-Heuristik*) empat tahap (Memahami Masalah, Merencanakan Pemecahan, Melaksanakan Rencana, Memeriksa Kembali)
- **Indikator Berpikir Kritis**: Enam indikator Facione (2015), meliputi *Interpretation*, *Analysis*, *Evaluation*, *Inference*, *Explanation*, dan *Self-Regulation*

---

## Fitur Utama

### 1. Portal Peserta Didik
- **Masuk Tanpa Kata Sandi (`/`)**: Peserta didik cukup memasukkan nama lengkap (minimal tiga huruf alfabet) untuk membuat atau melanjutkan sesi belajar di basis data MySQL.
- **Panduan Pemula (`/onboarding` dan Modal)**: Tur empat langkah yang mengenalkan alur modul, empat *widget* simulasi, empat tahap *LAPS-Heuristik*, dan tiga panel simulator *Wireshark*.
- **Beranda Belajar Terarah (`/dashboard`)**: Menampilkan bilah progres persentase tunggal dari 15 item capaian beserta pembukaan modul berurutan (*sequential unlocking*).
- **Tiga Modul Pembelajaran dan Dua Latihan Praktik**:
  - **Modul 1 (`/modul/modul-1`)**: Prinsip Dasar TCP/IP (arsitektur empat lapisan TCP/IP dan OSI, enkapsulasi dan dekapsulasi PDU, *TCP Three-Way Handshake*), dilengkapi **Simulator Satu *Frame* Enkapsulasi dan Dekapsulasi (Langkah 1 sampai 9)**, **Simulator *TCP Three-Way Handshake***, dan **Latihan Praktik 1 (`/misi/modul-1`)**.
  - **Modul 2 (`/modul/modul-2`)**: *Internet Protocol* / IPv4 (struktur *header* IPv4, konversi biner ke desimal 32-bit, klasifikasi *Classful*, rumus kapasitas *host* `2^n - 2`, IP Privat RFC 1918, dan NAT), dilengkapi **Visualizer Empat Oktet Biner 32-Bit**, **Kalkulator *Usable Host* `2^n - 2`**, dan **Latihan Praktik 2 (`/misi/modul-2`)**.
  - **Modul 3 (`/modul/modul-3`)**: Pengenalan *Wireshark* (*Network Forensics*, tiga panel antarmuka, *Display Filter*, dan *Follow TCP Stream*).
- **Tantangan Akhir CTF *Wireshark* (`/misi/ctf-wireshark`)**: Investigasi berkas rekaman paket `FollowTheLeader.pcap` melalui Simulator *Wireshark* tiga panel (*Packet List*, *Packet Details*, *Packet Bytes*) lengkap dengan *Display Filter*, *Follow TCP Stream*, tautan konsep modul, kolom penalaran (*reasoning log* minimal 20 kata), dan validasi *flag*.
- **Pengawasan Integritas (*Anti-Cheating*) dan Responsivitas**: Pengacakan deterministik opsi jawaban per akun, pemblokiran salin/tempel dan klik kanan pada kuis maupun kolom penalaran, pendeteksian ketikan berulang, pencatatan perpindahan tab ke tabel `cheat_events`, kunci satu tab aktif (*Single-Tab Session Lock*), serta tata letak responsif untuk desktop dan ponsel pintar dalam Mode Terang maupun Mode Gelap.

### 2. Portal Guru dan Peneliti (`/admin/login`)
- **Ringkasan Kelas (`/admin`)**: Empat kartu metrik ketuntasan kelas (total akun, ketuntasan tiga modul, praktik LAPS, dan tantangan CTF).
- **Progres Belajar Siswa (`/admin/progres`)**: Pemantauan posisi belajar aktual tiap peserta didik per modul beserta fitur pencarian nama.
- **Log Percobaan LAPS dan CTF (`/admin/log-laps`)**: Rekap jumlah percobaan salah per tahap (`T1` sampai `T4`) beserta modal *Jejak Berpikir* yang memuat bukti teknis dan teks penalaran lengkap peserta didik.
- **Papan Peringkat Kelas (`/admin/peringkat`)**: Klasemen XP dinamis dan total durasi aktif kelas X TJKT 2 (dengan filter Keseluruhan, Modul, Praktik, dan CTF) beserta modal *Rincian Skor* dan penanda indikasi terburu-buru.
- **Log Pengawasan Integritas (`/admin/riset`)**: Riwayat perpindahan tab, klik kanan, dan pemblokiran tempel per peserta didik dilengkapi tombol unduh log CSV.
- **Kelola Akun dan Unduh Data (`/admin/siswa`)**: Ekspor rekap dataset penelitian ke format Excel (`.xlsx`) dan CSV (`.csv`), serta pengelolaan *Reset Progres* dan *Hapus Akun*.

---

## Teknologi yang Digunakan

| Lapisan | Teknologi |
| :--- | :--- |
| **Frontend** | Vite 6, Vanilla JavaScript (ES Modules), CSS3 Responsif (Mode Terang & Mode Gelap) |
| **Backend** | Node.js, Express 4, `express-session`, `bcrypt`, `cors`, `dotenv` |
| **Basis Data** | MySQL / MariaDB (`mysql2/promise`) |
| **Pengujian** | Node Test Runner (`node --test`), skrip audit sintaks (`scripts/auditSyntax.js`) |

---

## Struktur Proyek

```text
.
├── database/
│   ├── schema.sql              # Skema tabel MySQL (users, progress, LAPS logs, CTF, cheat_events)
│   └── seed.sql                # Data awal SQL opsional
├── public/
│   └── assets/                 # Diagram protokol, ilustrasi modul, dan berkas FollowTheLeader.pcap
├── server/
│   ├── config/database.js      # Pool koneksi MySQL
│   ├── middleware/auth.js      # Middleware otorisasi peran (siswa, audit, admin)
│   ├── routes/                 # Rute API: auth.js, student.js, admin.js
│   ├── utils/scoringEngine.js  # Perhitungan XP dinamis dan durasi sesi
│   ├── index.js                # Entry point server Express + penyajian static dist/
│   └── seed.js                 # Seeder akun admin dan daftar 3 modul
├── src/
│   ├── api/client.js           # Klien HTTP API frontend
│   ├── app/                    # Shell aplikasi, router SPA, dan state
│   ├── components/
│   │   ├── interactive/        # 4 widget simulasi (Encapsulation, Handshake, IPv4, HostCalculator)
│   │   └── ...                 # Navbar siswa, sidebar admin, toast, modal XP
│   ├── data/                   # Konten Modul 1-3 dan skenario kasus
│   ├── pages/                  # Halaman Portal Siswa dan Portal Admin (pages/admin/)
│   ├── styles/                 # Stylesheet komponen dan aturan responsif
│   └── utils/                  # Anti-cheating, pelacak durasi aktif, analitik riset
├── tests/                      # Unit test otomatis (36 kasus uji)
├── .env.example                # Contoh konfigurasi variabel lingkungan
├── package.json
└── vite.config.js
```

---

## Cara Menjalankan di Komputer Lokal

### Prasyarat
- Node.js versi 18 atau lebih baru
- MySQL / MariaDB (misalnya melalui XAMPP atau MySQL Server)

### Langkah Instalasi

1. **Kloning repositori dan pasang dependensi**
   ```bash
   git clone https://github.com/Ikariss88/tcpip-laps-heuristic-learning.git
   cd tcpip-laps-heuristic-learning
   npm install
   ```

2. **Siapkan variabel lingkungan**
   Salin berkas `.env.example` menjadi `.env`, lalu sesuaikan kredensial MySQL lokal Anda:
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=ids_learning_lab

   SERVER_PORT=3001
   CLIENT_URL=http://localhost:3000
   SESSION_SECRET=ganti-dengan-string-acak-yang-kuat
   ```

3. **Inisialisasi basis data MySQL**
   - Buat basis data bernama `ids_learning_lab` (atau sesuai `DB_NAME` pada `.env`).
   - Impor berkas `database/schema.sql` ke basis data tersebut.
   - Jalankan *seeder* untuk membuat akun admin dan mendaftarkan 3 modul:
     ```bash
     npm run seed
     ```

4. **Jalankan aplikasi**
   - Mode pengembangan (Vite pada port `3000` + API Express pada port `3001`):
     ```bash
     npm run dev
     ```
   - Mode produksi tunggal (menyajikan hasil `dist/` langsung dari Express):
     ```bash
     npm run build
     npm start
     ```

---

## Panduan *Deploy* Daring (Railway + MySQL)

Server Express pada `server/index.js` sudah dikonfigurasi dengan `app.set('trust proxy', 1)`, penyajian berkas statis `dist/`, dan *fallback* rute SPA sehingga aplikasi dapat dijalankan dalam satu layanan domain tunggal:

1. Buat proyek baru di [Railway](https://railway.com) dari repositori `Ikariss88/tcpip-laps-heuristic-learning`, lalu tambahkan layanan **MySQL** pada proyek yang sama.
2. Atur **Build Command** menjadi `npm run build` dan **Start Command** menjadi `npm start`.
3. Tambahkan variabel lingkungan pada layanan web:
   - `NODE_ENV=production`
   - `SESSION_SECRET=<string-acak-panjang>`
   - `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (tautkan ke variabel koneksi layanan MySQL Railway).
4. Impor `database/schema.sql` ke MySQL Railway dan jalankan `npm run seed` satu kali.
5. Aktifkan domain publik (*Generate Domain*) agar media dapat langsung diakses secara *plug and play*.

---

## Akun Uji Coba

| Peran | Alamat Akses | Kredensial / Keterangan |
| :--- | :--- | :--- |
| **Peserta Didik (Normal)** | `/` | Masukkan nama lengkap bebas (minimal 3 huruf, tanpa kata sandi) |
| **Validator / Mode Audit** | `/` | Masukkan nama **`Tzuii`** (seluruh modul dan CTF terbuka tanpa batas *anti-cheating*) |
| **Guru / Administrator** | `/admin/login` | Nama pengguna: **`admin`** \| Kata sandi: **`Admin2026!`** |

---

## Pengujian dan Validasi Kode

```bash
npm run build   # Kompilasi bundel produksi Vite ke folder dist/
npm run lint    # Audit sintaks seluruh berkas JavaScript
npm test        # Menjalankan 36 unit test otomatis
```

---

## Lisensi

Proyek ini menggunakan lisensi [MIT](LICENSE).
