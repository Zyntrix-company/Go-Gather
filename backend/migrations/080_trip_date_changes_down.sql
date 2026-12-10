-- Rollback 080: drop trip date-change history.
-- Switch TRIP_DATE_ITINERARY_SYNC off before rolling back.

BEGIN;

DROP TABLE IF EXISTS trip_date_change_dismissals;
DROP TABLE IF EXISTS trip_date_changes;

COMMIT;
