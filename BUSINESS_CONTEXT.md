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

---

## Competitive Landscape

### commoditized (free/commodity)
- **Cloudflare AI Gateway**: Dollar-based spend limits, free on all plans
- **AgentGateway**: Pre-call enforcement, Linux Foundation backed, Apache 2.0
- **Bifrost**: 11μs latency, virtual keys with budgets, Apache 2.0

### Acquired / Enterprise
- **Portkey (Palo Alto)**: Full governance platform inside Prisma AIRS
- **Helicone (Mintlify)**: Maintenance mode, acquired

### Observability (post-call only)
- **Langfuse**: Open-source tracing, no enforcement
- **LangWatch**: CI testing, no enforcement

### AgentWatch's Position
None of the above detect the **shape** of a runaway loop. They cap the budget. AgentWatch detects the behavior pattern and kills it before the cap fires.

---

## What We've Built

| Feature | Category | Status |
|---------|----------|--------|
| Loop detection (quadratic growth) | Brain | ✅ |
| Agent Behavior Replay | Brain | ✅ |
| Cross-provider forensics | Brain | ✅ |
| What-if simulation | Brain | ✅ |
| Behavior fingerprinting | Brain | ✅ |
| Policy-as-Code | Governance | ✅ |
| Weekly governance digest | Intelligence | ✅ |
| Pre-call budget enforcement | Plumbing | ✅ (commoditized) |
| Provider routing | Plumbing | ✅ (commoditized) |
| Dashboard | SaaS | ✅ |
| 464 tests, typecheck clean | Quality | ✅ |

---

## Strategic Positioning

**Don't sell the pipes. Sell the security system that monitors the water pressure.**

- The proxy layer (routing, auth, BYOK) is commoditized — Cloudflare, Bifrost, agentgateway give it away free
- The anomaly detection layer (loop detection, replay, forensics) is not — nobody else does this
- AgentWatch sits on top of whichever gateway a team already uses
- The moat is the brain, not the plumbing

---

## Roadmap

### Current (Built)
- Agent behavior replay + anomaly detection + policy-as-code
- Pre-call enforcement (commoditized but part of the stack)

### Next (Validation)
- Get 10 production customers
- Build integrations for Bifrost, agentgateway, Cloudflare AI Gateway
- Publish case studies showing money saved

### Then (Moat)
- Approval workflows
- Cost optimization recommendations
- Agent fleet health dashboard
- Compliance-as-code

### Long-Term
- Agent identity layer
- AI-to-AI micro-transaction clearinghouse

---

## Key Files

| File | Purpose |
|------|---------|
| `src/index.ts` | Monolith entrypoint (~6,300 lines) |
| `src/budget_do.ts` | BudgetTracker DO — atomic budget enforcement |
| `src/session_do.ts` | SessionTracker DO — runaway detection |
| `src/classifier.ts` | PII/secret detection |
| `src/rules.ts` | Custom rules engine |
| `src/cron.ts` | Scheduled tasks (daily + weekly digest) |
| `src/dashboard.ts` | Dashboard SPA |
| `policy-schema.yaml` | Policy YAML schema |
| `supabase/replay_rpcs.sql` | Replay RPCs |
| `supabase/weekly_digest_rpc.sql` | Weekly digest RPC |

---

## Rules for AI Agents

1. **Tests must pass.** `npm test` + `npm run typecheck` before any commit.
2. **Brain over plumbing.** Prioritize anomaly detection and forensics over routing features.
3. **Parasitize gateways.** Build integrations for existing gateways, don't compete with them.
4. **Fail-open.** Never block production traffic.
5. **Zero data retention.** Metadata only, never prompts.
6. **Open-core model.** Core engine is Apache 2.0. SaaS adds managed features.
