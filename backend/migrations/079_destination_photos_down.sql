-- Rollback 079: drop the destination photo cache.
-- Switch DESTINATION_PHOTO_SEARCH off before rolling back — the flag-on code reads this table
-- (it would only log a warning and fall back, but there is no reason to leave it on).

BEGIN;

DROP TABLE IF EXISTS destination_photos;

COMMIT;
