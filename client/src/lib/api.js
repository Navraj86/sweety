export class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields; // { fieldName: message }
  }
}

const OFFLINE = 'Could not reach Sweety. Check your connection and try again.';
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC';

let onSessionExpired = () => {};
export const setSessionExpiredHandler = (handler) => {
  onSessionExpired = handler;
};

async function request(method, path, body) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      // The API uses the time zone to decide whether a date is in the future.
      headers: { 'Content-Type': 'application/json', 'X-Timezone': timeZone },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, OFFLINE);
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (response.ok && data) return data;

  if (response.status === 401) onSessionExpired();
  throw new ApiError(response.status, data?.error?.message ?? OFFLINE, data?.error?.fields);
}

export const api = {
  currentUser: () => request('GET', '/auth/me'),
  register: (details) => request('POST', '/auth/register', details),
  login: (details) => request('POST', '/auth/login', details),
  logout: () => request('POST', '/auth/logout'),

  listReadings: (page, limit) => request('GET', `/readings?page=${page}&limit=${limit}`),
  addReading: (reading) => request('POST', '/readings', reading),
  updateReading: (id, reading) => request('PUT', `/readings/${id}`, reading),
  deleteReading: (id) => request('DELETE', `/readings/${id}`),

  report: (type, date) => request('GET', `/reports/${type}?date=${date}`),

  // For patients
  listDoctors: () => request('GET', '/doctors'),
  addDoctor: (email) => request('POST', '/doctors', { email }),
  removeDoctor: (id) => request('DELETE', `/doctors/${id}`),

  // For doctors
  listPatients: () => request('GET', '/patients'),
  patientReport: (id, type, date) =>
    request('GET', `/patients/${id}/reports/${type}?date=${date}`),
};
