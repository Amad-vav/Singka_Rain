import type { ReactNode } from 'react';
import { GlassCard } from '@creativoma/liquid-glass';

interface LiquidBoxProps {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  refraction?: number;
  backdropBlur?: number;
}

export function LiquidBox({
  children,
  className = '',
  contentClassName = '',
  refraction = 0.4,
  backdropBlur = 16,
}: LiquidBoxProps) {
  return (
    <GlassCard
      backdropBlur={backdropBlur}
      refraction={refraction}
      displacementScale={0}
      tintColor="var(--glass-tint)"
      className={`liquid-glass-card rounded-[24px] ${className}`}
      contentClassName={contentClassName}
    >
      {children}
    </GlassCard>
  );
}
