# AgentWatch

**Proactive LLM Governance Platform** — Prevent runaway agent loops from burning your budget.

AgentWatch is an ultra-low latency API proxy and SDK that intercepts, manages, and enforces budget constraints on LLM API requests at the edge. It acts as a proactive governance layer between your application and upstream providers like OpenAI and Anthropic.

## The Problem

As engineering teams adopt autonomous LLM agents — coding assistants, research bots, recursive planners — they face a critical financial vulnerability: **the runaway loop**.

If an agent gets stuck in a recursive error-correction loop, it can execute hundreds of API calls per minute. Because each iteration appends the previous output to the context window, token size grows quadratically. A single stuck agent can burn thousands of dollars in minutes. Passive monitoring tools only report this *after* the budget is gone.

AgentWatch was built to prevent this.

## Core Features

### Session-Aware Identity Tracking

Every request is tagged with a `session_id` and `iteration_index`. The cumulative token count is maintained server-side in Cloudflare KV edge storage — even if a local agent process crashes, restarts, or runs in parallel, the session's financial state cannot be bypassed or reset.

### Synchronous Pre-Call Budget Enforcement

Developers define a budget ceiling (e.g., `$2.00`) per session. Before any upstream LLM call, the SDK performs a low-latency pre-flight check to the AgentWatch edge. If the session exceeds the limit, execution is blocked instantly and an `AgentBudgetExceeded` exception is raised.

**Fail-Open Resilience:** If AgentWatch infrastructure experiences downtime, budget checks silently fail open. Our infrastructure never causes a hard outage for your production traffic.

### Inline Anomaly Detection

A rolling window of the last 5 iterations is maintained for every active session. If three consecutive iterations show `>1.4x` prompt growth — the hallmark of a context-appending loop — an alert is fired asynchronously via Slack webhook, adding zero latency to the critical API path.

### Zero-Latency Proxying

The hot path handles only authentication, routing, and credential management. Payload logging and risk scanning are offloaded to the Async Telemetry Pipeline. The client receives the provider's response immediately.

## Quick Start

### Install the SDK

```bash
# Python
pip install aw-sdk

# TypeScript/Node.js
npm install @agentwatch-sdk/sdk
```

### Integration Modes

AgentWatch offers two integration modes:

**SDK-Only Mode (default):** Budget checks and telemetry only. Calls go directly to the provider.
```python
from agentwatch import WatchedOpenAI, AgentBudgetExceeded

client = WatchedOpenAI(
    api_key="your-openai-key",
    agentwatch_api_key="your_aw_key",
    agentwatch_project="checkout-service",
    agentwatch_team="payments-eng",
    agentwatch_session_id="ci-run-123",
    agentwatch_session_budget_usd=2.00,
    agentwatch_enforcement_mode=True,
    # No agentwatch_primary_provider — calls go directly to OpenAI
)
```

**Proxy Mode:** Full edge routing with failover, PII blocking, rules engine, and stream budget enforcement.
```python
client = WatchedOpenAI(
    api_key="your-openai-key",
    agentwatch_api_key="your_aw_key",
    agentwatch_primary_provider="openai",
    agentwatch_fallback_provider="anthropic",
    agentwatch_session_budget_usd=2.00,
    agentwatch_enforcement_mode=True,
    # All traffic routes through AgentWatch edge proxy
)
```

try:
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": "Refactor this module..."}]
    )
except AgentBudgetExceeded as e:
    print(f"Blocked: spent ${e.spent:.4f}, limit ${e.limit:.4f}")
```

### Runaway Loop Demo

```python
from agentwatch import WatchedOpenAI, AgentBudgetExceeded

client = WatchedOpenAI(
    api_key="your-openai-key",
    agentwatch_api_key="your_aw_key",
    agentwatch_session_id="demo-loop",
    agentwatch_session_budget_usd=0.05,
    agentwatch_enforcement_mode=True,
)

for i in range(10):
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": f"Iteration {i+1}: explain recursion"}]
        )
        print(f"[{i+1}] {response.choices[0].message.content[:80]}...")
    except AgentBudgetExceeded as e:
        print(f"\n[BLOCKED] Budget exceeded at iteration {i+1}.")
        print(f"  Spent: ${e.spent:.4f} | Limit: ${e.limit:.4f}")
        break
```

## Supported Providers

AgentWatch acts as a unified proxy. Your API key is never forwarded upstream — AgentWatch handles authentication to the target provider.

| Provider | Status |
|----------|--------|
| OpenAI | Supported |
| Anthropic | Supported |
| Groq | Supported |
| xAI (Grok) | Supported |
| Gemini | Supported |

## Architecture

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────┐
│  Python SDK  │────▶│  Cloudflare Edge  │────▶│  LLM Provider│
│ (WatchedOpenAI)│   │  (AgentWatch)    │     │  (OpenAI,    │
└─────────────┘     └──────────────────┘     │   Anthropic) │
                            │                 └─────────────┘
                            │ KV (session state)
                            │ Queue (telemetry buffer)
                            ▼
                    ┌──────────────────┐
                    │    Supabase       │
                    │  (Postgres logs)  │
                    └──────────────────┘
```

## Environment Configuration

To deploy the AgentWatch edge proxy, the following secrets must be configured via `wrangler secret put`:

- `SUPABASE_URL`: Your Supabase project URL (for telemetry logging).
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service role key (required to bypass RLS for inserts).
- `RESEND_API_KEY`: Resend API key (required for the website contact forms and weekly anomaly reports).
- `TENANT_TOKEN_MAP`: JSON string mapping bearer tokens to tenant IDs.

Optional variables (configured in `wrangler.toml`):
- `CORS_ALLOWED_ORIGIN`: Restricts API access to a specific frontend domain (defaults to `*` if unset).
- `REPORT_FROM_EMAIL`: The sender address for automated reports and contact submissions.

## Python SDK API

### `WatchedOpenAI`

Drop-in replacement for `openai.OpenAI` with built-in telemetry and budget enforcement.

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `agentwatch_api_key` | `str` | required | Your AgentWatch API key |
| `agentwatch_project` | `str` | `None` | Project name for attribution |
| `agentwatch_team` | `str` | `None` | Team name for attribution |
| `agentwatch_session_id` | `str` | random UUID | Session identifier |
| `agentwatch_session_budget_usd` | `float` | `None` | Per-session budget ceiling |
| `agentwatch_enforcement_mode` | `bool` | `False` | Enable pre-call budget checks |
| `agentwatch_enforcement_fail_open` | `bool` | `True` | Fail open on check failure |
| `ingest_url` | `str` | default | AgentWatch ingest endpoint |
| `timeout_seconds` | `float` | `2.0` | HTTP timeout for AgentWatch calls |

### `wrap()`

Wrap an existing OpenAI client with AgentWatch telemetry via composition.

```python
from openai import OpenAI
from agentwatch import wrap

client = OpenAI(api_key="your-key")
watched = wrap(client, agentwatch_api_key="aw_key", ...)
```

### Exceptions

- `AgentBudgetExceeded` — Raised when session budget is exceeded. Attributes: `session_id`, `spent`, `limit`.
- `AgentBudgetCheckUnavailable` — Raised when `enforcement_fail_open=False` and budget check fails. Attributes: `session_id`, `reason`.

## Known Limitations

### Streaming Calls and Budget Enforcement

Budget enforcement works for streaming calls, but with important caveats:

1. **Pre-flight check:** Before the stream starts, the SDK checks the session budget via KV. If already exceeded, the request is blocked.
2. **Mid-stream cutoff:** The Worker intercepts the SSE stream and monitors token usage. If the budget is exceeded mid-stream, the stream is terminated with an `agentwatch_budget_cutoff` error event.
3. **Token estimation:** If the provider returns `usage` in the final SSE chunk (OpenAI does), actual counts are used. Otherwise, a ~4 chars/token heuristic is applied. This may slightly undercount for non-English or code content.

Streaming budget enforcement is best-effort — a race condition between the pre-flight check and the first chunk is possible but unlikely in practice.

### Token Cost Estimation

The budget check uses a conservative blended rate of **$3 per million tokens** for cost estimation. This means:

- **gpt-4o-mini** ($0.15/MTok input) is overestimated by ~20x
- **gpt-4o** ($2.50/MTok input) is estimated within ~1.2x
- **claude-3-5-sonnet** ($3.00/MTok input) is estimated accurately

For models cheaper than the blended rate, budget enforcement will trigger earlier than the actual dollar spend. This is by design — it is safer to over-enforce than under-enforce. If precise per-model pricing is required, use AgentWatch Cloud (managed tier).

## Pricing

| Plan | Price | Projects | Features |
|------|-------|----------|----------|
| Starter | $299/mo | 1 | Unlimited sessions, weekly reports |
| Growth | $699/mo | 5 | Advanced anomaly rules, Slack alerts |
| Scale | $1,499/mo | Unlimited | SOC 2 exports, priority support |

## AgentWatch Cloud

AgentWatch Cloud adds enterprise features:

- SOC 2 CC6.1 evidence export — compliance telemetry reports with audit-ready summaries
- Anomaly models trained on aggregate network data
- SSO (Okta, Google Workspace, Azure AD) — **requires SSO_ENABLED=true**
- EU AI Act compliance report generation

## Security

- **Prompt content is never stored.** Only token counts and metadata are logged.
- **Tenant isolation** — KV keys are namespaced by `t:{tenantId}:s:{sessionId}:*`.
- **Timing-safe token validation** — Constant-time comparison via `crypto.subtle.timingSafeEqual`.
- **Fail-open architecture** — AgentWatch downtime never causes customer outages.
- **Stripe webhook verification** — HMAC-SHA256 signature verification on all webhook events.
- **Input validation** — All POST endpoints validate payload size (1MB max), numeric fields (finite, non-negative), and string lengths.
- **90-day retention** — Telemetry logs are automatically purged after 90 days via pg_cron.
- **1-year auth audit retention** — SSO/SAML authentication events retained for 1 year.
- **API access audit trail** — All authenticated API calls logged with tenant, endpoint, status, and IP.
- **RLS on all tables** — Row Level Security enabled on `llm_request_logs`, `auth_events`, and `api_access_log`. Access restricted to `service_role` only.
- **SECURITY DEFINER functions** — Data purge functions use `SECURITY DEFINER` to restrict execution to the function owner.
- **Data classification** — All tables labeled with classification levels (CONFIDENTIAL/INTERNAL) per SOC 2 requirements.

### SOC 2 CC6.1 Compliance

AgentWatch implements controls aligned with SOC 2 CC6.1 (Logical and Physical Access Controls):

| Control | Implementation |
|---------|---------------|
| Logical access controls | Bearer token authentication on all endpoints |
| Authentication mechanism | Timing-safe token comparison, KV + static map dual lookup |
| Tenant isolation | KV namespace prefix `t:{tenantId}:` prevents cross-tenant access |
| Encryption in transit | HTTPS via Cloudflare edge, TLS to Supabase |
| Encryption at rest | Cloudflare KV and Supabase encrypt data at rest |
| Audit logging | `auth_events` (SSO), `api_access_log` (API calls), `llm_request_logs` (telemetry) |
| Data retention | 90-day telemetry, 1-year auth logs, automated purge via pg_cron |
| Least privilege | SECURITY DEFINER on purge functions, service_role-only RLS policies |
| Data classification | All tables tagged CONFIDENTIAL or INTERNAL |

See `supabase/soc2_hardening.sql` for the full compliance schema.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT License. See [LICENSE](LICENSE).

## Contact

mohil.sharma@agent-watch.dev
