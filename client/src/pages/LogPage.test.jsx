import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../lib/api.js';
import { LogPage } from './LogPage.jsx';

vi.mock('../lib/api.js', () => ({ api: { report: vi.fn(), addReading: vi.fn() } }));

describe('LogPage', () => {
  beforeEach(() => {
    api.report.mockImplementation(async (type, date) => ({
      report: { type, from: date, to: date, readings: [] },
    }));
    api.addReading.mockResolvedValue({});
  });

  it('saves a reading under the day that was picked', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/log?date=2026-10-15']}>
        <LogPage />
      </MemoryRouter>,
    );

    await user.click(await screen.findByRole('button', { name: 'Previous day' }));
    expect(await screen.findByRole('heading', { name: /14 October/ })).toBeVisible();
    await user.type(screen.getByLabelText('Glucose value'), '104');
    await user.click(screen.getByRole('button', { name: 'Add reading' }));

    expect(api.addReading).toHaveBeenCalledWith({
      date: '2026-10-14',
      slot: 'morning',
      value: 104,
    });
  });
});
