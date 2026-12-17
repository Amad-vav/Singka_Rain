import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, BarChart3, Menu, Moon, RefreshCw, SlidersHorizontal, Sun, X } from 'lucide-react';
import { useScrollSpy } from '../hooks/useScrollSpy';

interface FloatingMenuProps {
  darkMode: boolean;
  onToggleTheme: () => void;
  onRefresh: () => void;
  refreshing: boolean;
  onJumpSection?: (id: string) => void;
}

const SECTIONS = ['hari-ini', 'simulasi', 'riwayat-info'];

export function FloatingMenu({
  darkMode,
  onToggleTheme,
  onRefresh,
  refreshing,
  onJumpSection,
}: FloatingMenuProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const activeSection = useScrollSpy(SECTIONS, 200);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleScroll = () => setOpen(false);

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [open]);

  const jumpTo = (id: string) => {
    setOpen(false);
    if (onJumpSection) {
      onJumpSection(id);
      return;
    }
    if (id === 'hari-ini') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div ref={wrapRef} className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="neu-card w-72 p-4 space-y-3"
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] px-1">
              Navigasi Cepat
            </div>

            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => jumpTo('hari-ini')}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2.5 cursor-pointer transition ${
                  activeSection === 'hari-ini'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'neu-inset hover:text-[var(--accent-primary)]'
                }`}
              >
                <ArrowUp className="w-4 h-4" />
                <span>Cuaca Hari Ini &amp; Prakiraan</span>
              </button>

              <button
                type="button"
                onClick={() => jumpTo('simulasi')}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2.5 cursor-pointer transition ${
                  activeSection === 'simulasi'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'neu-inset hover:text-[var(--accent-primary)]'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Simulasi Skenario Cuaca</span>
              </button>

              <button
                type="button"
                onClick={() => jumpTo('riwayat-info')}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2.5 cursor-pointer transition ${
                  activeSection === 'riwayat-info'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'neu-inset hover:text-[var(--accent-primary)]'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Riwayat Hujan &amp; Info Sistem</span>
              </button>
            </div>

            <div className="border-t border-black/10 dark:border-white/10 pt-3 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] px-1">
                Kontrol Cepat
              </div>

              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onRefresh();
                }}
                className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between neu-btn cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                  Perbarui Data Cuaca
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between neu-btn cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
                  Tema Tampilan
                </span>
                <span className="text-[11px] text-[var(--accent-primary)]">{darkMode ? 'Gelap' : 'Terang'}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Tutup Menu Cepat' : 'Buka Menu Cepat'}
        className="neu-btn w-[54px] h-[54px] rounded-full flex items-center justify-center cursor-pointer text-[var(--accent-primary)]"
      >
        {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>
    </div>
  );
}
