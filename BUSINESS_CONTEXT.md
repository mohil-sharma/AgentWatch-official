# AgentWatch — Business Context Document

_For AI agents and collaborators. Read this before doing any work on AgentWatch._

---

## What We Are Building

AgentWatch is an **Agent Forensics & Anomaly Engine** — it detects when AI agents are spiraling, kills the loop, and shows you exactly what happened. It sits on top of whatever gateway your team already uses (Cloudflare AI Gateway, Bifrost, agentgateway, or our own proxy).

**The product in one sentence:** "Your gateway watches the meter. AgentWatch watches the driver."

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

Budget caps stop the bleeding at $500. But the loop started at $2. **By the time the cap fires, 96% of the damage is done.**

AgentWatch detects the **shape** of a runaway loop — quadratic token growth, repeated error patterns, exponential cost acceleration — and kills it at $2, before it ever reaches $500.

### Market Evidence (2026)
- Uber burned through its entire 2026 AI coding budget in 4 months
- A separate enterprise spent $500M in a single month after deploying AI with no usage caps
- Microsoft canceled internal Claude Code licenses over runaway token bills
- A solo developer burned $1.3M in 30 days running 100 coding agents
- Linux Foundation standing up "Tokenomics Foundation" for token cost discipline
- LLM observability market: $2.69B in 2026, projected $9.26B by 2030 (36% CAGR)

---

## Why Existing Gateways Can't Solve This

Cloudflare AI Gateway, Bifrost, and agentgateway all offer free budget enforcement. They cap spending at a dollar threshold. But they don't detect **why** an agent is spiraling.

| What they do | What they miss |
|-------------|---------------|
| Cap at $500 | Detect the loop at $2 |
| Block when over budget | Kill when the pattern is wrong |
| Log what happened | Show why it happened |
| Per-request limits | Per-session behavioral analysis |

AgentWatch is the only tool that analyzes agent **behavior**, not just agent **spend**.

---

## Business Ideology

1. **Behavior over spend.** We don't just cap dollars — we detect the pattern that causes the spend.
2. **Brain over plumbing.** The gateway layer is commoditized (Cloudflare, Bifrost, agentgateway are free). The intelligence layer is not.
3. **Parasitize, don't replace.** Sit on top of whatever gateway a team already uses. Don't ask them to rip out their infrastructure.
4. **Fail-open.** If AgentWatch goes down, traffic proceeds normally. Intelligence never becomes a single point of failure.
5. **Provider-agnostic forensics.** Track the same agent across OpenAI, Anthropic, Groq. See the full picture no single provider can.
6. **Open-core model.** Core engine is Apache 2.0. SaaS adds managed hosting, dashboard, support, compliance.
7. **Auto-kill.** When a loop is detected, the session is terminated automatically. No human intervention needed.

---

## Competitive Landscape

### Commoditized (free/commodity)
- **Cloudflare AI Gateway**: Dollar-based spend limits, free on all plans. Shipped June 2026.
- **AgentGateway**: Pre-call enforcement, Linux Foundation backed (Microsoft, Dell, Akamai), Apache 2.0. "Denial-of-wallet protection" as headline feature.
- **Bifrost (Maxim AI)**: 11μs latency, virtual keys with budgets, MCP filters, SOC 2/HIPAA/GDPR, Apache 2.0. 1,000+ teams.

### Acquired / Enterprise
- **Portkey (Palo Alto)**: Acquired ~$120-140M. Full governance platform inside Prisma AIRS. 24,000 organizations, 500B tokens processed.
- **Helicone (Mintlify)**: Maintenance mode, acquired.

### Observability (post-call only)
- **Langfuse**: Open-source tracing, no enforcement
- **LangWatch**: CI testing, no enforcement

### AgentWatch's Position
None of the above detect the **shape** of a runaway loop. They cap the budget. AgentWatch detects the behavior pattern and kills it before the cap fires.

### Competitive Response
| They say | We say |
|----------|--------|
| "We do budget enforcement" | "We detect the *pattern*, not just the dollar. Budget caps stop at $500. We detect at $2." |
| "We're open source" | "So are we. And we add the intelligence layer that open-source gateways don't have." |
| "We support more providers" | "We don't need 1,600 models. We detect the behavior across the 10 that matter." |
| "We're backed by [big company]" | "Backed by distribution doesn't mean backed by intelligence." |

---

## What We've Built

| Feature | Category | Status |
|---------|----------|--------|
| Loop detection (quadratic growth, velocity trap, repetition trap) | Brain | ✅ |
| Auto-kill (session terminated on detection) | Brain | ✅ |
| Agent Behavior Replay (session/agent/cross-provider/what-if/fingerprint) | Brain | ✅ |
| Cross-provider forensics | Brain | ✅ |
| What-if simulation | Brain | ✅ |
| Behavior fingerprinting | Brain | ✅ |
| Policy-as-Code (YAML + webhook + enforcement) | Governance | ✅ |
| Weekly governance digest (automated email) | Intelligence | ✅ |
| Pre-call budget enforcement | Plumbing | ✅ (commoditized) |
| Provider routing (10 providers) | Plumbing | ✅ (commoditized) |
| Dashboard (7 tabs) | SaaS | ✅ |
| 466 tests, typecheck clean | Quality | ✅ |

---

## Strategic Positioning

**Don't sell the pipes. Sell the security system that monitors the water pressure.**

- The proxy layer (routing, auth, BYOK) is commoditized — Cloudflare, Bifrost, agentgateway give it away free
- The anomaly detection layer (loop detection, replay, forensics) is not — nobody else does this
- AgentWatch sits on top of whichever gateway a team already uses
- The moat is the brain, not the plumbing

### What NOT to say
- "We're an AI gateway" — commoditized, free alternatives exist
- "We do budget enforcement" — Cloudflare does this free
- "We're like Portkey but better" — they have Palo Alto's distribution
- "We support 10 providers" — plumbing, not a differentiator

### What TO say
- "We detect the loop, not just the dollar amount"
- "Budget caps stop at $500. We detect the pattern at $2."
- "Your gateway watches the meter. We watch the driver."
- "The security system, not the speed bump"

---

## Roadmap

### Current (Built)
- Agent behavior replay + anomaly detection + auto-kill + policy-as-code
- Weekly governance digest
- Pre-call enforcement (commoditized but part of the stack)

### Next (Validation — Now)
- Get 10 production customers
- Build integrations for Bifrost, agentgateway, Cloudflare AI Gateway
- Publish case studies showing money saved
- Get 3 testimonials

### Then (Moat — After First 5 Users)
- Approval workflows
- Cost optimization recommendations
- Agent fleet health dashboard
- Compliance-as-code

### Long-Term (12-24 months)
- Agent identity layer
- AI-to-AI micro-transaction clearinghouse

---

## Open-Source Repo

- **GitHub**: `https://github.com/AgentWatch-dev/AgentWatch`
- **License**: Apache 2.0
- **What's public**: Core engine (proxy, budget enforcement, loop detection, replay, policy-as-code)
- **What's private**: Website, marketing, pricing intelligence, SaaS dashboard

---

## Key Files

| File | Purpose |
|------|---------|
| `src/index.ts` | Monolith entrypoint (~6,400 lines) |
| `src/session_do.ts` | SessionTracker DO — runaway detection + auto-kill |
| `src/budget_do.ts` | BudgetTracker DO — atomic budget enforcement |
| `src/balance_do.ts` | TenantBalance DO — credit management |
| `src/classifier.ts` | PII/secret detection |
| `src/rules.ts` | Custom rules engine |
| `src/cron.ts` | Scheduled tasks (daily + weekly digest) |
| `src/dashboard.ts` | Dashboard SPA |
| `src/utils.ts` | escapeHtml, parsePolicyYaml, sanitizeErrorText |
| `src/types.ts` | Provider type, Env interface |
| `policy-schema.yaml` | Policy YAML schema |
| `supabase/schema.sql` | Database schema |
| `supabase/replay_rpcs.sql` | Replay RPCs |
| `supabase/weekly_digest_rpc.sql` | Weekly digest RPC |
| `BUSINESS_CONTEXT.md` | This file |
| `MARKETING_PLAYBOOK.md` | Marketing team reference |
| `FUTURE_IMPLEMENTATIONS.md` | Roadmap and feature status |

---

## Rules for AI Agents

1. **Tests must pass.** `npm test` + `npm run typecheck` before any commit.
2. **Brain over plumbing.** Prioritize anomaly detection and forensics over routing features.
3. **Parasitize gateways.** Build integrations for existing gateways, don't compete with them.
4. **Fail-open.** Never block production traffic.
5. **Zero data retention.** Metadata only, never prompts.
6. **Open-core model.** Core engine is Apache 2.0. SaaS adds managed features.
7. **Auto-kill is the killer feature.** When building anything new, ask: "does this help detect or kill loops faster?"
