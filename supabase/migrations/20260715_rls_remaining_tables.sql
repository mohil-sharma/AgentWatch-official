-- RLS Policies for remaining tenant-scoped tables (defense-in-depth)
-- Even though code uses service_role (bypasses RLS), these policies protect against key leakage.

-- team_budgets
ALTER TABLE public.team_budgets ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'service_role_only_on_team_budgets' AND tablename = 'team_budgets'
  ) THEN
    CREATE POLICY service_role_only_on_team_budgets ON public.team_budgets
      FOR ALL USING (auth.role() = 'service_role')
      WITH CHECK (auth.role() = 'service_role');
  END IF;
END $$;

-- teams
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'service_role_only_on_teams' AND tablename = 'teams'
  ) THEN
    CREATE POLICY service_role_only_on_teams ON public.teams
      FOR ALL USING (auth.role() = 'service_role')
      WITH CHECK (auth.role() = 'service_role');
  END IF;
END $$;

-- tenant_residency
ALTER TABLE public.tenant_residency ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'service_role_only_on_tenant_residency' AND tablename = 'tenant_residency'
  ) THEN
    CREATE POLICY service_role_only_on_tenant_residency ON public.tenant_residency
      FOR ALL USING (auth.role() = 'service_role')
      WITH CHECK (auth.role() = 'service_role');
  END IF;
END $$;

-- compliance_reports
ALTER TABLE public.compliance_reports ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'service_role_only_on_compliance_reports' AND tablename = 'compliance_reports'
  ) THEN
    CREATE POLICY service_role_only_on_compliance_reports ON public.compliance_reports
      FOR ALL USING (auth.role() = 'service_role')
      WITH CHECK (auth.role() = 'service_role');
  END IF;
END $$;
