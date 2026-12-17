import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion.js';

/**
 * Slides a highlight behind the selected item of a group.
 * Put `group` on a positioned parent that holds an element with class "pill".
 * `selector` finds the selected item inside it.
 */
export function useSlidingPill(selector, dependency) {
  const group = useRef(null);
  const isPlaced = useRef(false);

  useGSAP(
    () => {
      const place = (duration) => {
        const item = group.current.querySelector(selector);
        const { offsetLeft: x, offsetTop: y, offsetWidth: width, offsetHeight: height } = item ?? {};
        gsap.to(group.current.querySelector('.pill'), {
          ...(item ? { x, y, width, height, autoAlpha: 1 } : { autoAlpha: 0 }),
          duration,
          ease: 'power3.inOut',
          overwrite: true,
        });
      };

      place(isPlaced.current && !prefersReducedMotion() ? 0.35 : 0);
      isPlaced.current = true;

      // The items change size when the font loads or the window is resized.
      let isFirst = true;
      const observer = new ResizeObserver(() => {
        if (!isFirst) place(0);
        isFirst = false;
      });
      observer.observe(group.current);
      return () => observer.disconnect();
    },
    { dependencies: [dependency] },
  );

  return group;
}
