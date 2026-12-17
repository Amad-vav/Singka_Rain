import { useState } from 'react';
import { motion } from 'framer-motion';
import { CloudRain, Droplets, Thermometer, Wind } from 'lucide-react';
import type { BmkgDayGroup, NextDayForecast } from '../types';
import { LiquidBox } from './LiquidBox';
import { SplitHeading } from './SplitHeading';
import { WeatherIcon, rainBadgeClass } from './WeatherIcon';

interface MultiDayForecastProps {
  next4Days: NextDayForecast[];
  bmkgByDay: BmkgDayGroup[];
  bmkgLocation: string;
  bmkgError: string | null;
}

export function MultiDayForecast({ next4Days, bmkgByDay, bmkgLocation, bmkgError }: MultiDayForecastProps) {
  const [selectedDayKey, setSelectedDayKey] = useState<string>('today');
  const activeBmkg = bmkgByDay.find((d) => d.key === selectedDayKey) ?? bmkgByDay[0];

  return (
    <div className="space-y-8">
      {/* Baris Prakiraan 4 Hari ke Depan (Grid 4 Kolom Sejajar) */}
      <section>
        <div className="mb-4 text-[var(--page-text)]">
          <SplitHeading as="h2" text="Prakiraan 4 Hari ke Depan" className="text-xl font-extrabold tracking-tight" />
          <p className="text-xs sm:text-sm text-[var(--page-text-muted)]">
            Prakiraan cuaca numerik Open-Meteo sebagai pelengkap prediksi AI hari ini
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {next4Days.map((day, idx) => (
            <motion.div
              key={day.date_label}
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.45, delay: idx * 0.07, ease: [0.22, 1, 0.36, 1] }}
            >
              <LiquidBox className="h-full" contentClassName="p-5 h-full flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-base font-extrabold">{day.day_name}</div>
                  <div className="text-xs text-[var(--text-secondary)]">{day.date_label}</div>
                </div>
                <div className="neu-inset w-11 h-11 rounded-xl flex items-center justify-center shrink-0">
                  <WeatherIcon type={day.icon_type} className="w-6 h-6" />
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-[var(--text-secondary)] mb-1.5">{day.condition_text}</div>
                <span className={`badge px-3 py-2.5 rounded-full text-xs font-bold ${rainBadgeClass(day.class_id)}`}>
                  {day.category_label}
                </span>
              </div>

              <div className="neu-inset p-3.5 rounded-2xl flex items-center justify-between text-xs">
                <span className="flex items-center gap-1 font-bold">
                  <CloudRain className="w-3.5 h-3.5 text-blue-500" />
                  {day.rain_mm} mm
                </span>
                <span className="flex items-center gap-1 font-bold text-[var(--text-secondary)]">
                  <Thermometer className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  {day.temp_min ?? '-'}–{day.temp_max ?? '-'} °C
                </span>
              </div>
              </LiquidBox>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Baris Jadwal Cuaca per 3 Jam BMKG (Grid 4 Kolom Kartu Jam) */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <LiquidBox contentClassName="p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <SplitHeading as="h2" text="Jadwal Cuaca per 3 Jam dari BMKG" className="text-xl font-extrabold tracking-tight" />
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              {bmkgError ? 'Layanan BMKG sedang lambat atau tidak merespons.' : `Wilayah resmi: ${bmkgLocation}`}
            </p>
          </div>

          {bmkgByDay.length > 0 && (
            <div className="neu-inset p-1.5 rounded-full flex flex-wrap gap-1.5">
              {bmkgByDay.map((day) => (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => setSelectedDayKey(day.key)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer transition ${
                    (activeBmkg?.key ?? selectedDayKey) === day.key
                      ? 'bg-[var(--accent-primary)] text-white shadow'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {day.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {bmkgError ? (
          <div className="neu-inset p-4 rounded-2xl text-sm text-[var(--text-secondary)]">
            {bmkgError}
          </div>
        ) : !activeBmkg || activeBmkg.items.length === 0 ? (
          <div className="neu-inset p-4 rounded-2xl text-sm text-[var(--text-secondary)]">
            Seluruh jadwal prakiraan 3 jam untuk hari ini sudah lewat. Silakan pilih tab Besok atau Lusa.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {activeBmkg.items.map((slot) => (
              <div key={slot.time_wib} className="neu-inset p-4 rounded-2xl flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-[var(--accent-primary)]">{slot.time_wib}</span>
                  <span className="text-base font-extrabold">{slot.temp}°C</span>
                </div>
                <div className="text-xs font-semibold leading-snug">{slot.condition_text}</div>
                <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)] pt-1 border-t border-black/5 dark:border-white/5">
                  <span className="flex items-center gap-1"><Droplets className="w-3 h-3" /> {slot.humidity}%</span>
                  <span className="flex items-center gap-1"><Wind className="w-3 h-3" /> {slot.wind_speed} km/j</span>
                </div>
              </div>
            ))}
          </div>
        )}
        </LiquidBox>
      </motion.section>
    </div>
  );
}
