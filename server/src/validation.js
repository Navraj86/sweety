import { isValidDate } from './dates.js';

export const MIN_VALUE = 40;
export const MAX_VALUE = 600;
export const MAX_READINGS_PER_DAY = 4;

export const SLOT_LABELS = {
  morning: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

export const ROLES = ['patient', 'doctor'];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72; // bcrypt ignores everything after this

// Each validator returns a { field: message } map. An empty map means valid.

export function validateRegistration({ name, email, password, role }) {
  const errors = {};

  if (!name) errors.name = 'Please enter your name.';
  else if (name.length > 100) errors.name = 'Name must be 100 characters or fewer.';

  if (!email) errors.email = 'Please enter your email.';
  else if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) errors.password = 'Please choose a password.';
  else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  } else if (Buffer.byteLength(password) > MAX_PASSWORD_BYTES) {
    errors.password = `Password must be ${MAX_PASSWORD_BYTES} characters or fewer.`;
  }

  if (!ROLES.includes(role)) errors.role = 'Please choose a type of account.';

  return errors;
}

/** Checks everything that can be decided without looking at the user's other readings. */
export function validateReading({ date, slot, value }, today) {
  const errors = {};

  if (value === undefined || value === null || value === '') {
    errors.value = 'Please enter a glucose value.';
  } else if (typeof value !== 'number' || value < MIN_VALUE || value > MAX_VALUE) {
    errors.value = `Value must be between ${MIN_VALUE} and ${MAX_VALUE} mg/dl.`;
  } else if (!Number.isInteger(value)) {
    errors.value = 'Value must be a whole number.';
  }

  if (!Object.hasOwn(SLOT_LABELS, String(slot))) errors.slot = 'Please choose a time slot.';

  if (!isValidDate(date)) errors.date = 'Please choose a valid date.';
  else if (date > today) errors.date = 'Date cannot be in the future.';

  return errors;
}
