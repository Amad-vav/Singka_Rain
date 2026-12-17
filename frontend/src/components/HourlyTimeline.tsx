import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Droplets } from 'lucide-react';
import type { HourlySlot } from '../types';
import { LiquidBox } from './LiquidBox';
import { SplitHeading } from './SplitHeading';
import { WeatherIcon } from './WeatherIcon';

interface HourlyTimelineProps {
  slots: HourlySlot[];
}

export function HourlyTimeline({ slots }: HourlyTimelineProps) {
  const nowCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    nowCardRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [slots]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <LiquidBox contentClassName="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <SplitHeading as="h2" text="Prakiraan Per Jam Hari Ini" className="text-lg font-extrabold tracking-tight" />
          <p className="text-xs text-[var(--text-secondary)]">Linimasa cuaca 24 jam (00:00 – 23:00 WIB) dari Open-Meteo</p>
        </div>
      </div>

      <div className="timeline-scroll flex gap-3.5 overflow-x-auto pb-2 snap-x">
        {slots.map((slot) => (
          <div
            key={slot.time_wib}
            ref={slot.is_now ? nowCardRef : undefined}
            className={`snap-center shrink-0 w-[108px] rounded-2xl p-3.5 flex flex-col items-center justify-between gap-2 transition ${
              slot.is_now
                ? 'neu-inset ring-2 ring-[var(--accent-primary)]'
                : 'neu-btn pointer-events-none'
            }`}
          >
            <div className="text-xs font-bold flex items-center gap-1">
              <span>{slot.time_wib}</span>
              {slot.is_now && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-[var(--accent-primary)] text-white">
                  Kini
                </span>
              )}
            </div>

            <WeatherIcon type={slot.icon_type} className="w-7 h-7" />

            <div className="text-lg font-extrabold">{slot.temp ?? '--'}°C</div>

            <div className="flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-400">
              <Droplets className="w-3 h-3" />
              <span>{slot.precip_prob}%</span>
            </div>
          </div>
        ))}
      </div>
      </LiquidBox>
    </motion.section>
  );
}
