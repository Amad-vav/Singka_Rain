import { motion } from 'framer-motion';
import { ChevronDown, Droplets, CloudRain, Wind } from 'lucide-react';
import type { AiPrediction, CurrentWeather } from '../types';
import { LiquidBox } from './LiquidBox';
import { WeatherIcon, rainBadgeClass } from './WeatherIcon';

interface GoogleWeatherHeroProps {
  current: CurrentWeather;
  aiToday: AiPrediction;
  updatedAt: string;
}

const VOLUME_NOTE: Record<number, string> = {
  0: 'Tidak Hujan (0 mm)',
  1: 'Hujan Ringan (0,1 – 19,9 mm)',
  2: 'Hujan Sedang hingga Lebat (≥ 20 mm)',
};

const BAR_COLOR: Record<number, string> = {
  0: 'bg-green-600',
  1: 'bg-yellow-400',
  2: 'bg-rose-500',
};

export function GoogleWeatherHero({ current, aiToday, updatedAt }: GoogleWeatherHeroProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Kartu Kiri (lg:col-span-5): Kondisi Langit Saat Ini */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="lg:col-span-5"
      >
        <LiquidBox className="h-full" contentClassName="p-6 sm:p-7 h-full flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            <span>Kondisi Langit Saat Ini</span>
            <span className="normal-case font-semibold">Open-Meteo</span>
          </div>

          <div className="flex items-center gap-5 my-6">
            <div className="neu-btn w-20 h-20 rounded-2xl flex items-center justify-center shrink-0 pointer-events-none">
              <WeatherIcon type={current.icon_type} className="w-11 h-11" />
            </div>
            <div>
              <div className="text-5xl font-extrabold tracking-tight leading-none">
                {current.temp ?? '--'}°C
              </div>
              <div className="text-lg font-semibold text-[var(--text-secondary)] mt-1.5">
                {current.condition_text}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-2">
          <div className="neu-inset p-3.5 rounded-2xl">
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] font-semibold">
              <Droplets className="w-3.5 h-3.5 text-sky-500" />
              <span>Kelembapan</span>
            </div>
            <div className="text-lg font-extrabold mt-1">{current.humidity ?? '--'}%</div>
          </div>

          <div className="neu-inset p-3.5 rounded-2xl">
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] font-semibold">
              <Wind className="w-3.5 h-3.5 text-teal-500" />
              <span>Angin</span>
            </div>
            <div className="text-lg font-extrabold mt-1">{current.wind_speed ?? '--'} <span className="text-xs font-semibold">km/jam</span></div>
          </div>

          <div className="neu-inset p-3.5 rounded-2xl">
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] font-semibold">
              <CloudRain className="w-3.5 h-3.5 text-blue-500" />
              <span>Hujan</span>
            </div>
            <div className="text-lg font-extrabold mt-1">{current.rain ?? 0} <span className="text-xs font-semibold">mm</span></div>
          </div>
        </div>
        </LiquidBox>
      </motion.div>

      {/* Kartu Kanan (lg:col-span-7): Prediksi Curah Hujan AI Hari Ini */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="lg:col-span-7"
      >
        <LiquidBox className="h-full" contentClassName="p-6 sm:p-7 h-full flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Prediksi Curah Hujan AI Hari Ini
            </span>
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              {updatedAt.split(',')[0]}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className={`badge badge-lg px-4 py-3.5 rounded-full font-bold text-sm ${rainBadgeClass(aiToday.class_id)}`}>
              {VOLUME_NOTE[aiToday.class_id] ?? aiToday.label}
            </span>
            <div className="text-right">
              <div className="text-2xl sm:text-3xl font-extrabold text-[var(--accent-primary)]">
                Tingkat Keyakinan: {aiToday.confidence_pct}%
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Dihitung dari pola cuaca 3 hari terakhir di Singkawang
              </p>
            </div>
          </div>

          <div className="neu-inset p-4 rounded-2xl my-4 text-sm leading-relaxed">
            {aiToday.advice}
          </div>

          <div className="space-y-2.5">
            {aiToday.probabilities.map((prob) => (
              <div key={prob.class_id}>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>{prob.label}</span>
                  <span>{prob.pct.toFixed(1)}%</span>
                </div>
                <div className="neu-inset h-3 rounded-full p-0.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${BAR_COLOR[prob.class_id] ?? 'bg-blue-500'}`}
                    style={{ width: `${prob.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Laci lipat DaisyUI collapse untuk 11 input model */}
        {aiToday.model_inputs && (
          <div className="collapse collapse-arrow neu-inset rounded-2xl mt-5">
            <input type="checkbox" aria-label="Lihat 11 parameter masukan model AI" />
            <div className="collapse-title text-xs sm:text-sm font-bold flex items-center gap-2 min-h-0 py-3">
              <ChevronDown className="w-4 h-4 text-[var(--accent-primary)] hidden" />
              <span>Lihat 11 data cuaca 3 hari terakhir yang dibaca sistem AI</span>
            </div>
            <div className="collapse-content">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                {aiToday.model_inputs.map((item) => (
                  <div key={item.label} className="neu-card px-3 py-2.5 rounded-xl">
                    <div className="text-[11px] text-[var(--text-secondary)] leading-tight">{item.label}</div>
                    <div className="text-sm font-extrabold mt-0.5">
                      {item.value} <span className="text-xs font-semibold text-[var(--text-secondary)]">{item.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        </LiquidBox>
      </motion.div>
    </div>
  );
}
