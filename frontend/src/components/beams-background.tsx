import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

interface BeamColorStop {
  hue: number;
  saturation?: number;
  lightness?: number;
}

interface AnimatedGradientBackgroundProps {
  className?: string;
  children?: React.ReactNode;
  intensity?: "subtle" | "medium" | "strong";
  /** Daftar warna sinar (HSL) untuk kombinasi beberapa warna seperti krem + biru. */
  palette?: BeamColorStop[];
  /** Nilai awal Hue HSL (0-360) jika palette tidak diisi. */
  hueStart?: number;
  /** Rentang variasi Hue HSL. Default 60. */
  hueRange?: number;
  /** Saturasi warna sinar (%). Default 70. */
  saturation?: number;
  /** Kecerahan warna sinar (%). Default 60. */
  lightness?: number;
}

interface Beam {
  x: number;
  y: number;
  width: number;
  length: number;
  angle: number;
  speed: number;
  opacity: number;
  hue: number;
  sat: number;
  light: number;
  pulse: number;
  pulseSpeed: number;
}

function pickBeamColor(
  index: number,
  totalBeams: number,
  palette: BeamColorStop[] | undefined,
  hueStart: number,
  hueRange: number,
  saturation: number,
  lightness: number
) {
  if (palette && palette.length > 0) {
    const stop = palette[index % palette.length];
    return {
      hue: stop.hue + (Math.random() - 0.5) * 10,
      sat: stop.saturation ?? saturation,
      light: stop.lightness ?? lightness,
    };
  }
  return {
    hue: hueStart + (index * hueRange) / Math.max(totalBeams, 1),
    sat: saturation,
    light: lightness,
  };
}

function createBeam(
  width: number,
  height: number,
  index: number,
  totalBeams: number,
  palette: BeamColorStop[] | undefined,
  hueStart: number,
  hueRange: number,
  saturation: number,
  lightness: number
): Beam {
  const angle = -35 + Math.random() * 10;
  const color = pickBeamColor(index, totalBeams, palette, hueStart, hueRange, saturation, lightness);
  return {
    x: Math.random() * width * 1.5 - width * 0.25,
    y: Math.random() * height * 1.5 - height * 0.25,
    width: 30 + Math.random() * 60,
    length: height * 2.5,
    angle,
    speed: 0.6 + Math.random() * 1.2,
    opacity: 0.12 + Math.random() * 0.16,
    hue: color.hue,
    sat: color.sat,
    light: color.light,
    pulse: Math.random() * Math.PI * 2,
    pulseSpeed: 0.02 + Math.random() * 0.03,
  };
}

export function BeamsBackground({
  className = "",
  children,
  intensity = "medium",
  palette,
  hueStart = 195,
  hueRange = 55,
  saturation = 70,
  lightness = 60,
}: AnimatedGradientBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const beamsRef = useRef<Beam[]>([]);
  const animationFrameRef = useRef<number>(0);
  const MINIMUM_BEAMS = 20;

  const opacityMap = {
    subtle: 0.7,
    medium: 0.85,
    strong: 1,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;

    const updateCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = viewW * dpr;
      canvas.height = viewH * dpr;
      canvas.style.width = `${viewW}px`;
      canvas.style.height = `${viewH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const totalBeams = Math.round(MINIMUM_BEAMS * 1.5);
      beamsRef.current = Array.from({ length: totalBeams }, (_, idx) =>
        createBeam(viewW, viewH, idx, totalBeams, palette, hueStart, hueRange, saturation, lightness)
      );
    };

    updateCanvasSize();
    window.addEventListener("resize", updateCanvasSize);

    function resetBeam(beam: Beam, index: number, totalBeams: number) {
      const column = index % 3;
      const spacing = viewW / 3;
      const color = pickBeamColor(index, totalBeams, palette, hueStart, hueRange, saturation, lightness);

      beam.y = viewH + 100;
      beam.x =
        column * spacing +
        spacing / 2 +
        (Math.random() - 0.5) * spacing * 0.5;
      beam.width = 100 + Math.random() * 100;
      beam.speed = 0.5 + Math.random() * 0.4;
      beam.hue = color.hue;
      beam.sat = color.sat;
      beam.light = color.light;
      beam.opacity = 0.2 + Math.random() * 0.1;
      return beam;
    }

    function drawBeam(context: CanvasRenderingContext2D, beam: Beam) {
      context.save();
      context.translate(beam.x, beam.y);
      context.rotate((beam.angle * Math.PI) / 180);

      const pulsingOpacity =
        beam.opacity *
        (0.8 + Math.sin(beam.pulse) * 0.2) *
        opacityMap[intensity];

      const gradient = context.createLinearGradient(0, 0, 0, beam.length);
      gradient.addColorStop(0, `hsla(${beam.hue}, ${beam.sat}%, ${beam.light}%, 0)`);
      gradient.addColorStop(0.1, `hsla(${beam.hue}, ${beam.sat}%, ${beam.light}%, ${pulsingOpacity * 0.5})`);
      gradient.addColorStop(0.4, `hsla(${beam.hue}, ${beam.sat}%, ${beam.light}%, ${pulsingOpacity})`);
      gradient.addColorStop(0.6, `hsla(${beam.hue}, ${beam.sat}%, ${beam.light}%, ${pulsingOpacity})`);
      gradient.addColorStop(0.9, `hsla(${beam.hue}, ${beam.sat}%, ${beam.light}%, ${pulsingOpacity * 0.5})`);
      gradient.addColorStop(1, `hsla(${beam.hue}, ${beam.sat}%, ${beam.light}%, 0)`);

      context.fillStyle = gradient;
      context.fillRect(-beam.width / 2, 0, beam.width, beam.length);
      context.restore();
    }

    function animate() {
      if (!canvas || !ctx) return;

      ctx.clearRect(0, 0, viewW, viewH);
      ctx.filter = "blur(35px)";

      const totalBeams = beamsRef.current.length;
      beamsRef.current.forEach((beam, index) => {
        beam.y -= beam.speed;
        beam.pulse += beam.pulseSpeed;

        if (beam.y + beam.length < -100) {
          resetBeam(beam, index, totalBeams);
        }

        drawBeam(ctx, beam);
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      window.removeEventListener("resize", updateCanvasSize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [intensity, palette, hueStart, hueRange, saturation, lightness]);

  return (
    <div
      className={`relative min-h-screen w-full overflow-hidden ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0"
        style={{ filter: "blur(15px)" }}
      />

      <motion.div
        className="absolute inset-0 bg-neutral-950/5"
        animate={{ opacity: [0.05, 0.15, 0.05] }}
        transition={{
          duration: 10,
          ease: "easeInOut",
          repeat: Number.POSITIVE_INFINITY,
        }}
        style={{ backdropFilter: "blur(50px)" }}
      />

      {children && <div className="relative z-10">{children}</div>}
    </div>
  );
}
