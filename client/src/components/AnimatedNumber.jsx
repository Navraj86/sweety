import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion.js';

/** Counts from the previous value to the new one. */
export function AnimatedNumber({ value, decimals = 0 }) {
  const element = useRef(null);
  const shown = useRef({ value });

  useGSAP(
    () => {
      if (shown.current.value === value || prefersReducedMotion()) {
        shown.current.value = value;
        element.current.textContent = value.toFixed(decimals);
        return;
      }
      gsap.to(shown.current, {
        value,
        duration: 0.7,
        overwrite: true,
        onUpdate: () => {
          element.current.textContent = shown.current.value.toFixed(decimals);
        },
      });
    },
    { dependencies: [value, decimals] },
  );

  // React renders the final value once. After that GSAP owns the text.
  return <span ref={element}>{shown.current.value.toFixed(decimals)}</span>;
}
