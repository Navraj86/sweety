import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { clearAnswers } from '../hooks/useApi.js';
import { api } from '../lib/api.js';
import { SharingPage } from './SharingPage.jsx';

vi.mock('../lib/api.js', () => ({
  api: { listDoctors: vi.fn(), addDoctor: vi.fn(), removeDoctor: vi.fn() },
}));

const MEHTA = { id: 2, name: 'Dr Mehta', email: 'mehta@example.com' };

beforeEach(clearAnswers);

it('shares with a doctor and stops again', async () => {
  let doctors = [];
  api.listDoctors.mockImplementation(async () => ({ doctors }));
  api.addDoctor.mockImplementation(async () => {
    doctors = [MEHTA];
    return { doctor: MEHTA };
  });
  api.removeDoctor.mockImplementation(async () => {
    doctors = [];
  });
  const user = userEvent.setup();
  render(<SharingPage />);

  await user.type(await screen.findByLabelText("Doctor's email"), MEHTA.email);
  await user.click(screen.getByRole('button', { name: 'Share my reports' }));
  expect(api.addDoctor).toHaveBeenCalledWith(MEHTA.email);
  expect(await screen.findByText('Dr Mehta can now see your reports')).toBeVisible();

  await user.click(await screen.findByRole('button', { name: 'Stop sharing with Dr Mehta' }));
  expect(api.removeDoctor).toHaveBeenCalledWith(MEHTA.id);
  expect(await screen.findByText(/Nobody yet/)).toBeVisible();
});

it('shows why a doctor could not be added', async () => {
  api.listDoctors.mockResolvedValue({ doctors: [] });
  const message = 'There is no doctor account with this email.';
  api.addDoctor.mockRejectedValue(Object.assign(new Error(message), { fields: { email: message } }));
  const user = userEvent.setup();
  render(<SharingPage />);

  await user.type(await screen.findByLabelText("Doctor's email"), 'nobody@example.com');
  await user.click(screen.getByRole('button', { name: 'Share my reports' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(message);
});
