-- Weekly governance digest: aggregated stats for the past 7 days
CREATE OR REPLACE FUNCTION public.get_weekly_governance_digest(
  p_tenant_id text
)
RETURNS jsonb AS $$
  WITH week_data AS (
    SELECT *
    FROM public.llm_request_logs
    WHERE tenant_id = p_tenant_id
      AND request_started_at >= now() - interval '7 days'
  ),
  blocked AS (
    SELECT COUNT(*) AS count, SUM(
      CASE
        WHEN model LIKE '%gpt-4o-mini%' THEN (prompt_tokens + completion_tokens) * 0.00000015
        WHEN model LIKE '%gpt-4o%' THEN (prompt_tokens * 0.0025 + completion_tokens * 0.01) / 1000
        WHEN model LIKE '%claude-3-haiku%' THEN (prompt_tokens * 0.00025 + completion_tokens * 0.00125) / 1000
        WHEN model LIKE '%claude-3-sonnet%' THEN (prompt_tokens * 0.003 + completion_tokens * 0.015) / 1000
        WHEN model LIKE '%claude-3-opus%' THEN (prompt_tokens * 0.015 + completion_tokens * 0.075) / 1000
        ELSE (prompt_tokens + completion_tokens) * 0.000003
      END
    ) AS cost_saved
    FROM week_data
    WHERE response_status IN (402, 429)
  ),
  anomalies AS (
    SELECT COUNT(*) AS count
    FROM week_data
    WHERE array_length(identified_risks, 1) > 0
  ),
  total AS (
    SELECT
      COUNT(*) AS requests,
      COUNT(DISTINCT session_id) AS sessions,
      COUNT(DISTINCT metadata->>'agent') AS agents,
      COALESCE(SUM(
        CASE
          WHEN model LIKE '%gpt-4o-mini%' THEN (prompt_tokens + completion_tokens) * 0.00000015
          WHEN model LIKE '%gpt-4o%' THEN (prompt_tokens * 0.0025 + completion_tokens * 0.01) / 1000
          WHEN model LIKE '%claude-3-haiku%' THEN (prompt_tokens * 0.00025 + completion_tokens * 0.00125) / 1000
          WHEN model LIKE '%claude-3-sonnet%' THEN (prompt_tokens * 0.003 + completion_tokens * 0.015) / 1000
          WHEN model LIKE '%claude-3-opus%' THEN (prompt_tokens * 0.015 + completion_tokens * 0.075) / 1000
          ELSE (prompt_tokens + completion_tokens) * 0.000003
        END
      ), 0) AS total_cost_usd,
      AVG(total_latency_ms) AS avg_latency_ms
    FROM week_data
  ),
  top_agents AS (
    SELECT
      metadata->>'agent' AS agent_id,
      COUNT(*) AS requests,
      SUM(
        CASE
          WHEN model LIKE '%gpt-4o-mini%' THEN (prompt_tokens + completion_tokens) * 0.00000015
          WHEN model LIKE '%gpt-4o%' THEN (prompt_tokens * 0.0025 + completion_tokens * 0.01) / 1000
          ELSE (prompt_tokens + completion_tokens) * 0.000003
        END
      ) AS cost_usd,
      COUNT(CASE WHEN response_status IN (402, 429) THEN 1 END) AS blocked
    FROM week_data
    WHERE metadata->>'agent' IS NOT NULL
    GROUP BY metadata->>'agent'
    ORDER BY cost_usd DESC
    LIMIT 5
  )
  SELECT jsonb_build_object(
    'tenant_id', p_tenant_id,
    'period_start', (now() - interval '7 days')::text,
    'period_end', now()::text,
    'summary', jsonb_build_object(
      'total_requests', (SELECT requests FROM total),
      'total_sessions', (SELECT sessions FROM total),
      'total_agents', (SELECT agents FROM total),
      'total_cost_usd', ROUND((SELECT total_cost_usd FROM total)::numeric, 2),
      'avg_latency_ms', ROUND((SELECT avg_latency_ms FROM total)::numeric, 0),
      'blocked_requests', (SELECT count FROM blocked),
      'cost_saved_usd', ROUND(COALESCE((SELECT cost_saved FROM blocked), 0)::numeric, 2),
      'anomaly_count', (SELECT count FROM anomalies)
    ),
    'top_agents', (SELECT jsonb_agg(row_to_json(a)) FROM top_agents a)
  );
$$ LANGUAGE sql SECURITY DEFINER;
