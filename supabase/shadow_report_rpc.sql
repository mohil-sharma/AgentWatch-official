-- Shadow mode report: analyze what would have been blocked
CREATE OR REPLACE FUNCTION public.get_shadow_report(
  p_tenant_id text,
  p_days integer DEFAULT 7
)
RETURNS jsonb AS $$
  WITH week_data AS (
    SELECT *
    FROM public.llm_request_logs
    WHERE tenant_id = p_tenant_id
      AND request_started_at >= now() - (p_days || ' days')::interval
  ),
  total AS (
    SELECT COUNT(*) AS requests FROM week_data
  ),
  would_block AS (
    SELECT COUNT(*) AS count
    FROM week_data
    WHERE response_status IN (402, 429)
  ),
  cost_analysis AS (
    SELECT
      COALESCE(SUM(
        CASE
          WHEN response_status IN (402, 429) THEN 0
          WHEN model LIKE '%gpt-4o-mini%' THEN (prompt_tokens + completion_tokens) * 0.00000015
          WHEN model LIKE '%gpt-4o%' THEN (prompt_tokens * 0.0025 + completion_tokens * 0.01) / 1000
          WHEN model LIKE '%claude-3-haiku%' THEN (prompt_tokens * 0.00025 + completion_tokens * 0.00125) / 1000
          WHEN model LIKE '%claude-3-sonnet%' THEN (prompt_tokens * 0.003 + completion_tokens * 0.015) / 1000
          WHEN model LIKE '%claude-3-opus%' THEN (prompt_tokens * 0.015 + completion_tokens * 0.075) / 1000
          ELSE (prompt_tokens + completion_tokens) * 0.000003
        END
      ), 0) AS actual_cost,
      COALESCE(SUM(
        CASE
          WHEN model LIKE '%gpt-4o-mini%' THEN (prompt_tokens + completion_tokens) * 0.00000015
          WHEN model LIKE '%gpt-4o%' THEN (prompt_tokens * 0.0025 + completion_tokens * 0.01) / 1000
          WHEN model LIKE '%claude-3-haiku%' THEN (prompt_tokens * 0.00025 + completion_tokens * 0.00125) / 1000
          WHEN model LIKE '%claude-3-sonnet%' THEN (prompt_tokens * 0.003 + completion_tokens * 0.015) / 1000
          WHEN model LIKE '%claude-3-opus%' THEN (prompt_tokens * 0.015 + completion_tokens * 0.075) / 1000
          ELSE (prompt_tokens + completion_tokens) * 0.000003
        END
      ), 0) AS total_if_no_blocks
    FROM week_data
  ),
  anomalies AS (
    SELECT COUNT(*) AS count
    FROM week_data
    WHERE array_length(identified_risks, 1) > 0
  ),
  top_sessions AS (
    SELECT
      session_id,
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
    WHERE session_id IS NOT NULL
    GROUP BY session_id
    HAVING COUNT(CASE WHEN response_status IN (402, 429) THEN 1 END) > 0
    ORDER BY cost_usd DESC
    LIMIT 10
  )
  SELECT jsonb_build_object(
    'tenant_id', p_tenant_id,
    'period_days', p_days,
    'summary', jsonb_build_object(
      'total_requests', (SELECT requests FROM total),
      'would_block', (SELECT count FROM would_block),
      'block_rate_pct', ROUND(
        CASE WHEN (SELECT requests FROM total) > 0
          THEN (SELECT count FROM would_block)::numeric / (SELECT requests FROM total) * 100
          ELSE 0
        END, 2
      ),
      'actual_cost_usd', ROUND((SELECT actual_cost FROM cost_analysis)::numeric, 2),
      'cost_if_no_blocks_usd', ROUND((SELECT total_if_no_blocks FROM cost_analysis)::numeric, 2),
      'potential_savings_usd', ROUND(
        (SELECT total_if_no_blocks FROM cost_analysis) - (SELECT actual_cost FROM cost_analysis),
      2),
      'anomaly_count', (SELECT count FROM anomalies)
    ),
    'flagged_sessions', (SELECT jsonb_agg(row_to_json(s)) FROM top_sessions s)
  );
$$ LANGUAGE sql SECURITY DEFINER;
