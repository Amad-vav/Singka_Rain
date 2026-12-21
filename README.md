# 🌦️ SingkaRain AI

**SingkaRain AI** adalah aplikasi web prakiraan cuaca dan klasifikasi curah hujan harian untuk **Kota Singkawang, Kalimantan Barat** (`LAT: 0.87873465`, `LON: 108.96226`, `BMKG adm4: 61.72.02.1001`).

Proyek ini berfokus pada **implementasi model Machine Learning *Random Forest Classifier*** yang dilatih dari data historis cuaca 10 tahun (**2015–2024**) untuk memprediksi kategori curah hujan harian, lalu dipadukan secara **hibrida** dengan data cuaca waktu nyata dari **Open-Meteo** dan **BMKG** dalam antarmuka web modern (*Fullstack FastAPI + React Vite*).

---

## 📸 Tampilan Aplikasi

### 1. Kondisi Langit Saat Ini, Prediksi AI Hari Ini & Linimasa 24 Jam
![Hero, Prediksi AI Hari Ini, dan Linimasa 24 Jam](docs/screenshots/01-hero-cuaca-hari-ini.jpg)

### 2. Prakiraan 4 Hari ke Depan, Jadwal BMKG per 3 Jam & Simulasi Skenario Cuaca
![Prakiraan 4 Hari, Jadwal BMKG, dan Simulasi Skenario Cuaca](docs/screenshots/02-prakiraan-bmkg-simulasi.jpg)

### 3. Riwayat Curah Hujan (2015–2024), Cara Kerja Sistem & Menu Navigasi Cepat
![Riwayat Hujan Singkawang, Cara Kerja Sistem, dan Menu Cepat](docs/screenshots/03-riwayat-info-sistem.jpg)

---

## 🌲 Implementasi & Evaluasi *Random Forest*

Inti kecerdasan buatan pada proyek ini adalah **`RandomForestClassifier`** dari `scikit-learn` yang disimpan pada `models/singkarain_model.pkl` dan dijalankan melalui layanan inferensi di `backend/ml_service.py`.

### 1. Target Klasifikasi (3 Kategori Curah Hujan Harian)
| Kelas | Kategori | Rentang Curah Hujan | Saran Aktivitas |
| :---: | :--- | :--- | :--- |
| **0** | **Tidak Hujan** | `0 mm` | Cuaca kering sepanjang hari, aman untuk aktivitas luar ruangan. |
| **1** | **Hujan Ringan** | `0,1 – 19,9 mm` | Berpotensi gerimis hingga hujan ringan; siapkan payung/jas hujan. |
| **2** | **Hujan Sedang hingga Lebat** | `≥ 20 mm` | Waspada hujan cukup deras dan pantau informasi resmi BMKG. |

### 2. Rekayasa 11 Fitur Input (Pola Cuaca 3 Hari Terakhir)
Sebelum memanggil `model.predict()` dan `model.predict_proba()`, sistem membentuk dan memvalidasi (`np.isfinite()`) 11 fitur berurutan berikut dari data `H-3`, `H-2`, dan `H-1`:

1. `suhu_maksimum` — Suhu Tertinggi Kemarin (°C)
2. `suhu_minimum` — Suhu Terendah Kemarin (°C)
3. `suhu_rata_rata` — Suhu Rata-rata Kemarin (°C)
4. `kelembapan` — Kelembapan Udara (%)
5. `kecepatan_angin` — Kecepatan Angin Maksimum (km/jam)
6. `tekanan_udara` — Tekanan Udara (hPa)
7. `curah_hujan` — Curah Hujan Kemarin (mm)
8. `durasi_hujan` — Lama Hujan Kemarin (jam)
9. `bulan` — Bulan Berjalan (1–12)
10. `hujan_lag_1` — Curah Hujan 2 Hari Lalu (mm)
11. `hujan_rata_3hari` — Rata-rata Hujan 3 Hari Terakhir (mm)

### 3. Optimasi Model (`Random Forest Balanced (Tuned)`)
Karena distribusi data historis sangat tidak seimbang (*Hujan Ringan* mendominasi sekitar **81,5%** data uji 2023–2024), dilakukan optimasi *hyperparameter* menggunakan validasi silang **`TimeSeriesSplit`** pada data latih **2015–2022**:

- **Konfigurasi terbaik**: `n_estimators=200`, `max_depth=6`, `min_samples_leaf=5`, `max_features='sqrt'`, `class_weight={0: 5.0, 1: 1.0, 2: 5.0}`, `random_state=42`.
- **Perbandingan hasil pada data uji (2023–2024, 731 hari)**:

| Metrik | Sebelum Tuning | Sesudah Tuning | Perubahan |
| :--- | :---: | :---: | :--- |
| **Balanced Accuracy** | 49.21% | **53.17%** | **+3.96%** |
| **Recall *Hujan Sedang–Lebat*** | 16% (13/80) | **36% (29/80)** | **+20% (>2× lebih sensitif)** |
| **F1-Score *Hujan Sedang–Lebat*** | 0.21 | **0.29** | **+0.08** |
| **Recall *Tidak Hujan*** | 44% (24/55) | **49% (27/55)** | **+5%** |
| **Accuracy Keseluruhan** | 76.61% | **68.13%** | Tidak lagi bias ke kelas mayoritas |
| **F1 Macro** | 0.4881 | **0.4837** | Stabil |

### 4. Pendekatan Prakiraan Hibrida
- **Hari Ini (`today`)**: Diprediksi oleh **Random Forest** berdasarkan pola cuaca 3 hari terakhir.
- **4 Hari ke Depan (`H+1` – `H+4`)**: Diambil dari prakiraan numerik **Open-Meteo** (tanpa dimasukkan ke model AI) agar tetap akurat secara ilmiah.
- **Jadwal per 3 Jam**: Diambil langsung dari API resmi **BMKG** (`Hari Ini`, `Besok`, `Lusa`).

---

## ✨ Fitur Utama Aplikasi

- **Prediksi Cuaca AI Hari Ini**: Menampilkan kategori hujan, tingkat keyakinan sistem (`%`), probabilitas 3 kelas, saran aktivitas, serta laci lipat berisi 11 parameter masukan model.
- **Kondisi Langit & Linimasa 24 Jam**: Suhu terkini, kelembapan, angin, curah hujan saat ini, dan prakiraan per jam (`00:00 – 23:00 WIB`).
- **Prakiraan Multi-Hari & BMKG**: 4 kartu prakiraan harian Open-Meteo dan jadwal per 3 jam resmi BMKG dengan tab per hari.
- **Simulasi Skenario Cuaca**: Uji model Random Forest secara *real-time* menggunakan 3 skenario cepat (*Cuaca Kering & Cerah*, *Mendung & Lembap*, *Setelah Hujan Deras*) atau 6 penggeser manual.
- **Riwayat Curah Hujan (2015–2024)**: Filter tahun & bulan, ringkasan statistik (`3.653 hari`), grafik tren bulanan/tahunan (`Recharts`), unduh data CSV, serta evaluasi teknis model.

---

## 🛠️ Teknologi yang Digunakan

- **Back-End**: Python, FastAPI, Uvicorn, scikit-learn (`1.9.1`), pandas, numpy, joblib, cachetools
- **Front-End**: React, TypeScript, Vite, Tailwind CSS, DaisyUI, `@creativoma/liquid-glass`, Framer Motion, GSAP (`ScrollTrigger`), Lenis, Recharts, Lucide React
- **Sumber Data**: [Open-Meteo API](https://open-meteo.com/) & [API Resmi BMKG](https://data.bmkg.go.id/) (`adm4: 61.72.02.1001`)

---

## 🚀 Panduan Instalasi & Menjalankan (Step-by-Step)

### Prasyarat
- **Python 3.10+** (disarankan Python 3.12 / 3.14)
- **Node.js 18+** dan **npm**
- **Git**

### 1. Clone Repository
```bash
git clone https://github.com/Amad-vav/Singka_Rain.git
cd Singka_Rain
```

### 2. Siapkan Virtual Environment & Dependensi Back-End (Python)
**Windows (PowerShell / CMD):**
```powershell
python -m venv .venv
.venv\Scripts\python.exe -m pip install --upgrade pip
.venv\Scripts\python.exe -m pip install -r requirements.txt
```

**macOS / Linux:**
```bash
python3 -m venv .venv
.venv/bin/python -m pip install --upgrade pip
.venv/bin/python -m pip install -r requirements.txt
```

### 3. Pasang Dependensi Front-End (Node.js)
```bash
npm install
npm --prefix frontend install
```

### 4. Jalankan Aplikasi

#### Opsi A — Mode Pengembangan (Back-End + Front-End sekaligus)
```bash
npm run dev
```
> Di Windows, Anda juga bisa klik ganda file `start.bat`.
- Front-End (Vite): `http://localhost:5173`
- Back-End (FastAPI): `http://127.0.0.1:8000`

#### Opsi B — Mode Produksi (Satu Server)
```bash
npm run build
npm start
```
Lalu buka peramban di: **`http://127.0.0.1:8000`**

---

## 🧪 Menjalankan Tes Back-End
```powershell
.venv\Scripts\python.exe -m tests.test_api
```

---

## 📁 Struktur Proyek
```text
singka-rain/
├── backend/                  # Server FastAPI, layanan API cuaca & inferensi Random Forest
├── docs/screenshots/         # Tangkapan layar aplikasi untuk README
├── frontend/                 # Aplikasi React + Vite + Tailwind CSS + Liquid Glass
├── models/                   # Bundel model terlatih (singkarain_model.pkl)
├── tests/                    # Pengujian unit & handler API
├── open-meteo-0.88N108.96E5m.csv  # Dataset historis Singkawang (2015–2024)
├── SingkaRain_AI.ipynb       # Notebook eksplorasi & pelatihan model
├── package.json              # Pintasan npm run dev / build / start
├── requirements.txt          # Daftar pustaka Python
├── run.py                    # Runner produksi satu server
└── start.bat                 # Pintasan klik ganda Windows
```
