import { api } from './api.js';
import { today, weekOf } from './dates.js';

// What the pages load. Each query has a key that names its answer. See useApi.

const HISTORY_PAGE = 60;

/** One day's report, with the readings of the week around it. */
export const dayQuery = (date) => ({
  key: `day ${date}`,
  load: async () => {
    const [{ report }, week] = await Promise.all([api.report('daily', date), loadWeek(date)]);
    return { report, week };
  },
});

async function loadWeek(date) {
  if (date > today()) return [];
  const { from, to } = weekOf(date);
  const end = to > today() ? today() : to;
  const reports = [api.report('month-to-date', end)];
  // A week can start in the month before.
  if (from.slice(0, 7) !== end.slice(0, 7)) reports.push(api.report('monthly', end));
  const answers = await Promise.all(reports);
  return answers
    .flatMap(({ report }) => report.readings)
    .filter((reading) => reading.date >= from && reading.date <= to);
}

export const reportQuery = (type, date) => ({
  key: `report ${type} ${date}`,
  load: () => api.report(type, date),
});

/** The newest readings. Each further page adds older ones to the same list. */
export const historyQuery = (pages) => ({
  key: `history ${pages}`,
  load: async () => {
    const answers = await Promise.all(
      Array.from({ length: pages }, (_, index) => api.listReadings(index + 1, HISTORY_PAGE)),
    );
    return {
      readings: answers.flatMap(({ readings }) => readings),
      total: answers[0].total,
      hasMore: pages < answers[0].totalPages,
    };
  },
});

export const doctorsQuery = { key: 'doctors', load: api.listDoctors };

export const patientsQuery = { key: 'patients', load: api.listPatients };

export const patientReportQuery = (id) => (type, date) => ({
  key: `patient ${id} ${type} ${date}`,
  load: () => api.patientReport(id, type, date),
});
