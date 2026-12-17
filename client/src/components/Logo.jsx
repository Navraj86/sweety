import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion.js';
import { CitrusWheel } from './CitrusWheel.jsx';

/** A citrus cut in four, one segment for each reading of the day. */
export function Logo() {
  const wheel = useRef(null);
  const { contextSafe } = useGSAP();

  const spin = contextSafe(() => {
    if (prefersReducedMotion()) return;
    gsap.to(wheel.current, { rotation: '+=90', duration: 0.7, ease: 'back.out(1.8)' });
  });

  return (
    <span className="logo" onPointerEnter={spin}>
      <svg ref={wheel} viewBox="-16 -16 32 32" width="32" height="32" aria-hidden="true">
        <CitrusWheel radius={16} />
      </svg>
      Sweety
    </span>
  );
}
