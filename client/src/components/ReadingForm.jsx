import { useState } from 'react';
import { today } from '../lib/dates.js';
import { SLOTS } from '../lib/slots.js';
import { validateReading } from '../lib/validateReading.js';
import { ErrorText, Field } from './Field.jsx';

/**
 * Adds a reading, or edits one when `initial.id` is set.
 * `onSave` receives { date, slot, value } and may throw an error with a `fields`
 * map ({ slot: 'message' }), which is shown next to the matching input.
 *
 * Give it a `key` that changes with `initial` so it starts again with fresh values.
 */
export function ReadingForm({ initial, onSave, onCancel, hideDate = false, autoFocus = false }) {
  const [date, setDate] = useState(initial.date);
  const [slot, setSlot] = useState(initial.slot);
  const [value, setValue] = useState(String(initial.value ?? ''));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const isEditing = Boolean(initial.id);

  async function handleSubmit(event) {
    event.preventDefault();
    const problems = validateReading({ date, value }, today());
    setErrors(problems);
    if (Object.keys(problems).length > 0) return;

    setSaving(true);
    try {
      await onSave({ date, slot, value: Number(value) });
    } catch (error) {
      const hasFields = Object.keys(error.fields ?? {}).length > 0;
      setErrors(hasFields ? error.fields : { form: error.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="reading-form" onSubmit={handleSubmit} noValidate>
      <Field
        label="Glucose value"
        // Text rather than number: number inputs hide what was typed when it is invalid.
        type="text"
        inputMode="numeric"
        autoComplete="off"
        className="value-input"
        suffix="mg/dl"
        autoFocus={autoFocus}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        error={errors.value}
      />

      <fieldset className="slot-picker">
        <legend>Time slot</legend>
        <div className="slot-options">
          {SLOTS.map(({ id, label, hint }) => (
            <label key={id} className="slot-option">
              <input
                type="radio"
                name="slot"
                value={id}
                checked={slot === id}
                onChange={() => setSlot(id)}
              />
              <span>
                {label}
                {hint && ` (${hint})`}
              </span>
            </label>
          ))}
        </div>
        {errors.slot && <ErrorText>{errors.slot}</ErrorText>}
      </fieldset>

      {!hideDate && (
        <Field
          label="Date"
          type="date"
          value={date}
          max={today()}
          onChange={(event) => setDate(event.target.value)}
          error={errors.date}
        />
      )}

      {errors.form && <ErrorText>{errors.form}</ErrorText>}

      <div className="form-actions">
        <button type="submit" className="button button-primary" disabled={saving}>
          {saving ? 'Saving…' : isEditing ? 'Save changes' : 'Add reading'}
        </button>
        {onCancel && (
          <button type="button" className="button button-quiet" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
