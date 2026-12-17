import { memo, useMemo, useRef, useState } from 'react';
import { formatLong, formatRange } from '../lib/dates.js';
import { gsap, prefersReducedMotion, riseByLine, ScrollTrigger, useGSAP } from '../lib/motion.js';
import { samplePreviousMonth, sampleReport } from '../lib/sampleData.js';
import { SLOTS } from '../lib/slots.js';
import { summarise, toDailyRows } from '../lib/summary.js';
import { Pools } from './Liquid.jsx';
import { CitrusWheel } from './CitrusWheel.jsx';

// The scene is one large drawing: this month, with the previous one to its left.
// The camera is the part of it that the SVG's viewBox shows.
const CELL = 100;
const COLUMNS = 7;
const RADIUS = 40;
const PREVIOUS_X = -900;
const LINE_HEIGHT = 110;

const placeOf = (index) => ({
  x: (index % COLUMNS) * CELL,
  y: Math.floor(index / COLUMNS) * CELL,
});
const camera = (x, y, size) => `${x - size / 2} ${y - size / 2} ${size} ${size}`;

export default function MonthScene() {
  const section = useRef(null);
  const [active, setActive] = useState(0);
  const { month, previous, steps } = useMemo(buildSteps, []);

  useGSAP(
    () => {
      const views = steps.map((step) => step.view);
      const stepElements = gsap.utils.toArray('.scene-step');
      const isNarrow = () => window.innerWidth < 900;
      const isStill = prefersReducedMotion();

      if (!isStill) {
        gsap.set('.scene-line', { drawSVG: '0%' });
        riseByLine(section.current.querySelector('h2'), {
          scrollTrigger: { trigger: section.current, start: 'top 70%' },
        });
      }

      stepElements.slice(1).forEach((element, index) => {
        const scrollTrigger = {
          trigger: element,
          start: () => (isNarrow() ? 'top 100%' : 'top 78%'),
          end: () => (isNarrow() ? 'top 62%' : 'top 18%'),
          invalidateOnRefresh: true,
        };
        if (!isStill) {
          const shot = gsap.timeline({
            defaults: { ease: 'power2.inOut', duration: 1 },
            scrollTrigger: { ...scrollTrigger, scrub: 0.7 },
          });
          shot.fromTo(
            '.scene-view',
            { attr: { viewBox: views[index] } },
            { attr: { viewBox: views[index + 1] }, immediateRender: false },
          );
          if (index === 0) shot.to('.scene-values', { autoAlpha: 0, duration: 0.3 }, 0);
          shot.to(`.scene-line-${index}`, { drawSVG: '100%', duration: 0.6 }, 0.6);
        }

        ScrollTrigger.create({
          trigger: element,
          start: () => (isNarrow() ? 'top 80%' : 'top 48%'),
          onEnter: () => setActive(index + 1),
          onLeaveBack: () => setActive(index),
        });
      });
    },
    { scope: section },
  );

  // Without motion the camera cuts from one view to the next.
  useGSAP(
    () => {
      if (!prefersReducedMotion()) return;
      gsap.set('.scene-view', { attr: { viewBox: steps[active].view } });
      gsap.set('.scene-values', { autoAlpha: active === 0 ? 1 : 0 });
    },
    { scope: section, dependencies: [active] },
  );

  const { caption, summary } = steps[active];
  return (
    <section className="scene" ref={section}>
      <Pools />
      <div className="scene-intro">
        <h2>See the month, not just the moment</h2>
        <p>Pick a date and Sweety works out your highest, lowest and average reading for it.</p>
      </div>

      <div className="scene-stage">
        <svg className="scene-view" viewBox={steps[0].view} aria-hidden="true">
          <World month={month} previous={previous} />
        </svg>
        <p className="scene-caption">
          <span>{caption}</span>
          <span>
            Average <strong>{summary.average.toFixed(1)}</strong>, highest{' '}
            <strong>{summary.highest}</strong>, lowest <strong>{summary.lowest}</strong>
          </span>
        </p>
      </div>

      <ol className="scene-steps">
        {steps.map(({ title, text }, index) => (
          <li key={title} className="scene-step" data-active={index === active}>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function buildSteps() {
  const month = sampleReport();
  const previous = samplePreviousMonth();
  const today = month.readings.filter((reading) => reading.date === month.to);
  const selected = placeOf(toDailyRows(month).length - 1);

  return {
    month,
    previous,
    steps: [
      {
        title: 'Daily',
        text: 'Start with one day. Every reading is listed with its time slot.',
        caption: formatLong(month.to),
        summary: summarise(today),
        view: camera(selected.x, selected.y, 100),
      },
      {
        title: 'Month to date',
        text: 'Step back to see how the month is going, from the 1st to the day you picked.',
        caption: 'Sample readings over three weeks',
        summary: summarise(month.readings),
        view: camera(300, 195, 740),
      },
      {
        title: 'Previous month',
        text: 'Look back over the whole month before it, start to finish, to compare the two.',
        caption: formatRange(previous.from, previous.to),
        summary: summarise(previous.readings),
        view: camera(PREVIOUS_X + 300, 290, 740),
      },
    ],
  };
}

const World = memo(function World({ month, previous }) {
  return (
    <>
      <Month report={month} lineName="scene-line-0" showLastValues />
      <g transform={`translate(${PREVIOUS_X} 0)`}>
        <Month report={previous} lineName="scene-line-1" />
      </g>
    </>
  );
});

function Month({ report, lineName, showLastValues }) {
  const days = toDailyRows(report);
  const lineTop = Math.ceil(days.length / COLUMNS) * CELL;

  return (
    <>
      {days.map((day, index) => {
        const { x, y } = placeOf(index);
        const missing = SLOTS.map(({ id }) => id).filter((id) => day[id] === undefined);
        return (
          <g key={day.date} transform={`translate(${x} ${y})`}>
            <CitrusWheel radius={RADIUS} missing={missing} />
            {showLastValues && index === days.length - 1 && <DayValues day={day} />}
          </g>
        );
      })}
      <path className={`scene-line ${lineName}`} d={averageLine(days, lineTop)} />
    </>
  );
}

/** The readings written into the segments of the day the camera starts on. */
function DayValues({ day }) {
  return (
    <g className="scene-values">
      {SLOTS.map(({ id, label }, index) => {
        const x = index % 2 === 0 ? -14 : 14;
        const y = index < 2 ? -13 : 14;
        return (
          <g key={id} transform={`translate(${x} ${y})`}>
            <text className="scene-value">{day[id]}</text>
            <text className="scene-label" y="5.4">
              {label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** The daily averages as a line under the calendar. Days without readings are skipped. */
function averageLine(days, top) {
  const averages = days.flatMap(({ average }) => (average === null ? [] : [average]));
  const highest = Math.max(...averages);
  const scale = LINE_HEIGHT / (highest - Math.min(...averages));
  const step = ((COLUMNS - 1) * CELL) / (days.length - 1);

  const points = days.flatMap(({ average }, index) =>
    average === null ? [] : [`${index * step} ${top + (highest - average) * scale}`],
  );
  return `M${points.join('L')}`;
}
