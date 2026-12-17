import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatLong, formatShort } from '../lib/dates.js';
import { prefersReducedMotion } from '../lib/motion.js';
import { SLOTS, slotLabel } from '../lib/slots.js';
import { toDailyRows } from '../lib/summary.js';

function ChartTooltip({ active, payload }) {
  const row = payload?.[0]?.payload;
  if (!active || !row || row.average === null) return null;

  return (
    <div className="chart-tooltip">
      <p>{formatLong(row.date)}</p>
      <dl>
        {SLOTS.filter(({ id }) => row[id] !== undefined).map(({ id }) => (
          <div key={id}>
            <dt>{slotLabel(id)}</dt>
            <dd>{row[id]}</dd>
          </div>
        ))}
        <div className="chart-tooltip-average">
          <dt>Daily average</dt>
          <dd>{row.average.toFixed(1)}</dd>
        </div>
      </dl>
    </div>
  );
}

/** Evenly spaced round numbers that leave a little room around the readings. */
function valueTicks(values) {
  const lowest = Math.min(...values) - 10;
  const highest = Math.max(...values) + 10;
  const step = highest - lowest > 200 ? 100 : highest - lowest > 80 ? 40 : 20;

  const ticks = [];
  for (let tick = Math.floor(lowest / step) * step; tick < highest + step; tick += step) {
    ticks.push(tick);
  }
  return ticks;
}

const axis = { stroke: 'none', tick: { fill: 'var(--ink-soft)', fontSize: 14 } };

export default function MonthChart({ report }) {
  const rows = toDailyRows(report);
  const ticks = valueTicks(report.readings.map((reading) => reading.value));

  return (
    <figure className="chart panel">
      <figcaption>
        <span className="key key-line">Daily average</span>
        <span className="key key-dot">Single reading</span>
        <span className="chart-unit">mg/dl</span>
      </figcaption>
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={rows} margin={{ top: 12, right: 16, bottom: 0, left: -12 }}>
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis
            dataKey="date"
            tickFormatter={formatShort}
            interval="equidistantPreserveStart"
            minTickGap={24}
            tickMargin={10}
            height={36}
            {...axis}
          />
          <YAxis ticks={ticks} domain={[ticks[0], ticks.at(-1)]} {...axis} />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--ink-soft)' }} />
          <Area
            dataKey="average"
            type="monotone"
            stroke="none"
            fill="url(#juice-fade)"
            activeDot={false}
            isAnimationActive={!prefersReducedMotion()}
            animationDuration={900}
          />
          {SLOTS.map(({ id }) => (
            <Line
              key={id}
              dataKey={id}
              stroke="none"
              dot={{ r: 4, fill: 'var(--reading)', stroke: 'none' }}
              activeDot={{ r: 5, fill: 'var(--reading)', stroke: 'var(--surface)' }}
              isAnimationActive={false}
            />
          ))}
          <Line
            dataKey="average"
            type="monotone"
            stroke="var(--average)"
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5, fill: 'var(--average)', stroke: 'var(--surface)', strokeWidth: 2 }}
            isAnimationActive={!prefersReducedMotion()}
            animationDuration={900}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </figure>
  );
}
