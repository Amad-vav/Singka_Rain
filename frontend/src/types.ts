export interface ProbabilityItem {
  class_id: number;
  label: string;
  pct: number;
}

export interface ModelInputItem {
  label: string;
  value: number;
  unit: string;
}

export interface AiPrediction {
  class_id: number;
  label: string;
  confidence_pct: number;
  advice: string;
  probabilities: ProbabilityItem[];
  model_inputs?: ModelInputItem[];
}

export interface CurrentWeather {
  temp: number | null;
  humidity: number | null;
  wind_speed: number | null;
  rain: number | null;
  condition_text: string;
  icon_type: string;
}

export interface HourlySlot {
  time_wib: string;
  hour: number;
  is_now: boolean;
  temp: number | null;
  humidity: number | null;
  precip_prob: number;
  rain: number;
  condition_text: string;
  icon_type: string;
}

export interface NextDayForecast {
  date_label: string;
  day_name: string;
  condition_text: string;
  icon_type: string;
  category_label: string;
  class_id: number;
  rain_mm: number;
  temp_min: number | null;
  temp_max: number | null;
}

export interface BmkgSlot {
  time_wib: string;
  condition_text: string;
  temp: number | string;
  humidity: number | string;
  wind_speed: number | string;
}

export interface BmkgDayGroup {
  key: string;
  label: string;
  items: BmkgSlot[];
}

export interface ForecastResponse {
  updated_at: string;
  current: CurrentWeather;
  ai_today: AiPrediction;
  hourly_today: HourlySlot[];
  next_4_days: NextDayForecast[];
  bmkg_location: string;
  bmkg_by_day: BmkgDayGroup[];
  bmkg_error: string | null;
}

export interface HistoryResponse {
  years: number[];
  summary: {
    total_days: number;
    avg_rain_mm: number;
    max_rain_mm: number;
    rainy_pct: number;
  };
  monthly_trend: { month: number; avg_rain_mm: number }[];
  yearly_trend: { year: number; total_rain_mm: number }[];
  category_counts: { label: string; count: number }[];
}

export interface ModelInfoResponse {
  accuracy_pct: number | null;
  f1_macro_pct: number | null;
  balanced_accuracy_pct: number;
  report_accuracy_pct: number;
  test_samples: number;
  top_factors: { label: string; pct: number }[];
  workflow_steps: { step: number; title: string; description: string }[];
}

export interface SimulatePayload {
  suhu_maksimum: number;
  suhu_minimum: number;
  kelembapan: number;
  kecepatan_angin: number;
  curah_hujan: number;
  durasi_hujan: number;
  hujan_lag_1: number;
  hujan_rata_3hari: number;
}
