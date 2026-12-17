from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend.ml_service import (
    build_next_4_days,
    build_today_features,
    format_model_inputs,
    get_model_info,
    load_history,
    load_model,
    predict_from_features,
    query_history,
    simulate_prediction,
)
from backend.weather_service import (
    extract_hourly_today,
    fmt_updated_wib,
    format_bmkg_schedule,
    get_bmkg,
    get_open_meteo,
    weather_desc_and_icon,
)

ROOT = Path(__file__).resolve().parent.parent


@asynccontextmanager
async def lifespan(_app: FastAPI):
    load_model()
    load_history()
    yield


app = FastAPI(title='SingkaRain AI API', lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_methods=['*'],
    allow_headers=['*'],
)


class SimulateRequest(BaseModel):
    suhu_maksimum: float = Field(..., ge=15.0, le=45.0)
    suhu_minimum: float = Field(..., ge=10.0, le=40.0)
    kelembapan: float = Field(..., ge=0.0, le=100.0)
    kecepatan_angin: float = Field(..., ge=0.0, le=150.0)
    curah_hujan: float = Field(..., ge=0.0, le=300.0)
    durasi_hujan: float = Field(..., ge=0.0, le=24.0)
    hujan_lag_1: float = Field(..., ge=0.0, le=300.0)
    hujan_rata_3hari: float = Field(..., ge=0.0, le=300.0)


@app.get('/api/forecast')
def api_forecast(refresh: bool = Query(default=False)):
    try:
        daily_df, hourly_df, current_raw, updated_at = get_open_meteo(refresh=refresh)
        features_df, today = build_today_features(daily_df)
        ai_today = predict_from_features(features_df)
        ai_today['model_inputs'] = format_model_inputs(features_df)
        hourly_today = extract_hourly_today(hourly_df, today)
        next_4_days = build_next_4_days(daily_df, today)
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=f'Data cuaca Open-Meteo sedang tidak tersedia: {exc}',
        ) from exc

    cond_text, icon_type = weather_desc_and_icon(current_raw.get('weather_code'))
    current = {
        'temp': current_raw.get('temperature_2m'),
        'humidity': current_raw.get('relative_humidity_2m'),
        'wind_speed': current_raw.get('wind_speed_10m'),
        'rain': current_raw.get('rain', 0.0),
        'condition_text': cond_text,
        'icon_type': icon_type,
    }

    bmkg_error = None
    bmkg_by_day = []
    bmkg_location = 'Kota Singkawang'
    try:
        bmkg_df, loc = get_bmkg(refresh=refresh)
        bmkg_by_day = format_bmkg_schedule(bmkg_df)
        parts = [str(loc.get(k, '')).strip() for k in ('desa', 'kecamatan', 'kotkab') if loc.get(k)]
        if parts:
            bmkg_location = ', '.join(parts)
    except Exception as exc:
        bmkg_error = f'Jadwal BMKG sedang tidak dapat diakses: {exc}'

    return {
        'updated_at': fmt_updated_wib(updated_at),
        'current': current,
        'ai_today': ai_today,
        'hourly_today': hourly_today,
        'next_4_days': next_4_days,
        'bmkg_location': bmkg_location,
        'bmkg_by_day': bmkg_by_day,
        'bmkg_error': bmkg_error,
    }


@app.post('/api/simulate')
def api_simulate(req: SimulateRequest):
    if req.suhu_maksimum < req.suhu_minimum:
        raise HTTPException(status_code=422, detail='Suhu maksimum harus lebih tinggi atau sama dengan suhu minimum.')

    tekanan = 1010.0
    bulan = None
    try:
        daily_df, _, _, _ = get_open_meteo(refresh=False)
        f, _ = build_today_features(daily_df)
        tekanan = float(f.loc[0, 'tekanan_udara'])
        bulan = int(f.loc[0, 'bulan'])
    except Exception:
        pass

    return simulate_prediction(req.model_dump(), tekanan_udara=tekanan, bulan=bulan)


@app.get('/api/history')
def api_history(year: int | None = Query(default=None), month: int | None = Query(default=None)):
    data, _ = query_history(year=year, month=month)
    return data


@app.get('/api/history/download')
def api_history_download(year: int | None = Query(default=None), month: int | None = Query(default=None)):
    _, filtered = query_history(year=year, month=month)
    csv_bytes = filtered.to_csv(index=False).encode('utf-8')
    return Response(
        content=csv_bytes,
        media_type='text/csv',
        headers={'Content-Disposition': 'attachment; filename="riwayat_hujan_singkawang.csv"'},
    )


@app.get('/api/model-info')
def api_model_info():
    return get_model_info()


dist_dir = ROOT / 'frontend' / 'dist'
if dist_dir.exists():
    app.mount('/', StaticFiles(directory=str(dist_dir), html=True), name='frontend')
