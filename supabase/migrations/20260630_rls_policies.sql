-- RLS Policies for AgentWatch (C8 fix)
-- Defense-in-depth: Even though code uses service_role (bypasses RLS),
-- these policies protect against key leakage.

-- Enable RLS on all tenant-scoped tables (already enabled, but ensuring)
ALTER TABLE public.llm_request_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Per-tenant isolation policy for llm_request_logs
-- Uses JWT claims when called with user JWT; service_role bypasses RLS entirely
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'tenant_isolation_logs' AND tablename = 'llm_request_logs'
  ) THEN
    CREATE POLICY tenant_isolation_logs ON public.llm_request_logs
      FOR ALL
      USING (
        tenant_id = COALESCE(
          current_setting('request.jwt.claims', true)::json->>'tenant_id',
          current_setting('request.jwt.claims', true)
        )
      );
  END IF;
END $$;

-- Per-tenant isolation policy for audit_logs
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'tenant_isolation_audit' AND tablename = 'audit_logs'
  ) THEN
    CREATE POLICY tenant_isolation_audit ON public.audit_logs
      FOR ALL
      USING (
        tenant_id = COALESCE(
          current_setting('request.jwt.claims', true)::json->>'tenant_id',
          current_setting('request.jwt.claims', true)
        )
      );
  END IF;
END $$;
