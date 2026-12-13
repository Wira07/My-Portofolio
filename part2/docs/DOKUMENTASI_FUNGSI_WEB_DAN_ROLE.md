# Dokumentasi Fungsi Website, Hak Akses & Panduan 3 Role — techop.id

Dokumen ini menjelaskan fungsi keseluruhan platform **techop.id**, mekanisme otorisasi berbasis **3 role pengguna** (*Administrator*, *Staff Operasional*, dan *User/Klien*), serta dokumentasi visual dari halaman publik (sebelum login) hingga seluruh modul di masing-masing panel role.

Seluruh hasil tangkapan layar disimpan secara terstruktur di folder khusus [`docs/screenshots/`](docs/screenshots/).

---

## 1. Ringkasan Aplikasi techop.id

**techop.id** adalah platform layanan teknologi (*software house & digital solutions*) berbasis **Laravel** yang menggabungkan:
- **Website Perusahaan Publik** (Tailwind CSS + Blade Templates) untuk menampilkan profil perusahaan, layanan, studi kasus/portfolio, tim, artikel blog, FAQ, dan formulir konsultasi.
- **Sistem Autentikasi Multi-Role** dengan proteksi middleware, pembatasan percobaan login (*rate throttle*), dan verifikasi OTP email untuk akun klien.
- **Panel Operasional & Portal Layanan** (AdminLTE 4 / Bootstrap 5) yang dipisahkan ke dalam 3 panel sesuai peran pengguna:
  1. **Panel Administrator (`/admin`)** — kendali penuh konten website, transaksi, order & deliverable, user, chat, forum, promo, hingga monitoring panel staff.
  2. **Panel Staff Operasional (`/staff`)** — pengelolaan transaksi kasir/POS, pembuatan & pembaruan order, data klien (*read-only*), serta laporan keuangan beserta ekspor dokumen.
  3. **Portal Klien / User (`/panel`)** — pemesanan layanan, pelacakan progres proyek secara real-time, tagihan & unduh invoice PDF, unduh file deliverable, ulasan/review, chat admin, dan forum komunitas.

### Alur Akses & Arsitektur 3 Role

```mermaid
flowchart TD
    Visitor["Pengunjung (Belum Login)\n/, /portfolio, /blog, /layanan/*, /kontak"]
    Login["Halaman Login & Register\n/login, /register, /verify-otp"]

    AdminMW["AdminMiddleware\n(role === 'admin')"]
    StaffMW["StaffMiddleware\n(role in ['admin', 'staff'])"]
    UserMW["Auth Middleware\n(email_verified_at != null)"]

    AdminPanel["Panel Administrator\n/admin/*"]
    StaffPanel["Panel Staff Operasional\n/staff/*"]
    UserPanel["Portal Klien / User\n/panel/*"]

    Visitor -->|"Klik Portal / Masuk"| Login
    Login -->|"admin@techop.id"| AdminMW --> AdminPanel
    Login -->|"rifa@gmail.com"| StaffMW --> StaffPanel
    Login -->|"wiralodrasaputra07@gmail.com"| UserMW --> UserPanel
    AdminPanel -.->|"Monitoring Staff\n(hasAdminAccess = true)"| StaffPanel
```

---

## 2. Penjelasan 3 Role & Matriks Hak Akses (RBAC)

### 2.1 Mekanisme Autentikasi & Middleware

Berdasarkan `app/Http/Controllers/AuthController.php`, `app/Models/User.php`, `app/Http/Middleware/AdminMiddleware.php`, dan `app/Http/Middleware/StaffMiddleware.php`:

1. **Pemeriksaan Status Aktif**: Setiap pengguna yang login harus memiliki `is_active = true`; akun nonaktif otomatis ditolak.
2. **Role `admin` (`isAdmin()`)**:
   - Melewati verifikasi OTP email (*bypass OTP*) dan langsung diarahkan ke `/admin` (`admin.dashboard`).
   - Dilindungi oleh middleware `['auth', 'admin']` (`AdminMiddleware`), yang menolak akses selain `role === 'admin'` dengan HTTP `403`.
   - Karena `hasAdminAccess()` mengembalikan `true` untuk `['admin', 'staff']`, akun `admin` juga dapat membuka `/staff` untuk keperluan *Monitoring Staff*.
3. **Role `staff` (`isStaff()`)**:
   - Melewati verifikasi OTP email (*bypass OTP*) dan langsung diarahkan ke `/staff` (`staff.dashboard`).
   - Dilindungi oleh middleware `['auth', 'staff']` (`StaffMiddleware`).
   - Tidak dapat mengakses rute `/admin/*` (ditolak dengan HTTP `403`).
4. **Role `user` (Klien)**:
   - Wajib memiliki `email_verified_at` (terverifikasi OTP email). Jika belum terverifikasi, `AuthController::login` mengirim OTP baru dan mengarahkan ke `/verify-otp`.
   - Setelah login diarahkan ke `/panel` (`user.dashboard`) yang dilindungi middleware `auth`.
   - Tidak dapat mengakses `/admin/*` maupun `/staff/*`.

### 2.2 Matriks Hak Akses Fitur

| Modul / Fitur | Publik (Guest) | User / Klien (`/panel`) | Staff (`/staff`) | Admin (`/admin`) |
| :--- | :---: | :---: | :---: | :---: |
| Halaman Beranda, Layanan, Portfolio, Blog, Tim, Harga, Kontak | Lihat | Lihat | Lihat | Lihat |
| Kirim Pesan Konsultasi (`/kontak`) | Ya | Ya | Ya | Ya |
| Registrasi & Verifikasi OTP Email | Ya | - | - | - |
| Dashboard Ringkasan & Live Progress Order | - | Milik Sendiri | Operasional & POS | Statistik Global |
| Order Layanan & Pilih Metode Pembayaran | - | Buat & Lihat Milik Sendiri | Buat, Edit & Kelola POS | CRUD Penuh |
| Upload / Hapus File Deliverable Proyek | - | Download Milik Sendiri | - | Upload & Hapus |
| Invoice & Unduh PDF Invoice | - | Lihat & Download Milik Sendiri | - | Terkelola via Order |
| Data Klien | - | Profil Sendiri | Lihat (*Read-Only*) | Kelola Akun User |
| Laporan Keuangan & Ekspor (PDF/Excel/Word) | - | - | Lihat & Ekspor | Akses via Monitoring Staff |
| Review & Rating Layanan | Lihat Testimoni | Tulis Review Order | - | Approve & Hapus |
| Chat Real-Time dengan Admin | - | Kirim & Terima | - | Balas Semua Klien |
| Forum Community (Topik, Balasan, Status PRO) | - | Baca, Topik, Balas | - | Kelola Channel, Pin, Lock, Solusi |
| CRUD Layanan, Portfolio, Blog, Tim, Testimoni, Klien, FAQ, Harga, Alur Order | - | - | - | Penuh |
| Promo & Floating Alert Widget | Lihat Widget | Lihat Widget | Lihat Widget | CRUD & Toggle Aktif |
| Pengaturan Website & Manajemen User | - | - | - | Penuh |

### 2.3 Akun Uji Coba Lokal (3 Role)

| Role | Email | Password | Prefix Panel | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| **Administrator** | `admin@techop.id` | `admin123` | `/admin` | Hak akses penuh seluruh sistem & monitoring staff |
| **Staff Operasional** | `rifa@gmail.com` | `12121212` | `/staff` | Panel operasional POS, order, klien (*read-only*), & laporan |
| **User / Klien** | `wiralodrasaputra07@gmail.com` | `wira1212` | `/panel` | Portal klien untuk order, invoice, review, chat, & forum |

> [!WARNING]
> Kredensial di atas hanya digunakan untuk pengujian pada environment lokal. Pastikan seluruh password dan akun demo diganti sebelum deploy ke server produksi.

---

## 3. Bagian 1 — Tampilan Utama & Halaman Publik (Sebelum Login)

Halaman publik dirancang sebagai etalase profesional **techop.id** yang dapat diakses siapa saja sebelum masuk ke portal akun. Folder penyimpanan: [`docs/screenshots/01-frontend/`](docs/screenshots/01-frontend/).

### 3.1 Beranda Utama — Hero & Showcase Produk (`/`)
Menampilkan *navbar* korporat *frosted-glass* (`Layanan`, `Portfolio`, `Tentang`, `Tim`, `Blog`, `FAQ`, toggle tema, menu `Portal`, tombol `Hubungi Kami`), *headline* utama, metrik ringkas (`100+`, `99%`, `24/7`), serta pratinjau proyek interaktif *Enterprise Showcase*.

![Halaman Utama Hero techop.id](docs/screenshots/01-frontend/01-home-hero.png)

### 3.2 Seksi Layanan & Kapabilitas (`/#layanan`)
Menampilkan seluruh layanan aktif dari database (seperti *Upload Repository & Jurnal Ilmiah*, *Google Apps Script*, *Aplikasi Mobile*, *Website Development*, *Desain UI/UX*, dan *Game Development*) dalam grid 3 kolom yang terhubung ke halaman detail layanan masing-masing.

![Seksi Layanan Utama techop.id](docs/screenshots/01-frontend/02-home-layanan-tentang.png)

### 3.3 Seksi Portfolio & Studi Kasus (`/#portfolio`)
Menampilkan karya pilihan dengan filter kategori langsung (*Semua Proyek*, *Website*, *Mobile Apps*, *UI/UX Design*, *Game Dev*) yang mengarah ke studi kasus lengkap tiap proyek.

![Seksi Portfolio Halaman Utama](docs/screenshots/01-frontend/03-home-portfolio-alur.png)

### 3.4 Banner CTA & Footer Peta Indonesia (`/#footer`)
Menampilkan banner ajakan konsultasi (*Konsultasi Gratis* & *WhatsApp*) yang menyambung ke footer korporat dengan latar **Peta Vektor Digital Indonesia**, informasi layanan, navigasi perusahaan, dan kontak operasional.

![CTA Banner dan Footer Peta Indonesia techop.id](docs/screenshots/01-frontend/04-home-footer-indonesia.png)

### 3.5 Halaman Katalog Portfolio (`/portfolio`)
Menampilkan daftar lengkap studi kasus dengan paginasi, filter kategori via query string (`?category=website|mobile|uiux|games`), label klien, dan tautan *Live Demo* jika tersedia.

![Halaman Katalog Portfolio](docs/screenshots/01-frontend/05-portfolio.png)

### 3.6 Halaman Detail Layanan (`/layanan/website-development`)
Menyajikan nilai tambah layanan (*highlights*), deskripsi lengkap, proses kerja langkah demi langkah, target industri yang cocok, statistik kredibilitas, testimoni mini, dan CTA konsultasi.

![Halaman Detail Layanan Website Development](docs/screenshots/01-frontend/06-service-detail.png)

### 3.7 Halaman Blog & Wawasan Teknologi (`/blog`)
Menampilkan artikel edukatif yang dipublikasikan dengan filter kategori dan tag, estimasi waktu baca, jumlah tayangan (*views*), dan paginasi.

![Halaman Blog techop.id](docs/screenshots/01-frontend/07-blog.png)

### 3.8 Halaman Kontak & Kirim Brief (`/kontak`)
Menyediakan informasi kontak resmi (lokasi operasional Kuningan, WhatsApp `+62 812-1919-5308`, email `officialtechop@gmail.com`) serta formulir pengiriman brief proyek yang langsung tersimpan ke menu *Pesan Masuk* di panel admin.

![Halaman Hubungi Kami](docs/screenshots/01-frontend/08-kontak.png)

### 3.9 Halaman Login (`/login`)
Formulir autentikasi terpusat untuk ketiga role (`admin`, `staff`, dan `user`) lengkap dengan validasi sisi klien & server, fitur *Remember Me*, dan tautan *Lupa Password*.

![Halaman Login techop.id](docs/screenshots/01-frontend/09-login.png)

### 3.10 Halaman Registrasi Klien (`/register`)
Halaman pendaftaran akun klien baru dengan validasi email aktif (termasuk `NotDisposableEmail`) dan pengiriman kode OTP verifikasi melalui email sebelum akun dapat masuk ke `/panel`.

![Halaman Registrasi techop.id](docs/screenshots/01-frontend/10-register.png)

---

## 4. Bagian 2 — Panel Administrator (`/admin`)

Role **Administrator** (`admin@techop.id`) memiliki hak akses tertinggi untuk mengelola seluruh konten publik, data transaksi, file hasil proyek (*deliverable*), akun pengguna, komunikasi, serta memantau panel operasional staff. Folder penyimpanan: [`docs/screenshots/02-admin/`](docs/screenshots/02-admin/).

### 4.1 Dashboard Admin (`/admin`)
Menampilkan 8 kartu statistik utama (*Total Order*, *Order Menunggu*, *Pesan Masuk*, *Layanan Aktif*, *Portfolio*, *Artikel Blog*, *Anggota Tim*, *User Terdaftar*), grafik tren pesanan 7 hari terakhir, dan daftar order layanan terkini.

![Admin Dashboard](docs/screenshots/02-admin/01-dashboard.png)

### 4.2 Manajemen Layanan (`/admin/services`)
Mengelola daftar layanan yang tampil di halaman depan maupun portal klien (nama, slug, deskripsi, ikon, gradien warna, gambar, status aktif, dan urutan).

![Admin Manajemen Layanan](docs/screenshots/02-admin/02-services.png)

### 4.3 Manajemen Portfolio (`/admin/portfolios`)
Mengelola proyek studi kasus (judul, kategori, klien, gambar, galeri screenshot, URL live/embed, status *featured*, dan aktivasi).

![Admin Manajemen Portfolio](docs/screenshots/02-admin/03-portfolios.png)

### 4.4 Manajemen Artikel Blog (`/admin/blogs`)
Mengelola konten artikel blog, kategori blog (`/admin/blog-categories`), *insight box*, *key points*, *highlight quote*, waktu baca, artikel terkait, dan status publikasi.

![Admin Manajemen Blog](docs/screenshots/02-admin/04-blogs.png)

### 4.5 Manajemen Anggota Tim (`/admin/team`)
Mengelola profil tim yang ditampilkan di halaman publik dan detail profil (`/tim/{slug}`), termasuk jabatan, foto, tautan sosial media, keahlian (*skills*), dan statistik proyek.

![Admin Manajemen Tim](docs/screenshots/02-admin/05-team.png)

### 4.6 Manajemen Paket Harga (`/admin/pricing`)
Mengelola paket harga layanan (kategori reguler & mahasiswa, harga normal/diskon, badge populer, estimasi timeline, dan rincian fitur).

![Admin Manajemen Paket Harga](docs/screenshots/02-admin/06-pricing.png)

### 4.7 Manajemen Alur & Cara Order (`/admin/timelines`)
Mengatur tahapan metodologi & alur kerja (*5 Langkah Order*) yang muncul di beranda, lengkap dengan tombol toggle aktif/nonaktif dan daftar *deliverables* per tahap.

![Admin Alur dan Cara Order](docs/screenshots/02-admin/07-timelines.png)

### 4.8 Manajemen Order & Deliverables (`/admin/orders`)
Pusat kendali seluruh pesanan klien dan transaksi POS: memperbarui status pengerjaan (*pending*, *in progress*, *completed*, dsb.), status pembayaran, persentase progres, catatan pengembang, serta mengunggah/menghapus file hasil proyek (*order deliverables*).

![Admin Manajemen Order](docs/screenshots/02-admin/08-orders.png)

### 4.9 Moderasi Review Klien (`/admin/reviews`)
Meninjau, menyetujui (*approve*), atau menghapus ulasan yang dikirimkan klien setelah menyelesaikan pesanan. Review yang disetujui otomatis tampil di seksi testimoni publik.

![Admin Review Klien](docs/screenshots/02-admin/09-reviews.png)

### 4.10 Pesan Masuk / Kontak (`/admin/contacts`)
Membaca pesan konsultasi yang masuk dari formulir `/kontak`, menandai status dibaca/belum dibaca, serta mengelola tindak lanjut.

![Admin Pesan Masuk](docs/screenshots/02-admin/10-contacts.png)

### 4.11 Chat Users (`/admin/chat`)
Antarmuka *live messaging* antara administrator dan masing-masing klien terdaftar lengkap dengan indikator pesan belum dibaca dan *polling* pembaruan pesan.

![Admin Chat Users](docs/screenshots/02-admin/11-chat.png)

### 4.12 Forum Community (`/admin/forum`)
Mengelola channel diskusi forum (`/admin/forum/channels/*`), memoderasi topik (*pin*, *lock*, *close*, hapus), serta menandai balasan sebagai solusi terbaik.

![Admin Forum Community](docs/screenshots/02-admin/12-forum.png)

### 4.13 Promo & Floating Alert Widget (`/admin/promo`)
Mengatur pengumuman/promo mengambang yang muncul di sudut kanan bawah halaman publik (`promo-floating-alert.blade.php`), termasuk tema warna, badge, tombol CTA WhatsApp, dan status aktif.

![Admin Promo dan Alert](docs/screenshots/02-admin/13-promo.png)

### 4.14 Manajemen User (`/admin/users`)
Membuat, mengedit, mengaktifkan/menonaktifkan, dan mengelola hak peran akun (`admin`, `staff`, `user`) beserta status verifikasi pengguna.

![Admin Manajemen User](docs/screenshots/02-admin/14-users.png)

### 4.15 Pengaturan Website (`/admin/settings`)
Mengelola konfigurasi global situs seperti metadata, kontak resmi, informasi perusahaan, dan pengaturan sistem lainnya.

![Admin Pengaturan Website](docs/screenshots/02-admin/15-settings.png)

---

## 5. Bagian 3 — Panel Staff Operasional (`/staff`)

Role **Staff Operasional** (`rifa@gmail.com`) difokuskan pada operasional kasir/POS, pencatatan transaksi order, pengecekan data klien, dan pelaporan keuangan. Staff tidak memiliki akses ke CMS konten publik maupun pengaturan sistem `/admin`. Folder penyimpanan: [`docs/screenshots/03-staff/`](docs/screenshots/03-staff/).

### 5.1 Dashboard Operasional & POS (`/staff`)
Menampilkan metrik ringkas omzet bulan berjalan, total transaksi, order menunggu verifikasi, klien terdaftar, akumulasi omzet lunas, grafik tren transaksi 7 hari terakhir, dan daftar transaksi kasir terkini.

![Staff Dashboard Operasional](docs/screenshots/03-staff/01-dashboard.png)

### 5.2 Daftar Order / POS (`/staff/orders`)
Menampilkan daftar transaksi dan pesanan yang dapat ditinjau detailnya maupun diperbarui status pembayaran dan pengerjaannya oleh staff.

![Staff Order POS](docs/screenshots/03-staff/02-orders-pos.png)

### 5.3 Buat Transaksi / Order Baru POS (`/staff/orders/create`)
Formulir kasir (*Point of Sale*) bagi staff untuk menginput pesanan baru atas nama klien secara cepat, memilih paket layanan, nominal, dan status transaksi.

![Staff Buat Order POS](docs/screenshots/03-staff/03-orders-create.png)

### 5.4 Data Klien — Read-Only (`/staff/clients`)
Menampilkan daftar pelanggan terdaftar beserta informasi kontaknya secara *read-only* untuk mendukung layanan operasional dan verifikasi order tanpa kemampuan mengubah data akun inti.

![Staff Data Klien](docs/screenshots/03-staff/04-clients.png)

### 5.5 Laporan Keuangan & Ekspor (`/staff/laporan`)
Menyediakan filter laporan berdasarkan tahun dan bulan, ringkasan pendapatan lunas, piutang belum bayar, total invoice, rincian pendapatan per bulan, serta tombol ekspor ke format **PDF**, **Excel**, dan **Word** (`/staff/laporan/export/{format}`).

![Staff Laporan Keuangan](docs/screenshots/03-staff/05-reports.png)

---

## 6. Bagian 4 — Portal Klien / User (`/panel`)

Role **User / Klien** (`wiralodrasaputra07@gmail.com`) adalah ruang kerja mandiri bagi pelanggan terdaftar untuk memesan layanan, memantau progres proyek, membayar tagihan, mengunduh hasil proyek, serta berkomunikasi dengan tim techop.id. Folder penyimpanan: [`docs/screenshots/04-user/`](docs/screenshots/04-user/).

### 6.1 Dashboard Klien (`/panel`)
Menampilkan statistik pesanan pribadi (*Total Pesanan*, *Sedang Diproses*, *Order Selesai*, *Transaksi Lunas*), widget **Live Tracking Project** (progres persentase, tahap aktif *Mulai → Design → Development → Testing → Launch*, estimasi selesai, status pembayaran, catatan tim pengembang), tabel pesanan terkini, serta ringkasan tagihan terakhir.

![User Dashboard Klien](docs/screenshots/04-user/01-dashboard.png)

### 6.2 Jelajahi Layanan (`/panel/layanan`)
Menampilkan katalog layanan yang tersedia di dalam portal klien beserta tautan ke rincian tiap layanan (`/panel/layanan/{slug}`).

![User Jelajahi Layanan](docs/screenshots/04-user/02-services.png)

### 6.3 Paket & Harga (`/panel/paket-harga`)
Menampilkan perbandingan paket harga layanan (reguler dan mahasiswa) lengkap dengan daftar fitur dan tombol pemesanan langsung.

![User Paket dan Harga](docs/screenshots/04-user/03-pricing.png)

### 6.4 Pesanan Saya (`/panel/orders`)
Menampilkan seluruh riwayat pesanan milik klien, status pengerjaan, status pembayaran, dan akses ke detail pesanan (`/panel/orders/{order}`) untuk melihat progres serta mengunduh file deliverable.

![User Pesanan Saya](docs/screenshots/04-user/04-orders.png)

### 6.5 Buat Order Baru (`/panel/orders/create`)
Formulir pengajuan order mandiri oleh klien untuk memilih paket layanan, mengisi judul & deskripsi kebutuhan proyek, serta memilih metode pembayaran.

![User Buat Order Baru](docs/screenshots/04-user/05-orders-create.png)

### 6.6 Invoice & Pembayaran (`/panel/invoices`)
Menampilkan daftar tagihan (*invoice*) resmi untuk setiap pesanan beserta akses lihat detail (`/panel/invoices/{invoice}`) dan unduh dokumen PDF invoice (`/panel/invoices/{invoice}/download`).

![User Invoice dan Bayar](docs/screenshots/04-user/06-invoices.png)

### 6.7 Review Saya (`/panel/reviews`)
Halaman bagi klien untuk memberikan rating bintang dan ulasan terhadap pesanan yang telah dikerjakan, yang selanjutnya akan dimoderasi oleh admin.

![User Review Saya](docs/screenshots/04-user/07-reviews.png)

### 6.8 Chat Admin (`/panel/chat`)
Saluran komunikasi langsung di dalam portal antara klien dan tim admin techop.id terkait konsultasi, revisi, atau kendala proyek.

![User Chat Admin](docs/screenshots/04-user/08-chat.png)

### 6.9 Forum Community (`/panel/forum`)
Ruang diskusi komunitas antar pengguna dan tim techop.id untuk membuat topik, berdiskusi, dan melihat balasan solusi. Klien dengan transaksi berstatus lunas (`isPremiumMember()`) mendapatkan badge **PRO**.

![User Forum Community](docs/screenshots/04-user/09-forum.png)

### 6.10 Profil Saya (`/panel/profil`)
Pengelolaan data akun pribadi klien (nama, email, nomor telepon/WhatsApp) dan pembaruan kata sandi.

![User Profil Saya](docs/screenshots/04-user/10-profile.png)

---

## 7. Struktur Folder Screenshot

Seluruh 40 file screenshot tersimpan di dalam direktori berikut:

```text
docs/screenshots/
├── 01-frontend/
│   ├── 01-home-hero.png
│   ├── 02-home-layanan-tentang.png
│   ├── 03-home-portfolio-alur.png
│   ├── 04-home-footer-indonesia.png
│   ├── 05-portfolio.png
│   ├── 06-service-detail.png
│   ├── 07-blog.png
│   ├── 08-kontak.png
│   ├── 09-login.png
│   └── 10-register.png
├── 02-admin/
│   ├── 01-dashboard.png
│   ├── 02-services.png
│   ├── 03-portfolios.png
│   ├── 04-blogs.png
│   ├── 05-team.png
│   ├── 06-pricing.png
│   ├── 07-timelines.png
│   ├── 08-orders.png
│   ├── 09-reviews.png
│   ├── 10-contacts.png
│   ├── 11-chat.png
│   ├── 12-forum.png
│   ├── 13-promo.png
│   ├── 14-users.png
│   └── 15-settings.png
├── 03-staff/
│   ├── 01-dashboard.png
│   ├── 02-orders-pos.png
│   ├── 03-orders-create.png
│   ├── 04-clients.png
│   └── 05-reports.png
└── 04-user/
    ├── 01-dashboard.png
    ├── 02-services.png
    ├── 03-pricing.png
    ├── 04-orders.png
    ├── 05-orders-create.png
    ├── 06-invoices.png
    ├── 07-reviews.png
    ├── 08-chat.png
    ├── 09-forum.png
    └── 10-profile.png
```
