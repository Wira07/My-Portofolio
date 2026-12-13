# 📘 PRODUCT REQUIREMENTS DOCUMENT (PRD)
## **Cerita Rakyat Nusantara (SIMANTARA)**

| Atribut | Detail |
| :--- | :--- |
| **Nama Produk** | Cerita Rakyat Nusantara (referensi internal: SIMANTARA) |
| **Package / Versi** | `ceritarakyatapp` — v1.0.0+1 (`pubspec.yaml`) |
| **Platform Target** | Multi-platform Flutter: Android, iOS, Web, Windows, macOS, Linux (orientasi terkunci Portrait di mobile) |
| **Domain Produk** | EdTech / Media Pembelajaran Interaktif Bahasa Indonesia & Pelestarian Budaya |
| **Basis Kurikulum** | Kurikulum Merdeka — Bahasa Indonesia **CP Fase C (Kelas 5–6 SD)**, Elemen **Menyimak** |
| **Status Saat Ini** | MVP / Production-Candidate (berjalan penuh dengan beberapa catatan gap & perbaikan teknis di Bagian 10) |

---

## 1. Ringkasan Eksekutif & Tujuan Produk

### 1.1 Latar Belakang & Visi
**Cerita Rakyat Nusantara** adalah aplikasi pembelajaran menyimak berbasis audio dan kuis interaktif yang dirancang untuk melestarikan kekayaan cerita rakyat Indonesia bagi peserta didik sekolah dasar (khususnya Fase C / Kelas 5–6 SD) sekaligus memberi guru/pengelola sistem manajemen konten (CMS) dan penilaian siswa secara langsung dari dalam aplikasi.

### 1.2 Tujuan Pedagogis (Kurikulum Merdeka)
Tercatat secara eksplisit di `lib/users/screens/splash_screen/education_onboarding_screen.dart`:
1. **Capaian Pembelajaran (CP Fase C — Elemen Menyimak)**: Menganalisis informasi berupa fakta & prosedur, mengidentifikasi ciri objek, urutan proses kejadian, dan nilai-nilai dari teks fiksi/informatif dalam bentuk lisan, teks aural, maupun audio.
2. **Tujuan Pembelajaran**:
   - Menganalisis unsur-unsur intrinsik cerita rakyat melalui audio.
   - Menceritakan kembali urutan kejadian cerita rakyat yang didengar.
   - Mengidentifikasi 5 nilai cerita rakyat: **Moral, Sosial Budaya, Religius, Edukatif, dan Historis**.

### 1.3 Tim Pengembang (Kredit Resmi Aplikasi)
Tercatat di `lib/users/screens/profile/tim_pengembang_screen.dart`:
- **Ketua Tim**: Sun Suntini, M.Pd
- **Anggota Tim**: Figiati Indra Dewi, M.Pd; Marlina Eliyanti Simbolon, M.Pd
- **Pengisi Suara**: Ijal Rijal, Aan Risnawati, Fajar Setiana
- **Pembuat Aplikasi**: Wira Sukma Saputra, S.Kom
- **Pembuat Musik Suasana**: Riyan Rizki Dermawan, S.Pd

---

## 2. Target Pengguna & Role-Based Access Control (RBAC)

Aplikasi menerapkan **3 tingkat peran (role)** yang diatur di `lib/models/admin_model.dart`, `lib/login/auth/auth_service.dart`, dan `firestore.rules`:

| Role | Sumber Identifikasi | Hak Akses & Batasan |
| :--- | :--- | :--- |
| **1. Siswa / User** (`user`) | Collection `users` (`role: 'user'`) | Membaca & mendengarkan cerita dari semua daerah, menandai favorit, membuka & mengerjakan kuis (setelah audio selesai), melihat riwayat, mengubah profil/password/tema, mengirim feedback. |
| **2. Admin Daerah** (`region_admin`) | Collection `admin` (`role: 'region_admin'`, `region: '<Daerah>'`) | Hanya dapat melihat & melakukan CRUD cerita pada **1 daerah miliknya** (field `region` terkunci di UI & divalidasi di Firestore Rules). Melihat banner khusus `Admin Daerah <Region>`. |
| **3. Super Admin** (`super_admin`) | Collection `admin` (`role: 'super_admin'`, `region: null`) *atau* backward-compatible `users.role == 'admin'` / admin tanpa field `role` | Akses penuh lintas seluruh daerah: CRUD semua cerita, CRUD daerah (`regions`), CRUD & import/seeder kuis, kelola pengguna, koreksi nilai essay siswa, melihat analitik, membuat admin daerah, dan migrasi database. |

---

## 3. Cakupan Konten Nusantara (16 Cerita & ~300 Soal Bawaan)

Aplikasi difokuskan pada **4 Daerah Utama** dengan total **16 cerita rakyat** dan bank soal bawaan (~20 soal/cerita: 10 Pilihan Ganda + 5 Benar/Salah + 4–5 Uraian/Essay) yang tersedia di `lib/scripts/quiz_data.dart`, `quiz_data_part2.dart`, `quiz_data_part3.dart`, dan `lib/admin/screens/story_region_manager_screen.dart`:

| Daerah | Warna Identitas | Daftar Cerita Rakyat |
| :--- | :--- | :--- |
| **Kuningan** (3 cerita) | `#6A4E23` (Cokelat) | 1. Asal Usul Kota Kuningan Jawa Barat<br>2. Asal Usul Desa Subang Kuningan Jawa Barat<br>3. Legenda Kolam Keramat Cigugur |
| **Yogyakarta** (4 cerita) | `#8B0000` (Merah Marun) | 4. Roro Jonggrang dan Candi Prambanan<br>5. Asal Usul Kali Gajah Wong<br>6. Asal Usul Gubuk Rubuh<br>7. Asal Usul Gunung Merapi |
| **Medan** (4 cerita) | `#1E5631` (Hijau Hutan) | 8. Danau Toba<br>9. Anak Durhaka dari Mandailing (Sampuraga)<br>10. Sejarah Batu Gantung<br>11. Si Beru Dayang dari Karo |
| **Bangka** (5 cerita) | `#0077B6` (Biru Laut) | 12. Asal Usul Nama Pulau Bangka<br>13. Gong Pusaka Nenek<br>14. Kaki Pelanduk Tidak Berbulu<br>15. Kelingking<br>16. Terjadinya Sungai Kepo (Kepoh) |

---

## 4. Rincian Lengkap Fitur yang Dibangun (Functional Requirements)

### 4.1 Modul Entry, Onboarding & Autentikasi
| Fitur | File Utama | Detail Implementasi |
| :--- | :--- | :--- |
| **Entry & Role Routing** | `lib/main.dart`, `lib/utils/app_navigator.dart` | `AuthWrapper` mendengarkan `FirebaseAuth.authStateChanges`. Saat loading menampilkan `SplashScreen`; jika belum login ke `LoginScreen`; jika sudah login mengecek `getUserRole()` lalu mengarahkan ke `AdminHome.HomeScreen` atau `UserHome.HomeScreen`. |
| **Splash & Onboarding** | `lib/users/screens/splash_screen/splash_screen.dart`, `onboarding_screen.dart` | Animasi logo (scale, fade, pulse) 3 detik dengan tema cokelat-emas Nusantara, berlanjut ke 3 slide panduan aplikasi (Jelajahi, Dengarkan & Pelajari, Uji Pemahaman) + tombol `Lewati`. |
| **Onboarding Edukasi (4 Halaman)** | `lib/users/screens/splash_screen/education_onboarding_screen.dart` | 4 halaman interaktif berisi CP Fase C Kelas 5–6, 3 Tujuan Pembelajaran, Definisi & 5 Ciri Cerita Rakyat, serta 5 Nilai Cerita Rakyat. |
| **Login** | `lib/login/LoginScreen.dart`, `login_form.dart`, `login_button.dart` | Autentikasi Firebase Email/Password, validasi regex email & password min. 6 karakter, toggle show/hide password, checkbox "Ingat saya" (simpan `rememberMe` & `userRole` di `SharedPreferences`), dialog "Lupa password?", animasi masuk bertahap (`LoginAnimations`). |
| **Registrasi** | `lib/register/RegisterScreen.dart`, `register_form.dart` | Input Nama, Email, Password, Konfirmasi Password, persetujuan Syarat & Ketentuan + Kebijakan Privasi (dengan modal dialog masing-masing). Otomatis membuat dokumen di collection `users` dengan `role: 'user'` dan `isActive: true` serta update `displayName`. |

### 4.2 Modul Siswa / User (`lib/users/`)
Menggunakan **4 Tab Bottom Navigation** (`lib/users/navigasi/CustomBottomNavigation.dart`): **Beranda**, **Favorit**, **Kuis**, dan **Profile**.

| Modul / Layar | File Utama | Fitur & Perilaku yang Dibangun |
| :--- | :--- | :--- |
| **Beranda Siswa** | `lib/users/screens/dashboard/components/home_screen.dart`, `home_content.dart` | - Header sambutan kids-friendly (`Cerita Seru!`) + ikon notifikasi.<br>- **Hero Story Slider** (`hero_story_slider.dart`): Carousel auto-slide tiap 4 detik (maks. 5 cerita) dengan dots indicator & tombol play.<br>- **Jelajahi Berdasarkan Daerah**: Horizontal scroll kartu daerah dinamis dari Firestore `regions` (mendukung gambar S3 / gradient + ikon fallback) + tombol `Lihat Semua`.<br>- **Lanjutkan Mendengarkan** (`continue_listening_section.dart`): Kartu resume mendengarkan cerita.<br>- **Cerita Populer** (`popular_stories_section.dart`): Horizontal scroll maks. 6 cerita.<br>- **Semua Cerita**: Daftar vertikal real-time dari Firestore `admin_stories` dengan animasi slide/fade. |
| **Eksplorasi Daerah** | `lib/users/screens/region/region_selection_screen.dart`, `region_stories_screen.dart` | Grid 2 kolom daerah dinamis menampilkan gambar latar, deskripsi, ikon budaya, dan badge **jumlah cerita per daerah** secara real-time. Klik daerah membuka `RegionStoriesScreen` dengan `SliverAppBar` bergambar daerah dan stream cerita yang difilter berdasarkan `region`. |
| **Detail Cerita & Audio Player** | `lib/users/screens/story_users/story_detail_screen.dart`, `story_content_widget.dart`, `audio_player_widget.dart`, `wisdom_card_widget.dart` | - **Hero Image** dengan judul & asal daerah overlay.<br>- **Stats Bar**: Durasi audio, asal daerah, dan jumlah tokoh.<br>- **Audio Player (`audioplayers`)**: Streaming URL audio dari S3 (`PlayerMode.mediaPlayer`), tombol Play/Pause beranimasi pulse, progress slider interaktif, rewind/forward ±10 detik, label waktu berjalan/total, dan kartu info *Deep Learning Analysis*.<br>- **Kartu Kearifan Lokal**: Menampilkan pesan moral/hikmah cerita.<br>- **Tombol Favorit**: Animasi hati toggle di AppBar.<br>- **Mekanisme Audio-Gated Quiz**: Saat audio selesai diputar (`PlayerState.completed`), `AudioCompletionService` menyimpan ID cerita ke `SharedPreferences`, tombol **"Mulai Kuis"** muncul, dan aplikasi otomatis menavigasi ke `QuizInfoScreen`. |
| **Cerita Favorit** | `lib/users/screens/favorite/FavoritesScreen.dart`, `favorite_service.dart` | Menyimpan & menampilkan daftar cerita favorit pengguna secara lokal (`SharedPreferences` key `favorite_stories`), hapus satuan, opsi menu **"Hapus Semua"** dengan dialog konfirmasi, dan empty state beranimasi. |
| **Hub Kuis Siswa** | `lib/users/screens/quiz/quiz_screen.dart` | Mengelompokkan semua soal dari collection `quizzes` per cerita. Menampilkan jumlah total & rincian tipe soal (`PG`, `B/S`, `Uraian`, `Isian`, `Urutan`). Menerapkan **kunci audio**: cerita yang audionya belum selesai didengar tampil grayscale dengan ikon gembok & snackbar pengingat; yang sudah selesai terbuka untuk dikerjakan. |
| **Info & Engine Kuis Interaktif** | `lib/users/screens/quiz/quiz_info_screen.dart`, `story_quiz_screen.dart`, `quiz_result_screen.dart` | - **QuizInfoScreen**: Pratinjau struktur kuis dinamis per bagian, tips pengerjaan, dan empty state jika belum ada soal.<br>- **StoryQuizScreen (Phase-Based Flow)**: Alur berurutan: `Fase Pilihan Ganda (PG)` → `Hasil PG` → `Fase Benar/Salah (B/S)` → `Hasil B/S` → `Fase Uraian/Isian Singkat` → `Konfirmasi Essay Terkirim` → `Hasil Akhir`.<br>- Pada PG & B/S: jawaban langsung terkunci dengan **umpan balik warna instan** (hijau = benar, merah = salah), tanpa tombol kembali.<br>- Menyimpan hasil lengkap (termasuk teks jawaban essay untuk dikoreksi guru) ke Firestore collection `quiz_results`.<br>- Terdapat juga builder UI `_buildOrdering()` (tombol panah naik/turun) untuk tipe soal `ordering`. |
| **Profil & Pengaturan (8 Sub-Halaman)** | `lib/users/screens/profile/ProfilePage.dart` + folder `profile/` | 1. **Edit Profil** (`edit_profile_screen.dart`): Ubah nama di Firebase Auth & Firestore `users`.<br>2. **Keamanan** (`security_screen.dart`): Ubah password dengan re-autentikasi password lama.<br>3. **Riwayat Aktivitas** (`activity_history_screen.dart`): Stream 50 hasil kuis terakhir pengguna.<br>4. **Notifikasi & Mode Gelap**: Switch tersimpan di `SharedPreferences`; Mode Gelap dikelola real-time oleh `ThemeProvider` + menyesuaikan warna status bar & nav bar sistem.<br>5. **Bahasa** (`language_screen.dart`): Pilihan Bahasa Indonesia / English.<br>6. **Pusat Bantuan** (`help_center_screen.dart`): 7 FAQ accordion.<br>7. **Feedback** (`feedback_screen.dart`): Rating bintang 1–5 + pesan ke Firestore `feedback`.<br>8. **Tentang Aplikasi** (`about_app_screen.dart`), **Tim Pengembang** (`tim_pengembang_screen.dart`), & **Logout**. |

### 4.3 Modul Admin / Guru (`lib/admin/`)
Menggunakan **6 Tab Bottom Navigation** (`lib/admin/navigasi/CustomBottomNavigation.dart`): **Beranda**, **Kuis**, **Tambah**, **Profile**, **Pengguna**, dan **Nilai**.

| Modul / Layar | File Utama | Fitur & Perilaku yang Dibangun |
| :--- | :--- | :--- |
| **Dashboard Admin** | `lib/admin/screens/dashboard/components/home_screen.dart`, `home_content.dart`, `admin_dashboard_header.dart`, `admin_quick_actions.dart` | - **Region Admin Badge**: Banner gradien khusus untuk `region_admin` yang menegaskan cakupan wilayahnya.<br>- **Header Statistik**: 3 kartu clickable (Total Cerita, Total User, Diputar).<br>- **6 Aksi Cepat**: Tambah Cerita, Kelola Cerita, Kelola Daerah, Upload Kuis, Kelola Pengguna, Lihat Analitik.<br>- **Filter Daerah** (`region_filter_widget.dart`): Khusus `super_admin` (Semua, Kuningan, Yogyakarta, Medan, Bangka).<br>- **Daftar Kelola Cerita**: Stream real-time ter-filter sesuai role (`streamStoriesForAdmin`), tombol cepat **Kelola Region**, serta tombol **Edit** dan **Hapus** (dengan dialog konfirmasi) di tiap kartu. |
| **Manajemen Cerita (CRUD + Upload S3)** | `lib/admin/screens/story_admin/add_new_story_screen.dart`, `edit_story_screen.dart`, `story_detail_screen.dart` | - Input Judul, Asal Daerah (terkunci otomatis untuk `region_admin`; 36 pilihan provinsi/daerah untuk `super_admin`), Durasi (Menit & Detik), Tokoh Utama (dipisah koma), Latar Tempat, Pesan Moral.<br>- **Upload Gambar ke S3** via `ImagePicker` (kompresi maks. 1920×1080 quality 85, validasi maks. 5MB) + live image preview.<br>- **Upload Audio ke S3** via `FilePicker` (lintas Web & Mobile menggunakan bytes; mendukung `mp3, wav, aac, m4a, ogg, flac, wma`, tanpa batas ukuran) + live `AudioPlayerWidget` preview. |
| **Manajemen Daerah Dinamis** | `lib/admin/screens/region/region_management_screen.dart`, `lib/services/region_service.dart` | CRUD lengkap collection `regions` di Firestore: tambah/edit daerah (Nama ID, Nama Tampilan, Deskripsi), upload gambar ke S3 (`regions/`) atau tempel URL gambar, pilih 9 ikon budaya, pilih 10 warna utama & sekunder, live card preview, **drag-and-drop pengurutan** (`ReorderableListView`), serta soft delete (`Nonaktifkan`) & `Aktifkan Kembali`. |
| **Auto-Mapper Region Cerita** | `lib/admin/screens/story_region_manager_screen.dart` | Utility untuk memetakan ulang field `region` pada semua dokumen `admin_stories` secara otomatis berdasarkan kamus judul 16 cerita (exact & partial match), dilengkapi mode **Preview**, tombol **Update Region**, dan konsol log monospace real-time. |
| **Panel Manajemen Kuis** | `lib/admin/screens/quiz/QuizAdminPanel.dart` | Dropdown filter soal per cerita, 5 stat chip (`PG`, `B/S`, `Uraian`, `Urutan`, `Total`), pengelompokan daftar soal per tipe soal dengan penomoran per bagian, aksi **Tambah**, **Edit**, **Duplikasi**, dan **Hapus** via `QuestionFormSheet` (mendukung PG, B/S, Uraian, Urutan). |
| **Import Soal Massal (Text Parser)** | `lib/admin/screens/quiz/quiz_bulk_import_screen.dart` | Fitur untuk menempelkan (paste) naskah soal mentah sekaligus. Parser regex otomatis mengenali header bagian (`Pilihan Ganda/PG`, `Benar/Salah`, `Uraian/Essay`, `Urutan/Ordering`), termasuk deteksi otomatis soal urutan di dalam uraian (`urutkan kembali`, `memberi nomor`). Admin dapat me-review, mengedit per soal di bottom sheet, lalu menyimpan massal ke cerita terpilih. |
| **Seeder Bank Soal Bawaan** | `lib/admin/screens/quiz_upload_screen.dart` | Tool satu klik untuk mengecek jumlah soal eksisting (`Check Existing`) dan mengunggah ~300 soal bawaan untuk 16 cerita ke Firestore secara batch (50 soal/batch dengan jeda 200ms) beserta konsol log status. |
| **Nilai Siswa & Koreksi Essay** | `lib/admin/screens/dashboard/components/StudentScoresPage.dart` | Halaman penilaian khusus guru: daftar real-time seluruh siswa (`role == 'user'`) dengan pencarian nama/email. Tiap kartu siswa dapat di-expand untuk melihat riwayat `quiz_results` (persentase, badge lulus ≥70%, rincian skor `Total`, `PG`, `B/S`, `Essay`). Menyediakan **Dialog Koreksi Essay** agar guru membaca jawaban uraian siswa per nomor soal, menginput nilai essay, dan sistem otomatis menghitung ulang `totalScore` & `percentage` di Firestore. |
| **Manajemen Pengguna** | `lib/admin/screens/dashboard/components/UsersManagementPage.dart`, `EditUserPage.dart` | Stream daftar semua pengguna dari `users`, pencarian nama/email, dialog pengurutan (`createdAt`, `name`, `email`, asc/desc), tombol Debug Info (UID, email, token claims), popup detail pengguna, toggle status aktif/nonaktif, dan halaman edit pengguna (nama, email, role `user`/`admin`/`moderator`, status aktif). |
| **Analytics Dashboard** | `lib/admin/screens/dashboard/components/AnalyticsPage.dart` | Menampilkan kartu ringkasan (Total Cerita, Total Quiz, Total Users, % Cerita Aktif) serta rincian Statistik Cerita (termasuk tambahan 30 hari terakhir), Statistik Quiz (total soal, cerita berkuis, rata-rata soal/cerita), dan Statistik Pengguna (total, aktif, persentase aktif). |
| **Migrasi Database** | `lib/admin/screens/settings/migration_screen.dart`, `lib/services/firestore_migration_service.dart` | Tool migrasi non-destruktif & idempotent (batch 500): mengecek status database, menyalin user `role: 'admin'` dari `users` ke collection `admin` sebagai `super_admin`, serta menormalisasi nama region lama (`Jawa Tengah` → `Yogyakarta`, `Sumatera Utara/Barat` → `Medan`, `Jawa Barat` → `Kuningan`, `Bangka Belitung` → `Bangka`). |
| **Profil Admin** | `lib/admin/screens/profile/ProfilePage.dart`, `profile_dialogs.dart` | Mengarahkan ke layar Edit Profil, Keamanan, Riwayat Aktivitas, Pusat Bantuan, Feedback, Tim Pengembang, Tentang Aplikasi, serta switch Notifikasi, Mode Gelap (`ThemeProvider`), dialog Bahasa, dan Logout. |

---

## 5. Arsitektur Sistem & Tech Stack Aktual

> **Catatan Penting**: Dokumentasi lama (`README.md` & `PROJECT_DOCUMENTATION.md`) masih mencantumkan **Appwrite** sebagai media storage, padahal implementasi aktual di kode **sudah sepenuhnya bermigrasi ke S3-Compatible Object Storage (NevaObjects)** via `minio`.

```mermaid
flowchart TD
    UI["Flutter App (Android / iOS / Web / Desktop)"]
    Theme["ThemeProvider (Provider + SharedPreferences)"]
    Local["Local Storage (SharedPreferences: Theme, Favorites, Audio Completion, Prefs)"]
    Auth["Firebase Authentication (Email / Password)"]
    DB["Cloud Firestore (Real-time NoSQL + RBAC Rules)"]
    S3["NevaObjects S3 Storage (s3.nevaobjects.id / bucket: myproject via MinIO SDK)"]

    UI --> Theme
    UI --> Local
    UI --> Auth
    UI --> DB
    UI --> S3
```

### Daftar Teknologi & Dependensi (`pubspec.yaml`)
- **Core**: Flutter SDK & Dart SDK `^3.8.1`, Material Design 3
- **Backend & Auth**: `firebase_core ^3.15.1`, `firebase_auth ^5.6.2`, `cloud_firestore ^5.6.11`
- **Object Storage**: `minio ^3.5.8`, `mime ^2.0.0`, `crypto ^3.0.6`, `http ^1.2.1` (NevaObjects S3)
- **Media & Picker**: `audioplayers ^6.4.0`, `cached_network_image ^3.4.1`, `image_picker ^1.1.2`, `file_picker ^8.1.2`, `flutter_svg ^2.0.10+1`
- **State & Local Persistence**: `provider ^6.1.2`, `shared_preferences ^2.2.3`
- **UI & Utilities**: `google_fonts ^6.2.1`, `intl ^0.20.2`, `cupertino_icons ^1.0.8`
- **Dev & Testing**: `flutter_test`, `mockito ^5.4.6`, `flutter_lints ^6.0.0`, `flutter_launcher_icons ^0.14.1`

### Service Layer & Skrip Infrastruktur
- **Services (`lib/services/`)**: `story_firestore_service.dart`, `quiz_firestore_service.dart`, `region_service.dart`, `admin_service.dart`, `s3_storage_service.dart`, `audio_completion_service.dart`, `firestore_migration_service.dart`.
- **Skrip Utilitas S3 (Root Project)**: `test_s3_connection.dart`, `set_bucket_policy.dart`, `set_cors_config.dart`, `fix_s3_permissions.dart`.

---

## 6. Desain Database (Cloud Firestore & Local Storage)

### 6.1 Firestore Collections Aktual
| Collection | Field Utama | Hak Akses (`firestore.rules`) |
| :--- | :--- | :--- |
| **`users`** | `uid`, `name`, `email`, `role` (`user`/`admin`/`moderator`), `isActive`, `createdAt`, `updatedAt` | Read/Update/Delete: Owner atau Admin. Create: Owner. |
| **`admin`** | `uid`, `name`, `email`, `role` (`super_admin`/`region_admin`), `region` (nullable), `isActive`, `createdAt`, `updatedAt` | Read: Owner/Admin. Create: SuperAdmin atau legacy Admin. Update: Owner/SuperAdmin. Delete: SuperAdmin. |
| **`admin_stories`** | `id`, `title`, `region`, `category`, `description`, `fullStory`, `audioUrl`, `imageUrl`, `duration` (detik), `wisdom`, `characters` (`List<String>`), `setting`, `createdAt`, `createdBy`, `updatedAt`, `isActive` | Read: Semua user login. Create/Update/Delete: SuperAdmin (semua region) atau RegionAdmin (hanya jika `region == getAdminRegion()`). |
| **`regions`** | `name`, `displayName`, `description`, `imageUrl`, `iconName`, `primaryColorHex`, `secondaryColorHex`, `order`, `isActive`, `createdAt`, `updatedAt` | Read: Semua user login. Write: Admin. |
| **`quizzes`** | `id`, `storyId`, `question`, `options` (`List<String>`), `correctAnswer` (int), `explanation`, `type`, `category`, `correctAnswerText`, `correctOrder` (`List<int>`), `createdAt`, `createdBy`, `updatedAt`, `updatedBy` | Read: Semua user login. Write: Admin. |
| **`quiz_results`** | `userId`, `storyId`, `storyTitle`, `totalScore`, `totalQuestions`, `pgCorrect`, `pgTotal`, `tfCorrect`, `tfTotal`, `essayAnswers`, `essayTotal`, `essayGraded`, `essayScore`, `essayGradedAt`, `essayGradedBy`, `percentage`, `completedAt` | Read/Create: Semua user login. Update/Delete: Owner (`userId == uid`) atau Admin. |
| **`feedback`** | `userId`, `userEmail`, `userName`, `rating` (1–5), `message`, `createdAt` | ⚠️ Belum ada di `firestore.rules` (terblokir rule default deny). |
| **`user_favorites`** | *(Didefinisikan di rules, belum dipakai kode — favorit memakai `SharedPreferences`)* | Read/Create: User login. Update/Delete: Owner/Admin. |

### 6.2 Firestore Composite Index (`firestore.indexes.json`)
- Collection `quiz_results`: `userId` (`ASCENDING`) + `completedAt` (`DESCENDING`).

### 6.3 Local Storage (`SharedPreferences`)
- `dark_mode_enabled`, `favorite_stories`, `completed_audio_story_ids`, `rememberMe`, `userRole`, `notifications_enabled`, `selected_language`.

---

## 7. Sistem Desain (UI/UX & Theming)

Didefinisikan di `lib/config/app_theme.dart` dengan prinsip dual-persona:
- **User UI (Kids-Friendly & Playful)**: Palet cerah (`primaryPink #FF6B9D`, `primaryPurple #f093fb`, `primaryBlue #4facfe`, `primaryCyan #00f2fe`), sudut membulat besar (`AppRadius.xl` 20px–28px), animasi Hero/Fade/Slide/Scale/Pulse.
- **Admin UI (Clean & Professional)**: Gradien indigo-violet (`adminPrimary #667eea`, `adminSecondary #764ba2`), warna khas per daerah, kartu aksi cepat & dashboard analitik.
- **Light & Dark Mode**: Light (`#FAFAFA` / `#FFFFFF`), Dark (`#121212` / `#1E1E1E`) dengan sinkronisasi SystemUIOverlayStyle.

---

## 8. Alur Pengguna Utama (User Flows)

```mermaid
flowchart LR
    Start([Buka Aplikasi]) --> AW{AuthWrapper}
    AW -->|Belum Login| Login[LoginScreen / RegisterScreen]
    AW -->|Role: User| UHome[User HomeScreen]
    AW -->|Role: Admin| AHome[Admin HomeScreen]

    UHome --> Region[Pilih Daerah -> Daftar Cerita]
    UHome --> Detail[StoryDetailScreen]
    Region --> Detail
    Detail --> Audio[Putar Audio Narasi sampai Selesai]
    Audio -->|Unlock + Auto Navigate| QInfo[QuizInfoScreen]
    QInfo --> Quiz[StoryQuizScreen: PG -> B/S -> Essay]
    Quiz -->|Simpan ke quiz_results| Result[Hasil Akhir]

    AHome --> CRUDStory[Tambah / Edit / Hapus Cerita + Upload S3]
    AHome --> CRUDReg[Kelola Daerah + Reorder + Auto-Map Region]
    AHome --> CRUDQuiz[Kelola Kuis / Bulk Import / Upload 300 Soal]
    AHome --> Grading[Nilai Siswa -> Koreksi Essay -> Recalculate Score]
    AHome --> Users[Kelola Pengguna & Analitik]
```

---

## 9. Non-Functional Requirements (NFR)

1. **Kompatibilitas Cross-Platform Upload**: Upload gambar & audio mendukung Web (`Uint8List` bytes) dan Mobile (`File` path fallback).
2. **Keamanan & Isolasi Wilayah**: Penegakan RBAC ganda di lapisan aplikasi dan `firestore.rules`.
3. **Real-Time Sync**: Daftar cerita, nilai siswa, manajemen user, dan riwayat menggunakan Firestore `snapshots()`.
4. **Performa & Caching**: Gambar daerah memakai `cached_network_image`; daftar `regions` di-cache 5 menit (`RegionService`); operasi migrasi & seeder memakai batch (50–500 dokumen).
5. **Pengujian**: Kerangka smoke test, integration test, dan unit/widget test tersedia di `test/`, `lib/integration_test/`, `lib/admin/test/`, dan `lib/users/test/`.

---

## 10. Audit Teknis: Gap, Bug & Rekomendasi Perbaikan

### 🔴 Prioritas Kritis (Security & Blocker)
1. **Kredensial S3 Hardcoded di Client**: `accessKey` dan `secretKey` NevaObjects tersimpan plaintext di `lib/config/s3_config.dart` dan 4 skrip `.dart` di root proyek.
2. **Collection `feedback` Belum Ada di Firestore Rules**: Penulisan dari `feedback_screen.dart` akan terkena `permission-denied`.

### 🟠 Prioritas Tinggi (Bug Fungsional)
3. **Ketidakcocokan Field pada Riwayat Aktivitas Siswa**: `quiz_firestore_service.dart` menyimpan `totalScore`, `pgCorrect`, `tfCorrect`, `percentage`, sedangkan `activity_history_screen.dart` membaca `score` dan `correctAnswers`.
4. **Form Tambah & Edit Cerita Tidak Punya Field `fullStory`, `category`, `description`** di UI form-nya.
5. **Tipe Soal `ordering` Belum Masuk Fase Kuis Siswa** di `story_quiz_screen.dart` `initState()`.
6. **Statistik `active`/`inactive` di `AnalyticsPage` Selalu 0** karena `getStoryStatistics()` tidak menghitungnya.
7. **Layar `MigrationScreen` Tidak Terhubung ke Tombol UI** di `admin_quick_actions.dart` / `home_content.dart`.

### 🟡 Prioritas Sedang (Fitur Parsial / Placeholder / Teknis)
8. **Onboarding Dilewati oleh `AuthWrapper`** karena belum ada flag `has_seen_onboarding`.
9. **Komponen Masih Placeholder / Hardcoded**: `AdminDashboardHeader` (`totalUsers: 0`, `totalPlays: 0`), `ContinueListeningSection` (`0.4`), `DeepLearningService` (`Future.delayed(2s)`), dialog Lupa Password, lokalisasi Bahasa, dan UI manajemen `region_admin`.
10. **Kebersihan Kode & Sinkronisasi Dokumentasi**: Duplikasi `AuthService`, duplikasi model region, posisi folder test di dalam `lib/`, serta referensi Appwrite pada dokumentasi lama.

---

## 11. Galeri Screenshot Aplikasi (Portfolio Showcase)

Seluruh screenshot di bawah ini diambil pada viewport mobile portrait (`390×844`) via Flutter Web.

### 11.1 Onboarding, Materi Edukasi & Autentikasi (10 Layar)

| Splash Screen | Onboarding Slide 1 | Onboarding Slide 2 |
| :---: | :---: | :---: |
| ![Splash Screen](screenshots/01_onboarding_auth/01_splash_screen.png) | ![Onboarding Slide 1](screenshots/01_onboarding_auth/02_onboarding_slide1.png) | ![Onboarding Slide 2](screenshots/01_onboarding_auth/03_onboarding_slide2.png) |

| Onboarding Slide 3 | Edukasi: Capaian Pembelajaran | Edukasi: Tujuan Pembelajaran |
| :---: | :---: | :---: |
| ![Onboarding Slide 3](screenshots/01_onboarding_auth/04_onboarding_slide3.png) | ![Edukasi CP](screenshots/01_onboarding_auth/05_education_cp.png) | ![Edukasi Tujuan](screenshots/01_onboarding_auth/06_education_tujuan.png) |

| Edukasi: Mengenal Cerita Rakyat | Edukasi: Nilai Cerita Rakyat | Halaman Login |
| :---: | :---: | :---: |
| ![Edukasi Materi](screenshots/01_onboarding_auth/07_education_materi.png) | ![Edukasi Nilai](screenshots/01_onboarding_auth/08_education_nilai.png) | ![Login Screen](screenshots/01_onboarding_auth/09_login_screen.png) |

| Halaman Register | | |
| :---: | :---: | :---: |
| ![Register Screen](screenshots/01_onboarding_auth/10_register_screen.png) | | |

---

### 11.2 Tampilan Siswa / User & Mode Gelap (23 Layar)

#### Beranda, Eksplorasi Daerah, Detail Cerita & Favorit
| Beranda Siswa (Atas) | Beranda Siswa (Bawah) | Pilih Daerah |
| :---: | :---: | :---: |
| ![User Home Top](screenshots/02_user/01_user_home_top.png) | ![User Home Bottom](screenshots/02_user/02_user_home_bottom.png) | ![Region Selection](screenshots/02_user/03_region_selection.png) |

| Daftar Cerita Daerah | Detail Cerita & Audio Player | Detail Cerita (Kearifan Lokal) |
| :---: | :---: | :---: |
| ![Region Stories](screenshots/02_user/04_region_stories.png) | ![Story Detail Top](screenshots/02_user/05_story_detail_top.png) | ![Story Detail Bottom](screenshots/02_user/06_story_detail_bottom.png) |

| Cerita Favorit | | |
| :---: | :---: | :---: |
| ![Favorites Screen](screenshots/02_user/07_favorites_screen.png) | | |

#### Kuis Interaktif (Audio-Gated & Phase-Based Flow)
| Hub Kuis (Status Terkunci/Terbuka) | Informasi & Struktur Kuis | Kuis Fase 1: Pilihan Ganda |
| :---: | :---: | :---: |
| ![Quiz Hub](screenshots/02_user/08_quiz_hub_locked.png) | ![Quiz Info](screenshots/02_user/09_quiz_info.png) | ![Quiz PG](screenshots/02_user/10_quiz_pg.png) |

| Kuis Fase 2: Benar / Salah | Kuis Fase 3: Uraian / Essay | |
| :---: | :---: | :---: |
| ![Quiz B/S](screenshots/02_user/11_quiz_bs.png) | ![Quiz Essay](screenshots/02_user/12_quiz_essay.png) | |

#### Profil, Pengaturan & Mode Gelap
| Profil Utama | Edit Profil | Keamanan (Ubah Password) |
| :---: | :---: | :---: |
| ![User Profile](screenshots/02_user/13_user_profile.png) | ![Edit Profile](screenshots/02_user/14_edit_profile.png) | ![Security](screenshots/02_user/15_security_change_password.png) |

| Riwayat Aktivitas Kuis | Pengaturan Bahasa | Pusat Bantuan (FAQ) |
| :---: | :---: | :---: |
| ![Activity History](screenshots/02_user/16_activity_history.png) | ![Language](screenshots/02_user/17_language_settings.png) | ![Help Center](screenshots/02_user/18_help_center_faq.png) |

| Berikan Feedback | Tentang Aplikasi | Tim Pengembang |
| :---: | :---: | :---: |
| ![Feedback](screenshots/02_user/19_feedback_screen.png) | ![About App](screenshots/02_user/20_about_app.png) | ![Tim Pengembang](screenshots/02_user/21_tim_pengembang.png) |

| Profil (Mode Gelap) | Beranda Siswa (Mode Gelap) | |
| :---: | :---: | :---: |
| ![Profile Dark Mode](screenshots/02_user/22_user_profile_dark_mode.png) | ![User Home Dark Mode](screenshots/02_user/23_user_home_dark_mode.png) | |

---

### 11.3 Tampilan Admin / Guru (16 Layar)

#### Dashboard, Manajemen Cerita & Daerah
| Dashboard Admin (Atas) | Daftar Cerita & Filter Daerah | Tambah Cerita Baru |
| :---: | :---: | :---: |
| ![Admin Dashboard Top](screenshots/03_admin/01_admin_dashboard_top.png) | ![Admin Stories](screenshots/03_admin/02_admin_dashboard_stories.png) | ![Add Story](screenshots/03_admin/03_add_story.png) |

| Edit Cerita | Kelola Daerah (Dynamic CRUD) | Auto-Map Region Cerita |
| :---: | :---: | :---: |
| ![Edit Story](screenshots/03_admin/04_edit_story.png) | ![Region Management](screenshots/03_admin/05_region_management.png) | ![Story Region Manager](screenshots/03_admin/06_story_region_manager.png) |

#### Manajemen Kuis & Penilaian Siswa
| Panel Kelola Kuis | Import Soal Massal (Parser) | Seeder Upload Kuis Bawaan |
| :---: | :---: | :---: |
| ![Quiz Admin Panel](screenshots/03_admin/07_quiz_admin_panel.png) | ![Quiz Bulk Import](screenshots/03_admin/08_quiz_bulk_import.png) | ![Quiz Upload Seeder](screenshots/03_admin/09_quiz_upload_seeder.png) |

| Nilai Siswa | Dialog Koreksi Essay | |
| :---: | :---: | :---: |
| ![Student Scores](screenshots/03_admin/10_student_scores.png) | ![Essay Grading](screenshots/03_admin/11_student_essay_grading.png) | |

#### Pengguna, Analitik, Migrasi & Profil Admin
| Kelola Pengguna | Edit Pengguna | Analytics Dashboard |
| :---: | :---: | :---: |
| ![Users Management](screenshots/03_admin/12_users_management.png) | ![Edit User](screenshots/03_admin/13_edit_user.png) | ![Analytics Dashboard](screenshots/03_admin/14_analytics_dashboard.png) |

| Tool Migrasi Database | Profil Admin | |
| :---: | :---: | :---: |
| ![Database Migration](screenshots/03_admin/15_database_migration.png) | ![Admin Profile](screenshots/03_admin/16_admin_profile.png) | |

