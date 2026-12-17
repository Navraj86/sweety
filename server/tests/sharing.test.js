import { beforeEach, describe, expect, it } from 'vitest';
import { query } from '../src/db.js';
import { aReading, resetDatabase, signUp } from './helpers.js';

const DOCTOR = 'mehta@example.com';

let asha; // user 1
let doctor; // user 2

beforeEach(async () => {
  await resetDatabase();
  asha = await signUp('asha@example.com');
  doctor = await signUp(DOCTOR, { name: 'Dr Mehta', role: 'doctor' });
  await asha.post('/api/readings').send(aReading()).expect(201);
});

const share = (client = asha, email = DOCTOR) => client.post('/api/doctors').send({ email });
const ashasReport = () => doctor.get('/api/patients/1/reports/daily?date=2026-10-15');

describe('a doctor', () => {
  it("sees a patient's report only while the patient shares it", async () => {
    await ashasReport().expect(404);

    await share().expect(201);
    const res = await ashasReport().expect(200);
    expect(res.body.report.summary.average).toBe(104);

    await asha.delete('/api/doctors/2').expect(204);
    await ashasReport().expect(404);
  });

  it('sees a change to a reading straight away', async () => {
    await share();
    await ashasReport().expect(200);
    await asha.put('/api/readings/1').send(aReading({ value: 130 })).expect(200);
    expect((await ashasReport()).body.report.summary.average).toBe(130);
  });

  it('lists only their own patients', async () => {
    await signUp('ravi@example.com', { name: 'Ravi' }); // shares with nobody
    await share();
    const { body } = await doctor.get('/api/patients').expect(200);
    expect(body.patients).toEqual([
      { id: 1, name: 'Asha', email: 'asha@example.com', lastReading: '2026-10-15' },
    ]);
  });

  it('cannot reach readings, even those of a patient', async () => {
    await share();
    await doctor.get('/api/readings').expect(403);
    await doctor.put('/api/readings/1').send(aReading({ value: 500 })).expect(403);
    await doctor.delete('/api/readings/1').expect(403);
    const { rows } = await query('SELECT value FROM readings');
    expect(rows).toEqual([{ value: 104 }]);
  });
});

describe('a patient', () => {
  it('cannot open the pages of a doctor', async () => {
    await share();
    const ravi = await signUp('ravi@example.com');
    await ravi.get('/api/patients').expect(403);
    await ravi.get('/api/patients/1/reports/daily').expect(403);
  });

  it('sees and removes only their own doctors', async () => {
    await share();
    const ravi = await signUp('ravi@example.com');
    expect((await ravi.get('/api/doctors')).body.doctors).toEqual([]);
    await ravi.delete('/api/doctors/2').expect(204); // changes nothing for Asha

    const { body } = await asha.get('/api/doctors').expect(200);
    expect(body.doctors).toEqual([{ id: 2, name: 'Dr Mehta', email: DOCTOR }]);
  });

  it.each([
    ['', 400, "Please enter your doctor's email."],
    ['asha@example.com', 404, 'There is no doctor account with this email.'], // a patient
    ['MEHTA@example.com ', 409, 'You already share your reports with Dr Mehta.'],
  ])('gets a clear message for the email "%s"', async (email, status, message) => {
    await share().expect(201);
    const res = await share(asha, email).expect(status);
    expect(res.body.error.fields.email).toBe(message);
  });
});
