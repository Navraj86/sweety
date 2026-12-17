import { useId, useState } from 'react';
import { today } from '../lib/dates.js';
import { SLOTS } from '../lib/slots.js';
import { validateReading } from '../lib/validateReading.js';
import { DatePicker } from './DatePicker.jsx';
import { ErrorText, Field } from './Field.jsx';

/**
 * Adds a reading, or edits one when `initial.id` is set.
 *
 * The slot belongs to the parent, so the form and the day wheel always agree.
 * A new reading goes to the day on screen. The date can be changed only while
 * editing, to move a reading that was saved under the wrong day.
 *
 * `onSave` receives { date, slot, value } and may throw an error with a `fields`
 * map ({ slot: 'message' }), which is shown next to the matching input.
 * `onProblem` is told whether the form currently has something to correct.
 * Give the form a new `key` to start again with fresh values.
 */
export function ReadingForm({ initial, slot, onSlotChange, onSave, onCancel, onProblem, valueRef, autoFocus }) {
  const radioName = useId();
  const [date, setDate] = useState(initial.date);
  const [value, setValue] = useState(String(initial.value ?? ''));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const isEditing = Boolean(initial.id);

  function clearError(field) {
    setErrors((current) => ({ ...current, [field]: undefined }));
    onProblem?.(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const problems = validateReading({ date, value }, today());
    setErrors(problems);
    if (problems.value) event.currentTarget.querySelector('.value-input').focus();
    if (Object.keys(problems).length > 0) {
      onProblem?.(true);
      return;
    }

    setSaving(true);
    try {
      await onSave({ date, slot, value: Number(value) });
    } catch (error) {
      const hasFields = Object.keys(error.fields ?? {}).length > 0;
      setErrors(hasFields ? error.fields : { form: error.message });
      onProblem?.(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="reading-form" onSubmit={handleSubmit} noValidate>
      <Field
        label="Glucose value"
        // A text input on purpose: number inputs hide what was typed when it is invalid.
        ref={valueRef}
        inputMode="numeric"
        autoComplete="off"
        className="value-input"
        suffix="mg/dl"
        autoFocus={autoFocus}
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          clearError('value');
        }}
        error={errors.value}
      />

      <fieldset className="slot-picker">
        <legend>Time slot</legend>
        <div className="slot-options">
          {SLOTS.map(({ id, label, hint }) => (
            <label key={id} className="slot-option">
              <input
                type="radio"
                name={radioName}
                value={id}
                checked={slot === id}
                onChange={() => {
                  onSlotChange(id);
                  clearError('slot');
                }}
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

      {isEditing && (
        <div className="field">
          <span className="field-label" aria-hidden="true">
            Date
          </span>
          <DatePicker
            label="Date"
            value={date}
            max={today()}
            onChange={(next) => {
              setDate(next);
              clearError('date');
            }}
          />
        </div>
      )}
      {errors.date && <ErrorText>{errors.date}</ErrorText>}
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
