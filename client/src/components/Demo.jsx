import { useState } from 'react';
import { ApiError } from '../lib/api.js';
import { formatLong, today } from '../lib/dates.js';
import { sampleDay } from '../lib/sampleData.js';
import { SLOTS, slotLabel } from '../lib/slots.js';
import { summarise } from '../lib/summary.js';
import { DayWheel } from './DayWheel.jsx';
import { ReadingForm } from './ReadingForm.jsx';

/** The real log, working on sample readings that only live in this component. */
export function Demo() {
  const [readings, setReadings] = useState(sampleDay);
  const [pickedSlot, setPickedSlot] = useState('after_lunch');
  const [formVersion, setFormVersion] = useState(0); // a new version starts a fresh form

  const editing = readings.find((reading) => reading.slot === pickedSlot);
  const summary = summarise(readings);

  function pick(slot) {
    setPickedSlot(slot);
    setFormVersion((version) => version + 1);
  }

  async function save({ date, slot, value }) {
    const taken = readings.some((item) => item.slot === slot && item.id !== editing?.id);
    if (taken) {
      const message = `You already have a reading for ${slotLabel(slot).toLowerCase()}.`;
      throw new ApiError(409, message, { slot: message });
    }
    const others = readings.filter((item) => item !== editing);
    const next = [...others, { id: Date.now(), date, slot, value }];
    setReadings(next);
    pick(SLOTS.find(({ id }) => !next.some((item) => item.slot === id))?.id ?? slot);
  }

  return (
    <section className="demo" aria-label="Try the log with sample readings">
      <div className="demo-bar">
        <h2>{formatLong(today())}</h2>
        <p>Sample readings. Try adding one.</p>
      </div>
      <div className="demo-body">
        <DayWheel readings={readings} activeSlot={pickedSlot} onPick={pick} />
        <div className="demo-side">
          <ReadingForm
            key={formVersion}
            initial={editing ?? { date: today(), slot: pickedSlot }}
            onSave={save}
            hideDate
          />
          <p className="demo-summary" role="status">
            Average <strong>{summary.average.toFixed(1)}</strong>, highest{' '}
            <strong>{summary.highest}</strong>, lowest <strong>{summary.lowest}</strong> from{' '}
            {summary.count} readings.
          </p>
        </div>
      </div>
    </section>
  );
}
