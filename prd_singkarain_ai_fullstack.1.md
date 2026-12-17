# Product Requirements Document (PRD)
## Arsitektur Decoupled, Antarmuka Neumorphism & Visual Interaktif — SingkaRain AI

---

## 1. Ringkasan Proyek & Tujuan
**SingkaRain AI** adalah sistem informasi prakiraan kategori curah hujan harian untuk **Kota Singkawang, Kalimantan Barat** berbasis model *machine learning* (*Random Forest Classifier*) yang dipadukan dengan data cuaca waktu nyata dari **Open-Meteo** dan **BMKG**.

Dokumen ini menjadi panduan implementasi lengkap untuk memisahkan arsitektur aplikasi menjadi **Decoupled Fullstack (FastAPI Back-End + HTML/CSS/Vanilla JS Front-End)** dengan sasaran utama:
1. **Mempertahankan keakuratan back-end ML** menggunakan bundel model `models/singkarain_model.pkl` tanpa perlu melatih ulang.
2. **Menghadirkan prakiraan multi-hari hibrida** (prediksi AI untuk hari ini + prakiraan numerik 4 hari ke depan dari Open-Meteo & jadwal 3-jam dari BMKG).
3. **Menyederhanakan bahasa front-end** menjadi bahasa Indonesia sehari-hari yang ramah bagi masyarakat umum tanpa istilah statistik atau variabel kode mentah.
4. **Menerapkan gaya desain UI/UX khas dan ekspresif**:
   - Seluruh kartu, tombol, input, dan wadah data timbul lembut bergaya **Neumorphism**.
   - **Top Nav dengan Sliding Pill Tab Bar** (*raised pill springs over* dengan animasi pegas).
   - **Hero Header Layered Parallax** berlapis ilustrasi lanskap atmosfer & pegunungan/pesisir Singkawang.
   - **Single-Column Vertical Editorial Flow** (tata letak memanjang ke bawah dengan ukuran tiap komponen besar, lapang, dan nyaman dibaca tanpa kepadatan menyamping).
   - **Skeleton Loading** dengan efek **Blur Focus & Shimmer Morph** saat memuat data API.
   - **Sistem warna 60 / 30 / 10** lengkap dengan *Dark Mode Toggle*.

---

## 2. Struktur Direktori Target

Susun ulang proyek di dalam direktori kerja aktif menjadi struktur berikut (pertahankan folder `.venv` dan `models/` yang sudah ada):

```text
singka-rain/
├── .venv/                            # Lingkungan virtual lokal Python 3.14 (jangan dihapus)
├── models/
│   └── singkarain_model.pkl          # Bundel model terlatih (Wajib dipertahankan apa adanya)
├── backend/
│   ├── __init__.py
│   ├── main.py                       # Aplikasi FastAPI, routing API & static files
│   ├── weather_service.py            # Klien API Open-Meteo & BMKG + in-memory TTL cache
│   └── ml_service.py                 # Feature engineering, inferensi AI, simulator & evaluasi historis
├── frontend/
│   ├── index.html                    # Halaman utama SPA dengan Layered Parallax Hero & Vertical Flow
│   ├── css/
│   │   └── style.css                 # Neumorphism shadows, 60/30/10 palette, Sliding Pill & Skeleton
│   ├── js/
│   │   └── app.js                    # Parallax scroll engine, Sliding Pill, Fetch API & Chart.js
│   └── assets/
│       └── hero-layers/              # Ilustrasi vektor/SVG berlapis (langit, awan, bukit, siluet kota)
├── open-meteo-0.88N108.96E5m.csv     # Dataset historis Singkawang 2015–2024
├── requirements.txt                  # Tambahkan fastapi dan uvicorn[standard]
└── PRD_SINGKARAIN_AI.md              # Dokumen spesifikasi ini
```

---

## 3. Spesifikasi Teknis Back-End (FastAPI + Python)

### 3.1. Batasan Model & Konfigurasi Wilayah (Wajib Dipertahankan)
- **Bundel Model (`models/singkarain_model.pkl`)**: Dimuat sekali saat server FastAPI menyala (*startup lifecycle*) menggunakan `joblib.load()`. Dictionary di dalamnya berisi kunci `'model'`, `'nama_model'`, `'fitur'`, `'nama_kategori'`, `'accuracy'`, `'f1_macro'`, dan `'feature_importance'`.
- **Urutan 11 Fitur Input Model (Jangan Diubah)**:
  `['suhu_maksimum', 'suhu_minimum', 'suhu_rata_rata', 'kelembapan', 'kecepatan_angin', 'tekanan_udara', 'curah_hujan', 'durasi_hujan', 'bulan', 'hujan_lag_1', 'hujan_rata_3hari']`
- **Parameter Geografis Singkawang**:
  - Koordinat Open-Meteo: `LAT = 0.87873465`, `LON = 108.96226`, `timezone = "Asia/Pontianak"`, `wind_speed_unit = "kmh"`.
  - Kode Wilayah BMKG (`adm4`): `"61.72.02.1001"`.

### 3.2. Logika Prediksi Multi-Hari Hibrida (`weather_service.py` & `ml_service.py`)
1. **Pengambilan Data Open-Meteo**:
   - Panggil `https://api.open-meteo.com/v1/forecast` dengan `past_days=3` dan `forecast_days=5`.
   - Parameter `daily`: `temperature_2m_max,temperature_2m_min,temperature_2m_mean,wind_speed_10m_max,rain_sum,precipitation_hours,weather_code`.
   - Parameter `hourly`: `relative_humidity_2m,surface_pressure` (diagregasi rata-rata harian per tanggal menjadi `relative_humidity_2m_mean` dan `tekanan_udara`).
   - Parameter `current`: `temperature_2m,relative_humidity_2m,wind_speed_10m,rain,weather_code`.
2. **Prediksi AI Hari Ini (`today`)**:
   - Isolasi 3 hari historis lengkap tepat sebelum hari ini (`H-3`, `H-2`, `H-1`).
   - Hitung `hujan_lag_1` (`rain_sum` pada `H-2`) dan `hujan_rata_3hari` (rata-rata `rain_sum` dari `H-3` s.d. `H-1`).
   - Validasi seluruh 11 nilai menggunakan `np.isfinite()`. Jalankan `model.predict()` dan `model.predict_proba()`.
3. **Prakiraan 4 Hari ke Depan (`H+1` s.d. `H+4` setelah hari ini)**:
   - Saring baris `daily` dengan tanggal `time > today` (maksimal 4 hari ke depan). **Jangan masukkan baris masa depan ini ke model Random Forest.**
   - Klasifikasikan `rain_sum` dari Open-Meteo ke dalam 3 kategori yang selaras dengan kelas AI (`0 mm` → Tidak Hujan, `< 20 mm` → Hujan Ringan, `>= 20 mm` → Hujan Sedang hingga Lebat).
4. **Prakiraan Resmi per 3 Jam BMKG**:
   - Panggil `https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=61.72.02.1001`.
   - Ratakan struktur JSON bersarang `data -> cuaca`, pastikan kolom `local_datetime` dinormalisasi tanpa offset zona waktu (`tz_localize(None)`) agar perbandingan dengan waktu lokal `Asia/Pontianak` bebas dari `TypeError`.
   - Hapus pemotongan `.head(8)` dan kelompokkan jadwal prakiraan mendatang berdasarkan tanggal (`Hari Ini`, `Besok`, `Lusa`).
5. **Caching & Ketahanan API**:
   - Terapkan cache memori dengan masa berlaku **15 menit (900 detik)** untuk respons API Open-Meteo dan BMKG, serta sediakan parameter `?refresh=true` untuk memaksa pembaruan saat pengguna menekan tombol *Perbarui Data*.

### 3.3. Spesifikasi Endpoint REST API (`backend/main.py`)
FastAPI menyajikan seluruh API di bawah awalan `/api` sekaligus melayani folder `frontend/` pada root `/` menggunakan `StaticFiles(directory="frontend", html=True)`.

| Endpoint | Method | Parameter | Deskripsi & Struktur Respons JSON |
| :--- | :--- | :--- | :--- |
| `/api/forecast` | `GET` | `refresh: bool = False` | Mengembalikan paket lengkap halaman utama:<br>- `updated_at`: string waktu lokal WIB terformat (cth: `"16 Des 2026, 20:45 WIB"`).<br>- `ai_today`: `{ class_id, label, confidence_pct, advice, probabilities: [{label, pct}], model_inputs: [{label, value, unit}] }`.<br>- `current_weather`: `{ temp, humidity, wind_speed, rain, condition_text, icon_type }`.<br>- `next_days`: array 4 objek harian `{ date_label, day_name, condition_text, icon_type, category_label, class_id, rain_mm, temp_min, temp_max }`.<br>- `bmkg_schedule`: objek dikelompokkan per tanggal berisi array jadwal 3-jam `{ time_wib, condition_text, temp, humidity, wind_speed }`. |
| `/api/simulate` | `POST` | JSON Body:<br>`suhu_maksimum`, `suhu_minimum`, `kelembapan`, `kecepatan_angin`, `curah_hujan`, `durasi_hujan`, `hujan_lag_1`, `hujan_rata_3hari` | Menghitung `suhu_rata_rata = (suhu_maksimum + suhu_minimum) / 2` secara otomatis di server, mengambil `tekanan_udara` dan `bulan` dari kondisi hari ini, lalu menjalankan inferensi model. Mengembalikan `{ class_id, label, confidence_pct, advice, probabilities }`. |
| `/api/history` | `GET` | `year: int \| None`, `month: int \| None` | Membaca `open-meteo-0.88N108.96E5m.csv` (di-cache permanen di memori). Mengembalikan `years`, `summary` (`total_days`, `avg_rain_mm`, `max_rain_mm`, `rainy_days_pct`), `monthly_trend`, `yearly_trend`, dan `category_counts`. |
| `/api/history/download` | `GET` | `year: int \| None`, `month: int \| None` | Mengunduh data historis yang sudah difilter dalam format berkas `.csv`. |
| `/api/model-info` | `GET` | - | Mengevaluasi data uji tahun 2023–2024 satu kali dan menyimpannya di memori. Mengembalikan akurasi model, 5 faktor cuaca paling berpengaruh (bahasa Indonesia), dan penjelasan alur kerja 3 langkah. |

---

## 4. Pedoman Bahasa Front-End (Copywriting Ramah Pengguna Awam)

Seluruh teks pada antarmuka web **wajib menggunakan bahasa Indonesia yang lugas, informatif, dan bebas istilah teknis mesin**:

1. **Label Utama & Status Kategori Hujan**:
   - Judul kartu AI: **`Perkiraan Cuaca AI Hari Ini`**
   - Subjudul kepercayaan: **`Tingkat keyakinan sistem: {confidence_pct}%`** · *Dihitung dari pola cuaca 3 hari terakhir di Singkawang*
   - **Kelas 0 — `Tidak Hujan` (`0 mm`)**: *"Cuaca diprediksi kering tanpa hujan. Aktivitas di luar ruangan aman dilakukan."*
   - **Kelas 1 — `Hujan Ringan` (`< 20 mm`)**: *"Berpotensi turun gerimis hingga hujan ringan. Siapkan payung atau jas hujan sebelum bepergian."*
   - **Kelas 2 — `Hujan Sedang hingga Lebat` (`≥ 20 mm`)**: *"Waspada hujan cukup deras. Pertimbangkan menunda perjalanan jauh dan pantau peringatan resmi BMKG."*

2. **Terjemahan 11 Parameter Masukan Model (di dalam Laci Detail)**:
   - `curah_hujan` → **Curah Hujan Kemarin** (`mm`)
   - `durasi_hujan` → **Lama Hujan Kemarin** (`jam`)
   - `hujan_lag_1` → **Curah Hujan 2 Hari Lalu** (`mm`)
   - `hujan_rata_3hari` → **Rata-rata Hujan 3 Hari Terakhir** (`mm`)
   - `kelembapan` → **Kelembapan Udara** (`%`)
   - `suhu_maksimum` → **Suhu Tertinggi Kemarin** (`°C`)
   - `suhu_minimum` → **Suhu Terendah Kemarin** (`°C`)
   - `suhu_rata_rata` → **Suhu Rata-rata Kemarin** (`°C`)
   - `kecepatan_angin` → **Kecepatan Angin Maksimum** (`km/jam`)
   - `tekanan_udara` → **Tekanan Udara** (`hPa`)
   - `bulan` → **Bulan Berjalan** (`1–12`)

---

## 5. Spesifikasi Desain UI/UX Khas (`frontend/css/style.css` & `index.html`)

### 5.1. Gaya Visual Utama: Full Tactile Neumorphism + Sistem Warna 60 / 30 / 10
Seluruh permukaan antarmuka wajib menggunakan gaya **Neumorphism** yang menyatu dengan warna latar dasar tanpa garis pembatas kaku (*borderless extruded & inset surfaces*):

- **Palet Warna 60 / 30 / 10**:
  - **Mode Terang (Default — Soft Warm Alabaster)**:
    - **60% Latar Dasar & Permukaan Kartu**: `#EAE7E1` (`--bg-base`, warna dasar seragam agar bayangan timbul dan cekung Neumorphism terlihat nyata).
    - **30% Teks & Kontras Tinggi**: Ink Black `#1C2026` (`--text-primary`) dan Slate Gray `#5A6270` (`--text-secondary`).
    - **10% Warna Aksen Tunggal**: Burnt Orange `#D9541E` (`--accent-primary`) untuk indikator *Sliding Pill*, ikon cuaca aktif, dan tombol aksi utama.
    - **Bayangan Neumorphism Terang**:
      - Timbul (*Extruded Card*): `box-shadow: 9px 9px 18px #CAC6BF, -9px -9px 18px #FFFFFF;`
      - Cekung (*Inset Well / Progress Track / Active Press*): `box-shadow: inset 5px 5px 10px #CAC6BF, inset -5px -5px 10px #FFFFFF;`
  - **Mode Gelap (*Dark Neumorphism*)**:
    - **60% Latar Dasar & Permukaan Kartu**: Deep Slate Navy `#1B2028` (`--bg-base`).
    - **30% Teks & Kontras Tinggi**: Soft Off-White `#F1F5F9` (`--text-primary`) dan `#94A3B8` (`--text-secondary`).
    - **10% Warna Aksen Tunggal**: Vibrant Coral `#FF6B5B` (`--accent-primary`).
    - **Bayangan Neumorphism Gelap**:
      - Timbul (*Extruded Card*): `box-shadow: 8px 8px 16px #12151B, -8px -8px 16px #242B35;`
      - Cekung (*Inset Well*): `box-shadow: inset 5px 5px 10px #12151B, inset -5px -5px 10px #242B35;`
- **Komponen yang Wajib Bergaya Neumorphism**:
  - Setiap kartu prediksi utama, blok cuaca saat ini, baris jadwal BMKG, tombol aksi bulat (*Refresh* & *Dark Mode*), wadah *progress bar* cekung (*inset*), hingga *thumb* dan *track* slider pada halaman simulasi.

### 5.2. Top Nav dengan *Sliding Pill Tab Bar* (Referensi: `Sliding Pill — Raised Pill Springs Over`)
- **Struktur Bilah Navigasi Atas**:
  - Menempel di atas layar (`position: sticky; top: 0; z-index: 100`) dengan latar semi-transparan buram yang menyatu dengan warna tema.
  - Sisi kiri: Logo ikon cuaca timbul + judul **`SingkaRain AI`** (`Kota Singkawang`).
  - Tengah: **Kapsul Tab Bar Cekung (*Neumorphic Inset Track*)** berisi 3 tombol menu (**`Prakiraan`**, **`Simulasi`**, **`Riwayat & Info`**).
  - **Mekanisme *Sliding Pill***: Di dalam kapsul cekung terdapat elemen indikator `.nav-sliding-pill` yang timbul (*neumorphic raised pill* dengan aksen lembut). Saat pengguna mengklik menu lain, JavaScript menghitung posisi `offsetLeft` dan `offsetWidth` tombol tujuan lalu menggeser `.nav-sliding-pill` menggunakan transisi pegas (`transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.45s cubic-bezier(0.34, 1.56, 0.64, 1)`).
  - Sisi kanan: Tombol ikon timbul **`Perbarui Data`** dan **`Dark Mode Toggle`**.

### 5.3. Background Gambar & Efek *Layered Parallax* pada Dashboard
- **Konsep Visual**: Bagian atas dashboard memiliki **Hero Banner Berlatar Gambar Ilustrasi Lanskap Atmosfer Singkawang** (perpaduan langit tropis, awan berlapis, siluet perbukitan/Gunung Poteng, dan pesisir/cakrawala kota) yang dibuat menggunakan **multi-layer SVG/ilustrasi resolusi tinggi** di dalam kontainer membulat *neumorphic* (`border-radius: 28px`, tinggi `300px–340px`).
- **Mekanisme *Layered Parallax* (4 Lapisan Kedalaman)**:
  1. **Layer 1 (`data-speed="0.1"`)**: Latar langit gradien atmosferik (menyesuaikan kondisi cuaca terkini: cerah hangat, berawan sejuk, atau mendung hujan) & matahari/bulan.
  2. **Layer 2 (`data-speed="0.25"`)**: Gugusan awan jauh & siluet pegunungan Singkawang.
  3. **Layer 3 (`data-speed="0.45"`)**: Lapisan awan dekat & siluet pepohonan/cakrawala kota bagian depan.
  4. **Layer 4 (`data-speed="0.0"` / Konten Melayang)**: Teks sapaan cuaca utama (**"Prakiraan Hujan Kota Singkawang"**), tanggal hari ini, dan ringkasan suhu terkini yang tetap terbaca jelas dengan kontras tinggi.
- **Implementasi Teknis**: Gunakan *event listener* `window.addEventListener('scroll', ...)` yang dioptimalkan dengan `requestAnimationFrame` untuk menggeser `transform: translate3d(0, ${scrollY * speed}px, 0)` secara mulus saat halaman digulir ke bawah.

### 5.4. Tata Letak Vertikal Memanjang ke Bawah (*Single-Column Editorial Stack*)
- **Prinsip Tata Letak**: Hindari menjejerkan banyak kartu kecil menyamping dalam grid multi-kolom yang sempit. Gunakan **satu kolom utama terpusat (`max-width: 820px; margin: 0 auto`)** yang mengalir memanjang ke bawah dengan jarak antar bagian yang lega (`gap: 32px`).
- **Keuntungan Visual**: Setiap blok informasi tampil dalam ukuran besar, tipografi lapang, dan mudah dipindai dari atas ke bawah tanpa membuat mata lelah:
  1. **Blok 1 (Hero Layered Parallax Banner)**: Gambar latar berlapis dengan judul dan status cuaca sekilas.
  2. **Blok 2 (Kartu Besar Prediksi AI Hari Ini)**: Tampil selebar kontainer (`820px`) dengan ikon cuaca timbul besar di kiri, kategori hujan, tingkat keyakinan `%`, kotak saran aktivitas cekung (*inset*), dan 3 batang peluang horizontal yang lebar.
  3. **Blok 3 (Kartu Cuaca Saat Ini)**: Blok mendatar penuh menampilkan suhu besar (`°C`), deskripsi cuaca, serta 3 pil metrik timbul (Kelembapan, Kecepatan Angin, Hujan Saat Ini).
  4. **Blok 4 (Daftar Vertikal Prakiraan 4 Hari ke Depan)**: Ditampilkan sebagai **4 kartu horizontal lebar yang tersusun memanjang ke bawah** (bukan 4 kotak sempit menyamping). Setiap baris kartu berisi: Hari & Tanggal di kiri, Ikon + Kondisi & Kategori Hujan di tengah, serta Estimasi Curah Hujan (`mm`) & Rentang Suhu (`°C`) berukuran besar di kanan.
  5. **Blok 5 (Jadwal Cuaca per 3 Jam dari BMKG)**: Dilengkapi *Sliding Pill* pemilih hari (**Hari Ini**, **Besok**, **Lusa**) dengan daftar baris jadwal per 3 jam yang lapang ke bawah.
  6. **Blok 6 (Laci Lipat Detail Data Masukan AI)**: Accordion timbul di bagian bawah untuk melihat 11 parameter cuaca 3 hari terakhir.

### 5.5. *Skeleton Loading* (Pilihan Efek: **Blur Focus + Shimmer Morph**)
- **Satu Efek Konsisten**: Gunakan efek **Blur Focus** (`filter: blur(6px); opacity: 0.65`) yang dipadukan dengan kilau lembut bergerak (*neumorphic shimmer*) pada blok-blok kerangka yang meniru persis bentuk kartu utama, kartu cuaca terkini, dan 4 baris kartu prakiraan harian.
- **Transisi Masuk Data**: Saat respons JSON dari `/api/forecast` selesai diterima, kelas `.is-loaded` ditambahkan sehingga efek *blur* menghilang (`filter: blur(0); opacity: 1`) dalam `0.45s ease-out` dan konten muncul tajam di tempatnya.

---

## 6. Rincian Halaman Simulasi & Halaman Riwayat (Tata Letak Vertikal)

### Halaman 2: Simulasi Cuaca (Alur Vertikal `max-width: 820px`)
1. **Bagian Atas — 3 Tombol Preset Timbul**:
   - **☀️ Cuaca Kering & Cerah**, **⛅ Mendung & Lembap**, dan **⛈️ Setelah Hujan Deras** tersusun sebagai pil tombol timbul yang langsung mengisi parameter.
2. **Bagian Tengah — Kartu Hasil Simulasi Langsung (Sticky/Teratas)**:
   - Menampilkan kategori hasil prediksi AI secara langsung setiap kali pengguna menggeser parameter, lengkap dengan lencana **`Mode Simulasi`**, persentase keyakinan, dan saran aktivitas.
3. **Bagian Bawah — Panel 7 Penggeser Neumorphic**:
   - Setiap slider tersusun memanjang ke bawah dengan label bahasa Indonesia + nilai & satuan besar di sisi kanan. Validasi otomatis menjaga `suhu_maksimum >= suhu_minimum + 1` dan menyesuaikan `durasi_hujan` secara otomatis saat `curah_hujan > 0`.

### Halaman 3: Riwayat & Info Sistem (Alur Vertikal `max-width: 820px`)
1. **Filter & Statistik Riwayat Singkawang (2015–2024)**:
   - Dropdown timbul **Tahun** & **Bulan** + tombol **`Unduh Data CSV`**.
   - 4 Kartu Metrik Ringkas (Total Hari Tercatat, Rata-rata Hujan Harian `mm`, Curah Hujan Tertinggi `mm`, Persentase Hari Hujan `%`).
2. **Grafik Interaktif Lebar Penuh (`Chart.js`)**:
   - Grafik **Tren Curah Hujan Bulanan/Tahunan** dan Grafik **Proporsi Hari Cerah vs Hujan** dalam wadah timbul lebar (`820px`) agar detail angka terbaca jelas.
3. **Cara Kerja & Evaluasi Sistem**:
   - Penjelasan 3 langkah sederhana bagi masyarakat umum, diikuti laci lipat **Detail Evaluasi Teknis Model (Data Uji 2023–2024)** untuk kebutuhan akademik.

---

## 7. Urutan Implementasi & Cara Menjalankan

1. **Perbarui `requirements.txt` dan pasang pustaka baru di `.venv`**:
   Tambahkan `fastapi` dan `uvicorn[standard]` ke dalam `requirements.txt`, lalu jalankan `pip install -r requirements.txt` di dalam lingkungan `(.venv)`.
2. **Bangun lapisan `backend/`**:
   Implementasikan `ml_service.py`, `weather_service.py`, dan `main.py` sesuai spesifikasi Endpoint Section 3.3.
3. **Bangun lapisan `frontend/`**:
   Implementasikan `index.html`, `css/style.css`, dan `js/app.js` dengan seluruh elemen **Neumorphism**, **Sliding Pill Tab Bar**, **Hero Layered Parallax**, **Vertical Single-Column Flow**, dan **Blur Focus Skeleton Loading**.
4. **Jalankan server FastAPI**:
   ```powershell
   uvicorn backend.main:app --reload --port 8000
   ```
   Buka peramban di alamat `http://localhost:8000`.