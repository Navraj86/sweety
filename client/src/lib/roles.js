export const ROLES = [
  { id: 'patient', label: 'Patient' },
  { id: 'doctor', label: 'Doctor' },
];

export const isDoctor = (user) => user?.role === 'doctor';

/** Where this user lands after logging in. */
export const homeOf = (user) => (isDoctor(user) ? '/patients' : '/log');
export const openLabel = (user) => (isDoctor(user) ? 'Open your patients' : 'Open your log');
