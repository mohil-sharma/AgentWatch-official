-- =============================================================================
-- Agent Behavior Replay — Supabase RPCs
-- Run in Supabase SQL Editor
-- =============================================================================

-- 1. Session-level replay: every API call in a session + governance events
CREATE OR REPLACE FUNCTION public.get_session_replay(
  p_session_id text,
  p_tenant_id text
)
RETURNS jsonb AS $$
  SELECT jsonb_build_object(
    'session_id', p_session_id,
    'requests', (
      SELECT jsonb_agg(jsonb_build_object(
        'id', id,
        'timestamp', request_started_at,
        'provider', provider,
        'model', model,
        'upstream_path', upstream_path,
        'prompt_tokens', prompt_tokens,
        'completion_tokens', completion_tokens,
        'total_tokens', total_tokens,
        'total_latency_ms', total_latency_ms,
        'proxy_overhead_ms', proxy_overhead_ms,
        'response_status', response_status,
        'is_stream', is_stream,
        'identified_risks', identified_risks,
        'iteration_index', iteration_index,
        'cumulative_tokens_in_session', cumulative_tokens_in_session,
        'error', error,
        'metadata', metadata
      ) ORDER BY request_started_at ASC)
      FROM public.llm_request_logs
      WHERE session_id = p_session_id
        AND tenant_id = p_tenant_id
    ),
    'total_cost_usd', (
      SELECT COALESCE(SUM(
        CASE
          WHEN model LIKE '%gpt-4o-mini%' THEN (prompt_tokens + completion_tokens) * 0.00000015
          WHEN model LIKE '%gpt-4o%' THEN (prompt_tokens * 0.0025 + completion_tokens * 0.01) / 1000
          WHEN model LIKE '%claude-3-haiku%' THEN (prompt_tokens * 0.00025 + completion_tokens * 0.00125) / 1000
          WHEN model LIKE '%claude-3-sonnet%' THEN (prompt_tokens * 0.003 + completion_tokens * 0.015) / 1000
          WHEN model LIKE '%claude-3-opus%' THEN (prompt_tokens * 0.015 + completion_tokens * 0.075) / 1000
          ELSE (prompt_tokens + completion_tokens) * 0.000003
        END
      ), 0)
      FROM public.llm_request_logs
      WHERE session_id = p_session_id
        AND tenant_id = p_tenant_id
    ),
    'total_requests', (
      SELECT COUNT(*)
      FROM public.llm_request_logs
      WHERE session_id = p_session_id
        AND tenant_id = p_tenant_id
    ),
    'blocked_requests', (
      SELECT COUNT(*)
      FROM public.llm_request_logs
      WHERE session_id = p_session_id
        AND tenant_id = p_tenant_id
        AND response_status IN (402, 429)
    ),
    'models_used', (
      SELECT jsonb_agg(DISTINCT model)
      FROM public.llm_request_logs
      WHERE session_id = p_session_id
        AND tenant_id = p_tenant_id
        AND model IS NOT NULL
    ),
    'providers_used', (
      SELECT jsonb_agg(DISTINCT provider)
      FROM public.llm_request_logs
      WHERE session_id = p_session_id
        AND tenant_id = p_tenant_id
    )
  );
$$ LANGUAGE sql SECURITY DEFINER;


-- 2. Agent-level summary: behavioral patterns over time
CREATE OR REPLACE FUNCTION public.get_agent_replay(
  p_agent_id text,
  p_tenant_id text,
  p_days integer DEFAULT 7
)
RETURNS jsonb AS $$
  WITH agent_data AS (
    SELECT *
    FROM public.llm_request_logs
    WHERE tenant_id = p_tenant_id
      AND metadata->>'agent' = p_agent_id
      AND request_started_at >= now() - (p_days || ' days')::interval
  ),
  daily_stats AS (
    SELECT
      date_trunc('day', request_started_at)::date AS day,
      COUNT(*) AS requests,
      COUNT(CASE WHEN response_status IN (402, 429) THEN 1 END) AS blocked,
      COALESCE(SUM(
        CASE
          WHEN model LIKE '%gpt-4o-mini%' THEN (prompt_tokens + completion_tokens) * 0.00000015
          WHEN model LIKE '%gpt-4o%' THEN (prompt_tokens * 0.0025 + completion_tokens * 0.01) / 1000
          WHEN model LIKE '%claude-3-haiku%' THEN (prompt_tokens * 0.00025 + completion_tokens * 0.00125) / 1000
          WHEN model LIKE '%claude-3-sonnet%' THEN (prompt_tokens * 0.003 + completion_tokens * 0.015) / 1000
          WHEN model LIKE '%claude-3-opus%' THEN (prompt_tokens * 0.015 + completion_tokens * 0.075) / 1000
          ELSE (prompt_tokens + completion_tokens) * 0.000003
        END
      ), 0) AS cost_usd
    FROM agent_data
    GROUP BY date_trunc('day', request_started_at)::date
    ORDER BY day
  ),
  model_dist AS (
    SELECT model, COUNT(*) AS count, SUM(prompt_tokens + completion_tokens) AS total_tokens
    FROM agent_data
    WHERE model IS NOT NULL
    GROUP BY model
    ORDER BY count DESC
  ),
  provider_dist AS (
    SELECT provider, COUNT(*) AS count, AVG(total_latency_ms) AS avg_latency
    FROM agent_data
    GROUP BY provider
  )
  SELECT jsonb_build_object(
    'agent_id', p_agent_id,
    'period_days', p_days,
    'total_requests', (SELECT COUNT(*) FROM agent_data),
    'total_cost_usd', (SELECT COALESCE(SUM(
      CASE
        WHEN model LIKE '%gpt-4o-mini%' THEN (prompt_tokens + completion_tokens) * 0.00000015
        WHEN model LIKE '%gpt-4o%' THEN (prompt_tokens * 0.0025 + completion_tokens * 0.01) / 1000
        WHEN model LIKE '%claude-3-haiku%' THEN (prompt_tokens * 0.00025 + completion_tokens * 0.00125) / 1000
        WHEN model LIKE '%claude-3-sonnet%' THEN (prompt_tokens * 0.003 + completion_tokens * 0.015) / 1000
        WHEN model LIKE '%claude-3-opus%' THEN (prompt_tokens * 0.015 + completion_tokens * 0.075) / 1000
        ELSE (prompt_tokens + completion_tokens) * 0.000003
      END
    ), 0) FROM agent_data),
    'avg_latency_ms', (SELECT AVG(total_latency_ms) FROM agent_data),
    'error_rate', (SELECT CASE WHEN COUNT(*) > 0 THEN ROUND(COUNT(CASE WHEN response_status >= 400 THEN 1 END)::numeric / COUNT(*), 4) ELSE 0 END FROM agent_data),
    'daily', (SELECT jsonb_agg(row_to_json(d)) FROM daily_stats d),
    'models', (SELECT jsonb_agg(row_to_json(m)) FROM model_dist m),
    'providers', (SELECT jsonb_agg(row_to_json(p)) FROM provider_dist p),
    'anomaly_count', (
      SELECT COUNT(*)
      FROM public.llm_request_logs
      WHERE tenant_id = p_tenant_id
        AND metadata->>'agent' = p_agent_id
        AND request_started_at >= now() - (p_days || ' days')::interval
        AND array_length(identified_risks, 1) > 0
    )
  );
$$ LANGUAGE sql SECURITY DEFINER;


-- 3. Cross-provider replay: agent behavior across all providers
CREATE OR REPLACE FUNCTION public.get_cross_provider_replay(
  p_agent_id text,
  p_tenant_id text,
  p_days integer DEFAULT 7
)
RETURNS jsonb AS $$
  WITH agent_data AS (
    SELECT *
    FROM public.llm_request_logs
    WHERE tenant_id = p_tenant_id
      AND metadata->>'agent' = p_agent_id
      AND request_started_at >= now() - (p_days || ' days')::interval
  ),
  provider_stats AS (
    SELECT
      provider,
      COUNT(*) AS requests,
      COUNT(CASE WHEN response_status IN (402, 429) THEN 1 END) AS blocked,
      AVG(total_latency_ms) AS avg_latency,
      AVG(proxy_overhead_ms) AS avg_proxy_overhead,
      SUM(prompt_tokens + completion_tokens) AS total_tokens,
      COALESCE(SUM(
        CASE
          WHEN model LIKE '%gpt-4o-mini%' THEN (prompt_tokens + completion_tokens) * 0.00000015
          WHEN model LIKE '%gpt-4o%' THEN (prompt_tokens * 0.0025 + completion_tokens * 0.01) / 1000
          WHEN model LIKE '%claude-3-haiku%' THEN (prompt_tokens * 0.00025 + completion_tokens * 0.00125) / 1000
          WHEN model LIKE '%claude-3-sonnet%' THEN (prompt_tokens * 0.003 + completion_tokens * 0.015) / 1000
          WHEN model LIKE '%claude-3-opus%' THEN (prompt_tokens * 0.015 + completion_tokens * 0.075) / 1000
          ELSE (prompt_tokens + completion_tokens) * 0.000003
        END
      ), 0) AS cost_usd
    FROM agent_data
    GROUP BY provider
  )
  SELECT jsonb_build_object(
    'agent_id', p_agent_id,
    'period_days', p_days,
    'providers', (SELECT jsonb_agg(row_to_json(ps)) FROM provider_stats ps),
    'total_requests', (SELECT COUNT(*) FROM agent_data),
    'total_cost_usd', (SELECT COALESCE(SUM(
      CASE
        WHEN model LIKE '%gpt-4o-mini%' THEN (prompt_tokens + completion_tokens) * 0.00000015
        WHEN model LIKE '%gpt-4o%' THEN (prompt_tokens * 0.0025 + completion_tokens * 0.01) / 1000
        WHEN model LIKE '%claude-3-haiku%' THEN (prompt_tokens * 0.00025 + completion_tokens * 0.00125) / 1000
        WHEN model LIKE '%claude-3-sonnet%' THEN (prompt_tokens * 0.003 + completion_tokens * 0.015) / 1000
        WHEN model LIKE '%claude-3-opus%' THEN (prompt_tokens * 0.015 + completion_tokens * 0.075) / 1000
        ELSE (prompt_tokens + completion_tokens) * 0.000003
      END
    ), 0) FROM agent_data),
    'provider_count', (SELECT COUNT(DISTINCT provider) FROM agent_data),
    'cost_optimization_potential', (
      SELECT jsonb_build_object(
        'cheapest_provider', (SELECT provider FROM provider_stats ORDER BY cost_usd / NULLIF(requests, 0) ASC LIMIT 1),
        'most_expensive_provider', (SELECT provider FROM provider_stats ORDER BY cost_usd / NULLIF(requests, 0) DESC LIMIT 1),
        'potential_savings_pct', (
          SELECT ROUND(
            (1 - (SELECT MIN(cost_usd / NULLIF(requests, 1)) FROM provider_stats) /
                  (SELECT MAX(cost_usd / NULLIF(requests, 1)) FROM provider_stats)) * 100,
          0)
        )
      )
    )
  );
$$ LANGUAGE sql SECURITY DEFINER;


-- 4. What-if budget simulation
CREATE OR REPLACE FUNCTION public.simulate_budget(
  p_session_id text,
  p_tenant_id text,
  p_simulated_budget_usd numeric
)
RETURNS jsonb AS $$
  WITH session_requests AS (
    SELECT
      id,
      request_started_at,
      model,
      prompt_tokens,
      completion_tokens,
      response_status,
      iteration_index,
      CASE
        WHEN model LIKE '%gpt-4o-mini%' THEN (prompt_tokens + completion_tokens) * 0.00000015
        WHEN model LIKE '%gpt-4o%' THEN (prompt_tokens * 0.0025 + completion_tokens * 0.01) / 1000
        WHEN model LIKE '%claude-3-haiku%' THEN (prompt_tokens * 0.00025 + completion_tokens * 0.00125) / 1000
        WHEN model LIKE '%claude-3-sonnet%' THEN (prompt_tokens * 0.003 + completion_tokens * 0.015) / 1000
        WHEN model LIKE '%claude-3-opus%' THEN (prompt_tokens * 0.015 + completion_tokens * 0.075) / 1000
        ELSE (prompt_tokens + completion_tokens) * 0.000003
      END AS cost_usd
    FROM public.llm_request_logs
    WHERE session_id = p_session_id
      AND tenant_id = p_tenant_id
    ORDER BY request_started_at ASC
  ),
  cumulative AS (
    SELECT
      *,
      SUM(cost_usd) OVER (ORDER BY request_started_at ASC) AS cumulative_cost
    FROM session_requests
  )
  SELECT jsonb_build_object(
    'session_id', p_session_id,
    'simulated_budget_usd', p_simulated_budget_usd,
    'actual_total_cost_usd', (SELECT SUM(cost_usd) FROM session_requests),
    'actual_total_requests', (SELECT COUNT(*) FROM session_requests),
    'would_block_after_request', (
      SELECT MIN(iteration_index)
      FROM cumulative
      WHERE cumulative_cost > p_simulated_budget_usd
    ),
    'requests_under_budget', (
      SELECT COUNT(*)
      FROM cumulative
      WHERE cumulative_cost <= p_simulated_budget_usd
    ),
    'requests_over_budget', (
      SELECT COUNT(*)
      FROM cumulative
      WHERE cumulative_cost > p_simulated_budget_usd
    ),
    'cost_if_blocked', (
      SELECT COALESCE(SUM(cost_usd), 0)
      FROM cumulative
      WHERE cumulative_cost <= p_simulated_budget_usd
    ),
    'cost_saved', (
      SELECT COALESCE(SUM(cost_usd), 0)
      FROM cumulative
      WHERE cumulative_cost > p_simulated_budget_usd
    )
  );
$$ LANGUAGE sql SECURITY DEFINER;


-- 5. Agent behavior fingerprint (baseline)
CREATE OR REPLACE FUNCTION public.get_agent_fingerprint(
  p_agent_id text,
  p_tenant_id text,
  p_days integer DEFAULT 30
)
RETURNS jsonb AS $$
  WITH agent_data AS (
    SELECT *
    FROM public.llm_request_logs
    WHERE tenant_id = p_tenant_id
      AND metadata->>'agent' = p_agent_id
      AND request_started_at >= now() - (p_days || ' days')::interval
  ),
  sessions AS (
    SELECT
      session_id,
      COUNT(*) AS requests,
      SUM(
        CASE
          WHEN model LIKE '%gpt-4o-mini%' THEN (prompt_tokens + completion_tokens) * 0.00000015
          WHEN model LIKE '%gpt-4o%' THEN (prompt_tokens * 0.0025 + completion_tokens * 0.01) / 1000
          WHEN model LIKE '%claude-3-haiku%' THEN (prompt_tokens * 0.00025 + completion_tokens * 0.00125) / 1000
          WHEN model LIKE '%claude-3-sonnet%' THEN (prompt_tokens * 0.003 + completion_tokens * 0.015) / 1000
          WHEN model LIKE '%claude-3-opus%' THEN (prompt_tokens * 0.015 + completion_tokens * 0.075) / 1000
          ELSE (prompt_tokens + completion_tokens) * 0.000003
        END
      ) AS cost_usd,
      AVG(total_latency_ms) AS avg_latency,
      COUNT(CASE WHEN response_status >= 400 THEN 1 END) AS errors,
      COUNT(CASE WHEN array_length(identified_risks, 1) > 0 THEN 1 END) AS anomalies
    FROM agent_data
    WHERE session_id IS NOT NULL
    GROUP BY session_id
  )
  SELECT jsonb_build_object(
    'agent_id', p_agent_id,
    'baseline_period_days', p_days,
    'total_sessions', (SELECT COUNT(*) FROM sessions),
    'avg_cost_per_session', (SELECT AVG(cost_usd) FROM sessions),
    'avg_requests_per_session', (SELECT AVG(requests) FROM sessions),
    'avg_latency_ms', (SELECT AVG(avg_latency) FROM sessions),
    'avg_error_rate', (SELECT CASE WHEN SUM(requests) > 0 THEN ROUND(SUM(errors)::numeric / SUM(requests), 4) ELSE 0 END FROM sessions),
    'anomaly_rate', (SELECT CASE WHEN SUM(requests) > 0 THEN ROUND(SUM(anomalies)::numeric / SUM(requests), 4) ELSE 0 END FROM sessions),
    'cost_p50', (SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY cost_usd) FROM sessions),
    'cost_p95', (SELECT PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY cost_usd) FROM sessions),
    'models_baseline', (
      SELECT jsonb_agg(jsonb_build_object('model', model, 'pct', ROUND(COUNT(*)::numeric / (SELECT COUNT(*) FROM agent_data) * 100, 1)))
      FROM agent_data
      WHERE model IS NOT NULL
      GROUP BY model
      ORDER BY COUNT(*) DESC
      LIMIT 5
    )
  );
$$ LANGUAGE sql SECURITY DEFINER;
