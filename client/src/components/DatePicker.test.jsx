import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DatePicker } from './DatePicker.jsx';

async function open(value, max = '2026-12-17') {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(<DatePicker label="Go to date" value={value} max={max} onChange={onChange} />);
  await user.click(screen.getByRole('button', { name: /Go to date/ }));
  return { user, onChange };
}

describe('DatePicker', () => {
  it('starts on the chosen day and can be used with the keyboard alone', async () => {
    const { user, onChange } = await open('2026-03-31');
    expect(screen.getByRole('gridcell', { name: /31 March 2026/ })).toHaveFocus();

    // A month back from the 31st is the last day of February, a week up from there the 21st.
    await user.keyboard('{PageUp}{ArrowUp}{Enter}');

    expect(onChange).toHaveBeenCalledWith('2026-02-21');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Go to date/ })).toHaveFocus();
  });

  it('does not go past the last allowed day', async () => {
    const { user } = await open('2026-12-16');

    await user.keyboard('{ArrowDown}');

    expect(screen.getByRole('gridcell', { name: /17 December 2026/ })).toHaveFocus();
    expect(screen.getByRole('gridcell', { name: /18 December 2026/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
  });

  it('closes without a change on Escape', async () => {
    const { user, onChange } = await open('2026-12-16');

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });
});
