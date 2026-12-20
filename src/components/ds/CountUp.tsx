'use client';

import { useEffect, useRef } from 'react';
import { DESKTOP_MOTION } from '@/lib/motion';

const DURATION = 1600;

/**
 * Counts a figure such as "1000+" up from zero the first time it scrolls into
 * view on desktop. The server renders the real number, and it is only reset
 * while it is still below the fold, so nobody sees it jump and nothing is lost
 * without JavaScript.
 */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const [, digits, suffix] = /^(\d+)(.*)$/.exec(value) ?? [];
    if (!el || !digits || !window.matchMedia(DESKTOP_MOTION).matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    let frame = 0;
    const show = (progress: number) => {
      // Ease-out: fast at first, settling on the last few numbers.
      const eased = 1 - (1 - progress) ** 4;
      el.textContent = `${Math.round(Number(digits) * eased)}${suffix}`;
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(Math.max((now - start) / DURATION, 0), 1);
          show(progress);
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      // Top margin: see Reveal — a jump past the element must still count.
      // eslint-disable-next-line no-restricted-syntax -- IntersectionObserver geometry, not style values
      { rootMargin: '9999px 0px -8% 0px' },
    );

    show(0);
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = value;
    };
  }, [value]);

  return <span ref={ref}>{value}</span>;
}
