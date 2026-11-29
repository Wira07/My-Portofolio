# Konten 1 Menit Part 2: Bab 3 Skripsi "Belajar Membaca" (Rabin-Karp)

**Sumber:** Naskah SHP, Wira Sukma Saputra (20210810075), Bab III Analisis dan Perancangan
**Format:** Reels / TikTok / Shorts, 9:16, durasi 60 detik
**Gaya:** aku-form, santai tapi jelas, sambungan dari part 1
**Seri:** Part 1 = masalah + Rabin-Karp (Bab 1) → **Part 2 = cara kerja aplikasi (Bab 3)** → Part 3 = tampilan aplikasi (Bab 4) → Part 4 = hasil pengujian dan kesimpulan

---

## 1. Hasil analisis Bab 3

| # | Poin | Isi di naskah | Dipakai di video? |
|---|------|---------------|-------------------|
| 1 | Analisis masalah (3.1.1) | Guru melatih satu per satu, media cuma buku paket, belum ada pengecekan otomatis | Ya, sekilas (sudah dibahas di part 1) |
| 2 | 5 kebutuhan fungsional (3.1.2) | Latihan membaca kelas 1, speech recognition, pencocokan Rabin-Karp, simpan skor tiap sesi, tampil riwayat skor | Ya, jadi jembatan ke alur |
| 3 | Sistem berjalan vs usulan (3.1.4–3.1.5) | Rich picture: guru + siswa + buku vs guru + siswa + aplikasi | Opsional sebagai visual |
| 4 | **3 tahap penyelesaian masalah (3.2)** | Rekam audio → konversi audio ke teks → pencocokan Rabin-Karp | **Ya, inti video** |
| 5 | Skenario "Belajar Membaca" (BECA.UC-01) | 11 langkah: pilih menu, konfirmasi, materi tampil, baca dan rekam, ubah ke teks, cocokkan, hitung persen, skor per materi, jumlahkan, simpan riwayat | Ya, bagian loop dan simpan |
| 6 | Use case dua aktor + 8 skenario | Siswa: belajar, lihat materi, riwayat skor. Guru: kelola siswa, kelas, tahun ajaran, latihan, materi, plus pantau riwayat skor | Ya, bagian dua peran |
| 7 | Perancangan antarmuka (3.4) | 42 rancangan layar: 1 sign in, 31 guru, 10 siswa | Ya sebagai visual, detail untuk part 3 |
| 8 | Kebutuhan non-fungsional (3.1.3) | Unity 2022.3.22f1, VS Code, Photoshop 2023, uji di Android 14 | Tidak, cukup tag kecil di layar kalau mau |
| 9 | Activity, class, sequence diagram | Diagram UML per fitur | Tidak, terlalu teknis untuk 1 menit |

**Angle:** "di balik satu kali latihan membaca ada tiga proses". Penonton diajak mengikuti jalur satu kalimat dari suara sampai skor.

---

## 2. Naskah 60 detik

| Waktu | Visual | Voice over | Teks di layar |
|-------|--------|------------|---------------|
| 0:00–0:07 | Layar aplikasi, tombol rekam ditekan, gelombang suara muncul | "Satu kali anak kelas 1 membaca di aplikasiku, ada tiga proses di balik layar. Apa saja?" | **3 proses di balik layar** |
| 0:07–0:19 | Catatan analisis muncul satu per satu: guru melatih satu per satu, buku paket, belum ada cek otomatis | "Sebelum ngoding, aku analisis masalahnya dulu: guru melatih satu per satu, medianya cuma buku paket. Dari situ keluar lima kebutuhan fungsional, intinya baca lewat suara, nilai otomatis, simpan skor." | Analisis → 5 kebutuhan fungsional |
| 0:19–0:34 | Flowchart tiga kotak menyala berurutan: ikon mikrofon, ikon teks, ikon algoritma, lalu angka persen | "Tiga prosesnya: satu, suara siswa direkam lewat mikrofon. Dua, suaranya diubah jadi teks pakai speech recognition di Unity. Tiga, teksnya dicocokkan dengan kunci jawaban pakai Rabin-Karp, lalu keluar skor dalam persen." | 1 Rekam suara<br>2 Suara → teks<br>3 Cocokkan (Rabin-Karp) → skor % |
| 0:34–0:44 | Layar skor per materi, lalu total skor dan tanggal tersimpan ke database | "Skor tiap materi langsung tampil. Kalau materinya habis, semua skor dijumlahkan, lalu riwayatnya disimpan ke database, lengkap dengan tanggal dan waktu." | Skor per materi<br>Total skor + riwayat tersimpan |
| 0:44–0:54 | Dua ikon peran (siswa dan guru) dengan daftar menu masing-masing | "Aplikasinya punya dua peran. Siswa belajar dan melihat riwayat skor. Guru mengelola siswa, kelas, tahun ajaran, dan materi, sekaligus memantau skor." | Siswa: belajar, materi, riwayat skor<br>Guru: kelola data + pantau skor |
| 0:54–1:00 | Potongan beberapa layar aplikasi, logo/nama aplikasi | "Part tiga: kita lihat tampilan aplikasinya. Follow ya." | Part 3: tampilan aplikasi |

**Total voice over:** 126 kata, sekitar 52–57 detik dengan tempo bicara normal. Sisa 3–8 detik buat jeda dan efek.

---

## 3. Caption

> Di balik satu kali latihan membaca anak kelas 1, ada tiga proses: rekam, ubah jadi teks, lalu dicocokkan pakai Rabin-Karp. 🎙️➡️📝➡️✅
>
> Ini part 2 dari seri skripsiku: aplikasi "Belajar Membaca" untuk siswa kelas 1 SDN 4 Cijoho Landeuh. Siswa belajar dan melihat riwayat skor, guru mengelola data dan memantau perkembangan.
>
> Part 3: tampilan aplikasinya. Follow biar tidak ketinggalan.

**Hashtag:** #skripsi #teknikinformatika #rabinkarp #speechrecognition #unity #aplikasibelajar #belajarmembaca #uniku #mahasiswaIT

---

## 4. Catatan produksi

- **Visual dari naskahmu sendiri:** Gambar 3.4 (flowchart Rabin-Karp), Gambar 3.5 (use case), dan antarmuka siswa Gambar 3.55–3.58 (dashboard, konfirmasi latihan, latihan, selesai latihan). Aku hanya membaca teks naskahnya, bukan gambarnya, jadi cek dulu apakah gambar-gambar itu sudah sesuai dengan versi aplikasi terakhir.
- **Siswa tidak ditampilkan:** pakai rekaman layar atau tangan saja, tanpa wajah.
- **Penyebutan teknologi:** voice over cukup bilang "speech recognition di Unity". Nama "Hugging Face" boleh muncul sebagai teks kecil kalau mau.
- **Hook alternatif** (untuk A/B test):
  1. "Bagaimana komputer tahu anak kelas 1 salah membaca atau tidak? Ini tiga langkahnya."
  2. "Aku petakan dulu semuanya sebelum ngoding. Ini alur aplikasi skripsiku."

---

## 5. Temuan di Bab 3 yang perlu diperbaiki di naskah

1. **Contoh hitungan yang sama dari Bab 1 diulang di sini, dengan kesalahan yang sama (hlm. 102–104).** Tabel 3.6 dan 3.7 memuat k-gram "kitapunyabuku" untuk kunci jawaban dan untuk jawaban siswa, hash "itap" tertulis 1580 (hitungan benar 1610), dan perhitungan similarity memakai Nt = 36, Nx = 34, Ny = 42 → 94,74%. Dari contoh kalimatnya sendiri, hasil yang benar 61,54% (Nx = 16, Ny = 10, Nt = 8). Perbaiki di Bab 1 dan Bab 3 sekaligus supaya tetap sama.
2. **Header kolom Tabel 3.7 (Jawaban Siswa) tertulis "Kunci Jawaban (K-Gram)" dan "Kunci Jawaban (hashing)"** (hlm. 103). Seharusnya "Jawaban Siswa".
3. **Speech-to-text: Bab 3 konsisten Hugging Face** (3.2.2 dan skenario Belajar Membaca langkah 6, sama dengan Bab 1 bagian 1.9.2). Yang berbeda hanya butir di Bab 1 bagian 1.4 yang menyebut Google Speech API, jadi kemungkinan besar itu yang perlu diganti.
4. **Kebutuhan non-fungsional (3.1.3) menjanjikan tiga aspek, tapi hanya dua yang dibahas.** Pembuka bagian itu menyebut perangkat keras, perangkat lunak, **dan pengguna**, sedangkan sub-babnya hanya 3.1.3.1 (perangkat keras) dan 3.1.3.2 (perangkat lunak).
5. **Salah judul di antarmuka guru (hlm. 140–141).** Bagian 3.4.2.1 (Dashboard) dibuka dengan kalimat "Antarmuka Guru Sign In adalah sebagai berikut", dan Gambar 3.25 di bagian 3.4.2.2 (Data Latihan) diberi keterangan "Antarmuka Guru Dashboard".
6. **Istilah tidak seragam:** menu yang sama disebut "Kelola Data Belajar Membaca" di diagram skenario (3.3.2.7) dan "Data Latihan" di antarmuka (3.4.2.2).
