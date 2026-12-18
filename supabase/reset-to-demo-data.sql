-- ============================================================================
-- Leaves only the demo data visible on the public site.
-- Run in the Supabase SQL Editor AFTER seed.sql. Not part of the migrations.
--
-- * Archives every listing that is not demo data (nothing is deleted).
-- * Removes impact logs that are not from demo listings, so the totals match
--   the demo data. They are copied to backup.transaction_impact_logs first.
-- ============================================================================
BEGIN;

-- The backup schema is not exposed by the Supabase API.
CREATE SCHEMA IF NOT EXISTS backup;
REVOKE ALL ON SCHEMA backup FROM PUBLIC;
CREATE TABLE IF NOT EXISTS backup.listing_status (
  id UUID PRIMARY KEY, status public.listing_status, archived_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS backup.transaction_impact_logs (
  LIKE public.transaction_impact_logs INCLUDING ALL
);

INSERT INTO backup.listing_status (id, status)
SELECT id, status FROM public.listings
WHERE id::text NOT LIKE '22222222-2222-4222-8222-2222222222%' AND status <> 'ARCHIVED'
ON CONFLICT (id) DO NOTHING;

INSERT INTO backup.transaction_impact_logs
SELECT * FROM public.transaction_impact_logs
WHERE listing_id IS NULL OR listing_id::text NOT LIKE '22222222-2222-4222-8222-2222222222%'
ON CONFLICT (id) DO NOTHING;

UPDATE public.listings SET status = 'ARCHIVED'
WHERE id::text NOT LIKE '22222222-2222-4222-8222-2222222222%' AND status <> 'ARCHIVED';

DELETE FROM public.transaction_impact_logs
WHERE listing_id IS NULL OR listing_id::text NOT LIKE '22222222-2222-4222-8222-2222222222%';

COMMIT;

-- Check: should match the totals on the homepage and /impact.
SELECT count(*) AS items, sum(waste_diverted_kg) AS kg, sum(money_saved_estimated) AS egp
FROM public.transaction_impact_logs;
