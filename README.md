# AgentWatch

> [!NOTE]
> **Intelligence Brief: Resolving the Cline "402 Payment Required" Loop**
> 
> **The Problem:** The user reported an issue where Cline kept encountering a `402 Payment Required` error stating "Account balance exhausted." Despite deleting KV keys and adjusting proxies, the problem persisted as requests flooded the AgentWatch dashboard without triggering a successful response in Cline.
> 
> **The Root Cause:** AgentWatch was enforcing an inaccurate flat estimated proxy fee ($3.00/1M tokens) instead of the *actual* model-specific costs. Cline uses the `gemini-1.5-flash` model, which is exponentially cheaper ($0.075/1M input, $0.30/1M output). Because Cline sends large context windows on every iteration, AgentWatch's blended estimate incorrectly calculated a massive deduction, instantly draining the $0.10 test credit budget and locking the tenant's balance out.
> 
> **The Solution:** 
> 1. **Precise Cost Tracking:** We completely overhauled the proxy's cost engine (`src/pricing.ts`). Instead of accumulating raw tokens and applying a blended estimate at the end, the proxy now computes precise, model-specific fractional USD costs for both prompt and completion tokens.
> 2. **Durable Object USD State:** We updated the `SessionTracker` and `TenantBalance` Durable Objects to natively track accumulated `usd` cost rather than just tokens, ensuring atomic enforcement mid-stream.
> 3. **Proxy Route Hookups:** The `/v1/budget-check`, streaming wrapper (`wrapStreamWithBudget`), and `logApiAccess` endpoints in `src/index.ts` were updated to read exact fractional USD costs from KV and the DO store.
> 
> **Status:** The backend is now fully precise. The user's `client_01` balance has been forcefully reset to $10.00 to guarantee sufficient headroom. Cline will now run seamlessly without hitting premature 402 budget exhaustion!


**Proactive LLM Governance Platform** — Prevent runaway agent loops from burning your budget.

AgentWatch is an ultra-low latency edge proxy that intercepts, manages, and enforces budget constraints on LLM API requests — with zero dependencies. No SDK to install. Just point your standard OpenAI or Anthropic client's base URL to our proxy and combine your API keys. AgentWatch acts as a transparent governance layer between your application and upstream providers.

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

### Edge Prompt Caching

AgentWatch caches upstream LLM responses directly at the Cloudflare Edge. Identical requests bypass the provider entirely, eliminating redundant token costs and dropping response times to single-digit milliseconds.

### Zero-Latency Proxying

The hot path handles only authentication, routing, caching, and credential management. Payload logging and risk scanning are offloaded to the Async Telemetry Pipeline. The client receives the provider's response immediately.

## Quick Start

### Zero Dependency Setup

No proprietary SDK required. Use the standard OpenAI or Anthropic package.

```bash
# Python
pip install openai  # Just the standard package

# TypeScript/Node.js
npm install openai  # Just the standard package
```

### Integration

Combine your AgentWatch token with your real API key using a colon separator:

**Python:**
```python
from openai import OpenAI

client = OpenAI(
    base_url="https://api.agent-watch.dev/v1",
    api_key="aw_live_your_token:sk-proj-your-real-openai-key"
)

# All calls are now proxied through AgentWatch.
# Budget enforcement, anomaly detection, and telemetry are instantly active.
# Your real API key is forwarded to OpenAI — you pay your own bill.
response = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "Refactor this module..."}]
)
```

**TypeScript:**
```typescript
import OpenAI from 'openai';

const client = new OpenAI({
    baseURL: "https://api.agent-watch.dev/v1",
    apiKey: "aw_live_your_token:sk-proj-your-real-openai-key"
});

const response = await client.chat.completions.create({
    model: "gpt-4o",
    messages: [{ role: "user", content: "Refactor this module..." }]
});
```

### CLI Tools (Cursor, Claude Code, Antigravity, etc.)

For CLI-based AI tools, just set environment variables:

**OpenAI-based tools:**
```bash
export OPENAI_BASE_URL="https://api.agent-watch.dev/v1"
export OPENAI_API_KEY="aw_live_your_token:sk-proj-your-real-openai-key"
```

**Anthropic-based tools:**
```bash
export ANTHROPIC_BASE_URL="https://api.agent-watch.dev"
export ANTHROPIC_API_KEY="aw_live_your_token:sk-ant-your-real-anthropic-key"
```

### How the Combined Key Works

When you send `aw_live_abc123:sk-proj-xyz789`, AgentWatch splits at the colon:
- **Left half** (`aw_live_abc123`) → Used for tenant authentication, budget enforcement, and telemetry
- **Right half** (`sk-proj-xyz789`) → Forwarded directly to the upstream provider as the real API key

Your real API key is **never stored** — it's held in memory only for the duration of the request.

### Budget Enforcement Example

```python
from openai import OpenAI

client = OpenAI(
    base_url="https://api.agent-watch.dev/v1",
    api_key="aw_live_your_token:sk-proj-your-real-openai-key"
)

for i in range(10):
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": f"Iteration {i+1}: explain recursion"}]
        )
        print(f"[{i+1}] {response.choices[0].message.content[:80]}...")
    except Exception as e:
        if "402" in str(e):
            print(f"\n[BLOCKED] Budget exceeded at iteration {i+1}.")
            break
        raise
```

## Supported Providers

AgentWatch acts as a unified proxy. We support two key management architectures:

1. **SaaS / BYOK:** Your real API key is combined with your AgentWatch token (`aw_live_...:sk-proj-...`). The key is securely forwarded upstream and never stored by AgentWatch.
2. **Enterprise Centralized Key:** AgentWatch holds the master OpenAI/Anthropic keys securely in Cloudflare Secrets. Internal developers are issued `aw_live_...` tokens. This prevents developers from bypassing the proxy and hitting upstream providers directly.

| Provider | Status |
|----------|--------|
| OpenAI | Supported |
| Anthropic | Supported |
| Groq | Supported |
| xAI (Grok) | Supported |
| Gemini | Supported |
| Azure OpenAI | Supported |
| AWS Bedrock | Supported |

## Architecture & Privacy

AgentWatch operates on a strict **Zero Data Retention (ZDR)** model. When traffic passes through the edge proxy, prompt and completion text bodies are *never* logged or stored in our telemetry databases. Only metadata (token counts, latency, models, risk flags) is retained for audit reports.

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────┐
│  Your App   │────▶│  Cloudflare Edge │────▶│  LLM Provider│
│ (std OpenAI)│     │  (AgentWatch)    │     │  (OpenAI,    │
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

## How It Works

AgentWatch uses a **Bring Your Own Key (BYOK)** architecture. Your customers combine their AgentWatch token with their real provider API key using a colon separator. The proxy splits the combined key, authenticates the tenant, enforces budgets, logs telemetry, and forwards the real API key upstream. The customer's API key is never persisted.

Backward compatible: Plain `aw_live_...` tokens without a colon continue to work with the legacy environment-variable-based master keys.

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

### Client Pre-flight Checks (OpenAI Compatible)

Some OpenAI-compatible clients and VS Code extensions (like **Cline**) make pre-flight metadata requests (e.g., `GET /v1/models` or `GET /v1/models/{modelId}`) before initiating a chat completion.

- **Issue:** Upstream providers like Google's Gemini OpenAI-compatibility layer do not always support these metadata endpoints, which can cause clients to fail with a `404 status code (no body)` error even if the chat completion itself works perfectly.
- **Solution:** The AgentWatch proxy intercepts and explicitly mocks these `/models` and `/models/{model_id}` endpoints. It returns a standard HTTP 200 OK with valid model JSON metadata, allowing strict clients to bypass their pre-flight checks seamlessly and proceed to proxying the actual `POST /chat/completions` request.

## Pricing

| Plan | Price | Features |
|------|-------|----------|
| Free Tier | $0/mo | Up to 100,000 requests / mo, Budget enforcement |
| Pro Plan | $99/mo | Up to 500,000 requests / mo, Edge Caching, Failover |
| Enterprise | Custom | Unlimited, BYOC, SOC 2 exports, Priority support |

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

hello@agent-watch.dev
