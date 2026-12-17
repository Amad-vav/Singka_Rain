import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { BeamsBackground } from './components/beams-background';
import { FloatingMenu } from './components/FloatingMenu';
import { GoogleWeatherHero } from './components/GoogleWeatherHero';
import { HistoryInfoSection } from './components/HistoryInfoSection';
import { HourlyTimeline } from './components/HourlyTimeline';
import { MultiDayForecast } from './components/MultiDayForecast';
import { ParallaxHero } from './components/ParallaxHero';
import { SimulatorSection } from './components/SimulatorSection';
import { useWeatherData } from './hooks/useWeatherData';

gsap.registerPlugin(ScrollTrigger);

function ForecastSkeleton() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="neu-card p-7 lg:col-span-5 space-y-5">
          <div className="skeleton h-4 w-40 rounded-full" />
          <div className="flex items-center gap-4">
            <div className="skeleton w-20 h-20 rounded-2xl" />
            <div className="space-y-2 flex-1">
              <div className="skeleton h-10 w-28 rounded-xl" />
              <div className="skeleton h-4 w-36 rounded-full" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="skeleton h-16 rounded-2xl" />
            <div className="skeleton h-16 rounded-2xl" />
            <div className="skeleton h-16 rounded-2xl" />
          </div>
        </div>

        <div className="neu-card p-7 lg:col-span-7 space-y-4">
          <div className="skeleton h-4 w-48 rounded-full" />
          <div className="skeleton h-8 w-52 rounded-full" />
          <div className="skeleton h-16 w-full rounded-2xl" />
          <div className="skeleton h-3 w-full rounded-full" />
          <div className="skeleton h-3 w-5/6 rounded-full" />
        </div>
      </div>

      <div className="neu-card p-6">
        <div className="skeleton h-5 w-48 mb-4 rounded-full" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="skeleton h-32 w-[108px] shrink-0 rounded-2xl" />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="neu-card p-5 space-y-3">
            <div className="skeleton h-5 w-28 rounded-full" />
            <div className="skeleton h-6 w-32 rounded-full" />
            <div className="skeleton h-10 w-full rounded-2xl" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function App() {
  const {
    forecast,
    loading,
    refreshing,
    error,
    history,
    historyLoading,
    modelInfo,
    refreshForecast,
    fetchHistory,
  } = useWeatherData();

  const [darkMode, setDarkMode] = useState<boolean>(() => localStorage.getItem('singkarain_theme') === 'dark');
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const theme = darkMode ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('singkarain_theme', theme);
  }, [darkMode]);

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!loading && forecast) {
      ScrollTrigger.refresh();
    }
  }, [loading, forecast]);

  const handleRefresh = () => {
    refreshForecast();
  };

  const handleJumpSection = (id: string) => {
    const target = id === 'hari-ini' ? 0 : `#${id}`;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.1 });
    } else if (id === 'hari-ini') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen relative">
      {/* Background BeamsBackground (beams-background.tsx) diam saat di-scroll */}
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        <BeamsBackground
          className="bg-neutral-950"
          intensity="strong"
          hueStart={190}
          hueRange={70}
          saturation={85}
          lightness={65}
        />
      </div>

      {/* Header */}
      <div id="hari-ini" className="relative z-20">
        <ParallaxHero
          updatedAt={forecast?.updated_at}
          current={forecast?.current}
          darkMode={darkMode}
          onRefresh={handleRefresh}
          refreshing={refreshing}
        />
      </div>

      <main className="relative z-20 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 space-y-12">
        {loading && !forecast ? (
          <ForecastSkeleton />
        ) : error && !forecast ? (
          <div className="neu-card p-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">{error}</p>
            <button
              type="button"
              onClick={handleRefresh}
              className="neu-btn px-4 py-2 text-xs font-bold cursor-pointer"
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          forecast && (
            <>
              <GoogleWeatherHero
                current={forecast.current}
                aiToday={forecast.ai_today}
                updatedAt={forecast.updated_at}
              />

              <HourlyTimeline slots={forecast.hourly_today} />

              <MultiDayForecast
                next4Days={forecast.next_4_days}
                bmkgByDay={forecast.bmkg_by_day}
                bmkgLocation={forecast.bmkg_location}
                bmkgError={forecast.bmkg_error}
              />
            </>
          )
        )}

        <SimulatorSection />

        <HistoryInfoSection
          history={history}
          historyLoading={historyLoading}
          modelInfo={modelInfo}
          onFilterChange={(year, month) => fetchHistory(year, month)}
        />
      </main>

      <footer className="relative z-20 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 text-center text-xs font-semibold text-slate-300/80">
        SingkaRain AI · Prakiraan Cuaca Kota Singkawang · Sumber data: Open-Meteo &amp; BMKG
      </footer>

      <FloatingMenu
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((d) => !d)}
        onRefresh={handleRefresh}
        refreshing={refreshing}
        onJumpSection={handleJumpSection}
      />
    </div>
  );
}

export default App;
