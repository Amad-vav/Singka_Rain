import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { SlidersHorizontal } from 'lucide-react';
import type { AiPrediction, SimulatePayload } from '../types';
import { LiquidBox } from './LiquidBox';
import { SplitHeading } from './SplitHeading';
import { rainBadgeClass } from './WeatherIcon';

interface SimValues {
  curah_hujan: number;
  durasi_hujan: number;
  hujan_lag_1: number;
  suhu_maksimum: number;
  suhu_minimum: number;
  kelembapan: number;
  kecepatan_angin: number;
}

const PRESETS: Record<'dry' | 'cloudy' | 'rainy', SimValues> = {
  dry: {
    curah_hujan: 0,
    durasi_hujan: 0,
    hujan_lag_1: 0,
    suhu_maksimum: 33,
    suhu_minimum: 24,
    kelembapan: 68,
    kecepatan_angin: 12,
  },
  cloudy: {
    curah_hujan: 4,
    durasi_hujan: 2,
    hujan_lag_1: 3.5,
    suhu_maksimum: 30,
    suhu_minimum: 23,
    kelembapan: 87,
    kecepatan_angin: 15,
  },
  rainy: {
    curah_hujan: 80,
    durasi_hujan: 15,
    hujan_lag_1: 55,
    suhu_maksimum: 27.5,
    suhu_minimum: 23,
    kelembapan: 93,
    kecepatan_angin: 28,
  },
};

const BAR_COLOR: Record<number, string> = {
  0: 'bg-emerald-500',
  1: 'bg-amber-500',
  2: 'bg-rose-500',
};

export function SimulatorSection() {
  const [vals, setVals] = useState<SimValues>(PRESETS.cloudy);
  const [result, setResult] = useState<AiPrediction | null>(null);
  const [loading, setLoading] = useState(false);

  const runSimulation = useCallback(async (v: SimValues) => {
    setLoading(true);
    try {
      const avg3 = Number(((v.curah_hujan + v.hujan_lag_1 + v.hujan_lag_1) / 3).toFixed(2));
      const payload: SimulatePayload = {
        suhu_maksimum: v.suhu_maksimum,
        suhu_minimum: v.suhu_minimum,
        kelembapan: v.kelembapan,
        kecepatan_angin: v.kecepatan_angin,
        curah_hujan: v.curah_hujan,
        durasi_hujan: v.durasi_hujan,
        hujan_lag_1: v.hujan_lag_1,
        hujan_rata_3hari: avg3,
      };
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data: AiPrediction = await res.json();
        setResult(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      runSimulation(vals);
    }, 120);
    return () => clearTimeout(timer);
  }, [vals, runSimulation]);

  const updateField = (field: keyof SimValues, rawVal: number) => {
    setVals((prev) => {
      const next = { ...prev, [field]: rawVal };
      if (field === 'suhu_maksimum' && next.suhu_maksimum < next.suhu_minimum + 1) {
        next.suhu_minimum = Math.max(18, next.suhu_maksimum - 1);
      }
      if (field === 'suhu_minimum' && next.suhu_minimum > next.suhu_maksimum - 1) {
        next.suhu_maksimum = Math.min(40, next.suhu_minimum + 1);
      }
      if (field === 'curah_hujan' && next.curah_hujan > 0 && next.durasi_hujan < 1) {
        next.durasi_hujan = 1;
      }
      if (field === 'durasi_hujan' && next.curah_hujan > 0 && next.durasi_hujan < 1) {
        next.durasi_hujan = 1;
      }
      return next;
    });
  };

  return (
    <section id="simulasi" className="scroll-mt-8">
      <div className="mb-5 text-[var(--page-text)]">
        <h2 className="text-2xl font-extrabold tracking-tight flex items-center gap-2.5">
          <SlidersHorizontal className="w-6 h-6 text-[var(--accent-primary)]" />
          <SplitHeading as="span" text="Simulasi Skenario Cuaca" />
        </h2>
        <p className="text-sm text-[var(--page-text-muted)] mt-1">
          Uji respons kecerdasan buatan dengan skenario cuaca buatan tanpa mengubah prakiraan utama.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kolom Kiri (lg:col-span-7): 3 Preset + 6 Slider dalam sub-grid 2 kolom */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          <LiquidBox contentClassName="p-6 sm:p-7 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setVals(PRESETS.dry)}
              className="neu-btn px-4 py-3 text-xs sm:text-sm font-bold cursor-pointer"
            >
              ☀️ Cuaca Kering &amp; Cerah
            </button>
            <button
              type="button"
              onClick={() => setVals(PRESETS.cloudy)}
              className="neu-btn px-4 py-3 text-xs sm:text-sm font-bold cursor-pointer"
            >
              ⛅ Mendung &amp; Lembap
            </button>
            <button
              type="button"
              onClick={() => setVals(PRESETS.rainy)}
              className="neu-btn px-4 py-3 text-xs sm:text-sm font-bold cursor-pointer"
            >
              ⛈️ Setelah Hujan Deras
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="block">
              <div className="flex justify-between text-xs sm:text-sm font-semibold mb-2">
                <span>Curah Hujan Kemarin</span>
                <strong className="text-[var(--accent-primary)]">{vals.curah_hujan} mm</strong>
              </div>
              <input
                type="range"
                min={0}
                max={150}
                step={0.5}
                value={vals.curah_hujan}
                onChange={(e) => updateField('curah_hujan', parseFloat(e.target.value))}
                className="neu-range"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-xs sm:text-sm font-semibold mb-2">
                <span>Lama Hujan Kemarin</span>
                <strong className="text-[var(--accent-primary)]">{vals.durasi_hujan} jam</strong>
              </div>
              <input
                type="range"
                min={0}
                max={24}
                step={0.5}
                value={vals.durasi_hujan}
                onChange={(e) => updateField('durasi_hujan', parseFloat(e.target.value))}
                className="neu-range"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-xs sm:text-sm font-semibold mb-2">
                <span>Hujan 2 Hari Lalu</span>
                <strong className="text-[var(--accent-primary)]">{vals.hujan_lag_1} mm</strong>
              </div>
              <input
                type="range"
                min={0}
                max={150}
                step={0.5}
                value={vals.hujan_lag_1}
                onChange={(e) => updateField('hujan_lag_1', parseFloat(e.target.value))}
                className="neu-range"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-xs sm:text-sm font-semibold mb-2">
                <span>Suhu Tertinggi</span>
                <strong className="text-[var(--accent-primary)]">{vals.suhu_maksimum} °C</strong>
              </div>
              <input
                type="range"
                min={20}
                max={40}
                step={0.5}
                value={vals.suhu_maksimum}
                onChange={(e) => updateField('suhu_maksimum', parseFloat(e.target.value))}
                className="neu-range"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-xs sm:text-sm font-semibold mb-2">
                <span>Suhu Terendah</span>
                <strong className="text-[var(--accent-primary)]">{vals.suhu_minimum} °C</strong>
              </div>
              <input
                type="range"
                min={18}
                max={35}
                step={0.5}
                value={vals.suhu_minimum}
                onChange={(e) => updateField('suhu_minimum', parseFloat(e.target.value))}
                className="neu-range"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-xs sm:text-sm font-semibold mb-2">
                <span>Kelembapan Udara</span>
                <strong className="text-[var(--accent-primary)]">{vals.kelembapan} %</strong>
              </div>
              <input
                type="range"
                min={40}
                max={100}
                step={1}
                value={vals.kelembapan}
                onChange={(e) => updateField('kelembapan', parseFloat(e.target.value))}
                className="neu-range"
              />
            </label>
          </div>

          <p className="text-xs text-[var(--text-secondary)]">
            Suhu rata-rata, rata-rata hujan 3 hari, tekanan udara, dan bulan berjalan dihitung otomatis oleh sistem.
          </p>
          </LiquidBox>
        </motion.div>

        {/* Kolom Kanan (lg:col-span-5): Hasil Prediksi Simulasi AI */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <LiquidBox contentClassName="p-6 sm:p-7">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Hasil Prediksi Simulasi AI
            </span>
            <span className="badge badge-sm bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25 font-bold">
              {loading ? 'Menghitung...' : 'Mode Simulasi'}
            </span>
          </div>

          {result ? (
            <>
              <span className={`badge badge-lg px-4 py-3.5 rounded-full font-bold text-sm ${rainBadgeClass(result.class_id)}`}>
                {result.label}
              </span>

              <div className="text-2xl font-extrabold text-[var(--accent-primary)] mt-4">
                Tingkat Keyakinan: {result.confidence_pct}%
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Dihitung berdasarkan parameter simulasi di sebelah kiri.
              </p>

              <div className="neu-inset p-4 rounded-2xl my-4 text-sm leading-relaxed">
                {result.advice}
              </div>

              <div className="space-y-2.5">
                {result.probabilities.map((p) => (
                  <div key={p.class_id}>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span>{p.label}</span>
                      <span>{p.pct.toFixed(1)}%</span>
                    </div>
                    <div className="neu-inset h-3 rounded-full p-0.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${BAR_COLOR[p.class_id] ?? 'bg-blue-500'}`}
                        style={{ width: `${p.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="skeleton h-8 w-44 rounded-full" />
              <div className="skeleton h-16 w-full rounded-2xl" />
            </div>
          )}
          </LiquidBox>
        </motion.div>
      </div>
    </section>
  );
}
