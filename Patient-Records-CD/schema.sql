-- Run locally:  wrangler d1 execute clinic-db --file=./schema.sql
-- Run in prod:  wrangler d1 execute clinic-db --remote --file=./schema.sql

CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'staff',
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS patients (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  age         INTEGER,
  address     TEXT,
  id_no       TEXT,
  phone       TEXT,
  visit       TEXT,
  diagnosis   TEXT,
  note        TEXT,
  created_by  TEXT REFERENCES users(id),
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_patients_name  ON patients(name);
CREATE INDEX IF NOT EXISTS idx_patients_id_no ON patients(id_no);
