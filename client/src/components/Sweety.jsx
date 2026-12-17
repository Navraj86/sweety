import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion.js';

// The eyes sit on a ball, at these angles (in radians) from its front.
const EYES = [
  { side: 'left', turn: -0.34 },
  { side: 'right', turn: 0.34 },
];
const BALL = 40;
const REST = { x: 0, y: 0.08 };
const IDLE_AFTER = 3; // seconds without the pointer before the eyes wander

/**
 * The live logo: a small orange that watches the pointer, blinks and reacts.
 * Moods: 'calm', 'happy' (smiling eyes), 'shy' (eyes shut) and 'worried'.
 * It is decoration, so screen readers skip it.
 */
export function Sweety({ size = 36, mood = 'calm', className = '' }) {
  const svg = useRef(null);

  useGSAP(
    () => {
      const gaze = { ...REST };
      const draw = () => placeEyes(svg.current, gaze);
      draw();
      if (prefersReducedMotion()) return undefined;

      let idle;
      const lookAt = (x, y, duration) =>
        gsap.to(gaze, { x, y, duration, ease: 'power2.out', overwrite: true, onUpdate: draw });

      const wander = () => {
        const isHome = Math.random() < 0.35;
        lookAt(
          isHome ? REST.x : gsap.utils.random(-0.8, 0.8),
          isHome ? REST.y : gsap.utils.random(-0.4, 0.5),
          0.7,
        );
        idle = gsap.delayedCall(gsap.utils.random(1, 2.8), wander);
      };
      idle = gsap.delayedCall(0.8, wander);

      function follow(event) {
        const box = svg.current.getBoundingClientRect();
        const reach = Math.max(box.width * 1.5, 160);
        const clamp = gsap.utils.clamp(-1, 1);
        lookAt(
          clamp((event.clientX - (box.left + box.width / 2)) / reach),
          clamp((box.top + box.height / 2 - event.clientY) / reach),
          0.4,
        );
        idle.kill();
        idle = gsap.delayedCall(IDLE_AFTER, wander);
      }
      window.addEventListener('pointermove', follow, { passive: true });

      let blinking;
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
        blinking = gsap.delayedCall(gsap.utils.random(2.2, 5.5), blink);
      };
      blinking = gsap.delayedCall(gsap.utils.random(1.4, 3), blink);

      return () => {
        window.removeEventListener('pointermove', follow);
        idle.kill();
        blinking.kill();
      };
    },
    { scope: svg },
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
        {EYES.map(({ side }) => (
          <g key={side} className={`sweety-eye sweety-eye-${side}`}>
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

/** Turns the ball to the gaze and puts both eyes where they would then be seen. */
function placeEyes(svg, gaze) {
  const lift = gaze.y * 0.5;
  EYES.forEach(({ side, turn }) => {
    const angle = turn + gaze.x * 0.5;
    const x = BALL * Math.sin(angle) * Math.cos(lift);
    const y = 4 - BALL * Math.sin(lift);
    svg
      .querySelector(`.sweety-eye-${side}`)
      .setAttribute(
        'transform',
        `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${Math.cos(angle).toFixed(3)} ${Math.cos(lift).toFixed(3)})`,
      );
  });
}
