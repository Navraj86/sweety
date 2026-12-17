import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion.js';

// The eyes sit on a ball, at these angles (in radians) from its front.
const EYES = [
  { side: 'left', turn: -0.34 },
  { side: 'right', turn: 0.34 },
];
const BALL = 40;
const AHEAD = { x: 0, y: 0.08 };

/**
 * The live logo: a small orange that blinks, looks around and reacts.
 * Moods: 'calm', 'happy' (smiling eyes), 'shy' (eyes shut) and 'worried'.
 *
 * `gaze` is where it looks, from -1 to 1 each way. It should point at what matters on
 * the page. Only one Sweety on a page is lively, so that they never compete.
 * It is decoration, so screen readers skip it.
 */
export function Sweety({ size = 36, mood = 'calm', gaze = AHEAD, isLively = true, className = '' }) {
  const svg = useRef(null);
  const eyes = useRef({ ...AHEAD });

  useGSAP(
    () => {
      gsap.to(eyes.current, {
        x: gaze.x,
        y: gaze.y,
        duration: prefersReducedMotion() ? 0 : 0.5,
        overwrite: true,
        onUpdate: () => placeEyes(svg.current, eyes.current),
      });
    },
    { scope: svg, dependencies: [gaze.x, gaze.y] },
  );

  useGSAP(
    () => {
      if (!isLively || prefersReducedMotion()) return undefined;
      let next;
      const blink = () => {
        gsap.to('.sweety-lids', {
          scaleY: 0.08,
          transformOrigin: '50% 50%',
          duration: 0.07,
          ease: 'none',
          repeat: 1,
          yoyo: true,
          repeatDelay: 0.04,
        });
        next = gsap.delayedCall(gsap.utils.random(2.5, 6), blink);
      };
      next = gsap.delayedCall(gsap.utils.random(1.5, 3), blink);
      return () => next.kill();
    },
    { scope: svg, dependencies: [isLively] },
  );

  // Each mood comes with one small movement.
  useGSAP(
    () => {
      if (mood === 'calm' || prefersReducedMotion()) return;
      const body = '.sweety-body';
      const base = { transformOrigin: '50% 100%' };
      if (mood === 'happy') {
        gsap
          .timeline({ defaults: base })
          .to(body, { scaleY: 0.82, scaleX: 1.12, duration: 0.12 })
          .to(body, { scaleY: 1.06, scaleX: 0.96, y: -14, duration: 0.22, ease: 'power2.out' })
          .to(body, { y: 0, duration: 0.2, ease: 'power2.in' })
          .to(body, { scaleY: 0.9, scaleX: 1.07, duration: 0.08 })
          .to(body, { scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1, 0.45)' });
      }
      if (mood === 'worried') {
        gsap.fromTo(body, { x: -5 }, { x: 0, duration: 0.7, ease: 'elastic.out(1.2, 0.25)' });
      }
      if (mood === 'shy') {
        gsap.to(body, { y: 3, scaleY: 0.96, duration: 0.35, ...base });
      }
    },
    { scope: svg, dependencies: [mood], revertOnUpdate: true },
  );

  return (
    <svg
      ref={svg}
      className={`sweety sweety-${mood} ${className}`}
      viewBox="-50 -56 100 106"
      width={size}
      height={size * 1.06}
      aria-hidden="true"
    >
      <g className="sweety-body">
        <path d="M1 -38C2 -53 14 -57 29 -54C26 -41 15 -35 1 -38Z" fill="url(#leaf)" />
        <circle cy="4" r="42" fill="url(#rind)" />
        <circle cy="4" r="38.5" fill="url(#sweety-ball)" />
        <ellipse cx="-14" cy="-17" rx="12" ry="6.5" transform="rotate(-32 -14 -17)" fill="#fff" opacity="0.55" />
        <g className="sweety-cheeks" fill="#f2541b" opacity="0">
          <ellipse cx="-22" cy="16" rx="6.5" ry="4" />
          <ellipse cx="22" cy="16" rx="6.5" ry="4" />
        </g>
        {EYES.map((eye) => (
          <g
            key={eye.side}
            className={`sweety-eye-${eye.side}`}
            transform={eyeTransform(eye.turn, eyes.current)}
          >
            <g className="sweety-lids">
              <rect className="sweety-open" x="-4.6" y="-9.5" width="9.2" height="19" rx="4.6" />
              <circle className="sweety-open sweety-glint" cx="1.6" cy="-4.6" r="1.7" />
            </g>
            <path className="sweety-smile" d="M-7 3Q0 -8 7 3" />
            <path className="sweety-shut" d="M-7 -1Q0 6 7 -1" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Turns the ball to the gaze and finds where an eye on it would then be seen. */
function eyeTransform(turn, gaze) {
  const angle = turn + gaze.x * 0.5;
  const lift = gaze.y * 0.5;
  const x = BALL * Math.sin(angle) * Math.cos(lift);
  const y = 4 - BALL * Math.sin(lift);
  return `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${Math.cos(angle).toFixed(3)} ${Math.cos(lift).toFixed(3)})`;
}

function placeEyes(svg, gaze) {
  EYES.forEach(({ side, turn }) => {
    svg.querySelector(`.sweety-eye-${side}`).setAttribute('transform', eyeTransform(turn, gaze));
  });
}
