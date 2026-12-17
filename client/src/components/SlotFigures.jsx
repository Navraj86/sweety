import { SLOTS, slotLabel } from '../lib/slots.js';
import { summarise } from '../lib/summary.js';

/** The readings of one day, each with its slot. */
export function DayReadings({ readings }) {
  return (
    <ul className="slots" aria-label="Readings">
      {SLOTS.map(({ id }) => {
        const reading = readings.find(({ slot }) => slot === id);
        return (
          <li key={id} className="slot" data-filled={Boolean(reading)}>
            <span>{slotLabel(id)}</span>
            {reading ? (
              <strong>
                {reading.value} <small>mg/dl</small>
              </strong>
            ) : (
              <em>No reading</em>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** What each time of day looks like over a longer period: its average and its range. */
export function SlotAverages({ readings }) {
  const rows = SLOTS.map(({ id }) => ({
    id,
    ...summarise(readings.filter(({ slot }) => slot === id)),
  }));
  const top = Math.max(...rows.map(({ average }) => average ?? 0));

  return (
    <section className="slot-averages panel">
      <h3>Average by time of day</h3>
      <ul>
        {rows.map(({ id, average, lowest, highest, count }) => (
          <li key={id}>
            <span>{slotLabel(id)}</span>
            <strong>{count > 0 ? average.toFixed(1) : '–'}</strong>
            <span className="bar" aria-hidden="true">
              <span style={{ width: `${((average ?? 0) / top) * 100}%` }} />
            </span>
            <small>{count > 0 ? `From ${lowest} to ${highest}` : 'No readings'}</small>
          </li>
        ))}
      </ul>
    </section>
  );
}
