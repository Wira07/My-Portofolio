<div align="center">

<img src="docs/images/banner.png" alt="SalatLens AI Banner" width="100%" />

# SalatLens AI — Studi Kasus Teknis & Produk

**Pipeline AI On-Device (YOLO11n + TensorFlow Lite) & Pelacak Rakaat Salat Real-Time untuk Android**

</div>

---

## Ringkasan Proyek

| Atribut | Detail |
| :--- | :--- |
| **Peran** | AI Pipeline & Android TFLite Engineer *(End-to-End Mobile & ML Integration)* |
| **Durasi** | Riset, Implementasi Pipeline AI, Pengujian Perangkat Nyata & Pemolesan UI |
| **Tahun** | 2025–2026 |
| **Klien / Konteks** | Riset & Aplikasi Edukasi Mobile (*On-Device Islamic Prayer Assistant*) |
| **Teknologi** | `Python`, `Ultralytics YOLO11n`, `TensorFlow Lite (2.16.1)`, `Kotlin`, `CameraX (1.4.1)`, `GPU Delegate + CPU Fallback`, `Material 3 (1.14.0)`, `SQLite`, `Jetpack DataStore (1.1.2)` |
| **Tautan** | [github.com/Wira07/salatlens](https://github.com/Wira07/salatlens) |

---

## Dampak & Metrik Terukur

| Metrik | Nilai Terverifikasi | Keterangan |
| :--- | :--- | :--- |
| **Jumlah Kelas Gerakan** | **7 Kelas** | `raising`, `ruku`, `sitting`, `sujud`, `takbeer`, `tashhud`, `tasleem` |
| **Ukuran Model TFLite** | **10,14 MiB** | `app/src/main/assets/best.tflite` (`10.632.508 byte`, FP32, `355` operator) |
| **Waktu Inference per Frame** | **~760–1176 ms** *(CPU 4-thread)* | Diukur pada perangkat nyata `RMX3710` (Android 15) termasuk *letterbox* `640×640` & NMS |
| **Privasi & Jaringan** | **100% On-Device / Offline** | `0 byte` video atau foto kamera yang dikirim ke server eksternal |
| **Pengujian Otomatis** | **14 Test Lulus** | `10` JVM Unit Test + `4` Instrumented Test langsung di perangkat `RMX3710` |
| **Cakupan Antarmuka** | **13 Layar Material 3** | Light & Dark Mode, Bottom Navigation 5 Tab, *edge-to-edge* Android 15 |

---

## Konteks

Aplikasi pembelajaran ibadah membutuhkan umpan balik langsung (*real-time*) bagi pengguna ketika berlatih urutan gerakan salat—seperti pengenalan postur saat itu juga, saran gerakan berikutnya, serta penghitung rakaat otomatis—tanpa harus bergantung pada koneksi internet berkecepatan tinggi maupun mengirimkan video pribadi pengguna ke server cloud.

**SalatLens AI** dirancang untuk menjawab kebutuhan tersebut melalui tiga mode utama pada 6 jenis salat (`Subuh`, `Zuhur`, `Asar`, `Magrib`, `Isya`, dan `Salat Sunnah`):
1. **Mode Latihan (`PRACTICE`)** — Memberikan panduan gerakan berikutnya, menghitung skor kesesuaian urutan, dan memunculkan peringatan jika gerakan menyimpang atau jumlah rakaat kurang/berlebih.
2. **Mode Bebas (`FREE`)** — Mencatat urutan gerakan yang terdeteksi secara bebas tanpa penalti urutan.
3. **Mode Pengingat Rakaat (`REMINDER`)** — Antarmuka minimalis dengan angka rakaat berukuran besar agar pengguna tetap khusyuk dan tidak lupa hitungan rakaat.

> **Disclaimer Fikih:** *SalatLens adalah alat bantu belajar. Hasil deteksi AI bukan penentu sah atau tidaknya salat. Silakan merujuk guru atau ulama untuk hukum fikih.*

---

## Masalah

Dalam membangun dan menstabilkan aplikasi ini dari tahap model Python hingga berjalan mulus di perangkat Android nyata, terdapat lima tantangan teknis utama:

1. **Keterbatasan Privasi & Latensi Jaringan**
   Mengirim *frame* kamera terus-menerus ke server inferensi menimbulkan latensi tinggi, konsumsi kuota data, ketergantungan internet, serta isu privasi serius karena merekam aktivitas ibadah di ruang pribadi.
2. **Ketidakcocokan Format Tensor antara Python (YOLO11) dan Android (TFLite)**
   Model `best.tflite` hasil ekspor Ultralytics YOLO11n memiliki tensor input **`[1, 3, 640, 640]` (NCHW / *channels-first*)**, sementara implementasi awal di Kotlin menulis piksel dalam format **NHWC (`[1, 640, 640, 3]`, *interleaved* RGB)**. Karena total ukuran *byte* sama (`4.915.200 byte`), TFLite tidak melempar *exception*—tetapi model menerima citra teracak sehingga tidak menghasilkan deteksi sama sekali. Selain itu, koordinat kotak ter-normalisasi (`1/640`), rotasi sensor kamera, *mirroring* kamera depan, pemetaan balik *letterbox* ke `PreviewView` (`FILL_CENTER`), dan *Non-Maximum Suppression* (NMS) harus ditangani presisi di sisi Kotlin.
3. **Keseimbangan Ukuran Model, Memori Frame, & Akurasi**
   Menjalankan model deteksi objek penuh berulang kali dari *stream* CameraX (`RGBA_8888`) berisiko memicu lonjakan alokasi *Bitmap* dan *array* `FloatArray`/`IntArray` setiap frame, menyebabkan *GC churn* maupun kehabisan memori di perangkat menengah.
4. **Stabilitas *Concurrency* & *Lifecycle* Interpreter TFLite**
   Inisialisasi `SalatDetector` di `Dispatchers.IO`, inferensi di `cameraExecutor`, dan pemanggilan `shutdownNow()` + `close()` di *Main Thread* pada `onDestroy()` memicu *race condition* `IllegalStateException: The Interpreter has already been closed` saat frame masih diproses, melanggar *thread-affinity* `GpuDelegate`, serta menyebabkan pemanggilan ganda `finishAndSaveSession()` ketika sesi selesai.
5. **Fluktuasi Prediksi (*Jitter*) & Detail UX Android 15**
   Prediksi tunggal per frame mudah berkedip saat transisi gerakan; sementara pada sisi UI, *edge-to-edge* Android 15 (`targetSdk = 37`), orientasi EXIF foto galeri, serta validasi `stepSize` Material `Slider` (nilai tersimpan non-kelipatan `0.05` memicu *crash* `BaseSlider.validateValues`) perlu ditangani secara defensif.

---

## Pendekatan & Keputusan Teknis (Trade-Off)

- **On-Device Inference (TFLite) dibanding Cloud API**
  Menjalankan model 7 kelas langsung di perangkat menjamin nol biaya server GPU, bekerja 100% *offline*, dan menjaga privasi video. *Trade-off:* tim harus menangani pra-pemrosesan piksel (*letterbox* + normalisasi), penyesuaian layout tensor, dan NMS secara manual di Kotlin, serta menerima latensi CPU lebih tinggi (~0,76–1,18 detik per frame) dibanding GPU server.
- **Deteksi Shape Tensor Dinamis + *Pre-Allocated Buffers***
  `SalatDetector` membaca shape tensor input & output saat inisialisasi (`isInputChannelFirst` dan `isShapeChannelFirst`), lalu menggunakan `SalatDetector.fillInputFloats()` untuk menyusun buffer NCHW *planar* (`R...G...B...`) atau NHWC *interleaved* secara dinamis. *Letterbox* memakai ulang satu `Bitmap` `640×640` dan `Canvas` tunggal (`outputBitmap`), sementara buffer input/output (`inputBuffer`, `inputFloats`, `pixelValues`, `outputArrayChannelFirst/Last`) dialokasikan sekali saja per instans detector.
- ***Single-Thread Executor* + *GPU Delegate dengan CPU Fallback Otomatis***
  Seluruh siklus hidup `SalatDetector` (`init`, `detectFromImageProxy`, dan `close()`) dikunci berjalan pada satu `ExecutorService` tunggal (`cameraExecutor` di kamera, `detectorExecutor` di deteksi foto), dengan `imageAnalysis?.clearAnalyzer()` dan `executor.shutdown()` terurut serta penjagaan `isActivityActive` dan `AtomicBoolean` (`isFinishingSession`). Jika GPU Delegate gagal inisialisasi atau gagal saat `run()`, detector otomatis membuat ulang interpreter CPU (`useGpu = false`) dan mengulang inferensi sekali.
- ***Temporal Smoothing* + Mesin Status `PrayerTracker`**
  Hasil per frame disaring menggunakan jendela *majority vote* (`3`, `5`, atau `8` frame) sebelum masuk ke `PrayerTracker` (`minDurationMs = 400 ms`). Pendekatan deterministik ini menjaga respons tetap stabil tanpa melatih ulang model *sequence* terpisah, sekaligus mendeteksi urutan meleset (`SEQUENCE_STRAY`), salam terlalu awal (`UNDER_RAKAAT`), dan rakaat berlebih (`OVER_RAKAAT`).
- **Penyimpanan Lokal SQLite + DataStore dengan Penyimpanan Eksplisit**
  Riwayat sesi dan *timeline* gerakan disimpan di SQLite (`SalatDatabaseHelper` + `SessionDao`). Preferensi pengguna disimpan lewat DataStore dengan sanitasi otomatis nilai slider (`SettingsRepository.snapThresholdToStep`) serta tombol **Simpan Pengaturan** eksplisit (`saveAllSettings`) agar perubahan tidak tersimpan setengah jalan.
- **Material 3 *Emerald-Gold* + 5-Tab Bottom Navigation & Uji Foto 1-Ketuk**
  Antarmuka diperbarui ke desain *Emerald-Teal & Warm-Gold* dengan **Bottom Navigation Bar** (`Beranda`, `Riwayat`, `Latihan`, `Panduan`, `Setelan`), *window insets* Android 15 via `BottomNavHelper`, serta 7 contoh foto bawaan (`res/drawable/sample_salat_*.jpg`) di `PhotoDetectActivity` dan `GuideDetailActivity` agar pengguna dapat menguji deteksi kapan saja tanpa perlu menyiapkan foto sendiri.

---

## Arsitektur

### Diagram Alur Sistem & Pipeline AI

```mermaid
flowchart LR
    A["CameraX ImageAnalysis (RGBA_8888)"] --> B["Rotasi & Mirror Matrix"]
    G["Galeri / 7 Foto Contoh (inScaled=false)"] --> B
    B --> C["Letterbox 640x640 (RGB 114,114,114)"]
    C --> D["fillInputFloats (NCHW Planar FP32)"]
    D --> E["TFLite Interpreter (best.tflite)"]
    E --> F["Decode [1, 11, 8400] + NMS (IoU 0.45)"]
    F --> H["CameraOverlayView (Bounding Box + % Confidence)"]
    F --> I["Temporal Smoothing (Majority Vote 3/5/8 Frame)"]
    I --> J["PrayerTracker (Rakaat, Skor Urutan, Peringatan)"]
    J --> K["SQLite (Session & MovementEvent) + SessionSummary"]
```

### Spesifikasi Internal Model (`best.tflite`)

Hasil inspeksi struktur FlatBuffer pada `app/src/main/assets/best.tflite`:
- **Arsitektur & Versi:** Ultralytics YOLO11n (`task: detect`, `imgsz: [640, 640]`, `355` operator TFLite)
- **Dataset Pelatihan:** *Salat Posture Recognition Dataset by Belkis Hassani* (`7` kelas)
- **Input Tensor (`Tensor[0]`):** `serving_default_args_0`, shape `[1, 3, 640, 640]`, tipe `FLOAT32`, langsung diikuti `op[0] = TRANSPOSE(perm=[0, 2, 3, 1])` di dalam grafik model
- **Output Tensor (`Tensor[573]`):** `serving_default_output_0_output`, shape `[1, 11, 8400]`, tipe `FLOAT32` (sudah melewati `op[352] = LOGISTIC` untuk 7 skor kelas dan `op[353] = MUL(1/640)` untuk koordinat `cx, cy, w, h` ter-normalisasi `[0..1]`)

| Class ID | Label Model (`labels.txt`) | Nama Gerakan (`Movement.kt`) |
| :---: | :--- | :--- |
| `0` | `raising` | I'tidal |
| `1` | `ruku` | Ruku' |
| `2` | `sitting` | Duduk di Antara Dua Sujud |
| `3` | `sujud` | Sujud |
| `4` | `takbeer` | Takbiratul Ihram |
| `5` | `tashhud` | Tasyahud |
| `6` | `tasleem` | Salam |

### Struktur Modul Kode Utama

- `app/src/main/java/com/salat/salatlens/ml/` — `SalatDetector.kt`, `Letterbox.kt`, `DetectionResult.kt`
- `app/src/main/java/com/salat/salatlens/domain/` — `PrayerTracker.kt`, `Movement.kt`, `PrayerType.kt`, `PrayerMode.kt`, `PrayerTrackerState.kt`, `PrayerWarning.kt`
- `app/src/main/java/com/salat/salatlens/data/` — `SalatDatabaseHelper.kt`, `SessionDao.kt`, `SessionEntity.kt`, `MovementEventEntity.kt`, `SettingsRepository.kt`
- `app/src/main/java/com/salat/salatlens/ui/` — `DetectionActivity.kt`, `CameraOverlayView.kt`, `PhotoDetectActivity.kt`, `HomeActivity.kt`, `SelectPrayerActivity.kt`, `SessionSummaryActivity.kt`, `HistoryActivity.kt`, `GuideActivity.kt`, `SettingsActivity.kt`, `BottomNavHelper.kt`

---

## Hasil

- **Pipeline Kamera & Deteksi Foto Berfungsi Akurat:** Setelah perbaikan layout input NCHW dan penskalaan koordinat, *bounding box*, nama gerakan, dan persentase keyakinan muncul tepat pada subjek di kamera maupun layar **Deteksi Foto**.
- **Bebas *Force Close*:** Crash `The Interpreter has already been closed` dan crash `BaseSlider.validateValues` (`0.46363637` non-kelipatan `0.05`) teratasi tuntas dan terverifikasi langsung di perangkat `RMX3710 - Android 15` (`0` crash pada `logcat -b crash`).
- **Hasil Uji Nyata 7 Foto Contoh pada `best.tflite` (`RMX3710 - Android 15`, threshold `0.45`):**

| Gerakan Target | File Drawable | Prediksi `best.tflite` | Keyakinan | Catatan Evaluasi |
| :--- | :--- | :--- | :---: | :--- |
| **Takbiratul Ihram** | `sample_salat_takbeer.jpg` | `takbeer` | **98,5%** | Terdeteksi sangat stabil |
| **Ruku'** | `sample_salat_ruku.jpg` | `ruku` | **92,0%** | Terdeteksi akurat (tampak samping) |
| **Sujud** | `sample_salat_sujud.jpg` | `sujud` | **87,2%** | Terdeteksi akurat (tampak samping) |
| **Tasyahud** | `sample_salat_tashhud.jpg` | `tashhud` | **82,8%** | Terdeteksi akurat (telunjuk mengarah) |
| **Duduk** | `sample_salat_sitting.jpg` | `tashhud` *(tumpang tindih)* | **82,3%** | Siluet duduk samping sangat mirip tasyahud pada detektor berbasis box |
| **Salam** | `sample_salat_tasleem.jpg` | `sitting` *(tumpang tindih)* | **68,3%** | Pada 1 frame statis, postur duduk lebih dominan daripada tolehan kepala |
| **I'tidal** | `sample_salat_raising.jpg` | *Di bawah `0.45`* | — | Skor mentah `17,1%` pada uji ambang rendah (`0.05`); kelas transisi berdiri sensitif terhadap sudut/dataset |

- **Status Pengujian Otomatis:**
  - **JVM Unit Test (`.\gradlew.bat testDebugUnitTest`):** **10/10 Lulus** (`ExampleUnitTest`, `PrayerTrackerTest`, `SalatDetectorPreprocessingTest`, `SettingsThresholdSnapTest`).
  - **Device Instrumented Test (`.\gradlew.bat connectedDebugAndroidTest` pada `RMX3710 - 15`):** **4/4 Lulus** (`ExampleInstrumentedTest`, `SalatDetectorInstrumentedTest`, `SampleDrawablesVerificationTest`).

---

## Pelajaran

1. **Verifikasi Kontrak Tensor di Perbatasan Python ↔ Kotlin Sejak Hari Pertama**
   Kesalahan format input **NCHW vs NHWC** tidak memicu *runtime error* karena jumlah *byte*-nya sama, tetapi diam-diam menghancurkan seluruh fitur visual yang diterima model. Memeriksa shape tensor input/output langsung dari metadata FlatBuffer dan menuliskannya ke dalam test otomatis (`SalatDetectorInstrumentedTest`) menghemat banyak jam *debugging*.
2. **Satu Thread untuk Seluruh Siklus Hidup Interpreter TFLite**
   Menempatkan inisialisasi, inferensi frame, dan penutupan (`close()`) pada satu *single-thread executor* menghilangkan *race condition* penutupan interpreter sekaligus memenuhi kebutuhan *thread-affinity* delegasi akselerator (GPU).
3. **Keterbatasan Detektor *Single-Frame Bounding Box* pada Gerakan yang Mirip**
   Postur yang hampir identik secara siluet global—seperti *sitting*, *tashhud*, dan *tasleem* (yang hanya berbeda di posisi jari atau arah kepala)—memiliki batas pemisahan pada YOLO11n berbasis kotak utuh tubuh. Untuk pengembangan lanjutan, memadukan *pose estimation* (keypoint kepala/tangan) atau model *temporal sequence* serta kuantisasi FP16/INT8 berpotensi memangkas latensi dari ~1 detik ke <150 ms sekaligus membedakan postur duduk secara lebih presisi.
4. **Penanganan Defensif Nilai Tersimpan & Sistem Bar Android 15**
   Komponen UI seperti Material `Slider` melempar *fatal exception* bila menerima nilai lama yang tidak selaras dengan `stepSize`, dan Android 15 mewajibkan pengelolaan `WindowInsetsCompat.Type.systemBars()` pada setiap layar termasuk layar sekunder.

---

## Galeri

### UI Mockup (6 Layar Utama — Figma)

<img src="docs/images/ui-mockup.png" alt="UI Mockup SalatLens AI" width="100%" />

### Wireframe (Low-Fidelity — Figma)

<img src="docs/images/wireframe.png" alt="Wireframe SalatLens AI" width="100%" />

### Tangkapan Layar Perangkat Nyata (`RMX3710 - Android 15`)

| Splash Screen | Beranda | Pilih Salat & Mode | Kamera Deteksi HUD |
| :---: | :---: | :---: | :---: |
| <img src="app/src/main/res/drawable/ss_01_splash.png" width="190" alt="Splash Screen" /> | <img src="app/src/main/res/drawable/ss_02_home.png" width="190" alt="Beranda" /> | <img src="app/src/main/res/drawable/ss_03_select_prayer.png" width="190" alt="Pilih Salat" /> | <img src="app/src/main/res/drawable/ss_04_detection_camera.png" width="190" alt="Kamera Deteksi" /> |

| Ringkasan Sesi | Riwayat Latihan | Detail Sesi | Panduan Gerakan |
| :---: | :---: | :---: | :---: |
| <img src="app/src/main/res/drawable/ss_05_session_summary.png" width="190" alt="Ringkasan Sesi" /> | <img src="app/src/main/res/drawable/ss_06_history.png" width="190" alt="Riwayat Latihan" /> | <img src="app/src/main/res/drawable/ss_07_history_detail.png" width="190" alt="Detail Sesi" /> | <img src="app/src/main/res/drawable/ss_08_guide.png" width="190" alt="Panduan Gerakan" /> |

| Detail Panduan | Deteksi Foto (Awal) | Hasil Deteksi Foto | Pengaturan & Tentang |
| :---: | :---: | :---: | :---: |
| <img src="app/src/main/res/drawable/ss_09_guide_detail.png" width="190" alt="Detail Panduan" /> | <img src="app/src/main/res/drawable/ss_10_photo_detect.png" width="190" alt="Deteksi Foto Awal" /> | <img src="app/src/main/res/drawable/ss_11_photo_detect_result.png" width="190" alt="Hasil Deteksi Foto" /> | <img src="app/src/main/res/drawable/ss_12_settings.png" width="190" alt="Pengaturan" /> |
