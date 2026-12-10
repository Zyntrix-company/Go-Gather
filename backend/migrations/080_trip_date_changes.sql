-- Migration 080: history of trip date changes (behind TRIP_DATE_ITINERARY_SYNC).
-- Additive only. Activities are never deleted; "outside your dates" is computed from
-- trip_activities.activity_date against the trip range, not stored here.
-- moved is the Undo list: [{id, from, to}]. itinerary_status 'pending' means the dates
-- changed but the itinerary was not reconciled (Swee, or an older app that skipped the question).

BEGIN;

CREATE TABLE IF NOT EXISTS trip_date_changes (
  id               UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id          UUID         NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  changed_by       UUID         REFERENCES users(id) ON DELETE SET NULL,
  old_start        DATE         NOT NULL,
  old_end          DATE         NOT NULL,
  new_start        DATE         NOT NULL,
  new_end          DATE         NOT NULL,
  itinerary_mode   VARCHAR(8)   NOT NULL DEFAULT 'none' CHECK (itinerary_mode IN ('none', 'keep', 'shift')),
  itinerary_status VARCHAR(12)  NOT NULL DEFAULT 'not_needed' CHECK (itinerary_status IN ('not_needed', 'applied', 'pending')),
  shift_days       INTEGER      NOT NULL DEFAULT 0,
  moved            JSONB        NOT NULL DEFAULT '[]',
  outside_count    INTEGER      NOT NULL DEFAULT 0,
  undone_at        TIMESTAMPTZ,
  created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_trip_date_changes_trip
  ON trip_date_changes (trip_id, created_at DESC);

CREATE TABLE IF NOT EXISTS trip_date_change_dismissals (
  change_id UUID NOT NULL REFERENCES trip_date_changes(id) ON DELETE CASCADE,
  user_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (change_id, user_id)
);

COMMIT;
