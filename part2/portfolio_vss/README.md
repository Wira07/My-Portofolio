# Product Requirements Document (PRD) & System Portfolio
# Video Surveillance System (VSS) — Distributed Multi-Gardu Induk Platform (`VSS Edge` & `VSS Server`)

| Atribut | Keterangan |
|---|---|
| **Nama Produk** | Video Surveillance System (VSS) — Edge AI Node & Centralized Hub |
| **Komponen Sistem** | 1. **VSS Edge (`vss_edge_pln`)** — Node Lokal Gardu Induk<br>2. **VSS Server (`vss-server`)** — Pusat Kendali & Monitoring Terpadu |
| **Versi Dokumen** | 1.0 (Portfolio Edition) |
| **Tanggal** | 26 November 2026 |
| **Target Lingkungan** | Gardu Induk (GI) Transmisi Listrik (Windows, Linux, NVIDIA Jetson) & Pusat Kendali (Command Center) |

> **Ringkasan Portofolio & Tech Stack Utama:**
> - **Backend & Web Portal:** PHP MVC, MySQL, REST API (`Bearer Token`), Leaflet.js + OpenStreetMap (GIS), Chart.js (Telemetri 10 Region), PhpSpreadsheet / PHPWord / Dompdf
> - **AI Computer Vision & Orchestrator (Edge):** Python 3.10+, YOLO11 (`yolo11n.pt` & custom Fire/Smoke `best.pt`), InsightFace (Face Recognition & Embedding Cache), OpenCV + FFmpeg H.264 Video Recorder, `supervisor.py`
> - **Thermal Radiometric SCADA:** Hikvision (ISAPI XML + HCNetSDK C# + MQTT Mosquitto) & Dahua (HTTP API / CGI Digest Auth `RadiometryManager.cgi` & `eventManager.cgi`)

![Dashboard Pusat & Peta GIS VSS Server](screenshots/01_server_dashboard_gis.png)
*Pratinjau Utama Command Center (VSS Server): Peta GIS interaktif multi-gardu induk, kartu KPI real-time, dan panel alert suhu termal serta deteksi AI terbaru.*

---

## 1. Ringkasan Eksekutif

### 1.1 Latar Belakang
Pengawasan aset kelistrikan pada banyak **Gardu Induk (GI)** membutuhkan pemantauan video *real-time*, deteksi dini bahaya (api, asap, intrusi orang/hewan, wajah tidak dikenal), serta pemantauan suhu peralatan listrik (trafo, arrester, busbar) melalui kamera termal radiometrik. Mengirim seluruh aliran video mentah (*raw RTSP*) dari puluhan/ratusan Gardu Induk ke server pusat untuk diproses AI akan menghabiskan *bandwidth* jaringan WAN/VPN secara berlebihan.

### 1.2 Solusi Sistem
Platform **VSS** menerapkan arsitektur **Distributed Edge-to-Central**:
- **VSS Edge (`vss_edge_pln`)** dipasang langsung di setiap Gardu Induk untuk melakukan seluruh pemrosesan berat secara lokal: *AI Computer Vision* (YOLO & InsightFace), pembacaan radiometrik termal (Hikvision & Dahua), penyimpanan *history* lokal, perekaman klip video `.mp4`, dan *HTTP MJPEG relay*.
- **VSS Server (`vss-server`)** berperan sebagai *Command Center* terpusat yang menerima hasil ringkasan data (*history* deteksi + *snapshot* `.jpg`, *log thermal*, *alarm thermal*, status kamera, dan *heartbeat*) melalui REST API berautentikasi **Bearer Token**, serta menyajikan peta GIS, grafik tren suhu, dan *On-Demand Live Stream Proxy*.

### 1.3 Tujuan & Metrik Keberhasilan (KPI)
| Aspek | Target / KPI |
|---|---|
| **Pemrosesan AI Lokal** | Deteksi Person, Animal, Fire/Smoke, dan Face Recognition berjalan 24/7 di Edge tanpa bergantung koneksi internet/server. |
| **Latensi Sinkronisasi** | Data *Log Thermal* dan *Alarm Thermal* masuk ke VSS Server setiap **~3 detik**; *History Deteksi* setiap **~6 detik** (atau langsung *async queue*); *Heartbeat* setiap **30 detik**. |
| **Efisiensi Bandwidth** | **0 KB/s** aliran video saat kondisi *standby* (On-Demand Streaming timeout **15 detik**); klip video `.mp4` disimpan lokal di Edge (FIFO), hanya *snapshot* `.jpg` yang dikirim ke Server. |
| **Interoperabilitas Kamera** | Mendukung kamera IP Webcam, CCTV RTSP, serta Kamera Thermal **Hikvision** (ISAPI + SDK) dan **Dahua** (HTTP API / CGI Digest Auth). |
| **Operasional Tanpa Sentuh** | Auto-start Web Server (Apache/MySQL) + `supervisor.py` saat OS menyala (Windows & Linux), lengkap dengan *auto-recovery* proses *worker*. |

---

## 2. Persona Pengguna & Matriks Hak Akses (RBAC)

Sistem memiliki dua peran pengguna baik di **VSS Edge** maupun **VSS Server**:
1. **Administrator (`admin`)**: Pengelola penuh infrastruktur, registrasi gardu/kamera, token API, user, *storage*/FIFO, dan konfigurasi integrasi.
2. **Operator (`operator`)**: Petugas pemantauan harian (*monitoring* live stream, melihat *dashboard*, riwayat deteksi, suhu thermal, dan ekspor laporan).

### 2.1 Matriks Hak Akses — VSS Edge (`vss_edge_pln`)
| Fitur / Modul | Admin | Operator | Keterangan |
|---|:---:|:---:|---|
| Dashboard Monitoring (`/`) | Ya | Ya | Statistik kamera, deteksi hari ini, grafik 7 hari |
| Monitoring Live Stream (`/monitoring`, `/monitoring/live`) | Ya | Ya | Grid semua kamera, filter All/Thermal/Non Thermal, drag-and-drop |
| Temperature Measurement (`/temperature-measurement`) | Ya | Ya | Basic/Expert config region, Log Thermal, Alarm Thermal |
| History Deteksi & Export (`/history`, `/history/export`) | Ya | Ya | Filter, real-time polling, export Excel/Word/PDF |
| Clear History Deteksi (`/history/clear`) | Ya | Tidak | Khusus Admin |
| Manajemen Kamera (View & Start/Stop Service) | Ya | Ya (Live/Toggle) | Operator bisa lihat live & toggle service kamera |
| Manajemen Kamera (CRUD & Core Service Venv/Supervisor) | Ya | Tidak | Tambah, edit, hapus kamera, toggle Core Service |
| Training / Face Recognition (Daftar, Live Test, Foto) | Ya | Ya | Registrasi wajah via kamera & live test |
| Training (Upload Manual, Hapus Foto/Orang) | Ya | Tidak | Khusus Admin (`upload`, `delete`, `deletePerson`) |
| Manajemen User (`/users`) | Ya | Tidak | CRUD user admin & operator |
| Manajemen Storage & FIFO (`/storage`) | Ya | Tidak | Limit MB, durasi rekam video, FIFO, batch cleanup |
| Integrasi VSS Server (`/integration`) | Ya | Tidak | Konfigurasi Server URL, API Token, tes koneksi, sync manual |

### 2.2 Matriks Hak Akses — VSS Server (`vss-server`)
| Fitur / Modul | Admin | Operator | Keterangan |
|---|:---:|:---:|---|
| Dashboard & Peta GIS (`/dashboard`) | Ya | Ya | KPI global, peta Leaflet OSM, panel Alert terbaru |
| Live Stream Berjenjang (`/livestream`, `/livestream/gardu`) | Ya | Ya | Browse wilayah/gardu, grid kamera On-Demand (Standby 0 KB/s) |
| Pusat Riwayat Deteksi (`/history`, `/history/export-csv`) | Ya | Ya | Filter multi-gardu, auto-sync, export CSV, clear history |
| Pusat Log Thermal & Alarm Thermal (`/log-thermal`) | Ya | Ya | Chart.js zoom/pan, tabel 10 region, export CSV, clear alarm |
| Bersihkan Log Thermal (`/log-thermal/clear`) | Ya | Tidak | Khusus Admin |
| Data Gardu Induk (View & Detail, Sync Kamera) | Ya | Ya | Lihat detail gardu, status koneksi, tarik kamera dari Edge |
| Data Gardu Induk (CRUD, Token, Tambah/Hapus Kamera) | Ya | Tidak | Tambah/edit/hapus gardu, regenerate/custom API Token |
| Manajemen User (`/users`) | Ya | Tidak | CRUD user server (dengan proteksi anti-hapus akun sendiri) |

---

## 3. Arsitektur Sistem & Hubungan Antar Komponen (`VSS Edge` ↔ `VSS Server`)

### 3.1 Topologi & Blok Sistem End-to-End

```mermaid
flowchart LR
    subgraph GI["Gardu Induk (Lokal / LAN)"]
        CAM_OPT["IP Camera Optical\n(Hikvision / Dahua / IP Webcam)"]
        CAM_THM["Camera Thermal\n(Hikvision / Dahua)"]
        SW["LAN Switch"]
        subgraph EDGE["PC Edge (Windows / Linux / Jetson)"]
            SUP["supervisor.py\n(Orchestrator 24/7)"]
            AI["AI Workers\n(YOLO, Face, Smoke/Fire,\nrtsp_relay, video_recorder)"]
            THM_W["Thermal Workers\n(Hikvision SDK+MQTT /\nDahua thermal_dahua.py)"]
            WEB_E["WebAdmin Edge\n(PHP MVC)"]
            DB_E[("MySQL Edge\n(vss)")]
            FS_E["Storage Lokal\n(captures .jpg & videos .mp4)"]
        end
    end

    VPN["Jaringan VPN / LAN\n(HTTP/HTTPS Port 80/443)"]

    subgraph CTR["Command Center (Pusat)"]
        subgraph SRV["PC VSS Server"]
            API_S["REST API Gateway\n(/api/v1/* + Bearer Token)"]
            PROXY_S["StreamRelayController\n(/stream-proxy)"]
            WEB_S["VSS Server Web UI\n(GIS, Live, History, Thermal)"]
            DB_S[("MySQL Central\n(vss_server)")]
            FS_S["Storage Server\n(public/captures .jpg)"]
        end
        USR["Operator / Admin\n(Web Browser)"]
    end

    CAM_OPT -- "RTSP (TCP 554) / HTTP" --> SW
    CAM_THM -- "RTSP (554) + ISAPI/SDK (Hik)\natau HTTP CGI Digest (Dahua)" --> SW
    SW --> AI
    SW --> THM_W
    SUP --> AI
    SUP --> THM_W
    AI --> DB_E
    AI --> FS_E
    THM_W --> DB_E
    WEB_E <--> DB_E
    WEB_E <--> FS_E

    SUP -- "POST Sync (Detection+JPG Base64,\nLog Thermal, Alarm Thermal,\nCameras, Heartbeat)" --> VPN
    SUP -- "GET /api/v1/sync/commands\n(Polling On-Demand)" --> VPN
    VPN --> API_S
    API_S --> DB_S
    API_S --> FS_S

    PROXY_S -. "Pull HTTP MJPEG\n(/api/stream?camera_id=X)" .-> VPN
    VPN -.-> WEB_E

    WEB_S <--> DB_S
    WEB_S <--> FS_S
    USR <--> WEB_S
```

### 3.2 Matriks Protokol Komunikasi & Hubungan Edge ↔ Server

| Jalur | Fungsi | Protokol & Mekanisme | Endpoint / Port | Interval / Pemicu |
|---|---|---|---|---|
| **Kamera → Edge** | Video Live & Input AI | RTSP over TCP (`opencv/ffmpeg`) atau HTTP MJPEG | `TCP 554` / `8080` | Kontinu saat kamera aktif |
| **Kamera Hikvision → Edge** | Config Region & Basic Param | **ISAPI** (HTTP XML `GET/PUT`) | `HTTP 80` | Saat *Sync* / *Save* / buka menu |
| **Kamera Hikvision → Edge** | Suhu Real-Time & Alarm | **HCNetSDK** (C# `ThermalScadaWorker.exe` / C++) → **MQTT** → `ThermalLogger` → MySQL | SDK + `MQTT 1883` | Kontinu (*real-time* per detik) |
| **Kamera Dahua → Edge** | Config, Snapshot, Suhu & Alarm | **Dahua HTTP API / CGI (Digest Auth)** | `HTTP 80` (`/cgi-bin/*.cgi`) | Stream *multipart* (`attachTemper` & `eventManager`) |
| **Edge → Server** | Verifikasi Kredensial & Auto-Detect URL | REST API HTTP JSON (`Authorization: Bearer`) | `GET/POST /api/v1/sync/verify` | Saat tes/simpan di `/integration` |
| **Edge → Server** | Status Online (*Liveness*) | REST API HTTP JSON | `POST /api/v1/gardu/heartbeat` | Setiap **30 detik** (oleh `supervisor.py`) |
| **Edge ↔ Server** | Sinkronisasi Daftar & Status Kamera | Push REST API & Pull on-demand | Edge `POST /api/v1/sync/cameras` / Server pull `GET /api/cameras` | Setiap **6 detik** di `supervisor.py` + saat buka Detail Gardu |
| **Edge → Server** | Sinkronisasi History Deteksi + Snapshot | REST API JSON (`image_base64`) | `POST /api/v1/sync/detection` | Real-time *async queue* + sapuan `supervisor.py` tiap **6 detik** |
| **Edge → Server** | Sinkronisasi Log Thermal (10 Region) | REST API JSON (batch hingga 40 baris) | `POST /api/v1/sync/log-thermal` | Setiap **3 detik** di `supervisor.py` + saat polling UI |
| **Edge → Server** | Sinkronisasi Alarm Thermal | REST API JSON (batch/single) | `POST /api/v1/sync/alarm-thermal` | Setiap **3 detik** di `supervisor.py` + saat record alarm |
| **Server ↔ Edge** | Kontrol On-Demand Live Stream | REST Polling (`START`, `PING`, `STOP`, `stop-all`) | `POST /api/v1/stream/request` & Edge `GET /api/v1/sync/commands` | Keepalive *ping* dari browser, timeout **15 detik** |
| **Server ↔ Edge** | Aliran Video Live Stream | **HTTP MJPEG Proxy** (`multipart/x-mixed-replace`) | Server `/stream-proxy` → Edge `/api/stream?camera_id=...` (fallback `:9000+id`) | Hanya saat operator menekan Play / Tonton Semua |

### 3.3 Alur Interaksi Utama (Sequence Diagram)

```mermaid
sequenceDiagram
    autonumber
    participant Cam as "Kamera (Optik / Thermal)"
    participant EdgeW as "Worker Edge (Python / SDK)"
    participant EdgeDB as "MySQL Edge (vss)"
    participant Sup as "supervisor.py & SyncClient"
    participant SrvAPI as "VSS Server REST API"
    participant SrvDB as "MySQL Server (vss_server)"
    participant Op as "Browser Operator"

    Note over Cam,SrvDB: 1. Alur Deteksi AI & Telemetri Thermal (Otomatis 24/7)
    Cam->>EdgeW: Stream RTSP / HTTP CGI / SDK Callback
    EdgeW->>EdgeDB: INSERT detections / log_thermal / alarm_thermal
    EdgeW-->>EdgeW: Simpan snapshot (.jpg) & klip (.mp4 lokal)
    Sup->>EdgeDB: Query baris baru (> last_synced_id)
    Sup->>SrvAPI: POST /api/v1/sync/detection | log-thermal | alarm-thermal (Bearer Token)
    SrvAPI->>SrvDB: Deduplikasi & INSERT ke central_* (+ simpan .jpg ke public/captures)
    SrvAPI-->>Sup: 200/201 OK + Update heartbeat gardu = online

    Note over EdgeW,Op: 2. Alur On-Demand Live Stream (Hemat Bandwidth)
    Op->>SrvAPI: POST /api/v1/stream/request (action=START, camera_id)
    SrvAPI->>SrvDB: Simpan status='active' di gardu_stream_requests
    Op->>SrvAPI: <img src="/stream-proxy?camera_id=...">
    SrvAPI->>EdgeW: HTTP GET /api/stream?camera_id=local_id (MJPEG Relay)
    EdgeW-->>Op: Aliran frame JPEG multipart/x-mixed-replace
    loop Tiap beberapa detik selama tab terbuka
        Op->>SrvAPI: POST /api/v1/stream/request (action=PING)
    end
    Op->>SrvAPI: POST /api/v1/stream/stop-all (saat Stop / tutup tab)
```

### 3.4 Kebijakan Penyimpanan Media & Efisiensi Jaringan
1. **Gambar Snapshot (`.jpg`)**: Disimpan di Edge (`captures/` & `webadmin/public/assets/uploads/detections/captures/`) dan **di-encode Base64** untuk dikirim ke VSS Server (`public/captures/`).
2. **Klip Video Rekaman (`.mp4` H.264)**: Dihasilkan oleh `video_recorder.py` saat ada deteksi valid dengan *pre-buffer* + durasi terkonfigurasi (`5–300` detik) dan **hanya disimpan lokal di Edge** (dikelola di menu Storage Edge + auto-cleanup FIFO) agar tidak membebani jaringan VPN/WAN.
3. **Auto-Discovery & Self-Healing URL**: Pada `services/history_sync_client.py`, jika URL Server masih `127.0.0.1` tetapi Edge berjalan di mesin berbeda, sistem otomatis memindai kandidat IP Server LAN dan menyimpan ulang URL yang berhasil ke `vss_server_sync_config`.

---

## 4. Spesifikasi Fungsional — VSS Edge (`vss_edge_pln`)

### 4.1 Autentikasi & Fitur Global UI
- **Login / Logout**: Autentikasi berbasis session PHP (`password_hash` / `password_verify`) dengan pengecekan `is_active`.
- **Dark / Light Mode**: Toggle tema tersimpan di `localStorage` (`lte-theme`).
- **Header Security Alert & Alarm Audio**:
  - Polling `/api/alert-status` membaca `unknown_alert.json` untuk menampilkan status **Aman** atau **Bahaya/Peringatan** (mis. wajah *Unknown*) lengkap dengan suara sirene `warning.mp3` dan tombol *Mute/Unmute* (`Alarm: ON/OFF`).
- **Indikator Core Service**: Badge status aktif/nonaktif Python `.venv` & `supervisor.py` di *header*.

### 4.2 Dashboard Monitoring (`/`)
- Menampilkan ringkasan **Total Kamera**, **Kamera Aktif**, **Kamera Running**, **Total Deteksi Hari Ini**, **Total Semua Deteksi**, **Jumlah Wajah Terdaftar**, dan **Jumlah User**.
- Grafik tren deteksi **7 hari terakhir** dan distribusi per tipe objek (`person`, `animal`, `smoke`, `fire`, `face`).
- Daftar **7 deteksi terbaru** dengan *timestamp* dan gambar *capture*.

![Dashboard Monitoring VSS Edge](screenshots/11_edge_dashboard_monitoring.png)
*Dashboard Monitoring VSS Edge: Menampilkan data real-time 269 deteksi hari ini, 357 total deteksi, 14 dataset wajah, grafik tren 7 hari terakhir, dan proporsi deteksi Person (76.8%) vs Face (24.4%).*

### 4.3 Manajemen Kamera (`/cameras`)
- **CRUD Kamera**:
  - Atribut: `name`, `camera_type` (`ip_webcam`, `cctv_rtsp`, `thermal`), **`camera_brand`** (`Hikvision`, `Dahua`, `Holowits`, atau input *custom* `Other`), `ip_address` (mendukung format `user:pass@ip`), `port`, `stream_path`, `location`, `is_active`.
  - **Auto-Suggest Stream Path** berdasarkan tipe & merk:
    - Dahua Thermal: `/cam/realmonitor?channel=2&subtype=0`
    - Dahua CCTV RTSP: `/cam/realmonitor?channel=1&subtype=1`
    - Hikvision Thermal: `/Streaming/Channels/202`
    - Hikvision CCTV RTSP: `/Streaming/Channels/101`
    - IP Webcam: `/video`
  - **Sinkronisasi Thermal Lintas PC (Opsional)**: Kolom `sync_log_thermal_enabled`, `sync_log_thermal_source`, `sync_log_thermal_camera` untuk menyinkronkan data suhu dari PC Edge lain (mis. pada NVIDIA Jetson yang tidak didukung SDK Hikvision).
- **Preset AI & Worker per Kamera**:
  - `recognize_face`: Pengenalan Wajah + Deteksi Person (`recognize_face.py`).
  - `ip_camera_yolo`: Deteksi Person & Animal (`ip_camera_yolo.py` memakai `models/yolo11n.pt`).
  - `ip_camera_smoke`: Deteksi Smoke & Fire (`ip_camera_smoke.py` memakai `models/best.pt`).
  - `thermal`: Untuk `camera_type = thermal` (menjalankan `rtsp_relay.py`, ditambah `thermal_dahua.py` jika `camera_brand = Dahua`).
  - `custom`: Menjalankan path skrip Python kustom.
  - Tanpa preset: Otomatis fallback menjalankan `rtsp_relay.py` agar live stream tetap tersedia.
- **Kontrol Layanan Kamera & Core Service**:
  - Tombol **Start/Stop** per kamera (`/cameras/toggle-service`).
  - Tombol **Core Service** (`/cameras/toggle-core-service`, `/cameras/toggle-supervisor`, `/cameras/activate-python`) untuk menghidupkan/mematikan Python `.venv` dan `supervisor.py` langsung dari UI WebAdmin (via PowerShell/WMI tersembunyi di Windows atau shell di Linux).
- **Live View Kamera Tunggal (`/cameras/live?id=X`)**:
  - Memeriksa status `is_active`: jika nonaktif, tidak memanggil `/api/stream` dan menampilkan panel informasi + tombol pintasan aktifkan kamera.
  - Dilengkapi *cache-buster* (`&t=`), tombol **Refresh** & **Layar Penuh**, pembersihan koneksi otomatis pada event `pagehide` (`img.src = ''`), serta auto-reconnect via `/monitoring/api/camera-health`.

![Manajemen Kamera & Status Core Service](screenshots/12_edge_cameras_core_service.png)
*Manajemen Kamera & Core Service: Status Core Service otomatis aktif (Python Venv + Supervisor Service), lengkap dengan status Running tiap kamera dan badge fitur AI aktif.*

![Konfigurasi Preset AI Multi-Fitur pada Kamera](screenshots/13_edge_camera_ai_presets.png)
*Konfigurasi Kamera & Preset AI: Pilihan skrip multi-fitur mulai dari InsightFace, YOLO Objek, Asap & Api, Termal Suhu & Api, Perekaman Video Klip, hingga Skrip Kustom.*

### 4.4 Monitoring Live Stream Grid (`/monitoring` & `/monitoring/live`)
- **Multi-Grid Live Stream**: Menampilkan seluruh kamera dalam grid responsif dengan pengubah tata letak kolom dan tombol **Fit / Fill**.
- **Filter Kategori Kamera**: Grup tombol **All**, **Thermal**, dan **Non Thermal** (`data-cam-category`) dengan persistensi di `localStorage` (`vss_monitoring_camera_filter`) serta *empty state* jika hasil filter kosong.
- **Drag-and-Drop**: Operator dapat menggeser urutan kartu kamera.
- **Health Check Real-Time**: Polling `/monitoring/api/camera-health` dengan fallback `fsockopen` ke IP/Port kamera jika *worker* belum berjalan; kamera nonaktif tidak memicu alarm koneksi bermasalah.
- **Perluas Layar (`/monitoring/live?id=X`)**: Tampilan fokus satu kamera beresolusi penuh.

![Monitoring Live Stream Grid Edge](screenshots/14_edge_monitoring_live_grid.png)
*Monitoring Live Stream Grid (Edge): Streaming simultan kamera optik (kiri) dan kamera termal dengan overlay poligon suhu radiometrik real-time (kanan).*

### 4.5 Background Orchestrator (`supervisor.py`) & Worker Python
- **Single-Instance & Stabilitas**: Lock PID lewat `supervisor.pid`, pembersihan proses *orphan* saat startup/shutdown, dan deteksi lintas OS (Windows, Linux, Jetson).
- **Manajemen Worker Otomatis**: Memantau tabel `cameras` & `camera_service_status` setiap loop (`POLL_INTERVAL`), menyalakan/menghentikan *sub-process* per fitur secara otomatis, serta menangani sinyal `restart_thermal_dahua.flag`.
- **Layanan Background 24/7 (Meski Browser Ditutup)**:
  1. **Auto-Sync Log Thermal** ke VSS Server setiap **3 detik** (watermark persisten `webadmin/storage/last_synced_thermal_id.txt`).
  2. **Auto-Sync Alarm Thermal** ke VSS Server setiap **3 detik** (watermark persisten `webadmin/storage/last_synced_alarm_thermal_id.txt`).
  3. **Auto-Sync Riwayat Deteksi** ke VSS Server setiap **6 detik** (saat ada kamera aktif) + antrian *async* langsung dari *worker*.
  4. **Heartbeat** ke VSS Server setiap **30 detik**.
  5. **Auto-Sync Daftar Kamera** ke VSS Server menjalankan `sync_cameras.php` setiap **6 detik**.
  6. **FIFO Enforcement** storage & video rekaman setiap **10 detik** (`video_recorder.check_and_enforce_fifo()`).
  7. **Face Registration Job Queue**: Polling tabel `face_registration_jobs` (`status='pending'`) dan menjalankan `register_face.py`.
- **Launcher Portabel Windows (`supervisor_launcher.vbs`)**: Menjalankan `supervisor.py` secara tersembunyi melalui `pythonw.exe` (`.venv`), mendukung mode `--startup` (menunggu `mysqld.exe` aktif maks. 60 detik + jeda 4 detik), proteksi anti-duplikasi, dan klik 2x saat aktif untuk menghentikan Supervisor beserta seluruh *worker* anak.
- **Auto-Start Linux (`setup_autostart_linux.sh`)**: Konfigurasi service/autostart pada sistem Linux/Jetson.

### 4.6 Temperature Measurement & Thermal SCADA (`/temperature-measurement`)
Mendukung dua arsitektur kamera termal secara terpisah tanpa saling mengganggu:

| Aspek | Hikvision (`HikvisionThermalHelper.php`) | Dahua (`DahuaThermalHelper.php`) |
|---|---|---|
| **Deteksi Merk** | Default jika `camera_brand` ≠ `Dahua` | `strtolower(camera_brand) === 'dahua'` |
| **Snapshot Preview** | Prioritas cache segar `rtsp_relay.py` → fallback ISAPI `/ISAPI/Streaming/channels/{ch}01/picture` | `GET /cgi-bin/snapshot.cgi?channel={ch}&type=0` (Digest Auth) |
| **Konfigurasi Basic & Gain/Range** | `GET/PUT /ISAPI/Thermal/channels/{ch}/thermometry/basicParam` | `GET/SET configManager.cgi` (`HeatImagingThermometry` & `ThermographyOptions`: `Auto`, `LowTemperature`, `HighTemperature`) |
| **Konfigurasi 10 Region/Poligon & Alarm Rule** | `GET/PUT .../thermometry/1` & `.../alarmRules` (koordinat `0..1000`, sumbu Y terbalik) | `GET/SET configManager.cgi` (`ThermometryRule`, `HeatImagingTemper`, `PreAlarmEvent`), konversi koordinat `0..1000` ↔ `0..8191`, sinyal `restart_thermal_dahua.flag` |
| **Pembacaan Suhu Real-Time & Alarm** | `thermal_win/runner.py` → `ThermalScadaWorker.exe` (HCNetSDK C#) → MQTT Mosquitto → `ThermalLogger.exe` → MySQL (`log_thermal`) | `thermal_dahua.py` membaca HTTP Digest stream `RadiometryManager.cgi?action=attachTemper` → `log_thermal`, & `eventManager.cgi?action=attach&codes=[HeatImagingTemper]` + evaluasi threshold DB → `alarm_thermal` |

**4 Tab Menu Temperature Measurement:**
1. **Basic Configuration**: Enable thermometry, tampilkan suhu di OSD, Hot/Cold Spot tracking, satuan suhu (°C), *Temperature Range* / Gain Mode, Emisivitas, Jarak Objek, *Reflected Temperature*, dan *Algorithm Library Version*.
2. **Advanced Configuration (Normal & Expert Mode)**:
   - Kanvas interaktif menggambar hingga **10 Region** (Polygon/Area/Line/Point), tombol **Sync Camera**, **Clear All**, **Sync FoV**, dan **Save**.
   - **Modal Alarm Rule**: Pengaturan `Rule` (`highestGreater`, `highestLess`, `lowestGreater`, `lowestLess`, `averageGreater`, `averageLess`), `Pre-Alarm Temp`, `Alarm Temp`, `Filtering Time`, `Tolerance/Hysteresis`, dan relay `Alarm Output I/O Port 1 & 2`.
   - *Live Hover Tooltip* menampilkan suhu `Min / Max / Avg` real-time per region (terisolasi per `camera_name` agar Hikvision & Dahua tidak tertukar).
3. **Log Thermal**: Grafik Chart.js 10 region, tabel riwayat suhu, filter kamera & rentang tanggal, kebijakan **FIFO Log Thermal** (retensi `1 Bulan`, `3 Bulan`, `6 Bulan`, `1 Tahun` + toggle on/off & trigger manual), serta endpoint `/api/log-thermal/store` (kompatibel input MQTT/simulator).
4. **Alarm Thermal**: Riwayat kejadian suhu melebihi ambang batas (`camera_name`, `region_name`, `temp_max`, `timestamp`), form input dummy pengujian SDK, hapus per baris, dan kosongkan riwayat (otomatis di-sync ke VSS Server).

![Temperature Measurement Expert Mode Canvas](screenshots/15_edge_thermal_expert_canvas.png)
*Temperature Measurement — Expert Mode Canvas: Menggambar poligon area radiometrik (ID 1–3) langsung di atas feed termal (40.6°C max / 29.8°C min) dengan live overlay suhu.*

![Konfigurasi Tabel 10 Region Thermal SCADA](screenshots/16_edge_thermal_10_regions_table.png)
*Tabel Konfigurasi 10 Region Thermal: Pengaturan nama region, tipe (Area/Point/Line), emisivitas, jarak objek, reflected temp, serta tombol Alarm Rule per region.*

![Tab Log Thermal & FIFO Retention Edge](screenshots/17_edge_thermal_log_fifo.png)
*Tab Log Thermal & Kebijakan FIFO Edge: Grafik tren 10 region real-time, tabel telemetri Min/Max/Avg (4.215 baris), dan kontrol retensi FIFO otomatis.*

### 4.7 History Deteksi Edge (`/history`)
- Menampilkan tabel riwayat deteksi dari `detections` dengan filter rentang tanggal (`from`–`to`), kamera, dan tipe objek.
- Real-time polling `/history/api/latest` yang sekaligus memicu `SyncHelper::autoSyncRecentHistory(20)` (*throttled* 5 detik).
- **Multi-Format Export** (`/history/export?format=...`) mempertahankan filter aktif:
  - **Excel (`.xlsx`)** via `phpoffice/phpspreadsheet`
  - **Word (`.docx`)** via `phpoffice/phpword`
  - **PDF (`.pdf`)** via `dompdf/dompdf`
- Clear history dengan filter atau hapus seluruh data (Admin).

![History Deteksi Edge & Multi-Format Export](screenshots/18_edge_history_export.png)
*History Deteksi Edge: Daftar deteksi lengkap dengan pengenalan wajah (Wajah/wira, Wajah/Max Wira, Unknown), bar confidence, thumbnail capture, dan export Excel/Word/PDF.*

### 4.8 Training / Face Recognition (`/training`)
- **Registrasi via Kamera** (`/training/register`): Membuat antrian job di `face_registration_jobs` yang dieksekusi oleh `supervisor.py` → `register_face.py` untuk menangkap sampel wajah.
- **Upload Foto Manual** (`/training/upload`, Admin): Upload multi-foto `.jpg/.jpeg/.png` ke `face_dataset/<Nama>/` dan otomatis menghapus `embeddings_cache.pkl` agar model me-refresh *embedding*.
- **Galeri & Detail Person**: Melihat daftar orang terdaftar dan foto per orang (`/training/photo`), hapus foto satuan atau hapus 1 orang beserta foldernya.
- **Live Test Deteksi Wajah** (`/training/live-test`): Mengaktifkan `recognize_face.py` sementara dengan membuat `live_test.flag` & `live_test_active_{id}.flag` (keepalive `/training/live-test-ping` & `/training/stop-live-test`) agar uji coba tidak mencemari log database `detections`.

![Daftar Wajah Terdaftar Face Recognition](screenshots/19_edge_face_training_list.png)
*Modul Training Face Recognition: Manajemen dataset personel terdaftar beserta jumlah sampel foto, tombol live test kamera, upload manual, dan registrasi baru.*

![Galeri Foto Dataset Face Recognition](screenshots/20_edge_face_dataset_gallery.png)
*Galeri Sampel Wajah Dataset: Tampilan multi-angle dataset wajah untuk melatih embedding InsightFace agar akurat dari berbagai sudut.*

### 4.9 Manajemen Storage & FIFO (`/storage`, Admin)
- Statistik ukuran disk terpakai vs batas kuota (`storage_limit_mb`), jumlah file *capture* & klip video `.mp4`.
- Pengaturan **Batas Storage (MB)** dan **Durasi Rekam Video** (`5` hingga `300` detik).
- **FIFO Storage Auto-Cleanup**: Toggle on/off & trigger manual untuk file media maupun tabel `log_thermal`.
- **Batch Cleanup**: Pembersihan berdasarkan preset hari, rentang tanggal, bulan, kategori (`all`/gambar/video), atau per kamera, serta hapus file/video satuan.

![Dashboard Storage & FIFO Auto-Cleanup](screenshots/21_edge_storage_fifo_dashboard.png)
*Manajemen Storage & FIFO: Pemantauan kuota (94.95 MB / 100 MB), durasi rekaman klip video, rincian penggunaan per kategori AI, dan kontrol batch cleanup.*

![Galeri Klip Video Rekaman Deteksi MP4](screenshots/22_edge_video_clips_gallery.png)
*Galeri Rekaman Video Deteksi (.mp4): Daftar klip video event H.264 lokal dengan thumbnail bounding box deteksi untuk efisiensi bandwidth WAN.*

![Modal Video Player Klip Deteksi](screenshots/23_edge_video_player_modal.png)
*Pemutar Video Deteksi On-Site: Playback rekaman `.mp4` langsung di UI Edge dengan hasil deteksi AI (Wajah & Person) terekam jelas.*

### 4.10 Manajemen User (`/users`, Admin)
- Daftar user Edge, tambah user baru, ubah nama/username/role (`admin`/`operator`)/password, dan sinkronisasi langsung ke sesi aktif jika admin mengedit profilnya sendiri.

### 4.11 Integrasi VSS Server (`/integration`, Admin)
- Konfigurasi **URL VSS Server Pusat**, **API Token Gardu**, dan opsi *toggle*: `sync_detections`, `sync_snapshots`, `sync_heartbeat`.
- Penyimpanan **Hybrid Triple-Layer** (Prioritas 1: tabel MySQL `vss_server_sync_config`, Prioritas 2: `webadmin/storage/vss_server_sync.json`, Prioritas 3: `config/vss_server_sync.json`) agar kebal terhadap masalah izin tulis OS.
- Tombol **Simpan & Tes Koneksi** (`/integration/save`, `/integration/test`) yang memanggil `/api/v1/sync/verify`, lalu otomatis menyinkronkan seluruh kamera (`syncCamerasToServer`) dan 50 riwayat terbaru (`syncHistoryToServer`).
- Tombol **Sync Kamera Sekarang**, **Sync History Sekarang**, **Reset/Clear Konfigurasi**, serta endpoint remote `GET/POST /api/sync-config`.

![Konfigurasi Integrasi VSS Edge ke VSS Server](screenshots/24_edge_integration_server.png)
*Halaman Integrasi VSS Server di Edge: Indikator koneksi "Terhubung Aktif", URL Server Pusat, API Bearer Token, toggle sinkronisasi otomatis, dan tombol sync manual.*

---

## 5. Spesifikasi Fungsional — VSS Server (`vss-server`)

### 5.1 Autentikasi & Antarmuka Global
- Login/Logout terpusat dengan RBAC (`admin` & `operator`).
- Tema **Dark / Light Mode** (`vss-theme` di `localStorage`), *flash notification*, serta tombol pintasan **Web Admin Lokal** di *top navbar*.

### 5.2 Dashboard & Peta GIS Interaktif (`/dashboard`)
- **4 Kartu KPI Utama**: Total Gardu Induk, Gardu Online, Kamera Aktif di Seluruh Gardu, dan **Alert Suhu Termal & Deteksi Hari Ini** (menggabungkan `central_detections` `is_alert=1` + pembacaan `central_log_thermal` dengan suhu puncak >= 35.0 °C hari ini).
- **Peta GIS Interaktif (Leaflet.js + OpenStreetMap)**:
  - Menampilkan marker/pin seluruh Gardu Induk berdasarkan `latitude` & `longitude` dengan efek *pulse* status Online (biru/emas) vs Offline (merah).
  - Popup informasi gardu, jumlah kamera aktif, dan tautan langsung ke halaman Live Stream gardu tersebut.
- **Panel Alert Deteksi Terbaru**: Menggabungkan peringatan Fire/Smoke dan alert suhu thermal tertinggi dengan tautan cepat ke Pusat Log Thermal atau Riwayat Deteksi.
- *(Lihat visualisasi lengkap pada Pratinjau Utama [01_server_dashboard_gis.png](screenshots/01_server_dashboard_gis.png)).*

### 5.3 Master Data Gardu Induk (`/gardu`)
- **CRUD Gardu Induk**: `kode_gardu` (unik), `nama`, `alamat`, `latitude`, `longitude`, `region_area`, `edge_base_url`, `keterangan`.
- **Manajemen API Credential Node (Bearer Token)**:
  - Otomatis menghasilkan token unik saat gardu dibuat (`token_gi_...`).
  - Fitur **Show/Hide Mask**, **Salin Token**, **Salin Endpoint REST API**, serta modal **Ganti / Sinkronkan Token** (`/gardu/regenerate-token`) dengan 2 mode: *Auto-generate* 16-byte random atau *Custom Token* (min. 6 karakter alfanumerik) + auto-copy ke clipboard.
- **Manajemen Kamera per Gardu**:
  - Daftar kamera tersinkron beserta tipe (`thermal`, `cctv_rtsp`, `ip_webcam`), IP address, dan status (`RUNNING` / `STOPPED`).
  - Tombol **Sinkronkan dari Edge** (`/gardu/sync-cameras`) + *auto-check background* saat halaman detail dibuka (memanggil `/webadmin/public/api/cameras` atau `/api/cameras` di Edge dan melakukan *upsert + prune*).
  - Tambah/hapus kamera manual (Admin).

![Master Data Gardu Induk & Modal API Token](screenshots/02_server_gardu_token.png)
*Master Data Gardu Induk & Modal API Token: Manajemen node Gardu Induk beserta popup API Credential Bearer Token siap salin untuk disematkan ke node VSS Edge.*

![Form Edit Gardu Induk dengan Peta GPS Interaktif](screenshots/03_server_gardu_edit_map.png)
*Form Tambah/Edit Gardu Induk: Pemilihan koordinat latitude/longitude interaktif langsung melalui klik pin di peta Leaflet.*

![Detail Gardu Induk & Kamera Tersinkron](screenshots/04_server_gardu_detail.png)
*Halaman Detail Gardu Induk: Menampilkan profil gardu, API Credential Node, status koneksi, serta tabel daftar kamera hasil sinkronisasi dari Edge.*

### 5.4 Monitoring Live Stream Berjenjang (`/livestream` & `/livestream/gardu`)
- **Tingkat 1 — Jelajah Wilayah & Gardu (`/livestream`)**: Kartu Gardu Induk dengan filter pencarian teks, wilayah (`region_area`), dan status koneksi (`online`, `warning`, `offline`).
- **Tingkat 2 — Grid Live Stream Gardu (`/livestream/gardu?id=X`)**:
  - **Mode Standby Hemat Bandwidth (0 KB/s)**: Secara default seluruh kamera dalam keadaan *Standby*; video hanya dialirkan saat operator klik **Play** per kamera atau **Tonton Semua**.
  - **On-Demand Streaming Protocol (Opsi B)**: Browser mengirim `START`, `PING` berkala (tiap beberapa detik, timeout server 15 detik), `STOP`, dan `stop-all` saat menutup tab ke `StreamApiController`.
  - **Filter Kategori Kamera**: Tombol **All**, **Thermal**, dan **Non Thermal** (`data-cam-category`) persisten di `localStorage` (`vss_server_camera_filter`); tombol **Tonton Semua** hanya menyalakan kamera yang lolos filter aktif agar tidak memboroskan bandwidth.
  - **Kontrol Tampilan**: *Grid Switcher* (`Auto`, `1`, `2`, `3`, `4`, `6` kolom), mode **Fit / Fill**, **Drag-and-Drop** urutan kartu kamera, Refresh per kamera, Stop per kamera, dan Fullscreen.
  - **Stream Relay Proxy (`/stream-proxy?camera_id=X`)**:
    - Mencoba urutan kandidat URL: `stream_url_edge` tersimpan → `{edge_base_url}/api/stream?camera_id={local_id}` (port 80) → `http://{edge_host}:{9000+local_id}/stream`.
    - Memvalidasi *header* `Content-Type` (`multipart/x-mixed-replace` atau `image/jpeg`), mendukung mode diagnosis `?debug=1` (output JSON *attempts*), dan menampilkan frame **SVG Placeholder informatif** jika Edge sedang offline/standby.

![Live Stream Tingkat 1 — Jelajah Wilayah & Gardu](screenshots/05_server_livestream_gardu_list.png)
*Live Stream Tingkat 1: Daftar kartu Gardu Induk ONLINE dengan filter wilayah, jumlah kamera per gardu, dan ringkasan alert aktif.*

![Live Stream Tingkat 2 — Mode Standby On-Demand 0 KB/s](screenshots/06_server_livestream_standby_ondemand.png)
*Live Stream Tingkat 2 (Mode Standby): Arsitektur On-Demand menjaga konsumsi bandwidth tetap 0 KB/s hingga operator menekan "Tonton Live" atau "Tonton Semua".*

![Live Stream Tingkat 2 — Grid Aktif Thermal & Optical](screenshots/07_server_livestream_active_grid.png)
*Live Stream Tingkat 2 (Grid Aktif): Streaming simultan kamera termal dan kamera optik melalui HTTP MJPEG Proxy dari Gardu Kuningan.*

### 5.5 Pusat Riwayat Deteksi (`/history`)
- **Multi-Filter & Pencarian**: Gardu Induk, Kamera, Tipe Objek, Status Alert (`is_alert`), Rentang Tanggal (`date_from`–`date_to`), dan kata kunci pencarian.
- **Auto-Sync & Fallback Lokal**: Polling `/history/api/auto-sync` untuk memperbarui tabel secara real-time (termasuk sinkronisasi delta `quickSyncFromEdge()` jika Edge berada di MySQL lokal yang sama), serta tombol Tarik Semua (`/history/sync-from-local`).
- **Preview Snapshot & Export CSV**: Menampilkan foto bukti dari `/captures/...` dan ekspor hingga 5.000 baris ke CSV (`/history/export-csv`).
- **Clear History & Watermark (`/history/clear`)**: Menghapus seluruh atau sebagian riwayat sesuai filter, opsional menghapus file gambar `.jpg` di server, dan menyimpan *watermark* waktu pembersihan agar data lama tidak ditarik ulang otomatis.

![Pusat Riwayat Deteksi Multi-Gardu](screenshots/08_server_history_detections.png)
*Pusat Riwayat Deteksi (VSS Server): Agregasi hasil deteksi AI dari seluruh gardu dengan snapshot gambar Base64 yang tersinkron, bar confidence, dan export CSV.*

### 5.6 Pusat Log Thermal & Alarm Thermal (`/log-thermal`)
- **2 Tab Utama**:
  1. **Tab Telemetri Log Thermal**:
     - **4 KPI Card**: Total Data Telemetri, Suhu Tertinggi Tercatat (*Peak*), Gardu Induk Aktif, Pembaruan Terakhir.
     - **Grafik Tren Suhu Interaktif (Chart.js)**: Mode tampilan *Semua Region (Avg / Max / Min)* serta *Per Region 1–10 (Min, Max, Avg)*; dilengkapi **Zoom Slider (40%–300%)**, **Pan/Drag horizontal**, **Timeline Slider**, dan **Legend HTML Stasioner** (klik untuk show/hide garis).
     - **Auto-Sync 3 Detik**: Polling `/log-thermal/realtime-data` dengan tombol **Jeda / Lanjut**.
     - **Tabel Data 10 Region** (`min1..10`, `max1..10`, `avg1..10`), **Export CSV** (`/log-thermal/export-csv`), dan **Bersihkan Log** (Admin).
  2. **Tab Alarm Thermal**:
     - Menampilkan daftar alarm suhu dari seluruh Gardu (`gardu_nama`, `camera_name`, `region_name`, `temp_max`, `timestamp`), auto-polling `/log-thermal/alarm-thermal/data`, serta tombol kosongkan riwayat alarm.

![Pusat Log Thermal — Grafik Tren Suhu & Tab Alarm](screenshots/09_server_log_thermal_chart.png)
*Pusat Log Thermal (Grafik Tren & Tab Alarm): Grafik Chart.js multi-region real-time lengkap dengan kontrol zoom/pan dan badge tab Alarm Thermal (8 kejadian).*

![Pusat Log Thermal — Tabel Data 10 Region](screenshots/10_server_log_thermal_table.png)
*Tabel Telemetri Log Thermal Pusat: Rincian pembacaan suhu Min, Max, dan Avg hingga 10 region per timestamp dengan pewarnaan indikator ambang batas.*

### 5.7 Manajemen User Server (`/users`, Admin)
- CRUD akun administrator dan operator terpusat (`username` unik, `full_name`, `role`, `is_active`, `password` opsional saat edit), dengan validasi tidak bisa menghapus akun yang sedang digunakan sendiri.

### 5.8 Katalog Lengkap REST API VSS Server (`/api/v1/*`)

| Method | Endpoint | Autentikasi | Fungsi |
|---|---|---|---|
| `GET` / `POST` | `/api/v1/sync/verify` | Bearer / `X-API-Token` (Wajib) | Verifikasi token Edge, auto-simpan `edge_base_url`, set gardu `online` |
| `POST` | `/api/v1/gardu/heartbeat` | Bearer / `X-API-Token` (Wajib) | Perbarui `last_heartbeat_at` & `edge_base_url` (+ opsional sync kamera) |
| `GET` | `/api/v1/server/status` | Publik | Cek status layanan & statistik jumlah gardu/kamera/alert |
| `POST` | `/api/v1/sync/cameras` | Bearer / `X-API-Token` (Wajib) | Terima daftar kamera Edge, *upsert* & *prune* `gardu_cameras` |
| `GET` | `/api/v1/sync/cameras` | Bearer / `X-API-Token` (Wajib) | Ambil daftar kamera gardu tersimpan di Server |
| `POST` | `/api/v1/sync/detection` | Bearer / `X-API-Token` (Wajib) | Terima *single* atau *batch* `detections` + `image_base64` / `image_file` (otomatis melewati kamera thermal) |
| `POST` | `/api/v1/sync/log-thermal` | Bearer / `X-API-Token` (Wajib) | Terima *single* atau *batch* `logs` suhu 10 region + `rules_json` |
| `POST` | `/api/v1/sync/alarm-thermal` | Bearer / `X-API-Token` (Wajib) | Terima *single* atau *batch* `alarms` (deduplikasi jendela ±5 detik) |
| `GET` | `/api/v1/sync/alarm-thermal` | Bearer / `X-API-Token` (Wajib) | Ambil riwayat alarm thermal terbaru milik gardu terkait |
| `GET` | `/api/v1/history` | Bearer Token (Opsional/Filter) | Ambil daftar riwayat deteksi terpusat (paginasi + filter) |
| `GET` | `/api/v1/history/detail` | Publik / Token | Ambil detail 1 rekaman deteksi (`?id=`) |
| `GET` | `/api/v1/history/stats` | Publik | Ringkasan statistik deteksi & breakdown per tipe/gardu |
| `GET` | `/api/v1/log-thermal` | Bearer Token (Opsional/Filter) | Ambil riwayat log thermal terpusat (paginasi + filter) |
| `GET` | `/api/v1/log-thermal/stats` | Publik | Statistik peak temp & jumlah gardu pengirim telemetri |
| `GET` | `/api/v1/log-thermal/chart` | Publik | Data *time-series* grafik log thermal |
| `GET` / `POST` | `/api/v1/stream/request` | Session Web / Bearer Token | Kirim sinyal On-Demand `START`, `STOP`, atau `PING` |
| `GET` | `/api/v1/sync/commands` | Bearer / `X-API-Token` (Wajib) | Polling dari Edge untuk mengetahui kamera mana yang sedang ditonton |
| `POST` | `/api/v1/stream/stop-all` | Session Web | Hentikan seluruh permintaan stream pada `session_id` aktif |
| `GET` | `/api/v1/stream/active` | Token / `gardu_id` | Inspeksi daftar kamera yang sedang aktif di-stream |

---

## 6. Arsitektur Database (`vss` Edge & `vss_server` Pusat)

### 6.1 Skema Database VSS Edge (`vss`)
1. **`users`**: Akun admin & operator Edge (`username`, `password`, `full_name`, `role`, `is_active`, `last_login_at`).
2. **`cameras`**: Master kamera Edge (`name`, `camera_type`, `camera_brand` auto-migrated, `sync_log_thermal_*`, `ip_address`, `port`, `stream_path`, `script_path`, `detection_features`, `location`, `is_active`).
3. **`detection_features` & `camera_features`**: Master fitur (`person`, `animal`, `face`, `smoke_fire`, `temperature`) dan relasi ke kamera.
4. **`camera_service_status`**: Kontrol state `desired_state` (`start`/`stop`), `actual_state` (`running`/`stopped`/`error`), `process_pid`, dan `last_heartbeat_at`.
5. **`object_types` & `detections`**: Riwayat deteksi objek (`person`, `animal`, `smoke`, `fire`) beserta `confidence` dan `image_path`.
6. **`registered_faces`, `face_registration_jobs`, `face_recognitions`**: Dataset wajah, antrian registrasi kamera (`pending`/`running`/`done`/`error`), dan log pengenalan wajah (termasuk `Unknown`).
7. **`camera_thermal_rules`**: Konfigurasi 10 region per kamera/channel (`coordinates_json`, `emissivity`, `distance`, `alarm_rule_type`, `alarm_temp`, `pre_alarm_temp`, `tolerance_temp`, `io_output_1`, `io_output_2`).
8. **`log_thermal` (beserta view `log_termal`)**: Data telemetri suhu 10 region (`min1..10`, `max1..10`, `avg1..10`) per `camera_name` & `timestamp`.
9. **`alarm_thermal`**: Riwayat kejadian alarm thermal (`camera_name`, `region_name`, `temp_max`, `timestamp`).
10. **`temperature_readings`**: Tabel bacaan suhu sederhana per kamera.
11. **`activity_logs`**: Log aktivitas admin & sistem (`terminal_activity.log` + DB).
12. **`vss_server_sync_config`**: Penyimpanan JSON konfigurasi integrasi ke VSS Server (`id = 1`).

### 6.2 Skema Database VSS Server (`vss_server`)
1. **`server_users`**: Akun admin & operator pusat (`username`, `password`, `full_name`, `role`, `is_active`).
2. **`gardu_induk`**: Master data gardu (`kode_gardu`, `nama`, `alamat`, `latitude`, `longitude`, `region_area`, `edge_base_url`, `api_token`, `status_koneksi`, `last_heartbeat_at`).
3. **`gardu_cameras`**: Daftar kamera hasil sinkronisasi dari Edge (`gardu_id`, `local_camera_id`, `camera_name`, `camera_type`, `ip_address`, `port`, `stream_path`, `stream_url_edge`, `features_enabled`, `is_active`, `status`).
4. **`central_detections`**: Pusat riwayat deteksi seluruh gardu (`gardu_id`, `local_camera_id`, `camera_name`, `object_type`, `label`, `confidence`, `temperature_celsius`, `image_url`, `is_alert`, `detected_at`, `synced_at`) — dengan deduplikasi `(gardu_id, local_camera_id, detected_at)`.
5. **`central_log_thermal`** *(auto-create)*: Pusat telemetri suhu 10 region (`gardu_id`, `camera_name`, `timestamp`, `rules_json`, `min1..10`, `max1..10`, `avg1..10`) — dengan deduplikasi/update in-place `(gardu_id, camera_name, timestamp)`.
6. **`central_alarm_thermal`** *(auto-create)*: Pusat alarm thermal (`gardu_id`, `camera_name`, `region_name`, `temp_max`, `timestamp`) — dengan deduplikasi ±5 detik pada `(gardu_id, camera_name, region_name)`.
7. **`gardu_stream_requests`**: Pelacakan sesi On-Demand Streaming (`gardu_id`, `camera_id`, `session_id`, `status`, `last_ping`) dengan TTL kedaluwarsa **15 detik**.
8. **`server_activity_logs`**: Audit log aktivitas pengguna server.

```mermaid
erDiagram
    GARDU_INDUK ||--o{ GARDU_CAMERAS : "memiliki"
    GARDU_INDUK ||--o{ CENTRAL_DETECTIONS : "merekam"
    GARDU_INDUK ||--o{ CENTRAL_LOG_THERMAL : "mengirim"
    GARDU_INDUK ||--o{ CENTRAL_ALARM_THERMAL : "melaporkan"
    GARDU_INDUK ||--o{ GARDU_STREAM_REQUESTS : "meminta_stream"

    GARDU_INDUK {
        int id PK
        string kode_gardu UK
        string nama
        decimal latitude
        decimal longitude
        string region_area
        string edge_base_url
        string api_token UK
        enum status_koneksi
        datetime last_heartbeat_at
    }
    GARDU_CAMERAS {
        int id PK
        int gardu_id FK
        int local_camera_id
        string camera_name
        enum camera_type
        string stream_url_edge
        enum status
    }
    CENTRAL_DETECTIONS {
        int id PK
        int gardu_id FK
        int local_camera_id
        string object_type
        string label
        decimal confidence
        string image_url
        tinyint is_alert
        datetime detected_at
    }
    CENTRAL_LOG_THERMAL {
        bigint id PK
        int gardu_id FK
        string camera_name
        datetime timestamp
        text rules_json
        float min1_to_10
        float max1_to_10
        float avg1_to_10
    }
    CENTRAL_ALARM_THERMAL {
        bigint id PK
        int gardu_id FK
        string camera_name
        string region_name
        float temp_max
        datetime timestamp
    }
    GARDU_STREAM_REQUESTS {
        bigint id PK
        int gardu_id FK
        int camera_id
        string session_id
        enum status
        datetime last_ping
    }
```

---

## 7. Kebutuhan Non-Fungsional (Non-Functional Requirements)

1. **Keamanan**:
   - Autentikasi API Node menggunakan **Bearer Token** unik per Gardu Induk (header `Authorization: Bearer ...` atau `X-API-Token`).
   - Password pengguna di-hash menggunakan `password_hash(..., PASSWORD_DEFAULT)` (bcrypt).
   - Validasi ekstensi upload foto wajah & sanitasi path agar terhindar dari *directory traversal*.
2. **Keandalan & Toleransi Gangguan**:
   - Jika koneksi VPN/Server pusat terputus, seluruh AI Worker, perekaman lokal, dan database Edge **tetap berjalan normal**. Data tersimpan di MySQL Edge dan otomatis tersinkronisasi saat koneksi kembali.
   - `supervisor.py` memantau seluruh proses anak dan melakukan *restart* otomatis bila ada *worker* yang berhenti saat kamera masih berstatus aktif.
3. **Performa & Pengelolaan Resource**:
   - *Anti-delay frame buffer draining* pada `rtsp_relay.py` untuk meminimalkan latensi video.
   - Pengiriman API dari AI Worker menggunakan antrian asinkron (`queue.Queue(maxsize=1000)`) agar tidak memblokir *frame loop* deteksi.
   - FIFO Auto-Cleanup menjaga kapasitas disk penyimpanan file dan tabel `log_thermal` agar tidak penuh pada operasi 24/7.
4. **Kompatibilitas Lintas Platform**:
   - Mendukung **Windows 10/11** (Laragon, Python 3.10+, `.NET 8.0`, Mosquitto, `supervisor_launcher.vbs`), **Linux** (Apache/PHP/MySQL + `setup_autostart_linux.sh`), dan **NVIDIA Jetson** (CUDA YOLO + sinkronisasi thermal lintas PC).

---

## 8. Kesenjangan Saat Ini (Known Gaps) & Roadmap Pengembangan

Berdasarkan kondisi implementasi kode saat ini, berikut item yang belum tersinkron penuh atau menjadi kandidat pengembangan fase berikutnya:

1. **Sinkronisasi `camera_brand` (Merk Kamera) ke VSS Server**:
   - Saat ini `camera_brand` (`Hikvision`, `Dahua`, `Holowits`, `Other`) sudah ada di tabel `cameras` VSS Edge, namun belum dikirim dalam payload `SyncHelper::syncCamerasToServer()` dan belum memiliki kolom/badge tampilan di `gardu_cameras` VSS Server.
2. **Optimasi Pengiriman Batch `log_thermal` di `supervisor.py`**:
   - Pada fungsi `check_and_auto_sync_log_thermal()` di `supervisor.py` (sekitar baris 1058), baris `#if batch_records:` ter-comment sehingga `push_log_thermal_to_server(batch_records)` dipanggil di dalam iterasi `for r in rows:`. Perlu di-uncomment agar hanya mengirim 1x per siklus batch.
3. **Sinkronisasi Nama Region Custom (`rules_json`) pada Background Sync**:
   - Endpoint `/api/v1/sync/log-thermal` di VSS Server sudah mendukung kolom `rules_json`, tetapi *loop* `supervisor.py` saat ini baru mengirim angka `min/max/avg` tanpa menyertakan label `rule_name` dari `camera_thermal_rules`.
4. **Roadmap Pengembangan Lanjutan**:
   - **Notifikasi Eksternal Real-Time**: Integrasi alert ke WhatsApp / Telegram / Email saat terjadi `Fire`, `Smoke`, `Unknown Face`, atau `Alarm Thermal`.
   - **Playback / Download Klip Video `.mp4` On-Demand dari VSS Server**: Menarik file rekaman `.mp4` dari Edge secara *on-demand* hanya saat operator mengklik klip spesifik di Riwayat Deteksi Pusat.
   - **Manajemen Konfigurasi Thermal Jarak Jauh**: Proxy menu *Temperature Measurement* dari VSS Server ke Edge agar admin pusat bisa mengubah batas alarm region tanpa membuka WebAdmin lokal tiap gardu.

---

## Lampiran: Indeks Galeri Screenshot Portofolio

Seluruh tangkapan layar berikut tersimpan di folder [`screenshots/`](screenshots/) menggunakan resolusi penuh (`1920x1080`) dan data operasional asli:

| No | Aplikasi | Modul | File | Highlight Data & Fitur |
|:---:|---|---|---|---|
| 01 | VSS Server | Dashboard & GIS | [`01_server_dashboard_gis.png`](screenshots/01_server_dashboard_gis.png) | 2 Gardu Online, 6 Kamera Aktif, 20 Alert Suhu, Peta Leaflet OSM, Panel Alert |
| 02 | VSS Server | Master Gardu & Token | [`02_server_gardu_token.png`](screenshots/02_server_gardu_token.png) | Daftar Gardu Online + Modal API Bearer Token & Endpoint Copy |
| 03 | VSS Server | Form Gardu & GPS | [`03_server_gardu_edit_map.png`](screenshots/03_server_gardu_edit_map.png) | Edit Gardu Majalengka + Pin Picker Peta Leaflet Interaktif |
| 04 | VSS Server | Detail Gardu Induk | [`04_server_gardu_detail.png`](screenshots/04_server_gardu_detail.png) | Info Gardu Kuningan, API Credential Node, Kamera Thermal & Optical |
| 05 | VSS Server | Live Stream (Level 1) | [`05_server_livestream_gardu_list.png`](screenshots/05_server_livestream_gardu_list.png) | Kartu Gardu per Wilayah dengan status Online & jumlah kamera |
| 06 | VSS Server | Live Stream (Standby) | [`06_server_livestream_standby_ondemand.png`](screenshots/06_server_livestream_standby_ondemand.png) | 5 Kamera mode On-Demand `STANDBY (0 KB/s)` hemat bandwidth |
| 07 | VSS Server | Live Stream (Active) | [`07_server_livestream_active_grid.png`](screenshots/07_server_livestream_active_grid.png) | Multi-grid streaming live 1 Thermal + 2 Optical via HTTP Proxy |
| 08 | VSS Server | Pusat Riwayat Deteksi | [`08_server_history_detections.png`](screenshots/08_server_history_detections.png) | Data Wajah (`Unknown`, `Amran`), bar confidence, thumbnail `.jpg`, Export CSV |
| 09 | VSS Server | Log Thermal (Grafik) | [`09_server_log_thermal_chart.png`](screenshots/09_server_log_thermal_chart.png) | Chart.js zoom/pan multi-region, KPI suhu puncak `39.7°C`, tab Alarm Thermal |
| 10 | VSS Server | Log Thermal (Tabel) | [`10_server_log_thermal_table.png`](screenshots/10_server_log_thermal_table.png) | Tabel pembacaan suhu Min/Max/Avg 10 region berwarna lengkap |
| 11 | VSS Edge | Dashboard Monitoring | [`11_edge_dashboard_monitoring.png`](screenshots/11_edge_dashboard_monitoring.png) | KPI 269 deteksi hari ini, 357 total, 14 dataset wajah, grafik tren 7 hari |
| 12 | VSS Edge | Manajemen Kamera | [`12_edge_cameras_core_service.png`](screenshots/12_edge_cameras_core_service.png) | Indikator Core Service Aktif (Venv + Supervisor) & status worker kamera |
| 13 | VSS Edge | Preset AI Kamera | [`13_edge_camera_ai_presets.png`](screenshots/13_edge_camera_ai_presets.png) | 5 Preset AI (Face, YOLO, Smoke/Fire, Thermal, Video Clip) + Custom Script |
| 14 | VSS Edge | Live Stream Grid Edge | [`14_edge_monitoring_live_grid.png`](screenshots/14_edge_monitoring_live_grid.png) | Tampilan live kamera optik + termal dengan overlay poligon suhu |
| 15 | VSS Edge | Thermal Expert Canvas | [`15_edge_thermal_expert_canvas.png`](screenshots/15_edge_thermal_expert_canvas.png) | Kanvas radiometrik menggambar 3 poligon (`40.6°C` max) + live tooltip |
| 16 | VSS Edge | Tabel 10 Region Thermal | [`16_edge_thermal_10_regions_table.png`](screenshots/16_edge_thermal_10_regions_table.png) | Konfigurasi Emisivitas, Jarak, Reflected Temp, & Alarm Rule 10 region |
| 17 | VSS Edge | Log Thermal & FIFO | [`17_edge_thermal_log_fifo.png`](screenshots/17_edge_thermal_log_fifo.png) | Grafik 10 region, kontrol retensi FIFO (`1 Bulan`), 4.215 rekaman |
| 18 | VSS Edge | History Deteksi & Export | [`18_edge_history_export.png`](screenshots/18_edge_history_export.png) | Riwayat deteksi AI lengkap dengan tombol Export Excel, Word, & PDF |
| 19 | VSS Edge | Daftar Face Dataset | [`19_edge_face_training_list.png`](screenshots/19_edge_face_training_list.png) | 5 personel terdaftar beserta jumlah sampel foto & aksi registrasi/live test |
| 20 | VSS Edge | Galeri Sampel Wajah | [`20_edge_face_dataset_gallery.png`](screenshots/20_edge_face_dataset_gallery.png) | Modal galeri foto dataset multi-sudut untuk training InsightFace |
| 21 | VSS Edge | Storage & FIFO Cleanup | [`21_edge_storage_fifo_dashboard.png`](screenshots/21_edge_storage_fifo_dashboard.png) | Kuota `94.95 MB / 100 MB`, rincian Face/YOLO/Video MP4, batch cleanup |
| 22 | VSS Edge | Galeri Video Klip MP4 | [`22_edge_video_clips_gallery.png`](screenshots/22_edge_video_clips_gallery.png) | Katalog klip video `.mp4` H.264 event deteksi lokal ber-bounding box |
| 23 | VSS Edge | Video Player Modal | [`23_edge_video_player_modal.png`](screenshots/23_edge_video_player_modal.png) | Playback video deteksi wajah & person (`Wajah: Adi`) langsung di browser |
| 24 | VSS Edge | Integrasi VSS Server | [`24_edge_integration_server.png`](screenshots/24_edge_integration_server.png) | Status `Terhubung Aktif`, Server URL, API Bearer Token, sync toggles |
