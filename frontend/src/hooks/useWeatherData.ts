import { useCallback, useEffect, useState } from 'react';
import type { ForecastResponse, HistoryResponse, ModelInfoResponse } from '../types';

export function useWeatherData() {
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [history, setHistory] = useState<HistoryResponse | null>(null);
  const [historyLoading, setHistoryLoading] = useState<boolean>(true);
  const [modelInfo, setModelInfo] = useState<ModelInfoResponse | null>(null);

  const fetchForecast = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/forecast?refresh=${refresh}`);
      if (!res.ok) throw new Error('Gagal memuat data prakiraan cuaca.');
      const data: ForecastResponse = await res.json();
      setForecast(data);
    } catch {
      setError('Maaf, koneksi ke layanan cuaca sedang terganggu. Tekan Perbarui Data Cuaca untuk mencoba lagi.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const fetchHistory = useCallback(async (year?: number | null, month?: number | null) => {
    setHistoryLoading(true);
    try {
      const params = new URLSearchParams();
      if (year) params.set('year', String(year));
      if (month) params.set('month', String(month));
      const res = await fetch(`/api/history?${params}`);
      if (res.ok) {
        const data: HistoryResponse = await res.json();
        setHistory(data);
      }
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const fetchModelInfo = useCallback(async () => {
    try {
      const res = await fetch('/api/model-info');
      if (res.ok) {
        const data: ModelInfoResponse = await res.json();
        setModelInfo(data);
      }
    } catch {
      // ignore non-critical error
    }
  }, []);

  useEffect(() => {
    fetchForecast(false);
    fetchHistory();
    fetchModelInfo();
  }, [fetchForecast, fetchHistory, fetchModelInfo]);

  return {
    forecast,
    loading,
    refreshing,
    error,
    history,
    historyLoading,
    modelInfo,
    refreshForecast: () => fetchForecast(true),
    fetchHistory,
  };
}
