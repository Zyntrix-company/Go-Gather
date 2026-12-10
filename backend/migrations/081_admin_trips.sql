-- Migration 081: trips an admin creates from the panel (behind ADMIN_TRIPS).
-- Additive. Existing rows stay source = 'user'. join_link_paused_at pauses the
-- shared join link; it does not affect people who are already members.

BEGIN;

ALTER TABLE trips
  ADD COLUMN IF NOT EXISTS source VARCHAR(10) NOT NULL DEFAULT 'user',
  ADD COLUMN IF NOT EXISTS admin_created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS join_link_paused_at TIMESTAMPTZ;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'trips_source_check') THEN
    ALTER TABLE trips
      ADD CONSTRAINT trips_source_check CHECK (source IN ('user', 'admin'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_trips_source ON trips (source) WHERE source = 'admin';

COMMIT;
