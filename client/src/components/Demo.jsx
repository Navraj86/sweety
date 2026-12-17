import { useRef, useState } from 'react';
import { formatLong, today } from '../lib/dates.js';
import { ApiError } from '../lib/api.js';
import { sampleDay } from '../lib/sampleData.js';
import { firstEmptySlot, slotLabel } from '../lib/slots.js';
import { summarise } from '../lib/summary.js';
import { Glass } from './Glass.jsx';
import { DayWheel } from './DayWheel.jsx';
import { ReadingForm } from './ReadingForm.jsx';

/** The real log, working on sample readings that only live in this component. */
export function Demo() {
  const [readings, setReadings] = useState(sampleDay);
  const [editing, setEditing] = useState(null);
  const [chosenSlot, setChosenSlot] = useState(null);
  const [hasProblem, setHasProblem] = useState(false);
  const [formVersion, setFormVersion] = useState(0); // a new version starts a fresh form
  const valueRef = useRef(null);

  const slot = chosenSlot ?? editing?.slot ?? firstEmptySlot(readings);
  const summary = summarise(readings);

  function startForm(reading = null) {
    setEditing(reading);
    setChosenSlot(null);
    setHasProblem(false);
    setFormVersion((version) => version + 1);
  }

  function pickSegment(picked) {
    const reading = readings.find((item) => item.slot === picked);
    if (reading || editing) startForm(reading);
    if (!reading) setChosenSlot(picked);
    valueRef.current?.focus({ preventScroll: true });
  }

  async function save(reading) {
    const others = readings.filter((item) => item !== editing);
    if (others.some((item) => item.slot === reading.slot)) {
      const message = `You already have a reading for ${slotLabel(reading.slot).toLowerCase()}.`;
      throw new ApiError(409, message, { slot: message });
    }
    setReadings([...others, { ...reading, id: editing?.id ?? Date.now() }]);
    startForm();
  }

  return (
    <section className="demo glass" aria-label="Try the log with sample readings">
      <Glass refract={false} />
      <div className="demo-panel">
        <div className="demo-bar">
          <h2>{formatLong(today())}</h2>
          <p>Sample readings. Try adding one.</p>
        </div>
        <div className="demo-body">
          <DayWheel
            readings={readings}
            activeSlot={editing?.slot ?? slot}
            onPick={pickSegment}
            mood={hasProblem ? 'worried' : 'calm'}
          />
          <div className="demo-side">
            <ReadingForm
              key={formVersion}
              initial={editing ?? { date: today() }}
              slot={slot}
              onSlotChange={setChosenSlot}
              onSave={save}
              onProblem={setHasProblem}
              onCancel={editing ? () => startForm() : undefined}
              valueRef={valueRef}
            />
            <p className="demo-summary" role="status">
              Average <strong>{summary.average.toFixed(1)}</strong>, highest{' '}
              <strong>{summary.highest}</strong>, lowest <strong>{summary.lowest}</strong>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
