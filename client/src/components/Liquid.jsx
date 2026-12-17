import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion.js';

/** Gradients that any drawing on the page can use as fill="url(#juice)". */
export function GradientDefinitions() {
  return (
    <svg className="svg-definitions" aria-hidden="true">
      <linearGradient id="juice" x1="0" y1="0" x2="0.3" y2="1">
        <stop offset="0" stopColor="var(--juice-light)" />
        <stop offset="0.55" stopColor="var(--flesh)" />
        <stop offset="1" stopColor="var(--juice-deep)" />
      </linearGradient>
      <linearGradient id="rind" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stopColor="var(--rind-hover)" />
        <stop offset="1" stopColor="var(--rind-deep)" />
      </linearGradient>
      <radialGradient id="sweety-ball" cx="0.35" cy="0.28" r="0.85">
        <stop offset="0" stopColor="#ffd08a" />
        <stop offset="0.5" stopColor="var(--flesh)" />
        <stop offset="1" stopColor="#f5760f" />
      </radialGradient>
      <linearGradient id="leaf" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#2c7a2b" />
        <stop offset="1" stopColor="#8fd14f" />
      </linearGradient>
      <linearGradient id="juice-fade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="var(--flesh)" stopOpacity="0.5" />
        <stop offset="1" stopColor="var(--flesh)" stopOpacity="0" />
      </linearGradient>
    </svg>
  );
}

// Two equal halves, so sliding by half its width loops without a seam.
const LOOPING_WAVE =
  'M0 24C130 -8 270 56 400 24C530 -8 670 56 800 24C930 -8 1070 56 1200 24C1330 -8 1470 56 1600 24V80H0Z';

/** A liquid edge at the bottom of a section, in the colour of the section below it. */
export function WaveEdge() {
  const edge = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils.toArray('path', edge.current).forEach((wave, index) => {
        gsap.fromTo(
          wave,
          { xPercent: index ? -50 : 0 },
          {
            xPercent: index ? 0 : -50,
            duration: index ? 17 : 11,
            ease: 'none',
            repeat: -1,
            scrollTrigger: { trigger: edge.current, toggleActions: 'play pause resume pause' },
          },
        );
      });
    },
    { scope: edge },
  );

  return (
    <svg
      ref={edge}
      className="wave-edge"
      viewBox="0 0 800 60"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={LOOPING_WAVE} opacity="0.35" />
      <path className="wave-front" d={LOOPING_WAVE} />
    </svg>
  );
}

/** Soft pools of colour behind a page. They drift, and lag behind the scroll. */
export function Pools() {
  const pools = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils.toArray('.pool').forEach((pool, index) => {
        gsap.to(pool, {
          y: (index + 1) * -90,
          ease: 'none',
          scrollTrigger: { start: 0, end: 'max', scrub: 1 },
        });
        gsap.to(pool.firstChild, {
          x: index % 2 ? -70 : 70,
          y: index % 2 ? 50 : -50,
          scale: 1.15,
          duration: 11 + index * 3,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      });
    },
    { scope: pools },
  );

  return (
    <div className="pools" ref={pools} aria-hidden="true">
      {['lime', 'juice', 'rind'].map((colour) => (
        <span key={colour} className={`pool pool-${colour}`}>
          <span />
        </span>
      ))}
    </div>
  );
}
