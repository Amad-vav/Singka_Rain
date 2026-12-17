import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSun, Sun } from 'lucide-react';

interface WeatherIconProps {
  type: string;
  className?: string;
}

export function WeatherIcon({ type, className = 'w-7 h-7' }: WeatherIconProps) {
  switch (type) {
    case 'sun':
      return <Sun className={`${className} text-amber-500`} />;
    case 'partly':
      return <CloudSun className={`${className} text-amber-400`} />;
    case 'cloud':
      return <Cloud className={`${className} text-slate-400`} />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-400`} />;
    case 'drizzle':
      return <CloudDrizzle className={`${className} text-sky-500`} />;
    case 'rain':
      return <CloudRain className={`${className} text-blue-500`} />;
    case 'storm':
      return <CloudLightning className={`${className} text-indigo-500`} />;
    default:
      return <CloudSun className={`${className} text-amber-400`} />;
  }
}

export function rainBadgeClass(classId: number): string {
  if (classId === 0) return 'rain-badge-0';
  if (classId === 1) return 'rain-badge-1';
  return 'rain-badge-2';
}
