-- =============================================================================
-- AgentWatch Dashboard RPCs — Run in Supabase SQL Editor
-- =============================================================================

-- 1. Session spend table (sortable by team/project/model)
CREATE OR REPLACE FUNCTION public.get_dashboard_sessions(
  tenant_id_param text,
  days_back integer DEFAULT 7
)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with session_data as (
    select
      session_id,
      team,
      provider,
      model,
      count(*) as request_count,
      sum(prompt_tokens) as total_prompt_tokens,
      sum(completion_tokens) as total_completion_tokens,
      sum(prompt_tokens + completion_tokens) as total_tokens,
      max(cumulative_tokens_in_session) as cumulative_tokens,
      min(request_started_at) as first_request,
      max(request_started_at) as last_request,
      max(iteration_index) as max_iteration,
      case
        when provider = 'openai' and model ilike 'gpt-4o-mini%' then
          ((sum(prompt_tokens))::numeric * 0.15 / 1000000) + ((sum(completion_tokens))::numeric * 0.60 / 1000000)
        when provider = 'openai' and model ilike 'gpt-4o%' then
          ((sum(prompt_tokens))::numeric * 2.50 / 1000000) + ((sum(completion_tokens))::numeric * 10.00 / 1000000)
        when provider = 'anthropic' and model ilike 'claude-3-5-sonnet%' then
          ((sum(prompt_tokens))::numeric * 3.00 / 1000000) + ((sum(completion_tokens))::numeric * 15.00 / 1000000)
        when provider = 'anthropic' and model ilike 'claude-3-haiku%' then
          ((sum(prompt_tokens))::numeric * 0.25 / 1000000) + ((sum(completion_tokens))::numeric * 1.25 / 1000000)
        else
          ((sum(prompt_tokens + completion_tokens))::numeric * 1.00 / 1000000)
      end as estimated_cost_usd
    from public.llm_request_logs
    where tenant_id = tenant_id_param
      and request_started_at >= now() - (days_back || ' days')::interval
      and session_id is not null
    group by session_id, team, provider, model
  )
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'session_id', sd.session_id,
      'team', sd.team,
      'provider', sd.provider,
      'model', sd.model,
      'request_count', sd.request_count,
      'total_prompt_tokens', sd.total_prompt_tokens,
      'total_completion_tokens', sd.total_completion_tokens,
      'total_tokens', sd.total_tokens,
      'cumulative_tokens', sd.cumulative_tokens,
      'estimated_cost_usd', round(sd.estimated_cost_usd, 6),
      'first_request', sd.first_request,
      'last_request', sd.last_request,
      'max_iteration', sd.max_iteration
    ) order by sd.estimated_cost_usd desc
  ), '[]'::jsonb)
  from session_data sd;
$$;

grant execute on function public.get_dashboard_sessions(text, integer) to service_role;

-- 2. Anomaly alert feed
CREATE OR REPLACE FUNCTION public.get_dashboard_anomalies(
  tenant_id_param text,
  days_back integer DEFAULT 7
)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with session_iterations as (
    select
      session_id,
      team,
      model,
      iteration_index,
      prompt_tokens,
      request_started_at,
      lag(prompt_tokens) over (partition by session_id order by iteration_index) as prev_prompt_tokens
    from public.llm_request_logs
    where tenant_id = tenant_id_param
      and request_started_at >= now() - (days_back || ' days')::interval
      and session_id is not null
      and iteration_index is not null
  ),
  anomalies as (
    select
      si.session_id,
      si.team,
      si.model,
      si.iteration_index,
      si.prompt_tokens,
      si.prev_prompt_tokens,
      si.request_started_at,
      case
        when si.prev_prompt_tokens > 0 then
          round((si.prompt_tokens::numeric / si.prev_prompt_tokens), 2)
        else 0
      end as growth_ratio
    from session_iterations si
    where si.prev_prompt_tokens is not null
      and si.prev_prompt_tokens > 0
      and (si.prompt_tokens::numeric / si.prev_prompt_tokens) > 1.4
  ),
  consecutive_flags as (
    select
      a.session_id,
      a.team,
      a.model,
      a.iteration_index,
      a.prompt_tokens,
      a.growth_ratio,
      a.request_started_at,
      (
        select count(*)
        from anomalies a2
        where a2.session_id = a.session_id
          and a2.iteration_index between a.iteration_index - 2 and a.iteration_index
          and a2.growth_ratio > 1.4
      ) as consecutive_count
    from anomalies a
  )
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'session_id', cf.session_id,
      'team', cf.team,
      'model', cf.model,
      'iteration_index', cf.iteration_index,
      'prompt_tokens', cf.prompt_tokens,
      'growth_ratio', cf.growth_ratio,
      'request_started_at', cf.request_started_at,
      'alert_type', case when cf.consecutive_count >= 3 then 'runaway_detected' else 'growth_warning' end
    ) order by cf.request_started_at desc
  ), '[]'::jsonb)
  from consecutive_flags cf
  where cf.consecutive_count >= 2;
$$;

grant execute on function public.get_dashboard_anomalies(text, integer) to service_role;

-- 3. Monthly spend trend (current vs previous month)
CREATE OR REPLACE FUNCTION public.get_dashboard_spend_trend(
  tenant_id_param text
)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with month_data as (
    select
      date_trunc('month', request_started_at) as month,
      provider,
      model,
      sum(prompt_tokens) as total_prompt_tokens,
      sum(completion_tokens) as total_completion_tokens,
      count(*) as request_count
    from public.llm_request_logs
    where tenant_id = tenant_id_param
      and request_started_at >= date_trunc('month', now() - interval '12 months')
    group by date_trunc('month', request_started_at), provider, model
  ),
  priced as (
    select
      md.month,
      md.provider,
      md.model,
      md.request_count,
      case
        when md.provider = 'openai' and md.model ilike 'gpt-4o-mini%' then
          ((md.total_prompt_tokens)::numeric * 0.15 / 1000000) + ((md.total_completion_tokens)::numeric * 0.60 / 1000000)
        when md.provider = 'openai' and md.model ilike 'gpt-4o%' then
          ((md.total_prompt_tokens)::numeric * 2.50 / 1000000) + ((md.total_completion_tokens)::numeric * 10.00 / 1000000)
        when md.provider = 'anthropic' and md.model ilike 'claude-3-5-sonnet%' then
          ((md.total_prompt_tokens)::numeric * 3.00 / 1000000) + ((md.total_completion_tokens)::numeric * 15.00 / 1000000)
        when md.provider = 'anthropic' and md.model ilike 'claude-3-haiku%' then
          ((md.total_prompt_tokens)::numeric * 0.25 / 1000000) + ((md.total_completion_tokens)::numeric * 1.25 / 1000000)
        else
          ((md.total_prompt_tokens + md.total_completion_tokens)::numeric * 1.00 / 1000000)
      end as estimated_cost_usd
    from month_data md
  ),
  monthly_totals as (
    select
      p.month,
      sum(p.estimated_cost_usd) as total_cost,
      sum(p.request_count) as total_requests
    from priced p
    group by p.month
  )
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'month', to_char(mt.month, 'YYYY-MM'),
      'total_cost', round(mt.total_cost, 4),
      'total_requests', mt.total_requests
    ) order by mt.month
  ), '[]'::jsonb)
  from monthly_totals mt;
$$;

grant execute on function public.get_dashboard_spend_trend(text) to service_role;

-- 4. Provider breakdown
CREATE OR REPLACE FUNCTION public.get_dashboard_provider_breakdown(
  tenant_id_param text,
  days_back integer DEFAULT 30
)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with provider_data as (
    select
      provider,
      model,
      count(*) as request_count,
      sum(prompt_tokens) as total_prompt_tokens,
      sum(completion_tokens) as total_completion_tokens,
      avg(total_latency_ms) as avg_latency_ms,
      sum(case when error is not null then 1 else 0 end) as error_count,
      case
        when provider = 'openai' and model ilike 'gpt-4o-mini%' then
          ((sum(prompt_tokens))::numeric * 0.15 / 1000000) + ((sum(completion_tokens))::numeric * 0.60 / 1000000)
        when provider = 'openai' and model ilike 'gpt-4o%' then
          ((sum(prompt_tokens))::numeric * 2.50 / 1000000) + ((sum(completion_tokens))::numeric * 10.00 / 1000000)
        when provider = 'anthropic' and model ilike 'claude-3-5-sonnet%' then
          ((sum(prompt_tokens))::numeric * 3.00 / 1000000) + ((sum(completion_tokens))::numeric * 15.00 / 1000000)
        when provider = 'anthropic' and model ilike 'claude-3-haiku%' then
          ((sum(prompt_tokens))::numeric * 0.25 / 1000000) + ((sum(completion_tokens))::numeric * 1.25 / 1000000)
        else
          ((sum(prompt_tokens + completion_tokens))::numeric * 1.00 / 1000000)
      end as estimated_cost_usd
    from public.llm_request_logs
    where tenant_id = tenant_id_param
      and request_started_at >= now() - (days_back || ' days')::interval
    group by provider, model
  )
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'provider', pd.provider,
      'model', pd.model,
      'request_count', pd.request_count,
      'total_prompt_tokens', pd.total_prompt_tokens,
      'total_completion_tokens', pd.total_completion_tokens,
      'avg_latency_ms', round(pd.avg_latency_ms, 1),
      'error_count', pd.error_count,
      'estimated_cost_usd', round(pd.estimated_cost_usd, 6)
    ) order by pd.estimated_cost_usd desc
  ), '[]'::jsonb)
  from provider_data pd;
$$;

grant execute on function public.get_dashboard_provider_breakdown(text, integer) to service_role;

-- 5. Dashboard summary stats
CREATE OR REPLACE FUNCTION public.get_dashboard_summary(
  tenant_id_param text,
  days_back integer DEFAULT 30
)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with stats as (
    select
      count(*) as total_requests,
      count(distinct session_id) as total_sessions,
      count(distinct team) as total_teams,
      count(distinct provider) as total_providers,
      sum(prompt_tokens + completion_tokens) as total_tokens,
      sum(case when error is not null then 1 else 0 end) as error_count,
      case
        when provider = 'openai' and model ilike 'gpt-4o-mini%' then
          ((sum(prompt_tokens))::numeric * 0.15 / 1000000) + ((sum(completion_tokens))::numeric * 0.60 / 1000000)
        when provider = 'openai' and model ilike 'gpt-4o%' then
          ((sum(prompt_tokens))::numeric * 2.50 / 1000000) + ((sum(completion_tokens))::numeric * 10.00 / 1000000)
        when provider = 'anthropic' and model ilike 'claude-3-5-sonnet%' then
          ((sum(prompt_tokens))::numeric * 3.00 / 1000000) + ((sum(completion_tokens))::numeric * 15.00 / 1000000)
        when provider = 'anthropic' and model ilike 'claude-3-haiku%' then
          ((sum(prompt_tokens))::numeric * 0.25 / 1000000) + ((sum(completion_tokens))::numeric * 1.25 / 1000000)
        else
          ((sum(prompt_tokens + completion_tokens))::numeric * 1.00 / 1000000)
      end as total_cost_usd
    from public.llm_request_logs
    where tenant_id = tenant_id_param
      and request_started_at >= now() - (days_back || ' days')::interval
  )
  select jsonb_build_object(
    'total_requests', s.total_requests,
    'total_sessions', s.total_sessions,
    'total_teams', s.total_teams,
    'total_providers', s.total_providers,
    'total_tokens', s.total_tokens,
    'total_cost_usd', round(s.total_cost_usd, 4),
    'error_count', s.error_count,
    'error_rate', case when s.total_requests > 0 then round((s.error_count::numeric / s.total_requests) * 100, 2) else 0 end
  )
  from stats s;
$$;

grant execute on function public.get_dashboard_summary(text, integer) to service_role;