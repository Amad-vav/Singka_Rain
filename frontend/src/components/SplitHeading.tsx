import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface SplitHeadingProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'span';
  className?: string;
}

export function SplitHeading({ text, as = 'h2', className = '' }: SplitHeadingProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const words = text.split(' ');

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const wordEls = el.querySelectorAll('.gsap-word');
      gsap.fromTo(
        wordEls,
        { opacity: 0, y: 22, rotateX: -20 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 0.65,
          stagger: 0.06,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [text]);

  const Tag = as;

  return (
    <Tag
      ref={containerRef as React.RefObject<never>}
      className={className}
      style={{ perspective: '600px' }}
    >
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="gsap-word inline-block will-change-transform"
          style={{ marginRight: idx < words.length - 1 ? '0.28em' : 0 }}
        >
          {word}
        </span>
      ))}
    </Tag>
  );
}
