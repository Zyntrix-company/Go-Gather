-- Rollback 081: drop admin-trip columns.
-- Switch ADMIN_TRIPS off before rolling back. Trips already created stay;
-- they just lose the admin marker, the pause switch and who created them.

BEGIN;

DROP INDEX IF EXISTS idx_trips_source;

ALTER TABLE trips DROP CONSTRAINT IF EXISTS trips_source_check;

ALTER TABLE trips
  DROP COLUMN IF EXISTS join_link_paused_at,
  DROP COLUMN IF EXISTS admin_created_by,
  DROP COLUMN IF EXISTS source;

COMMIT;
