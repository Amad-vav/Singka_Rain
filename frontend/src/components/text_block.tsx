import type { ReactNode } from "react";
import { useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(SplitText, ScrollTrigger);

interface TextBlockAnimationProps {
  children: ReactNode;
  animateOnScroll?: boolean;
  delay?: number;
  blockColor?: string;
  stagger?: number;
  duration?: number;
  className?: string;
}

export default function TextBlockAnimation({
  children,
  animateOnScroll = true,
  delay = 0,
  blockColor = "var(--accent-primary)",
  stagger = 0.08,
  duration = 0.45,
  className = "",
}: TextBlockAnimationProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = containerRef.current;
      if (!el) return;

      const split = new SplitText(el, {
        type: "lines",
        linesClass: "block-line-parent",
      });

      const lines = split.lines as HTMLElement[];
      const blocks: HTMLDivElement[] = [];

      lines.forEach((line) => {
        const wrapper = document.createElement("div");
        wrapper.style.position = "relative";
        wrapper.style.display = "block";
        wrapper.style.overflow = "hidden";

        const block = document.createElement("div");
        block.style.position = "absolute";
        block.style.top = "0";
        block.style.left = "0";
        block.style.width = "100%";
        block.style.height = "100%";
        block.style.backgroundColor = blockColor;
        block.style.zIndex = "2";
        block.style.transform = "scaleX(0)";
        block.style.transformOrigin = "left center";

        line.parentNode?.insertBefore(wrapper, line);
        wrapper.appendChild(line);
        wrapper.appendChild(block);

        gsap.set(line, { opacity: 0 });
        blocks.push(block);
      });

      const tl = gsap.timeline({
        defaults: { ease: "expo.inOut" },
        scrollTrigger: animateOnScroll
          ? {
              trigger: el,
              start: "top 88%",
              toggleActions: "play none none reverse",
            }
          : undefined,
        delay,
      });

      tl.to(blocks, {
        scaleX: 1,
        duration,
        stagger,
        transformOrigin: "left center",
      })
        .set(
          lines,
          {
            opacity: 1,
            stagger,
          },
          `<${duration / 2}`
        )
        .to(
          blocks,
          {
            scaleX: 0,
            duration,
            stagger,
            transformOrigin: "right center",
          },
          `<${duration * 0.4}`
        );
    },
    {
      scope: containerRef,
      dependencies: [animateOnScroll, delay, blockColor, stagger, duration],
    }
  );

  return (
    <div ref={containerRef} className={className} data-block-animated="true" style={{ position: "relative" }}>
      {children}
    </div>
  );
}

const HARMONIOUS_BLOCK_COLORS = [
  "#D9541E", // Burnt Orange
  "#0284C7", // Sky Blue
  "#0D9488", // Teal
  "#4F46E5", // Indigo
  "#D97706", // Amber
];

export function useGlobalTextBlockReveal(deps: unknown[] = []) {
  useGSAP(
    () => {
      const targets = Array.from(
        document.querySelectorAll<HTMLElement>(
          "header p, main h2, main h3, main p, main .advice-text, main .stat-value"
        )
      ).filter((el) => {
        if (el.dataset.blockAnimated === "true") return false;
        if (el.closest("[data-block-animated='true']")) return false;
        if (el.closest(".recharts-wrapper") || el.closest("svg")) return false;
        if (!el.textContent || el.textContent.trim().length === 0) return false;
        if (el.querySelector("input, select, button, svg, canvas")) return false;
        return true;
      });

      targets.forEach((el, idx) => {
        el.dataset.blockAnimated = "true";
        const color = HARMONIOUS_BLOCK_COLORS[idx % HARMONIOUS_BLOCK_COLORS.length];

        const split = new SplitText(el, {
          type: "lines",
          linesClass: "block-line-parent",
        });

        const lines = split.lines as HTMLElement[];
        if (!lines.length) return;

        const blocks: HTMLDivElement[] = [];
        lines.forEach((line) => {
          const wrapper = document.createElement("div");
          wrapper.style.position = "relative";
          wrapper.style.display = "block";
          wrapper.style.overflow = "hidden";

          const block = document.createElement("div");
          block.style.position = "absolute";
          block.style.top = "0";
          block.style.left = "0";
          block.style.width = "100%";
          block.style.height = "100%";
          block.style.backgroundColor = color;
          block.style.zIndex = "2";
          block.style.transform = "scaleX(0)";
          block.style.transformOrigin = "left center";

          line.parentNode?.insertBefore(wrapper, line);
          wrapper.appendChild(line);
          wrapper.appendChild(block);

          gsap.set(line, { opacity: 0 });
          blocks.push(block);
        });

        const tl = gsap.timeline({
          defaults: { ease: "expo.inOut" },
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            toggleActions: "play none none reverse",
          },
        });

        tl.to(blocks, {
          scaleX: 1,
          duration: 0.4,
          stagger: 0.06,
          transformOrigin: "left center",
        })
          .set(lines, { opacity: 1, stagger: 0.06 }, "<0.2")
          .to(
            blocks,
            {
              scaleX: 0,
              duration: 0.4,
              stagger: 0.06,
              transformOrigin: "right center",
            },
            "<0.16"
          );
      });
    },
    { dependencies: deps }
  );
}

export function BlockReveal({
  children,
  animateOnScroll = true,
  delay = 0,
  blockColor = "var(--accent-primary)",
  duration = 0.45,
  className = "",
}: Omit<TextBlockAnimationProps, "stagger">) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const blockRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      const content = contentRef.current;
      const block = blockRef.current;
      if (!container || !content || !block) return;

      gsap.set(content, { opacity: 0 });
      gsap.set(block, { scaleX: 0, transformOrigin: "left center" });

      const tl = gsap.timeline({
        defaults: { ease: "expo.inOut" },
        scrollTrigger: animateOnScroll
          ? {
              trigger: container,
              start: "top 90%",
              toggleActions: "play none none reverse",
            }
          : undefined,
        delay,
      });

      tl.to(block, {
        scaleX: 1,
        duration,
        transformOrigin: "left center",
      })
        .set(content, { opacity: 1 }, `<${duration / 2}`)
        .to(
          block,
          {
            scaleX: 0,
            duration,
            transformOrigin: "right center",
          },
          `<${duration * 0.4}`
        );
    },
    {
      scope: containerRef,
      dependencies: [animateOnScroll, delay, blockColor, duration],
    }
  );

  return (
    <div ref={containerRef} className={`relative overflow-hidden rounded-[24px] ${className}`}>
      <div ref={contentRef} className="h-full w-full">
        {children}
      </div>
      <div
        ref={blockRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 rounded-[24px]"
        style={{ backgroundColor: blockColor, transform: "scaleX(0)" }}
      />
    </div>
  );
}