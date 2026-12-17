from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
import pandas as pd
import requests
from cachetools import TTLCache
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

TZ = ZoneInfo('Asia/Pontianak')
LAT, LON = 0.87873465, 108.96226
BMKG_ADM4 = '61.72.02.1001'

DAILY_PARAMS = 'temperature_2m_max,temperature_2m_min,temperature_2m_mean,wind_speed_10m_max,rain_sum,precipitation_hours,weather_code'
HOURLY_PARAMS = 'temperature_2m,relative_humidity_2m,surface_pressure,precipitation_probability,rain,weather_code'
CURRENT_PARAMS = 'temperature_2m,relative_humidity_2m,wind_speed_10m,rain,weather_code'

MONTH_SHORT = {
    1: 'Jan', 2: 'Feb', 3: 'Mar', 4: 'Apr', 5: 'Mei', 6: 'Jun',
    7: 'Jul', 8: 'Agu', 9: 'Sep', 10: 'Okt', 11: 'Nov', 12: 'Des',
}

_cache: TTLCache = TTLCache(maxsize=8, ttl=900)

_session = requests.Session()
_session.mount(
    'https://',
    HTTPAdapter(max_retries=Retry(total=3, backoff_factor=0.4, status_forcelist=[429, 500, 502, 503, 504])),
)


def fmt_date_id(dt, with_year: bool = True) -> str:
    m = MONTH_SHORT[dt.month]
    return f'{dt.day} {m} {dt.year}' if with_year else f'{dt.day} {m}'


def fmt_updated_wib(dt: datetime) -> str:
    return f'{dt.day} {MONTH_SHORT[dt.month]} {dt.year}, {dt:%H:%M} WIB'


def weather_desc_and_icon(code) -> tuple[str, str]:
    if pd.isna(code):
        return 'Tidak tersedia', 'partly'
    c = int(code)
    if c == 0:
        return 'Cerah', 'sun'
    if c in (1, 2):
        return 'Cerah Berawan', 'partly'
    if c == 3:
        return 'Mendung', 'cloud'
    if c in (45, 48):
        return 'Berkabut', 'fog'
    if c in (51, 53, 55, 56, 57):
        return 'Gerimis', 'drizzle'
    if c in (61, 63, 65, 66, 67, 80, 81, 82):
        return 'Hujan', 'rain'
    if c >= 95:
        return 'Hujan Petir', 'storm'
    return 'Berawan', 'partly'


def _get_cached(key: str, refresh: bool, loader):
    if not refresh and key in _cache:
        return _cache[key]
    val = loader()
    _cache[key] = val
    return val


def get_open_meteo(refresh: bool = False):
    def _fetch():
        r = _session.get(
            'https://api.open-meteo.com/v1/forecast',
            params={
                'latitude': LAT,
                'longitude': LON,
                'daily': DAILY_PARAMS,
                'hourly': HOURLY_PARAMS,
                'current': CURRENT_PARAMS,
                'past_days': 3,
                'forecast_days': 5,
                'timezone': 'Asia/Pontianak',
                'wind_speed_unit': 'kmh',
            },
            timeout=20,
        )
        r.raise_for_status()
        j = r.json()
        d = pd.DataFrame(j['daily'])
        h = pd.DataFrame(j['hourly'])
        d['time'] = pd.to_datetime(d['time'])
        h['time'] = pd.to_datetime(h['time'])
        d['relative_humidity_2m_mean'] = d['time'].map(
            h.groupby(h['time'].dt.normalize())['relative_humidity_2m'].mean()
        )
        d['tekanan_udara'] = d['time'].map(
            h.groupby(h['time'].dt.normalize())['surface_pressure'].mean()
        )
        return d, h, j.get('current', {}), datetime.now(TZ)

    return _get_cached('open_meteo', refresh, _fetch)


def extract_hourly_today(hourly_df: pd.DataFrame, today: pd.Timestamp) -> list[dict]:
    now_hour = datetime.now(TZ).hour
    today_date = today.date()
    day_rows = hourly_df[hourly_df['time'].dt.date == today_date].sort_values('time').head(24)
    items = []
    for _, row in day_rows.iterrows():
        t = row['time']
        cond, icon = weather_desc_and_icon(row.get('weather_code'))
        items.append({
            'time_wib': t.strftime('%H:%M'),
            'hour': int(t.hour),
            'is_now': int(t.hour) == now_hour,
            'temp': None if pd.isna(row.get('temperature_2m')) else round(float(row['temperature_2m']), 1),
            'humidity': None if pd.isna(row.get('relative_humidity_2m')) else int(round(float(row['relative_humidity_2m']))),
            'precip_prob': 0 if pd.isna(row.get('precipitation_probability')) else int(round(float(row['precipitation_probability']))),
            'rain': 0.0 if pd.isna(row.get('rain')) else round(float(row['rain']), 1),
            'condition_text': cond,
            'icon_type': icon,
        })
    return items


def get_bmkg(refresh: bool = False):
    def _fetch():
        r = _session.get(
            'https://api.bmkg.go.id/publik/prakiraan-cuaca',
            params={'adm4': BMKG_ADM4},
            timeout=20,
        )
        r.raise_for_status()
        j = r.json()
        rows = [x for item in j.get('data', []) for group in item.get('cuaca', []) for x in group]
        if not rows:
            raise ValueError('Data prakiraan BMKG kosong.')
        d = pd.DataFrame(rows)
        dt = pd.to_datetime(d['local_datetime'], errors='coerce')
        if not pd.api.types.is_datetime64_any_dtype(dt):
            dt = pd.to_datetime(d['local_datetime'], errors='coerce', utc=True)
        d['local_datetime'] = dt
        d = d.dropna(subset=['local_datetime'])
        if d['local_datetime'].dt.tz is not None:
            d['local_datetime'] = d['local_datetime'].dt.tz_convert(TZ).dt.tz_localize(None)
        return d.sort_values('local_datetime'), j.get('lokasi', {})

    return _get_cached('bmkg', refresh, _fetch)


def format_bmkg_schedule(bmkg_df: pd.DataFrame) -> list[dict]:
    now_naive = pd.Timestamp(datetime.now(TZ).replace(tzinfo=None))
    today_date = now_naive.date()
    future = bmkg_df[bmkg_df['local_datetime'] >= now_naive]
    days = [
        ('today', 'Hari Ini', today_date),
        ('tomorrow', 'Besok', today_date + timedelta(days=1)),
        ('day_after', 'Lusa', today_date + timedelta(days=2)),
    ]
    result = []
    for key, label, dt in days:
        day_rows = future[future['local_datetime'].dt.date == dt]
        items = [
            {
                'time_wib': row['local_datetime'].strftime('%H:%M WIB'),
                'condition_text': str(row.get('weather_desc', '-')),
                'temp': row.get('t', '-'),
                'humidity': row.get('hu', '-'),
                'wind_speed': row.get('ws', '-'),
            }
            for _, row in day_rows.iterrows()
        ]
        result.append({
            'key': key,
            'label': f'{label} ({fmt_date_id(dt, with_year=False)})',
            'items': items,
        })
    return result
