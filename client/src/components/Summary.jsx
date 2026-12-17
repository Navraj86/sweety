import { formatShort } from '../lib/dates.js';
import { slotLabel } from '../lib/slots.js';

/** The four report figures. `showDates` adds the day to the highest and lowest. */
export function Summary({ summary, readings, showDates = false }) {
  const when = (value) => {
    const reading = readings.find((item) => item.value === value);
    const slot = slotLabel(reading.slot);
    return showDates ? `${formatShort(reading.date)}, ${slot.toLowerCase()}` : slot;
  };

  return (
    <dl className="summary">
      <div className="summary-main">
        <dt>Average</dt>
        <dd>
          {summary.average.toFixed(1)} <small>mg/dl</small>
        </dd>
      </div>
      <div>
        <dt>Highest</dt>
        <dd>{summary.highest}</dd>
        <dd className="summary-note">{when(summary.highest)}</dd>
      </div>
      <div>
        <dt>Lowest</dt>
        <dd>{summary.lowest}</dd>
        <dd className="summary-note">{when(summary.lowest)}</dd>
      </div>
      <div>
        <dt>Readings</dt>
        <dd>{summary.count}</dd>
      </div>
    </dl>
  );
}
