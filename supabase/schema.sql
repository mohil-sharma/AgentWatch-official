create extension if not exists pgcrypto;

create table if not exists public.llm_request_logs (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null,
  provider text not null check (provider in ('openai', 'anthropic', 'groq', 'xai', 'gemini', 'azure', 'bedrock', 'xiaomi', 'mistral', 'cohere')),
  upstream_path text not null,
  model text,
  request_started_at timestamptz not null,
  response_status integer,
  is_stream boolean not null default false,
  prompt_tokens integer not null default 0 check (prompt_tokens >= 0),
  completion_tokens integer not null default 0 check (completion_tokens >= 0),
  total_tokens integer generated always as (prompt_tokens + completion_tokens) stored,
  upstream_ttfb_ms integer check (upstream_ttfb_ms is null or upstream_ttfb_ms >= 0),
  total_latency_ms integer not null check (total_latency_ms >= 0),
  proxy_overhead_ms integer not null default 0,
  upstream_request_id text,
  error text,
  created_at timestamptz not null default now()
);

create index if not exists llm_request_logs_tenant_started_idx
  on public.llm_request_logs (tenant_id, request_started_at desc);

create index if not exists llm_request_logs_provider_model_idx
  on public.llm_request_logs (provider, model);

alter table public.llm_request_logs enable row level security;

alter table public.llm_request_logs
  add column if not exists identified_risks text[] not null default '{}'::text[];

create table if not exists public.developer_keys (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null,
  name text not null,
  role text not null check (role in ('admin', 'developer')),
  team_id text,
  key_prefix text not null,
  created_at timestamptz not null default now()
);

create index if not exists developer_keys_tenant_idx
  on public.developer_keys (tenant_id);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_tenant_created_idx
  on public.audit_logs (tenant_id, created_at desc);
