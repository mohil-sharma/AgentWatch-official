-- =============================================================================
-- AgentWatch Shadow AI Usage RPC
-- =============================================================================

CREATE OR REPLACE FUNCTION public.get_shadow_ai_usage(
  tenant_id_param text,
  days_back integer DEFAULT 30
)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  with priced_logs as (
    select
      l.provider,
      l.model,
      l.prompt_tokens,
      l.completion_tokens,
      l.request_started_at,
      ((l.prompt_tokens::numeric * coalesce(p.prompt_cost_per_million, 1.0) / 1000000) +
       (l.completion_tokens::numeric * coalesce(p.completion_cost_per_million, 1.0) / 1000000)) as cost_usd
    from public.llm_request_logs l
    left join public.model_pricing p on l.provider = p.provider and l.model ilike p.model_pattern
    where l.tenant_id = tenant_id_param
      and l.request_started_at >= now() - (days_back || ' days')::interval
  ),
  provider_summary as (
    select
      provider,
      count(*) as requests,
      sum(cost_usd) as cost,
      array_agg(distinct lower(model)) as models,
      max(request_started_at) as last_seen
    from priced_logs
    group by provider
    order by requests desc
  ),
  totals as (
    select
      count(distinct provider) as unique_providers,
      count(*) as total_requests,
      sum(cost_usd) as total_cost
    from priced_logs
  )
  select jsonb_build_object(
    'tools', coalesce((
      select jsonb_agg(jsonb_build_object(
        'provider', ps.provider,
        'requests', ps.requests,
        'cost', round(ps.cost, 4),
        'models', ps.models,
        'last_seen', ps.last_seen::text
      ))
      from provider_summary ps
    ), '[]'::jsonb),
    'summary', jsonb_build_object(
      'uniqueProviders', coalesce(t.unique_providers, 0),
      'totalRequests', coalesce(t.total_requests, 0),
      'totalCost', round(coalesce(t.total_cost, 0), 4),
      'riskScore', least(100, (coalesce(t.unique_providers, 0) * 15) +
        case
          when t.total_requests > 1000 then 30
          when t.total_requests > 100 then 15
          else 0
        end)
    )
  )
  from totals t;
$$;

GRANT EXECUTE ON FUNCTION public.get_shadow_ai_usage(text, integer) TO service_role;
