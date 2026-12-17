import { MapPin, RefreshCw } from 'lucide-react';
import type { CurrentWeather } from '../types';
import { LiquidBox } from './LiquidBox';
import { SplitHeading } from './SplitHeading';
import { WeatherIcon } from './WeatherIcon';

interface ParallaxHeroProps {
  updatedAt?: string;
  current?: CurrentWeather;
  darkMode: boolean;
  onRefresh: () => void;
  refreshing: boolean;
}

export function ParallaxHero({ updatedAt, current, onRefresh, refreshing }: ParallaxHeroProps) {
  return (
    <header className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-8">
      <LiquidBox contentClassName="px-6 py-6 sm:px-8 sm:py-7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="neu-inset inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold">
            <MapPin className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>SingkaRain AI · Kota Singkawang</span>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="neu-btn inline-flex items-center gap-2 px-4 py-2 text-xs font-bold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[var(--accent-primary)] ${refreshing ? 'animate-spin' : ''}`} />
            <span>{updatedAt ? `Diperbarui: ${updatedAt}` : 'Memuat data...'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <SplitHeading
              as="h1"
              text="Prakiraan Cuaca & Curah Hujan"
              className="text-2xl sm:text-4xl font-extrabold tracking-tight"
            />
            <p className="text-sm sm:text-base text-[var(--text-secondary)] mt-1.5">
              Pantauan kondisi langit terkini, linimasa per jam, dan prediksi curah hujan AI untuk Singkawang.
            </p>
          </div>

          {current && (
            <div className="neu-inset flex items-center gap-3.5 px-5 py-3 rounded-2xl">
              <WeatherIcon type={current.icon_type} className="w-9 h-9" />
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold leading-none">{current.temp ?? '--'}°C</div>
                <div className="text-xs font-semibold text-[var(--text-secondary)] mt-1">{current.condition_text}</div>
              </div>
            </div>
          )}
        </div>
      </LiquidBox>
    </header>
  );
}
