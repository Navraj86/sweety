import { Plus } from 'lucide-react';
import { SLOTS, slotLabel } from '../lib/slots.js';

/**
 * The day as a citrus cut in four. The slots read left to right, then down, in the
 * same places as in the reading form. Recorded segments are filled in.
 */
export function DayWheel({ readings, activeSlot, onPick }) {
  return (
    <div className="wheel" role="group" aria-label="Readings for this day">
      {SLOTS.map(({ id, label, hint }) => {
        const reading = readings.find((item) => item.slot === id);
        return (
          <button
            key={id}
            type="button"
            className={`segment segment-${id} ${reading ? 'is-filled' : ''}`}
            aria-pressed={activeSlot === id}
            aria-label={
              reading
                ? `${slotLabel(id)}: ${reading.value} mg/dl. Edit this reading`
                : `${slotLabel(id)}: no reading yet. Add one`
            }
            onClick={() => onPick(id)}
          >
            <span className="segment-label">
              {label}
              {hint && <span className="segment-hint">{hint}</span>}
            </span>
            {reading ? (
              <span className="segment-value">{reading.value}</span>
            ) : (
              <span className="segment-add">
                <Plus size={20} strokeWidth={2.5} aria-hidden="true" /> Add
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
