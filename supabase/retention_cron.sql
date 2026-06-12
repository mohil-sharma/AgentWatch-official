-- =============================================================================
-- AgentWatch Retention Policy — Run in Supabase SQL Editor
-- =============================================================================

-- 1. Ensure the pg_cron extension is enabled:
-- You can verify this in the Supabase Dashboard under Database -> Extensions.
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- 2. Check if the job is already scheduled:
-- SELECT * FROM cron.job WHERE jobname = 'purge-old-logs';

-- 3. If it is NOT scheduled (returns no rows), schedule it to run daily at 2am:
SELECT cron.schedule(
  'purge-old-logs',
  '0 2 * * *',  -- 2am daily
  $$SELECT purge_old_logs();$$
);

-- Note: The purge_old_logs() function was created in Phase 2B (hardening.sql) 
-- and deletes records older than 90 days to prevent free-tier storage from filling up.
