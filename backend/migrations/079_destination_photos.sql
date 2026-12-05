-- Migration 079: destination photo cache (behind DESTINATION_PHOTO_SEARCH).
-- One row per normalized search query, so a repeat destination never calls Unsplash again.
-- photo_url NULL = Unsplash had no result for the query (remembered for a while, see destinationPhoto.util).

BEGIN;

CREATE TABLE IF NOT EXISTS destination_photos (
  id                UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  query_key         VARCHAR(200) NOT NULL UNIQUE,
  photo_url         TEXT         NULL,
  photographer_name VARCHAR(200) NULL,
  photographer_url  TEXT         NULL,
  unsplash_photo_id VARCHAR(64)  NULL,
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- unsplash_photo_id lets a cached photo be reported to Unsplash's download-tracking endpoint on every
-- later use (DESTINATION_PHOTO_TRACK_USES) without searching again. NULL on rows cached before this column.
-- (Also covers a database that already ran the first shape of this migration.)
ALTER TABLE destination_photos ADD COLUMN IF NOT EXISTS unsplash_photo_id VARCHAR(64) NULL;

COMMIT;
