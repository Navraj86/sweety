import { SLOTS } from '../lib/slots.js';

// The outer corner of each slot's segment: left to right, then down.
const CORNERS = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
];

function segmentPath([dx, dy], radius) {
  const inner = radius * 0.07;
  const outer = radius * 0.76;
  const sweep = dx * dy > 0 ? 1 : 0;
  const x = dx * inner;
  const y = dy * inner;
  return `M${x} ${y}H${dx * outer}A${outer} ${outer} 0 0 ${sweep} ${x} ${dy * outer}Z`;
}

/**
 * A small day wheel drawn around the point 0,0 of the surrounding SVG.
 * Slots listed in `missing` are left pale.
 */
export function CitrusWheel({ radius, missing = [] }) {
  return (
    <>
      <circle r={radius} fill="var(--rind)" />
      <circle r={radius * 0.86} fill="var(--pith)" />
      {SLOTS.map(({ id }, index) => (
        <path
          key={id}
          d={segmentPath(CORNERS[index], radius)}
          fill={missing.includes(id) ? 'var(--pith-deep)' : 'var(--flesh)'}
        />
      ))}
    </>
  );
}
