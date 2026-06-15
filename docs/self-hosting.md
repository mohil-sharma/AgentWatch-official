---
title: "Self-Hosting"
description: "Deploy AgentWatch on your own Cloudflare account."
---

# Self-Hosting AgentWatch

AgentWatch can be self-hosted on your own Cloudflare account. This guide covers the complete setup process.

## Prerequisites

- Cloudflare account (Workers paid plan recommended)
- Supabase project (free tier works for development)
- Node.js 18+ and npm
- Python 3.9+ (for the SDK)

## Step 1: Clone and Install

```bash
git clone https://github.com/agentwatch/agentwatch.git
cd agentwatch
npm install
```

## Step 2: Set Up Supabase

Run these SQL files in the Supabase SQL Editor **in order**:

1. `supabase/schema.sql` — Creates the `llm_request_logs` table
2. `supabase/session_tracking.sql` — Adds session tracking columns
3. `supabase/attribution.sql` — Adds project/team attribution
4. `supabase/hardening.sql` — Adds model pricing, RLS, retention function
5. `supabase/retention_cron.sql` — Schedules daily log purge (90-day retention)
6. `supabase/rpc.sql` — Creates the weekly summary RPC function
7. `supabase/soc2_hardening.sql` — SOC 2 CC6.1 compliance (RLS, audit logs, data classification)

::: tip
Run `supabase/retention_cron.sql` only after enabling the `pg_cron` extension in your Supabase dashboard (Database → Extensions).
:::

## Step 3: Configure Cloudflare

### Create KV Namespace

```bash
wrangler kv namespace create "agentwatch-kv"
```

Update `wrangler.toml` with the KV namespace ID:

```toml
[[kv_namespaces]]
binding = "KV"
id = "YOUR_KV_NAMESPACE_ID"
```

### Set Secrets

```bash
wrangler secret put SUPABASE_URL
wrangler secret put SUPABASE_SERVICE_ROLE_KEY
wrangler secret put OPENAI_API_KEY
wrangler secret put ANTHROPIC_API_KEY
wrangler secret put TENANT_TOKEN_MAP
```

`TENANT_TOKEN_MAP` format:
```json
{"aw_test_token": "tenant_test", "aw_prod_token": "tenant_prod"}
```

### Optional Secrets

```bash
wrangler secret put SLACK_WEBHOOK_URL        # Anomaly alerts
wrangler secret put RESEND_API_KEY           # Email reports
wrangler secret put STRIPE_WEBHOOK_SECRET    # Payment processing
wrangler secret put GROQ_API_KEY             # Groq provider
wrangler secret put XAI_API_KEY              # xAI provider
wrangler secret put GEMINI_API_KEY           # Gemini provider
wrangler secret put FALLBACK_OPENAI_API_KEY  # Failover routing
wrangler secret put FALLBACK_ANTHROPIC_API_KEY
```

## Step 4: Deploy

```bash
wrangler deploy
```

## Step 5: Install and Configure the SDK

### Python

```bash
pip install aw-sdk
```

```python
from agentwatch import WatchedOpenAI

client = WatchedOpenAI(
    api_key="your-openai-key",
    agentwatch_api_key="aw_test_token",
    agentwatch_session_id="my-session",
    agentwatch_session_budget_usd=2.00,
    agentwatch_enforcement_mode=True,
)
```

### TypeScript

```bash
npm install @agentwatch-sdk/sdk
```

```typescript
import { WatchedOpenAI } from "@agentwatch-sdk/sdk";

const client = new WatchedOpenAI({
    apiKey: "your-openai-key",
    agentwatch_api_key: "aw_test_token",
    sessionId: "my-session",
    sessionBudgetUsd: 2.00,
    enforcementMode: true,
});
```

## Step 6: Verify

```bash
# Check health
curl https://your-worker.workers.dev/healthz
# Should return: ok

# Test budget check
curl -H "Authorization: Bearer aw_test_token" \
  "https://your-worker.workers.dev/v1/budget-check?session_id=test&limit_usd=1.00"
# Should return JSON with exceeded: false
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role key |
| `TENANT_TOKEN_MAP` | Yes | JSON mapping of tokens to tenant IDs |
| `OPENAI_API_KEY` | Yes* | OpenAI API key (*if routing OpenAI traffic) |
| `ANTHROPIC_API_KEY` | No | Anthropic API key |
| `GROQ_API_KEY` | No | Groq API key |
| `XAI_API_KEY` | No | xAI API key |
| `GEMINI_API_KEY` | No | Gemini API key |
| `SLACK_WEBHOOK_URL` | No | Slack webhook for anomaly alerts |
| `RESEND_API_KEY` | No | Resend API key for email reports |
| `STRIPE_WEBHOOK_SECRET` | No | Stripe webhook signing secret |
| `CORS_ALLOWED_ORIGIN` | No | Allowed CORS origin |
| `SSO_ENABLED` | No | Enable SAML SSO (`"true"` to enable) |
| `LOG_WRITE_TIMEOUT_MS` | No | Supabase write timeout (default: 1500) |

## Architecture Requirements

- **Cloudflare Workers:** Handles all edge routing and budget enforcement
- **Cloudflare KV:** Stores session state with 24-hour TTL
- **Cloudflare Queues:** Buffers telemetry for guaranteed delivery
- **Durable Objects:** Atomic session token counting for streaming
- **Supabase:** Persistent log storage and compliance reporting

## Troubleshooting

See [Troubleshooting](/troubleshooting) for common issues.
