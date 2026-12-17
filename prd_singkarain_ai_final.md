# Product Requirements Document (PRD) — FINAL
## SingkaRain AI: Aplikasi Cuaca Bergaya Google Weather dengan Prediksi Random Forest
**Arsitektur:** Decoupled Fullstack Web App (Python FastAPI + React Vite SPA)  
**Lokasi Target:** Kota Singkawang, Kalimantan Barat (`LAT: 0.87873465`, `LON: 108.96226`, `BMKG adm4: 61.72.02.1001`)

---

## 1. Visi Produk & Tujuan Pengembangan
**SingkaRain AI** adalah web informasi cuaca satu halaman penuh (*Full-Width Single-Page Landing Page*) untuk masyarakat Kota Singkawang. Aplikasi ini menghadirkan pengalaman membaca cuaca yang intuitif layaknya **Google Weather**—lengkap dengan suhu terkini, kondisi langit, linimasa per 1 jam (24 slot), dan prakiraan harian—yang dipadukan dengan mesin kecerdasan buatan **Random Forest (`models/singkarain_model.pkl`)** untuk memprediksi kategori curah hujan harian beserta saran aktivitas praktis.

### Sasaran Utama:
1. **Mempertahankan Keutuhan Back-End ML:** Menggunakan file `models/singkarain_model.pkl` dan dataset `open-meteo-0.88N108.96E5m.csv` tanpa melatih ulang atau mengubah logika rekayasa 11 fitur.
2. **Pengalaman Visual Ala Google Weather + Kebutuhan Akademik:** Menyajikan informasi cuaca harian dan per jam secara ramah pengguna awam di bagian atas halaman, lalu menyediakan fitur **Simulasi Skenario Cuaca** serta **Riwayat Curah Hujan (2015–2024)** di bagian bawah.
3. **Antarmuka Penuh Kiri-Kanan (*Full-Width Bento Layout*):** Memanfaatkan seluruh lebar layar dalam susunan grid multi-kolom (2–4 kolom) yang rapi tanpa menyisakan ruang kosong di sisi kiri maupun kanan monitor.
4. **Efek Visual Modern Berbasis Library:** Menggunakan library standar untuk *Layered Parallax* (2–3 lapisan wallpaper lokal), efek rintik hujan adaptif (`@tsparticles/react`), kartu timbul *Neumorphism* (sistem warna 60/30/10), *Dark Mode*, *Skeleton Loading*, dan tombol menu mengambang di pojok kanan bawah.
5. **Kemudahan Eksekusi Satu Perintah:** Menyediakan pintasan `npm run dev` (via root `package.json`), `start.bat`, dan `run.py` sehingga *back-end* dan *front-end* dapat dijalankan bersamaan tanpa perlu mengaktifkan `.venv` secara manual.

---

## 2. Stack Teknologi & Library

### 2.1. Back-End (Python 3.14 — Menggunakan `.venv` yang Sudah Ada)
| Library | Peran & Fungsi Utama |
| :--- | :--- |
| **`fastapi`** + **`uvicorn[standard]`** | REST API JSON berkecepatan tinggi sekaligus menyajikan hasil *build* produksi front-end pada satu alamat lokal. |
| **`pydantic`** | Validasi skema input/output API. |
| **`joblib`** + **`scikit-learn==1.9.1`** | Memuat dan menjalankan inferensi model `models/singkarain_model.pkl`. |
| **`pandas`** + **`numpy`** | Rekayasa 11 fitur historis 3 hari terakhir dan agregasi data CSV 2015–2024. |
| **`requests`** + **`cachetools`** | Integrasi API Open-Meteo & BMKG dengan penyimpanan sementara (*TTLCache*) selama 15 menit (900 detik). |

### 2.2. Front-End (React + Vite)
| Library | Peran & Fungsi Utama |
| :--- | :--- |
| **`react`** + **`vite`** | Kerangka *Single-Page Application* (SPA) modern dan responsif. |
| **`tailwindcss`** | Sistem grid multi-kolom penuh (`max-w-[1440px]`) dan token bayangan ganda *Neumorphism* (timbul & cekung). |
| **`daisyui`** | Komponen UI siap pakai (`skeleton` untuk *loading state*, `badge` status hujan, dan `collapse` laci detail). |
| **`framer-motion`** | Mesin animasi berbasis fisika untuk **Layered Parallax** (`useScroll` + `useTransform`) dan transisi buka-tutup **Floating Menu** (`AnimatePresence`). |
| **`@tsparticles/react`** + **`@tsparticles/slim`** | Render partikel rintik hujan di atas *HTML5 Canvas* (`pointer-events: none`) yang intensitasnya berubah otomatis mengikuti status hujan. |
| **`lucide-react`** | Paket ikon cuaca dan antarmuka modern yang tajam dan konsisten. |
| **`recharts`** | Visualisasi grafik interaktif untuk tren curah hujan historis Singkawang (2015–2024). |

---

## 3. Struktur Direktori Proyek

```text
singka-rain/
├── .venv/                            # Lingkungan virtual Python 3.14 (jangan dihapus)
├── models/
│   └── singkarain_model.pkl          # Bundel model Random Forest (JANGAN DIUBAH)
├── open-meteo-0.88N108.96E5m.csv     # Dataset historis Singkawang 2015–2024
├── backend/
│   ├── __init__.py
│   ├── main.py                       # Entrypoint FastAPI, CORS, routing API & static files
│   ├── weather_service.py            # Klien Open-Meteo (daily, hourly 24h, current) & BMKG + cache
│   └── ml_service.py                 # Feature engineering 11 fitur, inferensi AI, simulator & riwayat
├── frontend/
│   ├── public/
│   │   └── wallpapers/               # Folder aset wallpaper parallax buatan pengguna
│   │       ├── layer-1-bg.png        # Lapisan terjauh (langit/latar penuh)
│   │       ├── layer-2-mid.png       # Lapisan tengah (perbukitan/awan, PNG transparan)
│   │       └── layer-3-fg.png        # Lapisan depan (opsional, PNG transparan)
│   └── src/
│       ├── components/
│       │   ├── FloatingMenu.tsx      # Tombol menu mengambang pojok kanan bawah (auto-close)
│       │   ├── ParallaxHero.tsx      # Banner Hero full-width dengan 3 lapisan wallpaper
│       │   ├── RainOverlay.tsx       # Efek rintik hujan adaptif (tsParticles)
│       │   ├── GoogleWeatherHero.tsx # Kartu gabungan Kondisi Langit Terkini + Prediksi AI Hari Ini
│       │   ├── HourlyTimeline.tsx    # Linimasa cuaca per 1 jam (24 slot hari ini)
│       │   ├── MultiDayForecast.tsx  # Prakiraan 4 hari ke depan (Open-Meteo) + Jadwal 3-jam BMKG
│       │   ├── SimulatorSection.tsx  # Simulator skenario cuaca + hasil langsung
│       │   └── HistoryInfoSection.tsx# Grafik riwayat 2015–2024 + cara kerja sistem
│       ├── hooks/
│       │   ├── useScrollSpy.ts       # Deteksi bagian aktif saat halaman digulir
│       │   └── useWeatherData.ts     # Pengambilan & penyegaran data API
│       ├── App.tsx
│       └── index.css                 # Konfigurasi Tailwind, DaisyUI & variabel bayangan Neumorphism
├── package.json                      # Pintasan root agar `npm run dev` menjalankan Back-End & Front-End bersamaan
├── start.bat                         # Pintasan klik ganda Windows untuk menjalankan kedua server sekaligus
├── run.py                            # Pintasan Python tunggal untuk mode produksi setelah `npm run build`
├── requirements.txt                  # Tambahkan fastapi, uvicorn[standard], cachetools
└── PRD_SINGKARAIN_AI.md              # Dokumen spesifikasi ini
```

---

## 4. Spesifikasi Teknis Back-End (`backend/`)

### 4.1. Aturan Ketat Model Machine Learning (`ml_service.py`)
- Muat `models/singkarain_model.pkl` satu kali saat startup FastAPI (`joblib.load()`).
- **Urutan 11 Fitur Wajib (Jangan Diubah)**:
  `['suhu_maksimum', 'suhu_minimum', 'suhu_rata_rata', 'kelembapan', 'kecepatan_angin', 'tekanan_udara', 'curah_hujan', 'durasi_hujan', 'bulan', 'hujan_lag_1', 'hujan_rata_3hari']`.
- Validasi seluruh nilai input dengan `np.isfinite()` sebelum memanggil `model.predict()` dan `model.predict_proba()`.

### 4.2. Integrasi Data Cuaca & Prakiraan Hibrida (`weather_service.py`)
1. **Open-Meteo API (`https://api.open-meteo.com/v1/forecast`)**:
   - Query wajib: `latitude=0.87873465`, `longitude=108.96226`, `timezone=Asia/Pontianak`, `wind_speed_unit=kmh`, `past_days=3`, `forecast_days=5`.
   - `current`: `temperature_2m,relative_humidity_2m,wind_speed_10m,rain,weather_code`.
   - `hourly`: `temperature_2m,relative_humidity_2m,surface_pressure,precipitation_probability,rain,weather_code`.
   - `daily`: `temperature_2m_max,temperature_2m_min,temperature_2m_mean,wind_speed_10m_max,rain_sum,precipitation_hours,weather_code`.
   - **Pengolahan Harian & 24 Jam**:
     - Ambil 3 hari historis lengkap sebelum hari ini (`H-3`, `H-2`, `H-1`) untuk menghitung 11 fitur input model AI hari ini.
     - Ambil **24 slot jam hari ini** (`00:00` s.d. `23:00` WIB) dari `hourly` untuk ditampilkan pada linimasa per jam bergaya Google Weather.
     - Ambil **4 hari ke depan** (`H+1` s.d. `H+4` setelah hari ini) dari `daily` tanpa memasukkannya ke model AI, lalu petakan `rain_sum` ke 3 kategori hujan (`0 mm` = Tidak Hujan, `< 20 mm` = Hujan Ringan, `>= 20 mm` = Hujan Sedang–Lebat).
2. **BMKG API (`https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=61.72.02.1001`)**:
   - Ratakan struktur JSON `data -> cuaca`, normalisasi kolom `local_datetime` menjadi naive datetime (`tz_localize(None)`), hapus pemotongan `.head(8)`, dan kelompokkan berdasarkan tanggal (`Hari Ini`, `Besok`, `Lusa`).
   - Sediakan *graceful fallback* apabila server BMKG sedang lambat/tidak merespons tanpa menggagalkan data Open-Meteo dan AI.

### 4.3. Daftar Endpoint REST API (`main.py`)
| Endpoint | Method | Parameter | Output JSON |
| :--- | :--- | :--- | :--- |
| `/api/forecast` | `GET` | `refresh: bool = False` | `updated_at`, `current` (suhu, kondisi langit, kelembapan, angin, hujan), `ai_today` (kelas, label, keyakinan %, saran aktivitas, probabilitas 3 kelas, 11 input berlabel bahasa Indonesia), `hourly_today` (24 item per jam), `next_4_days` (4 item harian), `bmkg_by_day` (jadwal per 3 jam dikelompokkan per hari). |
| `/api/simulate` | `POST` | JSON: `suhu_maksimum`, `suhu_minimum`, `kelembapan`, `kecepatan_angin`, `curah_hujan`, `durasi_hujan`, `hujan_lag_1`, `hujan_rata_3hari` | Otomatis menghitung `suhu_rata_rata = (suhu_minimum + suhu_maksimum) / 2`, mengisi `tekanan_udara` dan `bulan` dari data terkini, memastikan `durasi_hujan >= 1` bila `curah_hujan > 0`, lalu mengembalikan hasil prediksi AI simulasi. |
| `/api/history` | `GET` | `year: int \| None`, `month: int \| None` | Statistik ringkas 2015–2024 (`total_days`, `avg_rain_mm`, `max_rain_mm`, `rainy_pct`), agregasi tren bulanan/tahunan untuk grafik, dan daftar tahun tersedia. |
| `/api/history/download` | `GET` | `year: int \| None`, `month: int \| None` | Unduhan file `.csv` sesuai filter aktif. |
| `/api/model-info` | `GET` | - | Akurasi data uji 2023–2024, 5 faktor cuaca paling berpengaruh (bahasa Indonesia), dan ringkasan 3 langkah cara kerja sistem. |

---

## 5. Pedoman Bahasa Pengguna Awam (Copywriting)

1. **Pemisahan Jujur "Kondisi Langit" vs "Prediksi Curah Hujan AI"**:
   - **Kondisi Langit** (*Cerah*, *Cerah Berawan*, *Berawan*, *Mendung*, *Hujan*) ditampilkan dari data sensor/prakiraan Open-Meteo & BMKG.
   - **Prediksi AI Hari Ini** menggunakan 3 label volume hujan 24 jam beserta catatan penjelas:
     - **Tidak Hujan (`0 mm`)**: *"Cuaca diprediksi kering sepanjang hari tanpa hujan. Aktivitas di luar ruangan aman dilakukan."*
     - **Hujan Ringan (`0,1 – 19,9 mm`)**: *"Berpotensi turun gerimis singkat hingga hujan ringan dalam 24 jam. Siapkan payung atau jas hujan sebelum bepergian."*
     - **Hujan Sedang hingga Lebat (`≥ 20 mm`)**: *"Waspada hujan cukup deras. Pertimbangkan menunda perjalanan jauh dan pantau informasi resmi BMKG."*
2. **Label Bahasa Indonesia untuk 11 Input Model (dalam Laci Lipat)**:
   - `curah_hujan` → **Curah Hujan Kemarin (mm)**
   - `durasi_hujan` → **Lama Hujan Kemarin (jam)**
   - `hujan_lag_1` → **Curah Hujan 2 Hari Lalu (mm)**
   - `hujan_rata_3hari` → **Rata-rata Hujan 3 Hari Terakhir (mm)**
   - `kelembapan` → **Kelembapan Udara (%)**
   - `suhu_maksimum` → **Suhu Tertinggi Kemarin (°C)**
   - `suhu_minimum` → **Suhu Terendah Kemarin (°C)**
   - `suhu_rata_rata` → **Suhu Rata-rata Kemarin (°C)**
   - `kecepatan_angin` → **Kecepatan Angin Maksimum (km/jam)**
   - `tekanan_udara` → **Tekanan Udara (hPa)**
   - `bulan` → **Bulan Berjalan (1–12)**

---

## 6. Spesifikasi Tata Letak & Desain Front-End

### 6.1. Prinsip *Full-Width Multi-Column Grid* (Tanpa Ruang Kosong Kiri-Kanan)
- Tidak memakai bilah navigasi atas (*Top Nav*) maupun bilah samping (*Side Nav*) permanen.
- Kontainer utama memakai lebar penuh responsif (`w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10`) agar seluruh area layar desktop terisi proporsional.
- Susunan **3 Bagian Utama** dari atas ke bawah:

#### Bagian 1: Cuaca Hari Ini & Prakiraan (`#hari-ini` — Gaya Google Weather)
1. **Hero Banner Layered Parallax (`w-full` penuh dari tepi ke tepi)**:
   - Menampilkan identitas **SingkaRain AI · Kota Singkawang**, informasi waktu pembaruan terakhir, serta sapaan kondisi cuaca terkini di atas 3 lapisan wallpaper lokal.
2. **Baris Kartu Utama Google Weather (Grid 12 Kolom: `lg:col-span-5` + `lg:col-span-7`)**:
   - **Kartu Kiri (`lg:col-span-5` — Kondisi Langit Saat Ini)**: Menampilkan ikon cuaca besar, suhu terkini (`°C`), deskripsi kondisi langit (*Cerah / Berawan / Mendung*), serta 3 sub-kartu cekung (*inset neumorphic*) untuk **Kelembapan (`%`)**, **Kecepatan Angin (`km/jam`)**, dan **Hujan Saat Ini (`mm`)**.
   - **Kartu Kanan (`lg:col-span-7` — Prediksi Curah Hujan AI Hari Ini)**: Menampilkan lencana status kategori hujan, **Tingkat Keyakinan Sistem (`%`)**, kotak saran aktivitas harian, *progress bar* peluang 3 kategori hujan, serta laci lipat (*DaisyUI `collapse`*) berisi tabel 11 parameter masukan berlabel bahasa Indonesia.
3. **Baris Linimasa 24 Jam Hari Ini (`HourlyTimeline` — Gaya Google Weather)**:
   - Menampilkan prakiraan cuaca per 1 jam (`00:00` – `23:00` WIB) dalam deretan kartu mini horizontal yang dapat digeser mulus (*smooth horizontal scroll* dengan penanda otomatis pada jam saat ini), memuat **Jam**, **Ikon Kondisi Langit**, **Suhu (`°C`)**, dan **Peluang Hujan (`%`)**.
4. **Baris Prakiraan 4 Hari ke Depan (Grid 4 Kolom Sejajar: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`)**:
   - 4 kartu berdampingan mengisi penuh lebar layar (`Besok`, `H+2`, `H+3`, `H+4`) berisi nama hari & tanggal, ikon cuaca, label kategori hujan, estimasi curah hujan (`mm`), dan rentang suhu min–maks (`°C`) dari Open-Meteo.
5. **Baris Jadwal Cuaca per 3 Jam BMKG (Grid 4 Kolom Kartu Jam: `grid-cols-2 md:grid-cols-4`)**:
   - Dilengkapi tombol pemilih hari (`Hari Ini`, `Besok`, `Lusa`) dan menampilkan setiap slot 3 jam BMKG sebagai kartu rapi dalam grid 4 kolom.

#### Bagian 2: Simulasi Skenario Cuaca (`#simulasi`)
- **Grid 2 Kolom Seimbang (`grid-cols-1 lg:grid-cols-12`)**:
  - **Kolom Kiri (`lg:col-span-7`)**: 3 tombol skenario cepat (**☀️ Cuaca Kering & Cerah**, **⛅ Mendung & Lembap**, **⛈️ Setelah Hujan Deras**) di bagian atas, diikuti 6 slider parameter dalam **sub-grid 2 kolom** (*Curah Hujan Kemarin*, *Lama Hujan Kemarin*, *Hujan 2 Hari Lalu*, *Suhu Tertinggi*, *Suhu Terendah*, *Kelembapan Udara*).
  - **Kolom Kanan (`lg:col-span-5`)**: Kartu **Hasil Prediksi Simulasi AI** yang langsung memperbarui status kategori hujan, persentase peluang, saran aktivitas, dan intensitas rintik hujan layar secara *real-time*.

#### Bagian 3: Riwayat Hujan & Info Sistem (`#riwayat-info`)
- **Baris Ringkasan Statistik (Grid 3 Kolom: `grid-cols-1 md:grid-cols-3`)**: Kartu **Total Hari Tercatat**, **Rata-rata Hujan Harian**, dan **Curah Hujan Tertinggi (2015–2024)** dilengkapi filter Tahun/Bulan dan tombol **Unduh CSV**.
- **Baris Grafik & Info Akademik (Grid 12 Kolom: `lg:col-span-8` + `lg:col-span-4`)**: Grafik interaktif `Recharts` tren curah hujan di kiri berdampingan dengan kartu **Cara Kerja Sistem dalam 3 Langkah Sederhana** serta laci lipat **Evaluasi Akurasi Model** di kanan.

### 6.2. Tombol Menu Mengambang Pojok Kanan Bawah (*Floating Quick-Jump Menu*)
- **Posisi & Bentuk**: Tombol bulat timbul (*Neumorphism*) berukuran `54px × 54px` pada `fixed bottom-6 right-6 z-50` dengan ikon garis tiga (`Menu`) / silang (`X`).
- **Isi Kartu Menu Pop-up (Muncul di atas tombol)**:
  - **Loncatan Bagian (*Scroll-Spy* aktif)**:
    1. `↑ Cuaca Hari Ini & Prakiraan` (`#hari-ini` — mentok atas)
    2. `🎛️ Simulasi Skenario Cuaca` (`#simulasi`)
    3. `📊 Riwayat Hujan & Info Sistem` (`#riwayat-info`)
  - **Kontrol Cepat**:
    - Tombol **Perbarui Data Cuaca**
    - Tombol **Efek Rintik Hujan (Aktif / Mati)**
    - Tombol **Tema Gelap / Terang**
- **Perilaku Tertutup Otomatis (*Auto-Close*)**: Menu otomatis tertutup dengan animasi pegas **Framer Motion** saat pengguna mengklik tujuan bagian, mengklik di luar menu, atau menggulir halaman.

### 6.3. *Layered Parallax*, *Rintik Hujan Adaptif*, & *Neumorphism 60/30/10*
- **Layered Parallax (`frontend/public/wallpapers/`)**:
  - Menggunakan `useScroll` + `useTransform` dari **Framer Motion** untuk menggerakkan 3 lapisan wallpaper lokal dengan kecepatan berbeda: `layer-1-bg.png` (`0% -> 15%`), `layer-2-mid.png` (`0% -> 35%`), dan `layer-3-fg.png` (`0% -> 55%`, otomatis dilewati tanpa error jika file ke-3 belum ada). Saat **Dark Mode** aktif, wallpaper otomatis diberi filter atmosfer malam lembut.
- **Efek Rintik Hujan (`@tsparticles/react` + `@tsparticles/slim`)**:
  - Kanvas partikel tetap (`fixed inset-0 pointer-events-none z-10`) yang intensitasnya mengikuti status kategori hujan aktif (*Tidak Hujan* = 0 partikel, *Hujan Ringan* = gerimis halus, *Hujan Sedang–Lebat* = hujan rapat & miring).
- **Sistem Warna 60 / 30 / 10 & Neumorphism**:
  - **Mode Terang**: **60%** latar abu-abu hangat lembut (`#ECEEF3`), **30%** permukaan kartu timbul ganda (`#ECEEF3`, `border-radius: 24px`), dan **10%** aksen *Burnt Orange* (`#D9541E`).
  - **Mode Gelap**: **60%** latar *Deep Slate* (`#161B26`), **30%** kartu timbul gelap (`#1B212E`), dan **10%** aksen *Coral* (`#FF6B5B`).
- **Skeleton Loading**: Memakai komponen **DaisyUI `skeleton`** yang meniru struktur kartu utama, linimasa 24 jam, dan grid 4 hari selama pengambilan data `/api/forecast`, lalu beralih mulus menjadi konten tajam saat data diterima.

---

## 7. Kemudahan Eksekusi Aplikasi (Developer Experience)

Untuk menghindari perintah aktivasi `.venv` yang panjang saat pengembangan maupun presentasi, sediakan **tiga skrip pintasan** di folder root proyek (`singka-rain/`):

### 7.1. Satu Perintah Terminal (`package.json` di Root Proyek)
Buat `singka-rain/package.json` agar pengguna cukup mengetik **`npm run dev`** untuk menyalakan *back-end* FastAPI dan *front-end* Vite secara bersamaan:
```json
{
  "name": "singkarain-ai",
  "private": true,
  "scripts": {
    "dev": "npx concurrently -n BACKEND,FRONTEND -c cyan,green \".venv\\Scripts\\python.exe -m uvicorn backend.main:app --reload --port 8000\" \"npm --prefix frontend run dev\"",
    "build": "npm --prefix frontend run build",
    "start": ".venv\\Scripts\\python.exe run.py"
  }
}
```

### 7.2. Pintasan Klik Ganda Windows (`start.bat`)
Buat `singka-rain/start.bat` sehingga pengguna dapat menjalankan kedua server hanya dengan mengklik ganda file tersebut di File Explorer:
```bat
@echo off
start "SingkaRain Back-End (FastAPI)" cmd /k ".venv\Scripts\python.exe -m uvicorn backend.main:app --reload --port 8000"
start "SingkaRain Front-End (Vite)" cmd /k "cd frontend && npm run dev"
```

### 7.3. Pintasan Produksi Satu Server (`run.py`)
Buat `singka-rain/run.py` dan atur `backend/main.py` agar otomatis melayani folder `frontend/dist` jika sudah di-*build*, sehingga saat presentasi pengguna cukup menjalankan `.venv\Scripts\python run.py` atau `npm start` pada satu port (`http://127.0.0.1:8000`):
```python
import uvicorn

if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)
```

---

## 8. Panduan Eksekusi untuk Agen Pengembangan
1. Pasang dependensi baru back-end (`fastapi`, `uvicorn[standard]`, `cachetools`) ke dalam `.venv` menggunakan `.venv\Scripts\python.exe -m pip install ...` tanpa mengubah versi `scikit-learn==1.9.1`.
2. Bangun direktori `backend/` (`weather_service.py`, `ml_service.py`, `main.py`) dan pastikan seluruh endpoint `/api/*` mengembalikan JSON sesuai skema Section 4.3, serta mendukung penyajian statis `frontend/dist` saat tersedia.
3. Inisialisasi proyek `frontend/` menggunakan Vite + React + TypeScript, lalu pasang `tailwindcss`, `daisyui`, `framer-motion`, `@tsparticles/react`, `@tsparticles/slim`, `lucide-react`, dan `recharts`.
4. Implementasikan seluruh komponen pada `frontend/src/` sesuai tata letak **Google Weather + Full-Width Multi-Column Grid**, lengkap dengan folder placeholder `frontend/public/wallpapers/` agar pengguna tinggal menaruh 2–3 file gambar wallpaper.
5. Buat ketiga file pintasan (`package.json`, `start.bat`, dan `run.py`) di folder root proyek.