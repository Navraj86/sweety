import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion.js';

/**
 * Moves a highlight behind the selected item of a group. Like a drop, it first
 * stretches over both items and then lets go of the old one.
 * Put `group` on a positioned parent that holds an element with class "pill".
 * `selector` finds the selected item inside it.
 */
export function useSlidingPill(selector, dependency) {
  const group = useRef(null);
  const isPlaced = useRef(false);

  useGSAP(
    () => {
      const place = (animate) => {
        const item = group.current.querySelector(selector);
        const pill = group.current.querySelector('.pill');
        gsap.killTweensOf(pill);
        if (!item) {
          gsap.set(pill, { autoAlpha: 0 });
          return;
        }
        const { offsetLeft: x, offsetTop: y, offsetWidth: width, offsetHeight: height } = item;
        const target = { x, y, width, height, autoAlpha: 1 };
        if (!animate) {
          gsap.set(pill, target);
          return;
        }
        const oldX = gsap.getProperty(pill, 'x');
        const oldWidth = gsap.getProperty(pill, 'width');
        const left = Math.min(x, oldX);
        const right = Math.max(x + width, oldX + oldWidth);
        gsap
          .timeline()
          .to(pill, { x: left, width: right - left, duration: 0.2, ease: 'power2.in' })
          .to(pill, { ...target, duration: 0.5, ease: 'back.out(1.6)' });
      };

      place(isPlaced.current && !prefersReducedMotion());
      isPlaced.current = true;

      // The items change size when the font loads or the window is resized.
      let isFirst = true;
      const observer = new ResizeObserver(() => {
        if (!isFirst) place(false);
        isFirst = false;
      });
      observer.observe(group.current);
      return () => observer.disconnect();
    },
    { dependencies: [dependency] },
  );

  return group;
}
