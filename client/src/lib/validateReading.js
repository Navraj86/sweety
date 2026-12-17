// The same rules as the API, checked here first so the user gets an instant answer.
// Rules that depend on other readings (one per slot, four per day) are left to the API.

export function validateReading({ date, value }, today) {
  const errors = {};
  const number = Number(value);

  if (value.trim() === '') {
    errors.value = 'Please enter a glucose value.';
  } else if (Number.isNaN(number) || number < 40 || number > 600) {
    errors.value = 'Value must be between 40 and 600 mg/dl.';
  } else if (!Number.isInteger(number)) {
    errors.value = 'Value must be a whole number.';
  }

  if (!date) errors.date = 'Please choose a valid date.';
  else if (date > today) errors.date = 'Date cannot be in the future.';

  return errors;
}
