# Smart Attendance AI — Ekosistem Presensi Biometrik Terintegrasi (Android + Web Admin)

![Kotlin](https://img.shields.io/badge/Android-Kotlin-7F52FF?style=flat-square&logo=kotlin&logoColor=white)
![Material 3](https://img.shields.io/badge/UI-Material%20Design%203-0F6E6E?style=flat-square)
![CameraX](https://img.shields.io/badge/CameraX-Real--time-059669?style=flat-square)
![TensorFlow Lite](https://img.shields.io/badge/TensorFlow%20Lite-MobileFaceNet%20%26%20YOLO11-FF6F00?style=flat-square&logo=tensorflow&logoColor=white)
![ML Kit](https://img.shields.io/badge/Google-ML%20Kit%20Vision-4285F4?style=flat-square&logo=google&logoColor=white)
![Room DB](https://img.shields.io/badge/Offline--First-Room%20SQLite-059669?style=flat-square)
![Laravel 11](https://img.shields.io/badge/Backend-Laravel%2011-FF2D20?style=flat-square&logo=laravel&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![MySQL](https://img.shields.io/badge/Database-MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white)
![Sanctum](https://img.shields.io/badge/Auth-Laravel%20Sanctum-0F1D24?style=flat-square)
![DomPDF](https://img.shields.io/badge/Export-DomPDF-DC2626?style=flat-square)

**Smart Attendance AI** adalah sistem presensi akademik *end-to-end* yang menggabungkan **aplikasi mobile Android** berbasis Computer Vision (*on-device* AI) dengan **panel Web Admin & REST API Laravel 11**.

Aplikasi Android melakukan deteksi wajah, verifikasi *liveness* (anti-spoofing), ekstraksi *embedding* **MobileFaceNet 128-d**, dan pencocokan **Cosine Similarity** secara *real-time* langsung di perangkat (*offline-first* dengan Room DB), lalu menyinkronkan data kehadiran dan log skor inferensi AI ke server **Laravel 11 + MySQL** untuk dipantau, dikelola per jadwal 16 pertemuan, serta dicetak dalam bentuk laporan PDF resmi.

---

## 📱 Tampilan Aplikasi Android (Mobile Client)

Antarmuka mobile mengusung sistem desain **Nordic Institutional** berbasis Material Design 3 (mendukung Light & Dark Mode, *edge-to-edge layout*, serta *optical biometric scanner overlay*).

<table>
  <tr>
    <td align="center" width="25%">
      <img src="screenshots/android_dashboard.png" width="200" alt="Dashboard Android" /><br />
      <strong>1. Dashboard Utama</strong><br />
      <sub>Metrik real-time mahasiswa, tingkat kehadiran, aksi cepat & aktivitas terbaru</sub>
    </td>
    <td align="center" width="25%">
      <img src="screenshots/android_absensi_wajah.jpeg" width="200" alt="Absensi Wajah Real-time" /><br />
      <strong>2. Absensi Wajah Live</strong><br />
      <sub>Pengenalan FaceNet 128-d & Cosine Similarity (skor 82% live)</sub>
    </td>
    <td align="center" width="25%">
      <img src="screenshots/android_registrasi_form.png" width="200" alt="Registrasi Mahasiswa" /><br />
      <strong>3. Registrasi Data Diri</strong><br />
      <sub>Alur pendaftaran 2 langkah dengan validasi NIM unik sebelum rekam wajah</sub>
    </td>
    <td align="center" width="25%">
      <img src="screenshots/android_registrasi_liveness.png" width="200" alt="Pemindaian dan Liveness Wajah" /><br />
      <strong>4. Pemindaian & Liveness</strong><br />
      <sub>Optical oval reticle & verifikasi kedipan mata anti-spoofing</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="25%">
      <img src="screenshots/android_data_mahasiswa.png" width="200" alt="Data Mahasiswa Android" /><br />
      <strong>5. Direktori Mahasiswa</strong><br />
      <sub>Pencarian instan, badge terverifikasi & pengelolaan data biometrik</sub>
    </td>
    <td align="center" width="25%">
      <img src="screenshots/android_absensi_mengajar.png" width="200" alt="Absensi Mengajar Android" /><br />
      <strong>6. Absensi Mengajar</strong><br />
      <sub>Segmented control status, kalkulasi otomatis Jam Pelajaran (JP) & catatan</sub>
    </td>
    <td align="center" width="25%">
      <img src="screenshots/android_profil_sync.png" width="200" alt="Profil dan Sinkronisasi API" /><br />
      <strong>7. Profil & Sync API</strong><br />
      <sub>Status token Laravel Sanctum, spesifikasi engine AI & sync backend</sub>
    </td>
    <td align="center" width="25%">
      <strong>Alur Integrasi End-to-End</strong><br /><br />
      <sub>1. Registrasi & Liveness di Android<br />2. Simpan vektor 128-d di Room DB<br />3. Absensi offline/online real-time<br />4. Bulk Sync ke Laravel 11 REST API<br />5. Monitoring & Rekap PDF di Web</sub>
    </td>
  </tr>
</table>

---

## 💻 Tampilan Web Admin Dashboard (Laravel 11 Backend)

Panel administrasi berbasis web untuk pengelolaan master data mahasiswa (beserta status vektor 128-d), mata kuliah, penjadwalan otomatis 16 pertemuan, pemantauan skor inferensi AI (*YOLO Confidence* & *Face Similarity*), hingga ekspor laporan PDF.

<table>
  <tr>
    <td align="center" width="50%">
      <img src="screenshots/web_login.png" width="460" alt="Web Login Admin" /><br />
      <strong>1. Sign In Administrator</strong><br />
      <sub>Autentikasi admin terproteksi untuk akses panel monitoring</sub>
    </td>
    <td align="center" width="50%">
      <img src="screenshots/web_dashboard.png" width="460" alt="Web Dashboard Overview" /><br />
      <strong>2. Dashboard Overview & Status Pipeline AI</strong><br />
      <sub>Monitoring aktivitas presensi Android real-time beserta skor YOLO & Similarity</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="screenshots/web_students.png" width="460" alt="Web Data Mahasiswa" /><br />
      <strong>3. Manajemen Data Mahasiswa & Vektor 128-d</strong><br />
      <sub>Daftar mahasiswa terdaftar dengan status kesiapan vektor embedding AI</sub>
    </td>
    <td align="center" width="50%">
      <img src="screenshots/web_subjects.png" width="460" alt="Web Manajemen Mata Kuliah" /><br />
      <strong>4. Manajemen Mata Kuliah</strong><br />
      <sub>CRUD kode mata kuliah, nama mata kuliah & dosen pengampu</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="screenshots/web_schedules.png" width="460" alt="Web Jadwal Perkuliahan" /><br />
      <strong>5. Jadwal Perkuliahan (Auto-Generate 16 Pertemuan)</strong><br />
      <sub>Penjadwalan mingguan yang otomatis menghasilkan 16 sesi pertemuan</sub>
    </td>
    <td align="center" width="50%">
      <img src="screenshots/web_meetings.png" width="460" alt="Web Pertemuan dan Absensi" /><br />
      <strong>6. Daftar Pertemuan & Status Sesi</strong><br />
      <sub>Pemantauan sesi pertemuan ke-1 s/d ke-16 per mata kuliah</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="screenshots/web_meeting_detail.png" width="460" alt="Web Detail Presensi Pertemuan" /><br />
      <strong>7. Detail Presensi & Kontrol Status Pertemuan</strong><br />
      <sub>Daftar hadir per pertemuan lengkap dengan skor Confidence YOLO & Similarity</sub>
    </td>
    <td align="center" width="50%">
      <img src="screenshots/web_reports.png" width="460" alt="Web Rekap Laporan Presensi" /><br />
      <strong>8. Rekapitulasi Laporan & Export PDF</strong><br />
      <sub>Filter laporan berdasarkan mata kuliah & rentang tanggal + cetak DomPDF</sub>
    </td>
  </tr>
</table>

---

## 1. Fitur Utama Ekosistem

### A. Aplikasi Android (`face_recognition_android`)
- **Deteksi & Pengenalan Wajah Real-Time**: Menggunakan ML Kit Face Detection yang disinkronisasikan dengan frame CameraX dan model **MobileFaceNet (128-d)** dengan **L2 Normalization**.
- **Perhitungan Similarity Presisi Tinggi**: Menggunakan **Cosine Similarity** (*threshold* **0.55** untuk absensi, **0.50** untuk pencegahan duplikasi wajah saat registrasi).
- **Liveness Detection (Anti-Spoofing)**: Verifikasi kedipan mata saat pendaftaran wajah baru untuk mencegah registrasi menggunakan foto statis.
- **Sistem Anti-Duplikasi Absensi**: Memastikan mahasiswa hanya tercatat 1 kali per sesi pertemuan yang sedang berlangsung.
- **Arsitektur Offline-First (Room Database)**: Data mahasiswa, embedding 128-d, dan riwayat presensi tetap berjalan penuh tanpa koneksi internet.
- **Absensi Mengajar & Kalkulasi JP**: Pencatatan status kehadiran pengajar, konversi durasi Jam Pelajaran (35–60 menit), dan sinkronisasi catatan materi.

### B. Web Admin & Backend (`admin_face_recognation`)
- **Dashboard Pipeline AI**: Memantau ringkasan kehadiran harian, status koneksi perangkat Android, serta skor confidence YOLO & face similarity.
- **Master Data Terpadu**: CRUD Mahasiswa (termasuk foto & vektor embedding 128-d), Mata Kuliah, dan Jadwal Perkuliahan.
- **Auto-Generate 16 Pertemuan**: Pembuatan jadwal mingguan otomatis menghasilkan sesi pertemuan ke-1 sampai ke-16 lengkap dengan kontrol status (`scheduled`, `berlangsung`, `selesai`).
- **REST API Terproteksi Sanctum**: Endpoint `/api/v1/login`, `/api/v1/students`, `/api/v1/meetings/today`, dan `/api/v1/attendance/sync` dengan pencegahan duplikasi (`updateOrCreate`).
- **Rekapitulasi & Export PDF**: Filter kehadiran per mata kuliah dan rentang tanggal serta ekspor laporan resmi menggunakan **DomPDF**.

---

## 2. Arsitektur & Struktur Direktori

```text
+------------------------------------+           +------------------------------------+
|  Android App (Smart Attendance AI) |           |  Web Admin & Backend (Laravel 11)  |
|------------------------------------|           |------------------------------------|
| - CameraX Real-time Preview        |           | - Dashboard Monitoring Real-time   |
| - YOLO11 (Deteksi Person)          |           | - Master Data Mahasiswa & Foto     |
| - ML Kit Face Detection (Crop)     |  HTTP API | - Master Data MK, Jadwal & Dosen   |
| - MobileFaceNet (128-d Float Vector|<--------->| - Auto-generate 16 Pertemuan       |
| - Liveness (Blink Detection)       | (Sanctum) | - Terima Bulk Sync Presensi        |
| - Cosine Similarity Score          |           | - Rekapitulasi Presensi & DomPDF   |
| - Local Cache (Room DB)            |           | - Database Storage (MySQL)         |
+------------------------------------+           +------------------------------------+
```

| Path | Peran |
| :--- | :--- |
| `face_recognition_android/` | Aplikasi Android (Kotlin, MVVM, Material 3, CameraX, TFLite, ML Kit, Room DB, Retrofit 2). |
| `admin_face_recognation/` | Aplikasi Web Admin & REST API (Laravel 11, PHP 8.2+, Tailwind CSS, Sanctum, DomPDF). |
| `screenshots/` | Seluruh screenshot portofolio terpusat (7 layar Android + 8 layar Web Admin). |
| `README.md` | Dokumentasi utama terpadu (*single source of truth*) untuk seluruh proyek. |
| `index.php` & `.htaccess` | Auto-redirector root Laragon (`http://localhost/SMART_AI/` → `admin_face_recognation/public/`) tanpa mengganggu routing API. |
| `smart_attendance_ai.postman_collection.json` | Koleksi Postman lengkap untuk pengujian endpoint API v1. |

---

## 3. Teknologi & Stack

| Layer | Teknologi |
| :--- | :--- |
| **Mobile App** | Kotlin, Android SDK (Min API 24 / Target API 35), MVVM, ViewBinding, Material Design 3 |
| **Computer Vision & AI** | CameraX API, Google ML Kit Face Detection, TensorFlow Lite (`facenet.tflite` 128-d & `yolo11n.tflite`) |
| **Mobile Storage & Network** | Room Database, Coroutines & Flow, Retrofit 2, Gson, OkHttp Logging Interceptor |
| **Web Backend & UI** | Laravel 11 (PHP 8.2+), Blade, Alpine.js, Tailwind CSS v4, Vite |
| **Database & Export** | MySQL (`smart_attendance_ai`), Laravel Sanctum Bearer Auth, DomPDF |

---

## 4. Struktur Tabel Database (`smart_attendance_ai`)

Database MySQL menggunakan nama `smart_attendance_ai` dengan 5 tabel utama:

1. **`students`**: `id`, `nim` (unique), `nama`, `kelas`, `photo_url`, `embedding` (`longText`, array float 128 elemen MobileFaceNet).
2. **`subjects`**: `id`, `kode_mk` (unique), `nama_mk`, `dosen`.
3. **`schedules`**: `id`, `subject_id` (FK → `subjects`), `hari` (`Senin`–`Minggu`), `jam_mulai`, `jam_selesai`, `ruangan`.
4. **`meetings`**: `id`, `schedule_id` (FK → `schedules`), `pertemuan_ke` (1–16), `tanggal`, `status` (`scheduled`, `berlangsung`, `selesai`). *Constraint Unique:* `(schedule_id, pertemuan_ke)`.
5. **`attendances`**: `id`, `student_id` (FK → `students`), `meeting_id` (FK → `meetings`), `waktu_absen`, `status` (`Hadir`, `Izin`, `Sakit`, `Alpa`), `confidence` (skor deteksi YOLO), `similarity` (skor kemiripan wajah Cosine), `photo`. *Constraint Unique:* `(student_id, meeting_id)`.

---

## 5. Cara Menjalankan Sistem

### A. Server Backend & Web Admin (`admin_face_recognation`)
1. Pastikan service Laragon / MySQL aktif dan database `smart_attendance_ai` tersedia.
2. Masuk ke folder backend, jalankan migrasi & seeder, lalu jalankan server Laravel:
   ```powershell
   cd admin_face_recognation
   php artisan migrate:fresh --seed
   php artisan serve
   ```
   Akses Web Admin melalui `http://127.0.0.1:8000` (akun default: `admin@gmail.com` / `password`).

### B. Aplikasi Android (`face_recognition_android`)
1. Pastikan file model TensorFlow Lite tersedia di `face_recognition_android/app/src/main/assets/` (`facenet.tflite` & `yolo11n.tflite`).
2. Build APK debug melalui terminal (atau buka folder `face_recognition_android/` di Android Studio):
   ```powershell
   cd face_recognition_android
   $env:JAVA_HOME = "C:\Program Files\Android\Android Studio1\jbr"
   .\gradlew.bat assembleDebug
   ```
3. Konfigurasi koneksi ke Backend:
   - **Android Emulator:** `http://10.0.2.2:8000/api/` (default pada `SessionManager` & `ApiClient`).
   - **Perangkat Fisik via Wi-Fi:** jalankan `php artisan serve --host=0.0.0.0 --port=8000` dan arahkan base URL ke IP LAN host komputer (`http://<IP-LAN>:8000/api/`).

---

## 6. Kontrak REST API & Pengujian Postman

Import koleksi **`smart_attendance_ai.postman_collection.json`** di Postman (sudah dilengkapi variabel `{{base_url}}` dan auto-token script).

- **Header Wajib:** `Accept: application/json`, `Content-Type: application/json`

| Method | Endpoint | Auth | Fungsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/login` | Public | Login admin (`admin@gmail.com` / `password`) dan mengembalikan Bearer token Sanctum. |
| `GET` | `/api/v1/students` | Bearer Token | Mengambil daftar mahasiswa beserta vektor embedding 128-d. |
| `GET` | `/api/v1/meetings/today` | Bearer Token | Mengambil daftar sesi pertemuan aktif hari ini. |
| `POST` | `/api/v1/attendance/sync` | Bearer Token | Menerima sinkronisasi massal (*bulk sync*) presensi & absensi mengajar dari Android. |

---

© 2026 **Smart Attendance AI** — Dikembangkan oleh **Wira Sukma Saputra**.
