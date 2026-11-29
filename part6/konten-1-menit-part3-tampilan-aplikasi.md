# Konten 1 Menit Part 3: Tampilan Aplikasi "Belajar Membaca" (Bab 4.1)

**Sumber:** Naskah SHP, Wira Sukma Saputra (20210810075), Bab IV bagian 4.1 (implementasi antarmuka) dan 4.2.1 (blackbox, untuk perilaku tiap layar)
**Format:** Reels / TikTok / Shorts, 9:16, durasi 60 detik
**Seri:** Part 1 = masalah + Rabin-Karp → Part 2 = cara kerja → **Part 3 = tampilan aplikasi** → Part 4 = hasil pengujian dan kesimpulan

---

## 0. ATURAN WAJIB UNTUK AGEN / AI YANG MEMBACA FILE INI (jangan dilewati)

File ini ditulis **tanpa bisa melihat gambar layar aplikasi**. Naskah sumbernya hanya terbaca sebagai teks, jadi isi gambarnya (warna, tata letak, ikon, teks tombol) **tidak diketahui**. Karena itu:

1. **Jangan menebak atau mendesain ulang tampilan.** Satu-satunya sumber visual yang sah adalah file screenshot di folder `assets/` (daftar di bagian 4). Jangan menggambar ulang UI, jangan mengarang warna, ikon, maskot, atau teks tombol.
2. **Kalau file di `assets/` belum ada**, tampilkan kotak placeholder yang bertuliskan nama file-nya, jangan diganti dengan gambar buatan sendiri.
3. **Narasi** diambil apa adanya dari kolom "Voice over" di bagian 2. Jangan menambah klaim fitur yang tidak tercantum di bagian 3.
4. Kalau ada perbedaan antara screenshot dan teks di file ini, **screenshot yang benar**, lalu laporkan perbedaannya ke pemilik file, jangan diam-diam disesuaikan.

---

## 1. Hasil analisis Bab 4.1

Bab 4.1 isinya hanya **gambar dengan keterangan satu baris**, tanpa penjelasan tertulis. Perilaku tiap layar hanya bisa dipastikan dari tabel pengujian blackbox (Tabel 4.1 Guru dan Tabel 4.2 Siswa), jadi naskah di bawah hanya memakai itu.

| # | Poin | Isi di naskah | Dipakai di video? |
|---|------|---------------|-------------------|
| 1 | Sign In | 1 layar, login email + password lewat Firebase Auth, lalu diarahkan sesuai peran | Ya |
| 2 | Alur latihan siswa | Dashboard → Konfirmasi Latihan → Latihan → Selesai Latihan (4 layar) | **Ya, inti video** |
| 3 | Materi dan riwayat skor siswa | Data Materi, Detail Materi, Riwayat Skor, Detail Riwayat Skor | Ya |
| 4 | Profil dan Tentang (siswa) | 2 layar | Tidak, kurang menarik untuk 1 menit |
| 5 | Menu guru | 9 menu di dashboard guru | Ya |
| 6 | CRUD guru | Tambah, edit, hapus untuk Latihan, Kelas, Tahun Ajaran, Siswa, Materi | Ya, satu kalimat saja |
| 7 | Jumlah layar | 1 sign in + 30 guru + 10 siswa = 41 layar | Tidak disebut (lihat temuan #4) |

**Angle:** tur singkat satu jalur: login → latihan → skor → sisi guru.

---

## 2. Naskah 60 detik

| Waktu | Visual (hanya dari `assets/`) | Voice over | Teks di layar |
|-------|-------------------------------|------------|---------------|
| 0:00–0:06 | Potongan cepat `02-siswa-dashboard.png`, `04-siswa-latihan.png`, `05-siswa-selesai.png` | "Ini tampilan aplikasi Belajar Membaca. Alur latihan siswa cuma empat layar. Yuk, kita lihat." | **Tampilan aplikasi** |
| 0:06–0:15 | `01-signin.png`, lalu `02-siswa-dashboard.png` dan `12-guru-dashboard.png` berdampingan | "Pertama, login pakai email dan password lewat Firebase. Siswa langsung masuk ke dashboard siswa, guru masuk ke dashboard guru." | Login → Dashboard sesuai peran |
| 0:15–0:28 | Urutan `02-siswa-dashboard.png` → `03-siswa-konfirmasi.png` → `04-siswa-latihan.png` → `05-siswa-selesai.png`, tiap layar muncul bersamaan dengan kata yang disebut | "Dari dashboard, siswa memilih latihan, lalu muncul konfirmasi dengan tombol mulai. Soal tampil sesuai materi. Selesai semua soal, aplikasi menampilkan skor akhir dan umpan balik." | 1 Dashboard<br>2 Konfirmasi<br>3 Latihan<br>4 Selesai |
| 0:28–0:38 | `06-siswa-materi.png`, `08-siswa-riwayat.png`, `09-siswa-detail-riwayat.png` | "Siswa juga bisa membuka materi dan melihat riwayat skor. Di detail skor, tampil skor lengkap beserta jawaban siswa." | Materi · Riwayat skor · Detail skor |
| 0:38–0:53 | `12-guru-dashboard.png`, lalu `13-guru-data-latihan.png` dan `14-guru-data-siswa.png` | "Sisi guru punya sembilan menu: Dashboard, Data Latihan, Data Kelas, Tahun Ajaran, Siswa, Riwayat Skor, Materi, Profil, dan Tentang. Data latihan, kelas, tahun ajaran, siswa, dan materi bisa ditambah, diedit, dan dihapus." | 9 menu guru<br>Tambah · Edit · Hapus |
| 0:53–1:00 | End card (nama aplikasi, teks saja, tanpa gambar karangan) | "Part empat: hasil pengujiannya. Follow ya." | Part 4: hasil pengujian |

**Total voice over:** 114 kata, sekitar 48–52 detik dengan tempo bicara normal. Sisa waktu dipakai untuk transisi antar-layar dan end card.

---

## 3. Fakta tampilan yang terverifikasi dari teks naskah

Hanya yang tertulis di bagian ini yang boleh dikatakan atau ditulis di video.

| Layar | Yang terverifikasi | Sumber di naskah |
|-------|--------------------|------------------|
| Sign In | Guru memasukkan email dan password; Firebase Auth berhasil login dan diarahkan ke dashboard guru. Siswa juga login dengan email dan password valid, lalu diarahkan ke dashboard | Tabel 4.1 no. 1, Tabel 4.2 no. 1 |
| Dashboard guru | Setelah login tampil menu: Dashboard, Data Latihan, Data Kelas, Tahun Ajaran, Siswa, Riwayat Skor, Materi, Profil, Tentang | Tabel 4.1 no. 2 |
| Dashboard siswa | Menampilkan informasi ringkasan dan navigasi utama siswa | Tabel 4.2 no. 2 |
| Konfirmasi Latihan | Siswa memilih latihan yang tersedia; aplikasi menampilkan detail latihan dan tombol mulai | Tabel 4.2 no. 3 |
| Latihan | Aplikasi menampilkan soal latihan sesuai materi; soal tampil dan dapat dijawab | Tabel 4.2 no. 4 |
| Selesai Latihan | Setelah seluruh soal selesai, aplikasi menampilkan skor akhir dan umpan balik; skor dapat disimpan | Tabel 4.2 no. 5 |
| Data Materi, Detail Materi | Daftar materi tampil sesuai database; memilih satu materi menampilkan isi detailnya | Tabel 4.2 no. 6–7 |
| Riwayat Skor, Detail Riwayat Skor | Daftar skor siswa muncul berdasarkan waktu; detail menampilkan skor lengkap dan jawaban siswa | Tabel 4.2 no. 8–9 |
| Profil, Tentang (siswa) | Profil menampilkan informasi siswa dari Firebase; Tentang menampilkan informasi aplikasi/peneliti | Tabel 4.2 no. 10–11 |
| CRUD guru | Tambah, edit, hapus tersedia untuk Latihan, Kelas, Tahun Ajaran, Siswa, Materi (disimpan di Firestore) | Tabel 4.1 no. 3–14 dan 16–18 |
| Riwayat Skor (guru) | Menampilkan data dari koleksi riwayat_skor, skor sesuai siswa | Tabel 4.1 no. 15 |

### Yang TIDAK ada di teks naskah (jangan ditebak)

Warna dan tema, tata letak tiap layar, ikon, ilustrasi atau maskot, jenis huruf, teks persis di tombol dan judul layar, posisi tombol rekam, bentuk tampilan skor (angka, persen, bintang), tampilan transkrip, jumlah soal per latihan di layar, dan urutan menu di dashboard. Semuanya hanya bisa diambil dari screenshot.

---

## 4. Daftar aset yang dibutuhkan (taruh di folder `assets/` di samping file ini)

Ambil dari screenshot Bab 4.1 (nomor halaman mengikuti Daftar Isi naskah).

| File | Layar | Hlm. naskah | Sudah ada? |
|------|-------|-------------|-----------|
| `01-signin.png` | Sign In | 162 | ☐ |
| `02-siswa-dashboard.png` | Siswa Dashboard | 178 | ☐ |
| `03-siswa-konfirmasi.png` | Siswa Konfirmasi Latihan | 178 | ☐ |
| `04-siswa-latihan.png` | Siswa Latihan | 179 | ☐ |
| `05-siswa-selesai.png` | Siswa Selesai Latihan | 179 | ☐ |
| `06-siswa-materi.png` | Siswa Data Materi | 180 | ☐ |
| `08-siswa-riwayat.png` | Siswa Riwayat Skor | 181 | ☐ |
| `09-siswa-detail-riwayat.png` | Siswa Detail Riwayat Skor | 181 | ☐ |
| `12-guru-dashboard.png` | Guru Dashboard | 163 | ☐ |
| `13-guru-data-latihan.png` | Guru Data Latihan | 163 | ☐ |
| `14-guru-data-siswa.png` | Guru Data Siswa | 171 | ☐ |

Rekomendasi ekspor: screenshot per layar, PNG, tanpa bingkai halaman PDF.

---

## 5. Caption

> Alur latihan membaca siswa kelas 1 di aplikasiku cuma empat layar: dashboard → konfirmasi → latihan → skor akhir. 📱
>
> Ini part 3 dari seri skripsiku: aplikasi "Belajar Membaca" untuk siswa kelas 1 SDN 4 Cijoho Landeuh. Guru juga punya dashboard sendiri untuk mengelola latihan, kelas, siswa, dan materi.
>
> Part 4: hasil pengujiannya. Follow biar tidak ketinggalan.

**Hashtag:** #skripsi #teknikinformatika #uiuxdesign #aplikasiandroid #unity #firebase #belajarmembaca #uniku #mahasiswaIT

---

## 6. Catatan produksi

- **Privasi siswa:** layar Profil, Riwayat Skor, dan Data Siswa bisa memuat nama siswa asli. Blur atau pakai data dummy sebelum dipublikasikan.
- **Jangan sebut "Hugging Face" atau skor persen di part ini**, karena tidak terlihat dari teks layar. Itu sudah dibahas di part 1 dan 2.
- **Hook alternatif:**
  1. "Empat layar saja, dan anak kelas 1 sudah bisa latihan membaca dengan skor otomatis."
  2. "Beginilah tampilan aplikasi skripsiku, dari login sampai skor akhir."

---

## 7. Temuan di Bab 4.1 dan 4.2.1 yang perlu diperbaiki di naskah

1. **Hampir semua keterangan gambar di 4.1 bernomor "Gambar 3.21"** (hasil salin-tempel), dan Sign In bernomor "Gambar 3.19". Sementara Daftar Gambar memakai Gambar 4.1 sampai 4.42. Di Daftar Gambar, nomor 4.31 dan 4.32 sama-sama berjudul "Desain Antarmuka Guru Tentang Peneliti", padahal salah satunya seharusnya Profil. Di badan naskah, bagian 4.1.3.29 (Profil) pun bergambar berjudul "Tentang Peneliti".
2. **Kalimat pembuka 4.1.3.1 (Dashboard guru) berbunyi "Desain Antarmuka Guru Sign In adalah sebagai berikut"**, kesalahan yang sama dengan Bab 3.
3. **Bab 4.1 hanya berisi gambar tanpa penjelasan.** Satu atau dua kalimat per layar (fungsi dan alurnya) akan membantu saat sidang, dan bahannya sudah ada di tabel blackbox.
4. **Jumlah layar guru berbeda antara Bab 3 dan Bab 4.** Bab 3 punya 31 antarmuka guru (termasuk 3.4.2.24 Detail Riwayat Skor Siswa), Bab 4 hanya 30. Layar "Detail Riwayat Skor Siswa" tidak punya sub-bab sendiri di 4.1 dan hanya muncul sebagai keterangan gambar di 4.1.3.23.
5. **Cara login tidak seragam.** Bab 1 bagian 1.4 menyebut "username dan password", sedangkan pengujian blackbox (Tabel 4.1 dan 4.2) memakai email dan password lewat Firebase Auth.
6. **Nomor halaman di Daftar Gambar tidak sinkron dengan Daftar Isi.** Contoh: Gambar 4.1 (Sign In) tertulis hlm. 85, sedangkan Daftar Isi menempatkan Sign In di hlm. 162.
