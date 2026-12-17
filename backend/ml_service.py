from datetime import datetime
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import balanced_accuracy_score, classification_report, confusion_matrix

from backend.weather_service import TZ, fmt_date_id, weather_desc_and_icon

ROOT = Path(__file__).resolve().parent.parent

FEATURES = [
    'suhu_maksimum',
    'suhu_minimum',
    'suhu_rata_rata',
    'kelembapan',
    'kecepatan_angin',
    'tekanan_udara',
    'curah_hujan',
    'durasi_hujan',
    'bulan',
    'hujan_lag_1',
    'hujan_rata_3hari',
]

LABELS = {
    0: 'Tidak Hujan',
    1: 'Hujan Ringan',
    2: 'Hujan Sedang hingga Lebat',
}

ADVICE = {
    0: 'Cuaca diprediksi kering sepanjang hari tanpa hujan. Aktivitas di luar ruangan aman dilakukan.',
    1: 'Berpotensi turun gerimis singkat hingga hujan ringan dalam 24 jam. Siapkan payung atau jas hujan sebelum bepergian.',
    2: 'Waspada hujan cukup deras. Pertimbangkan menunda perjalanan jauh dan pantau informasi resmi BMKG.',
}

FEATURE_META = {
    'curah_hujan': ('Curah Hujan Kemarin', 'mm'),
    'durasi_hujan': ('Lama Hujan Kemarin', 'jam'),
    'hujan_lag_1': ('Curah Hujan 2 Hari Lalu', 'mm'),
    'hujan_rata_3hari': ('Rata-rata Hujan 3 Hari Terakhir', 'mm'),
    'kelembapan': ('Kelembapan Udara', '%'),
    'suhu_maksimum': ('Suhu Tertinggi Kemarin', '°C'),
    'suhu_minimum': ('Suhu Terendah Kemarin', '°C'),
    'suhu_rata_rata': ('Suhu Rata-rata Kemarin', '°C'),
    'kecepatan_angin': ('Kecepatan Angin Maksimum', 'km/jam'),
    'tekanan_udara': ('Tekanan Udara', 'hPa'),
    'bulan': ('Bulan Berjalan', '1–12'),
}

DAY_NAMES = {
    0: 'Senin', 1: 'Selasa', 2: 'Rabu', 3: 'Kamis',
    4: 'Jumat', 5: 'Sabtu', 6: 'Minggu',
}

_model_bundle = None
_history_df = None
_model_info_cache = None


def load_model():
    global _model_bundle
    if _model_bundle is None:
        bundle = joblib.load(ROOT / 'models' / 'singkarain_model.pkl')
        if list(bundle['fitur']) != FEATURES:
            raise ValueError('Urutan atau daftar fitur pada model tidak sesuai.')
        _model_bundle = bundle
    return _model_bundle


def classify_rain(rain_mm) -> int:
    if pd.isna(rain_mm) or float(rain_mm) <= 0:
        return 0
    return 1 if float(rain_mm) < 20 else 2


def build_today_features(daily_df: pd.DataFrame) -> tuple[pd.DataFrame, pd.Timestamp]:
    today = pd.Timestamp(datetime.now(TZ).date())
    dates = pd.date_range(end=today - pd.Timedelta(days=1), periods=3)
    a = daily_df.set_index('time').reindex(dates)
    x = a.iloc[-1]
    row = [
        x.temperature_2m_max,
        x.temperature_2m_min,
        x.temperature_2m_mean,
        x.relative_humidity_2m_mean,
        x.wind_speed_10m_max,
        x.tekanan_udara,
        x.rain_sum,
        x.precipitation_hours,
        dates[-1].month,
        a.iloc[-2].rain_sum,
        a.rain_sum.mean(),
    ]
    f = pd.DataFrame([row], columns=FEATURES)
    if not np.isfinite(f.to_numpy(dtype=float)).all() or a.rain_sum.isna().any():
        raise ValueError('Data cuaca tiga hari terakhir belum lengkap.')
    return f, today


def predict_from_features(features_df: pd.DataFrame) -> dict:
    bundle = load_model()
    model = bundle['model']
    x = features_df[FEATURES]
    k = int(model.predict(x)[0])
    probs = model.predict_proba(x)[0]
    classes = list(map(int, model.classes_))
    conf_pct = round(float(probs[classes.index(k)]) * 100)
    return {
        'class_id': k,
        'label': LABELS[k],
        'confidence_pct': conf_pct,
        'advice': ADVICE[k],
        'probabilities': [
            {'class_id': c, 'label': LABELS[c], 'pct': round(float(probs[i]) * 100, 1)}
            for i, c in enumerate(classes)
        ],
    }


def format_model_inputs(features_df: pd.DataFrame) -> list[dict]:
    items = []
    for feat in FEATURES:
        label, unit = FEATURE_META[feat]
        val = features_df.loc[0, feat]
        items.append({
            'label': label,
            'value': int(val) if feat == 'bulan' else round(float(val), 2),
            'unit': unit,
        })
    return items


def build_next_4_days(daily_df: pd.DataFrame, today: pd.Timestamp) -> list[dict]:
    future = daily_df[daily_df['time'] > today].sort_values('time').head(4)
    cards = []
    for _, row in future.iterrows():
        dt = row['time']
        rain_val = 0.0 if pd.isna(row['rain_sum']) else round(float(row['rain_sum']), 1)
        cat = classify_rain(rain_val)
        cond, icon = weather_desc_and_icon(row.get('weather_code'))
        cards.append({
            'date_label': fmt_date_id(dt),
            'day_name': DAY_NAMES[dt.weekday()],
            'condition_text': cond,
            'icon_type': icon,
            'category_label': LABELS[cat],
            'class_id': cat,
            'rain_mm': rain_val,
            'temp_min': None if pd.isna(row['temperature_2m_min']) else round(float(row['temperature_2m_min']), 1),
            'temp_max': None if pd.isna(row['temperature_2m_max']) else round(float(row['temperature_2m_max']), 1),
        })
    return cards


def simulate_prediction(payload: dict, tekanan_udara: float = 1010.0, bulan: int | None = None) -> dict:
    suhu_max = float(payload['suhu_maksimum'])
    suhu_min = float(payload['suhu_minimum'])
    suhu_rata = round((suhu_max + suhu_min) / 2, 2)
    curah_hujan = float(payload['curah_hujan'])
    durasi = max(float(payload['durasi_hujan']), 1.0) if curah_hujan > 0 else float(payload['durasi_hujan'])
    month_val = int(bulan or datetime.now(TZ).month)

    df = pd.DataFrame(
        [[
            suhu_max,
            suhu_min,
            suhu_rata,
            float(payload['kelembapan']),
            float(payload['kecepatan_angin']),
            float(tekanan_udara),
            curah_hujan,
            durasi,
            month_val,
            float(payload['hujan_lag_1']),
            float(payload['hujan_rata_3hari']),
        ]],
        columns=FEATURES,
    )
    return predict_from_features(df)


def load_history() -> pd.DataFrame:
    global _history_df
    if _history_df is None:
        d = pd.read_csv(ROOT / 'open-meteo-0.88N108.96E5m.csv', skiprows=3)
        d.columns = [
            'tanggal', 'presipitasi', 'curah_hujan', 'durasi_hujan',
            'suhu_maksimum', 'suhu_minimum', 'suhu_rata_rata',
            'kelembapan', 'kecepatan_angin', 'tekanan_udara',
        ]
        d['tanggal'] = pd.to_datetime(d['tanggal'])
        d['tahun'] = d['tanggal'].dt.year
        d['bulan'] = d['tanggal'].dt.month
        d['kategori'] = np.select(
            [d['curah_hujan'] == 0, d['curah_hujan'] < 20],
            [LABELS[0], LABELS[1]],
            default=LABELS[2],
        )
        _history_df = d
    return _history_df


def query_history(year: int | None = None, month: int | None = None) -> tuple[dict, pd.DataFrame]:
    d = load_history()
    years = sorted(d['tahun'].unique().tolist())
    filtered = d
    if year is not None:
        filtered = filtered[filtered['tahun'] == year]
    if month is not None:
        filtered = filtered[filtered['bulan'] == month]

    total_days = len(filtered)
    if total_days == 0:
        summary = {
            'total_days': 0,
            'avg_rain_mm': 0.0,
            'max_rain_mm': 0.0,
            'rainy_pct': 0.0,
        }
    else:
        rainy_pct = float((filtered['curah_hujan'] > 0).mean() * 100)
        summary = {
            'total_days': int(total_days),
            'avg_rain_mm': round(float(filtered['curah_hujan'].mean()), 2),
            'max_rain_mm': round(float(filtered['curah_hujan'].max()), 1),
            'rainy_pct': round(rainy_pct, 1),
        }

    monthly_grp = filtered.groupby('bulan')['curah_hujan'].mean().reindex(range(1, 13), fill_value=0.0)
    monthly_trend = [{'month': int(m), 'avg_rain_mm': round(float(v), 2)} for m, v in monthly_grp.items()]

    yearly_grp = filtered.groupby('tahun')['curah_hujan'].sum()
    yearly_trend = [{'year': int(y), 'total_rain_mm': round(float(v), 1)} for y, v in yearly_grp.items()]

    cat_counts = filtered['kategori'].value_counts()
    category_counts = [
        {'label': LABELS[c], 'count': int(cat_counts.get(LABELS[c], 0))}
        for c in (0, 1, 2)
    ]

    return {
        'years': years,
        'summary': summary,
        'monthly_trend': monthly_trend,
        'yearly_trend': yearly_trend,
        'category_counts': category_counts,
    }, filtered


def get_model_info() -> dict:
    global _model_info_cache
    if _model_info_cache is not None:
        return _model_info_cache

    bundle = load_model()
    d = load_history().sort_values('tanggal').copy()
    d['hujan_lag_1'] = d['curah_hujan'].shift(1)
    d['hujan_rata_3hari'] = d['curah_hujan'].rolling(3).mean()
    d['target'] = np.select([d['curah_hujan'] == 0, d['curah_hujan'] < 20], [0, 1], default=2).astype(float)
    d['target'] = d['target'].shift(-1)
    d['tanggal_target'] = d['tanggal'].shift(-1)
    d = d.dropna(subset=FEATURES + ['target', 'tanggal_target'])

    test = d[d['tanggal_target'] >= pd.Timestamp('2023-01-01')]
    y = test['target'].astype(int)
    pred = bundle['model'].predict(test[FEATURES])
    bal_acc = round(float(balanced_accuracy_score(y, pred)) * 100, 1)
    report = classification_report(
        y, pred, labels=[0, 1, 2], target_names=[LABELS[0], LABELS[1], LABELS[2]], output_dict=True, zero_division=0
    )
    cm = confusion_matrix(y, pred, labels=[0, 1, 2]).tolist()

    importances = sorted(
        [
            {'label': FEATURE_META[f][0], 'pct': round(float(imp) * 100, 1)}
            for f, imp in zip(bundle['fitur'], bundle['model'].feature_importances_)
        ],
        key=lambda x: x['pct'],
        reverse=True,
    )[:5]

    _model_info_cache = {
        'accuracy_pct': round(float(bundle['accuracy']) * 100, 1) if bundle.get('accuracy') is not None else None,
        'f1_macro_pct': round(float(bundle['f1_macro']) * 100, 1) if bundle.get('f1_macro') is not None else None,
        'balanced_accuracy_pct': bal_acc,
        'test_samples': int(len(test)),
        'top_factors': importances,
        'confusion_matrix': {'labels': [LABELS[0], LABELS[1], LABELS[2]], 'matrix': cm},
        'report_accuracy_pct': round(float(report.get('accuracy', 0)) * 100, 1),
        'workflow_steps': [
            {
                'step': 1,
                'title': 'Kumpulkan Data 3 Hari Terakhir',
                'description': 'Sistem mengambil catatan suhu, kelembapan, angin, tekanan udara, dan curah hujan di Singkawang selama 3 hari terakhir.',
            },
            {
                'step': 2,
                'title': 'Analisis Pola oleh Random Forest',
                'description': 'Model AI yang belajar dari data historis 2015–2022 menilai peluang hujan hari ini beserta tingkat keyakinannya.',
            },
            {
                'step': 3,
                'title': 'Padukan dengan Prakiraan Resmi',
                'description': 'Prakiraan 4 hari ke depan dari Open-Meteo dan jadwal 3 jam dari BMKG melengkapi prediksi AI hari ini.',
            },
        ],
    }
    return _model_info_cache
