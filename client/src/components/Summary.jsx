import { formatShort } from '../lib/dates.js';
import { slotLabel } from '../lib/slots.js';
import { AnimatedNumber } from './AnimatedNumber.jsx';

/**
 * The report figures. `showDates` adds the day to the highest and lowest.
 * `isCompact` is for the log, where it sits next to the readings themselves.
 */
export function Summary({ summary, readings, showDates = false, isCompact = false }) {
  const when = (value) => {
    const reading = readings.find((item) => item.value === value);
    if (!reading || isCompact) return null;
    const slot = slotLabel(reading.slot);
    return showDates ? `${formatShort(reading.date)}, ${slot.toLowerCase()}` : slot;
  };

  return (
    <dl className={`summary panel ${isCompact ? 'summary-compact' : ''}`}>
      <Figure name="Average" value={summary.average} decimals={1} unit="mg/dl" isMain />
      <Figure name="Highest" value={summary.highest} note={when(summary.highest)} />
      <Figure name="Lowest" value={summary.lowest} note={when(summary.lowest)} />
      {!isCompact && <Figure name="Readings" value={summary.count} />}
    </dl>
  );
}

function Figure({ name, value, decimals, unit, note, isMain }) {
  return (
    <div className={isMain ? 'summary-main' : undefined}>
      <dt>{name}</dt>
      <dd>
        {value === null ? '–' : <AnimatedNumber value={value} decimals={decimals} />}{' '}
        {unit && <small>{unit}</small>}
      </dd>
      {note && <dd className="summary-note">{note}</dd>}
    </div>
  );
}
