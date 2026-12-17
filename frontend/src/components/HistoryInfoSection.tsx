import { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Download } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { HistoryResponse, ModelInfoResponse } from '../types';
import { LiquidBox } from './LiquidBox';
import { SplitHeading } from './SplitHeading';

interface HistoryInfoSectionProps {
  history: HistoryResponse | null;
  historyLoading: boolean;
  modelInfo: ModelInfoResponse | null;
  onFilterChange: (year: number | null, month: number | null) => void;
}

const MONTH_NAMES = [
  '', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const MONTH_SHORT = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function HistoryInfoSection({ history, historyLoading, modelInfo, onFilterChange }: HistoryInfoSectionProps) {
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [chartTab, setChartTab] = useState<'monthly' | 'yearly'>('monthly');

  const handleFilter = (nextYear: string, nextMonth: string) => {
    setSelectedYear(nextYear);
    setSelectedMonth(nextMonth);
    onFilterChange(nextYear ? Number(nextYear) : null, nextMonth ? Number(nextMonth) : null);
  };

  const downloadParams = new URLSearchParams();
  if (selectedYear) downloadParams.set('year', selectedYear);
  if (selectedMonth) downloadParams.set('month', selectedMonth);
  const downloadHref = `/api/history/download${downloadParams.toString() ? `?${downloadParams}` : ''}`;

  const monthlyData = (history?.monthly_trend ?? []).map((m) => ({
    label: MONTH_SHORT[m.month],
    nilai: m.avg_rain_mm,
  }));

  const yearlyData = (history?.yearly_trend ?? []).map((y) => ({
    label: String(y.year),
    nilai: y.total_rain_mm,
  }));

  return (
    <section id="riwayat-info" className="scroll-mt-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="text-[var(--page-text)]">
          <h2 className="text-2xl font-extrabold tracking-tight flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-[var(--accent-primary)]" />
            <SplitHeading as="span" text="Riwayat Hujan Singkawang & Info Sistem" />
          </h2>
          <p className="text-sm text-[var(--page-text-muted)] mt-1">
            Catatan curah hujan harian periode 2015–2024 dan cara kerja model prediksi AI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter Tahun"
            value={selectedYear}
            onChange={(e) => handleFilter(e.target.value, selectedMonth)}
            className="neu-inset px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold outline-none"
          >
            <option value="">Semua Tahun (2015–2024)</option>
            {(history?.years ?? []).map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>

          <select
            aria-label="Filter Bulan"
            value={selectedMonth}
            onChange={(e) => handleFilter(selectedYear, e.target.value)}
            className="neu-inset px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold outline-none"
          >
            <option value="">Semua Bulan</option>
            {MONTH_NAMES.slice(1).map((name, idx) => (
              <option key={name} value={idx + 1}>{name}</option>
            ))}
          </select>

          <a
            href={downloadHref}
            download
            className="neu-btn px-4 py-2.5 text-xs sm:text-sm font-bold inline-flex items-center gap-2 text-[var(--accent-primary)]"
          >
            <Download className="w-4 h-4" />
            <span>Unduh CSV</span>
          </a>
        </div>
      </div>

      {/* Baris Ringkasan Statistik (Grid 3 Kolom: grid-cols-1 md:grid-cols-3) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="neu-card p-5"
        >
          <div className="text-xs font-semibold text-[var(--text-secondary)]">Total Hari Tercatat</div>
          {historyLoading ? (
            <div className="skeleton h-8 w-28 mt-2" />
          ) : (
            <div className="text-3xl font-extrabold mt-1">
              {history?.summary.total_days.toLocaleString('id-ID') ?? '-'} <span className="text-base font-semibold text-[var(--text-secondary)]">hari</span>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="neu-card p-5"
        >
          <div className="text-xs font-semibold text-[var(--text-secondary)]">Rata-rata Hujan Harian</div>
          {historyLoading ? (
            <div className="skeleton h-8 w-28 mt-2" />
          ) : (
            <div className="text-3xl font-extrabold mt-1">
              {history?.summary.avg_rain_mm ?? '-'} <span className="text-base font-semibold text-[var(--text-secondary)]">mm</span>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="neu-card p-5"
        >
          <div className="text-xs font-semibold text-[var(--text-secondary)]">Curah Hujan Tertinggi (2015–2024)</div>
          {historyLoading ? (
            <div className="skeleton h-8 w-28 mt-2" />
          ) : (
            <div className="text-3xl font-extrabold mt-1 text-[var(--accent-primary)]">
              {history?.summary.max_rain_mm ?? '-'} <span className="text-base font-semibold text-[var(--text-secondary)]">mm</span>
            </div>
          )}
        </motion.div>
      </div>

      {/* Baris Grafik & Info Akademik (Grid 12 Kolom: lg:col-span-8 + lg:col-span-4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kiri (lg:col-span-8): Recharts */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-8"
        >
          <LiquidBox contentClassName="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-lg font-extrabold">
                {chartTab === 'monthly' ? 'Rata-rata Curah Hujan Bulanan (mm)' : 'Total Curah Hujan Tahunan (mm)'}
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Visualisasi pola curah hujan Kota Singkawang berdasarkan filter terpilih
              </p>
            </div>

            <div className="neu-inset p-1 rounded-full flex gap-1">
              <button
                type="button"
                onClick={() => setChartTab('monthly')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition ${
                  chartTab === 'monthly' ? 'bg-[var(--accent-primary)] text-white' : 'text-[var(--text-secondary)]'
                }`}
              >
                Per Bulan
              </button>
              <button
                type="button"
                onClick={() => setChartTab('yearly')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition ${
                  chartTab === 'yearly' ? 'bg-[var(--accent-primary)] text-white' : 'text-[var(--text-secondary)]'
                }`}
              >
                Per Tahun
              </button>
            </div>
          </div>

          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartTab === 'monthly' ? monthlyData : yearlyData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                <XAxis dataKey="label" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-card)',
                    border: 'none',
                    borderRadius: '14px',
                    boxShadow: 'var(--neu-out-sm)',
                    color: 'var(--text-primary)',
                  }}
                />
                <Bar dataKey="nilai" name="Curah Hujan (mm)" fill="var(--accent-primary)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          </LiquidBox>
        </motion.div>

        {/* Kanan (lg:col-span-4): Cara Kerja 3 Langkah + Laci Evaluasi Akurasi Model */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4"
        >
          <LiquidBox contentClassName="p-6 space-y-5">
          <div>
            <h3 className="text-lg font-extrabold">Cara Kerja Sistem</h3>
            <p className="text-xs text-[var(--text-secondary)]">Ringkasan alur dalam 3 langkah sederhana</p>
          </div>

          <div className="space-y-3">
            {(modelInfo?.workflow_steps ?? []).map((step) => (
              <div key={step.step} className="neu-inset p-3.5 rounded-2xl flex items-start gap-3">
                <div className="neu-btn w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold text-[var(--accent-primary)] shrink-0 pointer-events-none">
                  {step.step}
                </div>
                <div>
                  <div className="text-xs font-extrabold">{step.title}</div>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>

          {modelInfo && (
            <div className="collapse collapse-arrow neu-inset rounded-2xl">
              <input type="checkbox" aria-label="Evaluasi Akurasi Model" />
              <div className="collapse-title text-xs font-extrabold py-3 min-h-0">
                Evaluasi Akurasi Model (Data Uji 2023–2024)
              </div>
              <div className="collapse-content space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div className="neu-card p-2.5 rounded-xl">
                    <div className="text-[11px] text-[var(--text-secondary)]">Accuracy</div>
                    <div className="text-base font-extrabold">{modelInfo.report_accuracy_pct}%</div>
                  </div>
                  <div className="neu-card p-2.5 rounded-xl">
                    <div className="text-[11px] text-[var(--text-secondary)]">Balanced Acc</div>
                    <div className="text-base font-extrabold">{modelInfo.balanced_accuracy_pct}%</div>
                  </div>
                </div>

                <div>
                  <div className="font-bold mb-2">5 Faktor Cuaca Paling Berpengaruh</div>
                  <div className="space-y-1.5">
                    {modelInfo.top_factors.map((f) => (
                      <div key={f.label}>
                        <div className="flex justify-between text-[11px] font-semibold">
                          <span>{f.label}</span>
                          <span>{f.pct}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden mt-0.5">
                          <div
                            className="h-full rounded-full bg-[var(--accent-primary)]"
                            style={{ width: `${Math.min(f.pct * 3, 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
          </LiquidBox>
        </motion.div>
      </div>
    </section>
  );
}
