import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { addDays, today } from '../lib/dates.js';
import { ReadingForm } from './ReadingForm.jsx';

/** Holds the slot, as the log page does. */
function Harness({ onSave, initial }) {
  const [slot, setSlot] = useState(initial.slot);
  return <ReadingForm initial={initial} slot={slot} onSlotChange={setSlot} onSave={onSave} />;
}

function renderForm({ onSave = vi.fn(), ...initial } = {}) {
  render(<Harness initial={{ date: today(), slot: 'morning', ...initial }} onSave={onSave} />);
  return { onSave, user: userEvent.setup() };
}

const valueInput = () => screen.getByLabelText('Glucose value');
const submit = (user) => user.click(screen.getByRole('button', { name: 'Add reading' }));

describe('ReadingForm', () => {
  it('saves the value as a number, with its slot and date', async () => {
    const { user, onSave } = renderForm();

    await user.type(valueInput(), '104');
    await user.click(screen.getByLabelText('After lunch'));
    await submit(user);

    expect(onSave).toHaveBeenCalledWith({ date: today(), slot: 'after_lunch', value: 104 });
  });

  it.each([
    ['', 'Please enter a glucose value.'],
    ['39', 'Value must be between 40 and 600 mg/dl.'],
    ['601', 'Value must be between 40 and 600 mg/dl.'],
    ['high', 'Value must be between 40 and 600 mg/dl.'],
    ['104.5', 'Value must be a whole number.'],
  ])('explains what is wrong with "%s" and does not save', async (text, message) => {
    const { user, onSave } = renderForm();

    if (text) await user.type(valueInput(), text);
    await submit(user);

    expect(valueInput()).toHaveAccessibleDescription(message);
    expect(valueInput()).toBeInvalid();
    expect(valueInput()).toHaveFocus();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('clears the error as soon as the value is corrected', async () => {
    const { user } = renderForm();

    await submit(user);
    await user.type(valueInput(), '1');

    expect(valueInput()).toBeValid();
  });

  it('rejects a date in the future', async () => {
    const { user, onSave } = renderForm({ date: addDays(today(), 1) });

    await user.type(valueInput(), '104');
    await submit(user);

    expect(screen.getByText('Date cannot be in the future.')).toBeVisible();
    expect(onSave).not.toHaveBeenCalled();
  });

  it('shows what the API says about a slot that is taken', async () => {
    const message = 'You already have an After lunch reading for this date.';
    const onSave = vi.fn().mockRejectedValue({ fields: { slot: message } });
    const { user } = renderForm({ slot: 'after_lunch', onSave });

    await user.type(valueInput(), '150');
    await submit(user);

    expect(await screen.findByText(message)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Add reading' })).toBeEnabled();
  });

  it('starts with the current values when editing, and lets the date change', async () => {
    const { user, onSave } = renderForm({
      id: 7,
      slot: 'after_dinner',
      value: 133,
      date: '2026-10-15',
    });

    expect(valueInput()).toHaveValue('133');
    expect(screen.getByLabelText('After dinner')).toBeChecked();

    await user.click(screen.getByRole('button', { name: 'Date: 15 Oct 2026' }));
    await user.click(screen.getByRole('gridcell', { name: /14 October 2026/ }));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(onSave).toHaveBeenCalledWith({ date: '2026-10-14', slot: 'after_dinner', value: 133 });
  });
});
