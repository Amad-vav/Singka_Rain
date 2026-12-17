from datetime import datetime, timedelta
from unittest.mock import patch
import pandas as pd

from backend.main import SimulateRequest, api_forecast, api_history, api_history_download, api_model_info, api_simulate
from backend.ml_service import classify_rain
from backend.weather_service import TZ, format_bmkg_schedule


def test_classify_rain_and_bmkg_tz():
    assert classify_rain(0) == 0
    assert classify_rain(5.5) == 1
    assert classify_rain(20.0) == 2

    now = pd.Timestamp(datetime.now(TZ).replace(tzinfo=None))
    df = pd.DataFrame({
        'local_datetime': [now + timedelta(hours=3), now + timedelta(days=1, hours=3)],
        'weather_desc': ['Cerah', 'Hujan Ringan'],
        't': [29, 27],
        'hu': [80, 88],
        'ws': [10, 14],
    })
    schedule = format_bmkg_schedule(df)
    assert len(schedule) == 3
    assert len(schedule[0]['items']) == 1


def test_api_handlers():
    today = pd.Timestamp(datetime.now(TZ).date())
    dates = pd.date_range(today - timedelta(days=3), today + timedelta(days=4), freq='D')
    fake_daily = pd.DataFrame({
        'time': dates,
        'temperature_2m_max': [31.0] * 8,
        'temperature_2m_min': [24.0] * 8,
        'temperature_2m_mean': [27.5] * 8,
        'wind_speed_10m_max': [14.0] * 8,
        'rain_sum': [2.0, 0.0, 5.0, 1.0, 0.0, 12.0, 25.0, 3.0],
        'precipitation_hours': [2.0] * 8,
        'weather_code': [61, 2, 61, 3, 0, 61, 95, 53],
        'relative_humidity_2m_mean': [85.0] * 8,
        'tekanan_udara': [1010.0] * 8,
    })
    hourly_times = pd.date_range(today, periods=24, freq='h')
    fake_hourly = pd.DataFrame({
        'time': hourly_times,
        'temperature_2m': [27.0] * 24,
        'relative_humidity_2m': [84.0] * 24,
        'surface_pressure': [1010.0] * 24,
        'precipitation_probability': [40] * 24,
        'rain': [0.2] * 24,
        'weather_code': [2] * 24,
    })
    fake_current = {'temperature_2m': 28.4, 'relative_humidity_2m': 82, 'wind_speed_10m': 11.5, 'rain': 0.0, 'weather_code': 2}
    now_naive = pd.Timestamp(datetime.now(TZ).replace(tzinfo=None))
    fake_bmkg = pd.DataFrame({
        'local_datetime': [now_naive + timedelta(hours=3)],
        'weather_desc': ['Berawan'],
        't': [28],
        'hu': [84],
        'ws': [12],
    })

    with patch('backend.main.get_open_meteo', return_value=(fake_daily, fake_hourly, fake_current, datetime.now(TZ))), \
         patch('backend.main.get_bmkg', return_value=(fake_bmkg, {'kotkab': 'Kota Singkawang'})):
        body = api_forecast(refresh=False)
        assert len(body['next_4_days']) == 4
        assert len(body['hourly_today']) == 24
        assert len(body['ai_today']['model_inputs']) == 11
        assert body['current']['temp'] == 28.4
        assert len(body['bmkg_by_day']) == 3

        sim = api_simulate(SimulateRequest(
            suhu_maksimum=33.0, suhu_minimum=24.0, kelembapan=68.0,
            kecepatan_angin=12.0, curah_hujan=0.0, durasi_hujan=0.0,
            hujan_lag_1=0.0, hujan_rata_3hari=0.0,
        ))
        assert 'class_id' in sim and len(sim['probabilities']) == 3

    hist = api_history(year=2024, month=None)
    assert hist['summary']['total_days'] > 0
    assert 'rainy_pct' in hist['summary']
    dl = api_history_download(year=2024, month=None)
    assert dl.media_type == 'text/csv'
    info = api_model_info()
    assert len(info['top_factors']) == 5
    assert len(info['workflow_steps']) == 3


if __name__ == '__main__':
    test_classify_rain_and_bmkg_tz()
    test_api_handlers()
    print('ALL_TESTS_PASSED')
