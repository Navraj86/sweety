import { Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion.js';
import { SLOTS, slotLabel } from '../lib/slots.js';
import { AnimatedNumber } from './AnimatedNumber.jsx';
import { Sweety } from './Sweety.jsx';

// Where the middle of the fruit is, seen from each segment.
const CORE = {
  morning: '100% 100%',
  after_breakfast: '0% 100%',
  after_lunch: '100% 0%',
  after_dinner: '0% 0%',
};
// Where Sweety looks from the core: at the slot that the next reading goes to.
const GAZE = {
  morning: { x: -0.8, y: 0.6 },
  after_breakfast: { x: 0.8, y: 0.6 },
  after_lunch: { x: -0.8, y: -0.6 },
  after_dinner: { x: 0.8, y: -0.6 },
};
const DROPS = 9;
const EMPTY = 118; // percent down, so that the wave on top is out of sight too

/**
 * The day as a citrus cut in four. The slots read left to right, then down, in the
 * same places as in the reading form. Recorded segments fill up with juice.
 */
export function DayWheel({ readings, activeSlot, onPick, mood = 'calm' }) {
  const wheel = useRef(null);
  const filledBefore = useRef(null); // null until the first render is on screen

  const valueOf = (slot) => readings.find((reading) => reading.slot === slot)?.value;
  const filledKey = SLOTS.map(({ id }) => valueOf(id) ?? '').join();

  // Sweety is pleased for a moment whenever a reading is added to the day on screen.
  const [isHappy, setIsHappy] = useState(false);
  const countBefore = useRef(readings.length);
  useEffect(() => {
    const isOneMore = readings.length === countBefore.current + 1;
    countBefore.current = readings.length;
    if (!isOneMore) return undefined;
    setIsHappy(true);
    const timer = setTimeout(() => setIsHappy(false), 1800);
    return () => clearTimeout(timer);
  }, [readings.length]);

  const { contextSafe } = useGSAP(
    () => {
      const isFirst = filledBefore.current === null;
      const before = filledBefore.current ?? {};
      const after = Object.fromEntries(SLOTS.map(({ id }) => [id, valueOf(id)]));
      filledBefore.current = after;

      const juices = gsap.utils.toArray('.segment-juice', wheel.current); // in slot order
      const isFilled = (index) => Boolean(after[SLOTS[index].id]);
      const level = (index) => (isFilled(index) ? 0 : EMPTY);
      const changed = SLOTS.filter(({ id }) => !isFirst && before[id] !== after[id]);

      if (prefersReducedMotion()) {
        gsap.set(juices, { yPercent: level });
        return;
      }

      if (isFirst) gsap.set(juices, { yPercent: EMPTY });
      juices.forEach((juice, index) => {
        if (isFirst && !isFilled(index)) return; // empty already
        const delay = isFirst ? 0.1 + index * 0.12 : 0;
        gsap.to(juice, {
          yPercent: level(index),
          duration: isFilled(index) ? 1.1 : 0.6,
          ease: isFilled(index) ? 'power2.out' : 'power2.in',
          delay,
          overwrite: true,
        });
        gsap.fromTo(
          juice.firstChild,
          { xPercent: -50 },
          { xPercent: 0, duration: 1.2, ease: 'sine.out', delay, overwrite: true },
        );
      });

      // A squeeze of juice when the user adds or changes one reading.
      if (changed.length === 1 && after[changed[0].id]) squeeze(wheel.current, changed[0].id);
    },
    { dependencies: [filledKey], scope: wheel },
  );

  const press = contextSafe((event, scale) => {
    if (prefersReducedMotion()) return;
    gsap.to(event.currentTarget, {
      scale,
      transformOrigin: CORE[event.currentTarget.dataset.slot],
      duration: 0.35,
      overwrite: 'auto',
    });
  });

  return (
    <div className="wheel" role="group" aria-label="Readings for this day" ref={wheel}>
      {SLOTS.map(({ id, label, hint }) => {
        const value = valueOf(id);
        return (
          <button
            key={id}
            type="button"
            data-slot={id}
            className={`segment segment-${id}`}
            aria-pressed={activeSlot === id}
            aria-label={
              value
                ? `${slotLabel(id)}: ${value} mg/dl. Edit this reading`
                : `${slotLabel(id)}: no reading yet. Add one`
            }
            onClick={() => onPick(id)}
            onPointerEnter={(event) => press(event, 1.03)}
            onPointerLeave={(event) => press(event, 1)}
            onPointerDown={(event) => press(event, 0.97)}
            onPointerUp={(event) => press(event, 1.03)}
          >
            <span className="segment-juice" aria-hidden="true">
              <svg viewBox="0 0 800 60" preserveAspectRatio="none">
                <path d="M0 60C70 0 130 0 200 30S330 60 400 60C470 0 530 0 600 30S730 60 800 60Z" />
              </svg>
            </span>
            <span className="segment-label">
              {label}
              {hint && <span className="segment-hint">{hint}</span>}
            </span>
            {value ? (
              <span className="segment-value">
                <AnimatedNumber value={value} />
              </span>
            ) : (
              <span className="segment-add">
                <Plus size={20} strokeWidth={2.5} aria-hidden="true" /> Add
              </span>
            )}
          </button>
        );
      })}
      <span className="wheel-core" aria-hidden="true">
        <Sweety mood={isHappy ? 'happy' : mood} gaze={GAZE[activeSlot]} />
      </span>
      <svg className="wheel-drops" viewBox="-100 -100 200 200" aria-hidden="true">
        {Array.from({ length: DROPS }, (_, index) => (
          <circle key={index} r={1.5 + (index % 3)} fill="url(#juice)" />
        ))}
      </svg>
    </div>
  );
}

/** Drops fly out over the rind from one segment, and its value pops. */
function squeeze(wheel, slot) {
  const direction = { morning: 225, after_breakfast: 315, after_lunch: 135, after_dinner: 45 }[slot];
  const toPoint = (distance, degrees) => ({
    x: distance * Math.cos((degrees * Math.PI) / 180),
    y: distance * Math.sin((degrees * Math.PI) / 180),
  });

  gsap.utils.toArray('.wheel-drops circle', wheel).forEach((drop, index) => {
    const angle = direction + gsap.utils.random(-34, 34);
    gsap.fromTo(
      drop,
      { ...toPoint(58, angle), scale: 0, transformOrigin: 'center', autoAlpha: 1 },
      {
        ...toPoint(gsap.utils.random(106, 136), angle),
        scale: 1,
        duration: 0.55,
        delay: 0.12 + index * 0.015,
        onComplete: () => gsap.to(drop, { y: '+=14', autoAlpha: 0, duration: 0.3, ease: 'power1.in' }),
      },
    );
  });
  gsap.from(`.segment-${slot} .segment-value`, {
    scale: 0.6,
    transformOrigin: CORE[slot],
    duration: 0.6,
    ease: 'back.out(2)',
  });
}
