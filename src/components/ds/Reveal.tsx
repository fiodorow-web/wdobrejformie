'use client';

import { useEffect, useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { DESKTOP_MOTION } from '@/lib/motion';
import styles from './Reveal.module.css';

/**
 * How the element arrives.
 *
 * `rise` is the house default. The others exist so that a long page does not
 * repeat one gesture a dozen times: media sliding in from the side it sits on,
 * or a card easing up in scale, keeps the scroll from feeling mechanical.
 *
 * `card` tilts up into place on desktop and is meant for short tiles in a grid.
 * `stage` does not move on desktop at all: it only tells its children that they
 * have come into view, and they arrive one by one (see SectionHead).
 */
export type RevealVariant = 'rise' | 'fade' | 'zoom' | 'left' | 'right' | 'card' | 'stage';

export interface RevealProps {
  children: ReactNode;
  /** Stagger in ms, for sibling reveals. */
  delay?: number;
  variant?: RevealVariant;
  className?: string;
  style?: CSSProperties;
}

/**
 * Scroll reveal: fade plus a short movement, once per element.
 *
 * Driven by a data attribute set by hand rather than React state, on purpose. The server renders the
 * element visible, so the page is fully readable without JavaScript; the effect
 * then hides only what is still below the fold before animating it in. Nothing
 * above the fold is ever armed, so there is no flash of hidden content.
 *
 * While an element waits it carries data-reveal="armed". Components inside it
 * can style themselves off that (headline words, photos, eyebrow lines), which
 * is how one observer drives a whole choreography.
 */
export function Reveal({ children, delay = 0, variant = 'rise', className, style }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    /*
     * No reduced-motion bail-out here. The point of that setting is to stop
     * movement — travel, scaling, parallax — not to blank the page out. The
     * stylesheet drops the transform under the media query and leaves the
     * opacity fade, which is the recommended "reduce, don't remove" treatment
     * and reads as an animation without moving anything.
     */
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    /*
     * Hide instantly, reveal with a transition.
     *
     * The element renders visible and is hidden here, so without this it
     * animates *out* over 520ms on page load. Nobody sees that below the fold,
     * but it is real: axe reads those half-transparent nodes as failing colour
     * contrast, and on a long list page that is a hundred violations. Killing
     * the transition for the one frame that arms the element makes the hide
     * instantaneous; restoring it leaves the reveal itself animated. The
     * stylesheet does the same for the children in this state.
     */
    el.dataset.reveal = 'armed';
    el.dataset.revealInstant = '';
    void el.offsetHeight;
    delete el.dataset.revealInstant;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          delete el.dataset.reveal;
          observer.unobserve(el);
        }
      },
      {
        threshold: 0.12,
        /*
         * The bottom margin is the trigger line: an element reveals once it is
         * 40px inside the viewport. On desktop it has to come a bit further in,
         * so that the longer animation plays where people are looking.
         *
         * The huge top margin is what stops elements getting stranded. An
         * observer only reports a *change* in intersection, so a jump that
         * skips an element — an anchor link like /cennik#modelowanie-sylwetki,
         * a restored scroll position, or End — takes it from "below the
         * viewport, not intersecting" straight to "above the viewport, not
         * intersecting". No change, no callback, and the element stays at
         * opacity 0 forever. Extending the root upwards means anything that
         * has been scrolled past still counts as intersecting, so those jumps
         * fire the callback and the content appears.
         * It has to exceed the tallest page: /metamorfozy alone is over 18 000px.
         */
        /* eslint-disable no-restricted-syntax -- IntersectionObserver geometry, not style values */
        rootMargin: window.matchMedia(DESKTOP_MOTION).matches
          ? '99999px 0px -10% 0px'
          : '99999px 0px -40px 0px',
        /* eslint-enable no-restricted-syntax */
      },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      delete el.dataset.reveal;
    };
  }, []);

  return (
    <div
      ref={ref}
      data-from={variant}
      className={[styles.reveal, styles[variant], className].filter(Boolean).join(' ')}
      style={{ ['--reveal-delay' as string]: delay ? `${delay}ms` : undefined, ...style }}
    >
      {children}
    </div>
  );
}
