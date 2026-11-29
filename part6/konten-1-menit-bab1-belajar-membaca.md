# Konten 1 Menit: Bab 1 Skripsi "Belajar Membaca" (Rabin-Karp)

**Sumber:** Naskah SHP, Wira Sukma Saputra (20210810075), Bab I Pendahuluan
**Format:** Reels / TikTok / Shorts, 9:16, durasi 60 detik
**Gaya:** aku-form, santai tapi jelas, tidak terlalu akademis

---

## 1. Hasil analisis Bab 1

Inti Bab 1 yang paling layak dijadikan konten, diurutkan dari yang paling "mengait":

| # | Poin | Isi di naskah | Dipakai di video? |
|---|------|---------------|-------------------|
| 1 | Masalah nyata | Guru kelas 1 SDN 4 Cijoho Landeuh melatih baca kata dan kalimat satu per satu, waktu terbatas, belum ada media latihan mandiri | Ya, jadi pembuka masalah |
| 2 | Solusi | Aplikasi "Belajar Membaca": siswa membaca lewat suara, suara jadi teks, lalu dicocokkan dengan kunci jawaban | Ya |
| 3 | Algoritma | Rabin-Karp: preprocessing, k-gram, hashing, similarity | Ya, versi sederhana |
| 4 | Contoh hitungan | "kita punya banyak buku" vs "kita punya buku" | Ya, jadi demo (angka sudah dikoreksi, lihat bagian 5) |
| 5 | Stack | Unity 2D, C#, Firebase | Opsional, cukup teks kecil di layar |
| 6 | Metode | Prototyping, blackbox/whitebox, UAT | Tidak, simpan untuk part 2 |
| 7 | Perbandingan Rabin-Karp 51% vs Jaro-Winkler 35% | Dikutip dari Sirait (2022), konteksnya kemiripan dokumen | Tidak, konteksnya beda dengan aplikasi ini |

**Angle:** satu kalimat yang kurang satu kata ("banyak") sebagai pancingan, lalu jelaskan bagaimana komputer menilainya.

---

## 2. Naskah 60 detik

| Waktu | Visual | Voice over | Teks di layar |
|-------|--------|------------|---------------|
| 0:00–0:06 | Dua kalimat muncul bergantian: kunci vs bacaan siswa, kata "banyak" menghilang | "Anak kelas 1 SD membaca: 'kita punya buku'. Padahal kuncinya: 'kita punya banyak buku'. Nilainya berapa?" | **Kunci:** kita punya banyak buku<br>**Siswa:** kita punya buku<br>**Nilainya berapa?** |
| 0:06–0:19 | Ilustrasi guru dan deretan siswa antre membaca, jam dinding berputar | "Di SDN 4 Cijoho Landeuh, guru melatih membaca satu per satu. Makan waktu lama, jam pelajaran terbatas. Dan belum ada media latihan mandiri yang bisa mengecek bacaan mereka secara otomatis." | Latihan baca satu per satu = lama<br>Belum ada pengecekan otomatis |
| 0:19–0:30 | Rekaman layar aplikasi: tombol rekam, siswa (ilustrasi/tangan saja) membaca, teks muncul | "Jadi aku bikin aplikasi 'Belajar Membaca'. Siswa tinggal membaca lewat suara. Suaranya diubah jadi teks, lalu dicocokkan dengan kunci jawaban pakai algoritma Rabin-Karp." | Belajar Membaca<br>Suara → Teks → Cocokkan |
| 0:30–0:41 | Animasi kalimat dipotong jadi kotak 4 huruf, tiap kotak berubah jadi angka | "Caranya: kalimat dibersihkan dulu, lalu dipecah jadi potongan 4 huruf. Tiap potongan diubah jadi angka hash. Kalau angkanya sama, berarti potongannya cocok. Dari situ keluar persentase kemiripan." | kita \| itap \| tapu \| apun …<br>kita = **1605** |
| 0:41–0:53 | Dua deret kotak dibandingkan, 8 kotak menyala, angka persen naik | "Contoh tadi: delapan potongan cocok, jadi skornya sekitar 61 persen. Siswa langsung tahu, ada kata yang terlewat." | 8 potongan cocok<br>**±61%** |
| 0:53–1:00 | Logo/nama aplikasi, tag stack kecil | "Guru terbantu, siswa bisa latihan mandiri. Part dua: gimana hasil ujinya? Follow ya." | Unity · C# · Firebase<br>Part 2: hasil pengujian |

**Total voice over:** 126 kata, sekitar 52–57 detik dengan tempo bicara normal. Sisa 3–8 detik buat jeda dan efek. Kalau mau lebih santai tempo bicaranya, kata-katanya masih muat.

---

## 3. Caption

> Satu kata hilang, nilainya jadi berapa? 👀
>
> Ini bagian dari skripsiku: aplikasi "Belajar Membaca" buat siswa kelas 1 SDN 4 Cijoho Landeuh. Bacaan siswa dicek otomatis pakai algoritma Rabin-Karp, jadi guru tidak perlu mengecek satu per satu.
>
> Part 2: hasil pengujiannya. Follow biar tidak ketinggalan.

**Hashtag:** #skripsi #teknikinformatika #rabinkarp #aplikasibelajar #belajarmembaca #unity #uniku #mahasiswaIT

---

## 4. Catatan produksi

- **Visual siswa:** jangan tampilkan wajah siswa. Pakai ilustrasi, tangan di layar, atau rekaman layar aplikasi saja.
- **Konteks pemakaian:** di naskah, siswa kelas 1 belum boleh membawa ponsel ke sekolah. Aplikasi dipakai di kelas bersama guru dan di rumah bersama orang tua. Kalau ada B-roll, sesuaikan dengan itu.
- **Nama narasumber:** kalau mau menyebut Ibu Sri Yani Rahmawati, S.Pd. di video, minta izin dulu.
- **Hook alternatif** (untuk A/B test):
  1. "Komputer bisa menilai bacaan anak SD cuma dari angka. Ini caranya."
  2. "Guru kelas 1 harus mendengarkan siswa membaca satu per satu. Aku bikin aplikasinya."

---

## 5. Temuan di Bab 1 yang perlu diperbaiki di naskah

Waktu menyusun contoh demo, aku hitung ulang contoh di bagian 1.9.3. Ada beberapa hal yang tidak konsisten, sebaiknya dibereskan sebelum naskah final atau sidang:

1. **Contoh similarity tidak nyambung dengan contoh kalimatnya (hlm. 22–23).** Naskah menulis Nt = 36, Nx = 34, Ny = 42, hasil 94,74%. Nt tidak mungkin lebih besar dari Nx, dan jumlahnya tidak cocok dengan contoh "kita punya banyak buku". Kalau dihitung dari contoh itu sendiri (k = 4): Nx = 16, Ny = 10, Nt = 8, jadi S = (2 × 8) / (16 + 10) × 100 = **61,54%**. Angka inilah yang dipakai di video.
2. **Tabel 1.2 (Kunci Jawaban) isinya k-gram dari "kitapunyabuku"**, padahal kuncinya "kitapunyabanyakbuku" (16 k-gram, bukan 10). Akibatnya Tabel 1.2 dan Tabel 3 identik, seolah 100% cocok.
3. **Hash "itap" salah.** Naskah menulis 1580. Dengan rumus yang sama (basis 2): 105×8 + 116×4 + 97×2 + 112×1 = **1610**. Sembilan hash lainnya sudah benar.
4. **Mesin speech-to-text disebut dua versi.** Bagian 1.4 menyebut Google Speech API, bagian 1.9.2 menyebut Hugging Face. Perlu diseragamkan. Di video aku sengaja tidak menyebut namanya.
5. **Tahap Filtering** dijelaskan sebagai "mengambil kata-kata penting", padahal filtering biasanya membuang kata umum (stopword). Contoh hasilnya juga tidak berubah dari tahap sebelumnya, jadi pembaca bisa bingung apa fungsinya.
