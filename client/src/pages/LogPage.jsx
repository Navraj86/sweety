import { ChevronLeft, ChevronRight, CircleCheck } from 'lucide-react';
import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { DatePicker } from '../components/DatePicker.jsx';
import { DayWheel } from '../components/DayWheel.jsx';
import { DeleteButton } from '../components/DeleteButton.jsx';
import { ErrorText } from '../components/Field.jsx';
import { ReadingForm } from '../components/ReadingForm.jsx';
import { Loading, LoadError } from '../components/StatusMessage.jsx';
import { Summary } from '../components/Summary.jsx';
import { Sweety } from '../components/Sweety.jsx';
import { WeekStrip } from '../components/WeekStrip.jsx';
import { useApi } from '../hooks/useApi.js';
import { api } from '../lib/api.js';
import { addDays, formatLong, isDate, today } from '../lib/dates.js';
import { dayQuery } from '../lib/queries.js';
import { firstEmptySlot, SLOTS, slotLabel } from '../lib/slots.js';
import { summarise } from '../lib/summary.js';

export function LogPage() {
  // /log?date=2026-10-15&edit=morning opens that day with that reading in the form.
  // With slot=morning instead, the form is ready to add one there.
  const [params, setParams] = useSearchParams();
  const date = isDate(params.get('date')) ? params.get('date') : today();
  const isFuture = date > today();

  const { data, error, loading, reload } = useApi(dayQuery(date));

  const valueRef = useRef(null);
  const [chosenSlot, setChosenSlot] = useState(() => {
    const asked = params.get('slot');
    return SLOTS.some(({ id }) => id === asked) ? asked : null; // null: let the app suggest one
  });
  const [hasProblem, setHasProblem] = useState(false);
  const [formVersion, setFormVersion] = useState(0); // a new version starts a fresh form
  const [notice, setNotice] = useState('');
  const [deleteError, setDeleteError] = useState('');

  /** Moves to a day, with one of its readings in the form when `edit` names its slot. */
  function show(nextDate, edit) {
    setChosenSlot(null);
    setHasProblem(false);
    setFormVersion((version) => version + 1);
    setNotice('');
    setDeleteError('');
    setParams(edit ? { date: nextDate, edit } : { date: nextDate });
  }

  if (error) return <LoadError error={error} onRetry={reload} />;
  if (!data) return <Loading>Loading your readings…</Loading>;

  // While another day loads, `data` still holds the previous one. Do not mix them up.
  const isCurrent = data.report.to === date;
  const readings = isCurrent ? data.report.readings : [];
  const editing = readings.find((reading) => reading.slot === params.get('edit'));
  const slot = chosenSlot ?? editing?.slot ?? firstEmptySlot(readings);
  const isFull = readings.length === SLOTS.length;

  function pickSegment(picked) {
    const isFilled = readings.some((reading) => reading.slot === picked);
    if (isFilled) {
      show(date, picked);
      return;
    }
    if (editing) show(date);
    setChosenSlot(picked);
    valueRef.current?.focus();
  }

  async function save(reading) {
    setNotice('');
    if (editing) await api.updateReading(editing.id, reading);
    else await api.addReading(reading);
    show(reading.date);
    setNotice(`${slotLabel(reading.slot)} saved: ${reading.value} mg/dl`);
    reload();
  }

  async function remove() {
    try {
      await api.deleteReading(editing.id);
      show(date);
      setNotice(`${slotLabel(editing.slot)} reading deleted`);
      reload();
    } catch (problem) {
      setDeleteError(problem.message);
    }
  }

  const [weekday, ...dayAndMonth] = formatLong(date).split(' ');

  return (
    <>
      <div className="day-header">
        <h1>
          {date === today() ? 'Today' : weekday}
          <span>
            {date === today() && `, ${weekday}`} {dayAndMonth.join(' ')}
          </span>
        </h1>
        <div className="day-nav">
          {date !== today() && (
            <button type="button" className="button button-quiet" onClick={() => show(today())}>
              Today
            </button>
          )}
          <button
            type="button"
            className="button button-icon"
            aria-label="Previous day"
            onClick={() => show(addDays(date, -1))}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <DatePicker label="Go to date" value={date} max={today()} onChange={(next) => show(next)} />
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

      <WeekStrip date={date} readings={data.week} onPick={(day) => show(day)} />

      <div className="log" aria-busy={loading}>
        <DayWheel
          readings={readings}
          activeSlot={isFull && !editing ? null : (editing?.slot ?? slot)}
          onPick={pickSegment}
          mood={hasProblem ? 'worried' : 'calm'}
        />

        <div className="log-side">
          <Summary summary={summarise(readings)} readings={readings} isCompact />
          <section className="log-form panel" aria-label={editing ? 'Edit reading' : 'Add a reading'}>
            <div className="log-form-header">
              <h2>{editing ? 'Edit reading' : isFull ? 'All four are in' : 'Add a reading'}</h2>
              {editing && (
                <DeleteButton
                  key={editing.id}
                  label={`the ${slotLabel(editing.slot)} reading`}
                  onDelete={remove}
                />
              )}
            </div>
            {deleteError && <ErrorText>{deleteError}</ErrorText>}
            {isFuture && <ErrorText>Date cannot be in the future.</ErrorText>}

            {isFull && !editing && (
              <div className="all-done">
                <Sweety size={84} mood="happy" />
                <p>You can add only 4 readings per day. Pick one to change or delete it.</p>
              </div>
            )}
            {!isFuture && (editing || !isFull) && (
              <ReadingForm
                // The date is part of the key, so a form never keeps the day it was opened on.
                key={`${date} ${formVersion} ${editing?.id}`}
                initial={editing ?? { date }}
                slot={slot}
                onSlotChange={setChosenSlot}
                onSave={save}
                onProblem={setHasProblem}
                onCancel={editing && (() => show(date))}
                valueRef={valueRef}
                autoFocus={Boolean(editing)}
              />
            )}

            <p className="notice" role="status">
              {notice && (
                <>
                  <CircleCheck size={20} aria-hidden="true" /> {notice}
                </>
              )}
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
