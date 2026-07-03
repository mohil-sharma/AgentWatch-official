-- Add agent column to llm_request_logs for per-agent budget tracking
ALTER TABLE public.llm_request_logs ADD COLUMN IF NOT EXISTS agent TEXT;

-- Index for agent budget queries
CREATE INDEX IF NOT EXISTS idx_llm_request_logs_agent
  ON public.llm_request_logs (tenant_id, team, agent, request_started_at);
