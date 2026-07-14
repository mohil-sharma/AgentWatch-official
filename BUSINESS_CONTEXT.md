# AgentWatch — Business Context Document

_For AI agents and collaborators. Read this before doing any work on AgentWatch._

---

## What We Are Building

AgentWatch is an **LLM governance edge proxy** — it sits between your application and AI providers (OpenAI, Anthropic, etc.) and enforces rules before the call fires.

**The product in one sentence:** "Stop runaway AI agents before they burn your budget."

**The 2-line integration:** Change your base URL. Combine your keys. Done. No SDK.

```python
client = OpenAI(
    base_url="https://api.agent-watch.dev/v1/proxy/openai",
    api_key="aw_live_xxx:sk-proj-yyy"
)
```

---

## The Problem We Solve

When autonomous AI agents get stuck in recursive error-correction loops, they execute continuously. Each retry appends the previous failure to the context window, causing token size to grow quadratically. A single stuck agent can burn **$8,000 in 4 hours**.

Passive monitoring tools (Datadog, Helicone, Langfuse) show you the damage **after** it happens. AgentWatch **prevents it from happening**.

**Key insight:** "Governance without enforcement is just documentation."

---

## Why Observability Tools Can't Solve This

Helicone, Portkey, Langfuse, and LangWatch all focus on **post-call tracing** — they log what happened. None of them enforce at the network layer before the call fires. Their architecture is designed for debugging, not prevention.

AgentWatch is the only solution that enforces at the **pre-call** layer — the request is blocked before it reaches the provider. This is architecturally different from observability.

---

## Business Ideology

1. **Prevention over observation.** We don't watch things go wrong — we stop them from going wrong.
2. **2-line integration.** No SDK, no library, no vendor lock-in. Change your base URL. That's it.
3. **Fail-open.** If AgentWatch goes down, your traffic proceeds normally. Governance never becomes a single point of failure.
4. **Zero data retention.** We never store prompts or completions — only metadata (tokens, cost, latency). Your data stays yours.
5. **Provider-agnostic.** We govern OpenAI, Anthropic, Groq, xAI, Gemini, Azure, Bedrock, Mistral, Cohere, and Xiaomi from one control plane. No single provider can do this.
6. **Enterprise-ready from day one.** SOC 2 exports, SSO/SAML, data residency, audit logs, team budgets. Not features we'll add later — they're already built.

---

## Current Product Status

**Live at:** https://agent-watch.dev
**API:** https://api.agent-watch.dev
**GitHub:** https://github.com/AgentWatch-dev/AgentWatch
**Docs:** https://docs.agent-watch.dev

**Test coverage:** 464 tests across 35 files, all passing.
**TypeScript:** Clean typecheck, 0 errors.
**Architecture:** Single Cloudflare Worker monolith (~6,300 lines in src/index.ts).

### What's Built

| Feature | Status |
|---------|--------|
| Pre-call budget enforcement | ✅ |
| Session-level dollar caps | ✅ |
| Loop detection (quadratic growth) | ✅ |
| Kill switch | ✅ |
| Agent Behavior Replay (session/agent/cross-provider/what-if/fingerprint) | ✅ |
| Policy-as-Code (YAML + webhook sync + enforcement) | ✅ |
| Weekly governance digest (automated email) | ✅ |
| PII detection | ✅ |
| SOC 2 compliance exports | ✅ |
| SAML SSO | ✅ |
| EU data residency | ✅ |
| Custom rules engine | ✅ |
| 10 providers supported | ✅ |
| Edge prompt caching | ✅ |
| Dashboard (7 tabs) | ✅ |
| Live demo | ✅ |

---

## Competitive Landscape

| Competitor | What They Do | What They Don't |
|------------|-------------|-----------------|
| **Portkey** | AI gateway + observability, 1,600+ models | No hard budget blocking, no loop detection, no kill switch |
| **Helicone** | LLM observability, session tracing | No enforcement, maintenance mode (joined Mintlify) |
| **Langfuse** | Open-source LLM observability | No enforcement, self-hosted or cloud only |
| **LangWatch** | LLM quality + CI testing | No enforcement, CI-focused |

**Our moat:** Multi-provider governance with hard enforcement. No single provider can replicate this (they only see their own API). Observability tools won't build it (they'd rather sell dashboards than save you money).

---

## Roadmap

### Current (Built)
- Pre-call budget enforcement
- Agent Behavior Replay
- Policy-as-Code
- Weekly governance digest
- PII/loop detection, SOC 2, SSO, data residency

### Next (Validation Phase — Now)
- Get 5 real users on free tier
- Collect 3 testimonials
- Activate channel partnerships (Navin Mirania, Narad.io)
- Approval workflows (budget increase requires manager approval)

### Then (Moat Building — After First 5 Users)
- Cost optimization recommendations
- Agent fleet health dashboard
- Compliance-as-code (Jira/Slack integration)
- Decision replay

### Long-Term (12-24 months)
- Dynamic model routing
- Agent wallets (per-agent spending)
- Agent identity layer
- AI-to-AI micro-transaction clearinghouse

---

## Key Metrics

- **464 tests** passing
- **441+ tests** before this session (23 new tests added)
- **0 TypeScript errors**
- **25 pages** built in 1.1s
- **10 providers** supported
- **5 Supabase RPCs** for replay
- **1 Supabase RPC** for weekly digest

---

## Architecture Quick Reference

- **Runtime:** Cloudflare Workers (ES2022, nodejs_compat)
- **Storage:** KV (auth, caching, audit), Durable Objects (budget/balance), Supabase (Postgres)
- **Async:** Cloudflare Queues (telemetry, audit logs)
- **Payments:** Razorpay
- **Email:** Resend
- **Website:** Astro + Tailwind in `website/`
- **Docs:** VitePress in `docs/`

---

## Rules for AI Agents Working on This Codebase

1. **Tests must pass.** Run `npm test` and `npm run typecheck` before any commit.
2. **No npm packages for crypto.** Use native `crypto.subtle` Web API.
3. **Fail-open architecture.** DO timeouts, KV failures, Supabase failures all fail open.
4. **Zero data retention.** Never store prompts or completions. Metadata only.
5. **Timing-safe comparison.** All token comparisons use `crypto.subtle.timingSafeEqual`.
6. **Header stripping.** 18 headers stripped before forwarding to upstream.
7. **The monolith stays.** Don't split src/index.ts until after 10 paying customers.
8. **One commit per fix.** Never bundle multiple fixes into one commit.

---

## Key Files

| File | Purpose |
|------|---------|
| `src/index.ts` | Monolith entrypoint (~6,300 lines) |
| `src/budget_do.ts` | BudgetTracker DO — atomic budget enforcement |
| `src/session_do.ts` | SessionTracker DO — runaway detection |
| `src/balance_do.ts` | TenantBalance DO — credit management |
| `src/pricing.ts` | Cost calculation |
| `src/rules.ts` | Custom rules engine |
| `src/classifier.ts` | PII/secret detection |
| `src/residency.ts` | EU data residency |
| `src/saml.ts` | SAML 2.0 SSO |
| `src/compliance.ts` | SOC 2 report generation |
| `src/cron.ts` | Scheduled tasks (daily + weekly digest) |
| `src/dashboard.ts` | Dashboard SPA |
| `src/utils.ts` | escapeHtml, parsePolicyYaml, etc. |
| `src/types.ts` | Provider type, Env interface |
| `supabase/schema.sql` | Database schema |
| `supabase/replay_rpcs.sql` | Replay RPCs |
| `supabase/weekly_digest_rpc.sql` | Weekly digest RPC |
| `policy-schema.yaml` | Policy YAML schema |
| `wrangler.toml` | Cloudflare Worker config |
