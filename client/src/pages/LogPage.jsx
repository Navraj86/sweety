import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router';
import { DayWheel } from '../components/DayWheel.jsx';
import { DeleteButton } from '../components/DeleteButton.jsx';
import { ErrorText } from '../components/Field.jsx';
import { ReadingForm } from '../components/ReadingForm.jsx';
import { LoadError } from '../components/StatusMessage.jsx';
import { Summary } from '../components/Summary.jsx';
import { useApi } from '../hooks/useApi.js';
import { api } from '../lib/api.js';
import { addDays, formatLong, today } from '../lib/dates.js';
import { SLOTS, slotLabel } from '../lib/slots.js';
import { summarise } from '../lib/summary.js';

const firstEmptySlot = (readings) =>
  SLOTS.find(({ id }) => !readings.some((reading) => reading.slot === id))?.id ?? SLOTS[0].id;

export function LogPage() {
  // The day and the picked slot live in the URL: /log?date=2026-10-15&slot=morning
  const [params, setParams] = useSearchParams();
  const date = params.get('date') || today();
  const pickedSlot = params.get('slot');

  const loadDay = useCallback(() => api.report('daily', date), [date]);
  const { data, error, loading, reload } = useApi(loadDay);

  const [notice, setNotice] = useState('');
  const [formVersion, setFormVersion] = useState(0); // a new version starts a fresh form
  const [deleteError, setDeleteError] = useState('');

  function show(nextDate, nextSlot) {
    setFormVersion((version) => version + 1);
    setNotice('');
    setDeleteError('');
    setParams(nextSlot ? { date: nextDate, slot: nextSlot } : { date: nextDate });
  }

  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <p className="loading">Loading your readings…</p>;

  // While another day loads, `data` still holds the previous one. Do not mix them up.
  const readings = data.report.to === date ? data.report.readings : [];
  const editing = readings.find((reading) => reading.slot === pickedSlot);
  const initial = editing ?? { date, slot: pickedSlot ?? firstEmptySlot(readings) };

  async function save(reading) {
    setNotice('');
    if (editing) await api.updateReading(editing.id, reading);
    else await api.addReading(reading);
    show(reading.date);
    setNotice(`${slotLabel(reading.slot)} saved: ${reading.value} mg/dl.`);
    reload();
  }

  async function remove() {
    try {
      await api.deleteReading(editing.id);
      show(date);
      setNotice(`${slotLabel(editing.slot)} reading deleted.`);
      reload();
    } catch (problem) {
      setDeleteError(problem.message);
    }
  }

  return (
    <>
      <div className="day-header">
        <h1>
          {date === today() && 'Today, '}
          {formatLong(date)}
        </h1>
        <div className="day-nav">
          <button
            type="button"
            className="button button-icon"
            aria-label="Previous day"
            onClick={() => show(addDays(date, -1))}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <input
            type="date"
            aria-label="Go to date"
            value={date}
            max={today()}
            onChange={(event) => event.target.value && show(event.target.value)}
          />
          <button
            type="button"
            className="button button-icon"
            aria-label="Next day"
            disabled={date >= today()}
            onClick={() => show(addDays(date, 1))}
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="log" aria-busy={loading}>
        <DayWheel
          readings={readings}
          activeSlot={initial.slot}
          onPick={(slot) => show(date, slot)}
        />

        <section className="log-form" aria-label={editing ? 'Edit reading' : 'Add a reading'}>
          <div className="log-form-header">
            <h2>{editing ? 'Edit reading' : 'Add a reading'}</h2>
            {editing && (
              <DeleteButton
                key={editing.id}
                label={`the ${slotLabel(editing.slot)} reading`}
                onDelete={remove}
              />
            )}
          </div>
          {deleteError && <ErrorText>{deleteError}</ErrorText>}
          <ReadingForm
            key={`${formVersion} ${date} ${initial.slot} ${editing?.id}`}
            initial={initial}
            onSave={save}
            onCancel={editing && (() => show(date))}
            autoFocus={Boolean(pickedSlot)}
          />
          <p className="notice" role="status">
            {notice}
          </p>
        </section>
      </div>

      {readings.length > 0 && <Summary summary={summarise(readings)} readings={readings} />}
    </>
  );
}
