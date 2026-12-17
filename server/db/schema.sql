-- Safe to run more than once.

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name          TEXT        NOT NULL,
  email         TEXT        NOT NULL UNIQUE, -- always stored in lower case
  password_hash TEXT        NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS readings (
  id           INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id      INTEGER     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  reading_date DATE        NOT NULL,
  slot         TEXT        NOT NULL
    CHECK (slot IN ('morning', 'after_breakfast', 'after_lunch', 'after_dinner')),
  value        INTEGER     NOT NULL CHECK (value BETWEEN 40 AND 600), -- mg/dl
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- One reading per slot per day. With four slots, this also caps a day at four
  -- readings, even if two requests arrive at the same moment.
  -- The index behind it serves every query we make (by user, then date).
  CONSTRAINT one_reading_per_slot UNIQUE (user_id, reading_date, slot)
);

-- Added after the first version, so that an existing database gets it as well.
ALTER TABLE users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'patient'
  CHECK (role IN ('patient', 'doctor'));

-- Which doctors may see a patient's reports. The patient adds and removes them.
CREATE TABLE IF NOT EXISTS patient_doctors (
  patient_id INTEGER     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  doctor_id  INTEGER     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (patient_id, doctor_id)
);
CREATE INDEX IF NOT EXISTS patient_doctors_by_doctor ON patient_doctors (doctor_id);
