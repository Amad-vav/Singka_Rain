# 🌦️ SingkaRain AI

**SingkaRain AI** adalah aplikasi web prakiraan cuaca dan klasifikasi curah hujan harian untuk **Kota Singkawang, Kalimantan Barat**, yang memadukan model *Machine Learning* (**Random Forest Classifier**) dengan data cuaca waktu nyata dari **Open-Meteo** dan **BMKG**.

---

## ✨ Fitur Utama

- **Perkiraan Cuaca AI Hari Ini**: Memprediksi kategori curah hujan harian (*Tidak Hujan*, *Hujan Ringan*, atau *Hujan Sedang hingga Lebat*) berdasarkan pola cuaca 3 hari terakhir di Singkawang, lengkap dengan tingkat keyakinan dan saran aktivitas.
- **Kondisi Langit & Linimasa 24 Jam**: Menampilkan suhu terkini, kelembapan, kecepatan angin, curah hujan saat ini, serta prakiraan per jam (`00:00 – 23:00 WIB`).
- **Prakiraan Multi-Hari Hibrida**: Menampilkan prakiraan harian 4 hari ke depan dari **Open-Meteo** dan jadwal cuaca per 3 jam resmi **BMKG** (`Hari Ini`, `Besok`, `Lusa`).
- **Simulasi Skenario Cuaca**: Uji prediksi AI secara langsung dengan 3 skenario cepat (*Cuaca Kering & Cerah*, *Mendung & Lembap*, *Setelah Hujan Deras*) atau atur 6 parameter secara manual.
- **Riwayat Curah Hujan (2015–2024) & Info Sistem**: Grafik interaktif tren curah hujan bulanan/tahunan, filter tahun & bulan, unduh data CSV, serta ringkasan evaluasi model.

---

## 🛠️ Teknologi yang Digunakan

- **Back-End**: Python, FastAPI, Uvicorn, scikit-learn (`1.9.1`), pandas, numpy, joblib, cachetools
- **Front-End**: React, TypeScript, Vite, Tailwind CSS, DaisyUI, `@creativoma/liquid-glass`, Framer Motion, GSAP (`ScrollTrigger`), Lenis, Recharts, Lucide React
- **Sumber Data**: [Open-Meteo API](https://open-meteo.com/) & [API Resmi BMKG](https://data.bmkg.go.id/) (`adm4: 61.72.02.1001`)

---

## 🚀 Panduan Instalasi & Menjalankan (Step-by-Step)

### Prasyarat
Pastikan di komputer Anda sudah terpasang:
- **Python 3.10+** (disarankan Python 3.12 / 3.14)
- **Node.js 18+** dan **npm**
- **Git**

### 1. Clone Repository
```bash
git clone <URL_REPOSITORY_GITHUB_ANDA>
cd singka-rain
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
├── backend/                  # Server FastAPI, layanan API cuaca & inferensi ML
├── frontend/                 # Aplikasi React + Vite + Tailwind CSS + Liquid Glass
├── models/                   # Bundel model terlatih (singkarain_model.pkl)
├── tests/                    # Pengujian unit & handler API
├── open-meteo-0.88N108.96E5m.csv  # Dataset historis Singkawang (2015–2024)
├── package.json              # Pintasan npm run dev / build / start
├── requirements.txt          # Daftar pustaka Python
├── run.py                    # Runner produksi satu server
└── start.bat                 # Pintasan klik ganda Windows
```
