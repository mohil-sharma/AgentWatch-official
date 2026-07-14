# AgentWatch — Marketing Playbook

_For the marketing team. Read this before writing any copy, running any campaign, or talking to any prospect._

---

## What AgentWatch Is

**Agent Forensics & Anomaly Engine** — it detects when AI agents are spiraling, kills the loop, and shows you exactly what happened.

**One sentence:** "Your gateway watches the meter. AgentWatch watches the driver."

**The product in plain English:** When an AI agent gets stuck in a loop, it burns money fast. Budget caps stop the bleeding at $500. AgentWatch detects the loop at $2 and kills it — before the cap ever fires.

---

## The Problem (In Plain English)

Companies are deploying AI agents to do real work — coding, research, customer support. These agents make hundreds of API calls per task. When one gets stuck in an error loop, it keeps calling the API, burning money every second.

- Uber burned through its entire 2026 AI coding budget in 4 months
- A separate enterprise spent $500M in a single month after deploying AI with no usage caps
- Microsoft canceled internal Claude Code licenses over runaway token bills
- A solo developer burned $1.3M in 30 days running 100 coding agents

Budget caps (like Cloudflare's) stop the damage at $500. But the loop started at $2. By the time the cap fires, 96% of the damage is done.

**AgentWatch detects the pattern — not just the dollar amount.**

---

## The Competitive Landscape

### What's commoditized (free/commodity)
- **Cloudflare AI Gateway** — Dollar-based spend limits, free on all plans
- **AgentGateway** — Pre-call enforcement, Linux Foundation backed, Apache 2.0
- **Bifrost** — 11μs latency, virtual keys with budgets, Apache 2.0

### What's acquired/enterprise
- **Portkey (Palo Alto)** — Full governance platform inside Prisma AIRS
- **Helicone (Mintlify)** — Maintenance mode, acquired

### What's observability-only (post-call)
- **Langfuse** — Open-source tracing, no enforcement
- **LangWatch** — CI testing, no enforcement

### Why AgentWatch is different
**None of the above detect the shape of a runaway loop.** They cap the budget. AgentWatch detects the behavior pattern and kills it before the cap fires.

---

## Key Messaging

### Headline
"Detect the loop before it drains the wallet."

### Subheadline
"AgentWatch detects when AI agents are spiraling — not just that they crossed a budget. Behavioral anomaly detection, agent replay, and cross-provider forensics."

### One-liner options
- "Your gateway watches the meter. AgentWatch watches the driver."
- "Budget caps stop the bleeding at $500. We detect the pattern at $2."
- "The security system for your AI agents — not just the speed bump."

### Tagline
"Governance without enforcement is just documentation."

---

## Target Audience

### Primary: AI Engineering Leads at Series A/B Startups
- Running autonomous agents in production
- Spending $5K-$50K/month on LLM APIs
- Have been burned by (or are terrified of) runaway costs
- Technical enough to change a base_url, not enough time to build their own middleware

### Secondary: Platform Engineers at Mid-Market Companies
- Integrating LLMs into enterprise systems
- Need compliance (SOC2, SSO, data residency)
- Care about audit trails and team budgets

### NOT our audience (yet)
- Solo developers on free tier
- Companies not using autonomous agents
- Teams spending <$1K/month on LLMs

---

## Proof Points (Use These)

### Market timing
- Uber burned entire AI budget in 4 months
- $500M enterprise spend in one month with no caps
- Microsoft canceled Claude Code licenses over runaway bills
- Linux Foundation standing up "Tokenomics Foundation" for token cost discipline
- $2.69B LLM observability market in 2026, projected $9.26B by 2030

### Product proof
- 466 tests passing
- Sub-100ms latency at the edge
- 10 providers supported (OpenAI, Anthropic, Groq, xAI, Gemini, Azure, Bedrock, Mistral, Cohere, Xiaomi)
- 2-line integration (change base URL, combine keys)
- Auto-kill: detects loop, terminates session, no human intervention
- Agent Behavior Replay: flight recorder for every API call
- Policy-as-Code: YAML governance rules synced from Git

### Competitive proof
- Cloudflare gives budget enforcement free — we detect the *pattern*, not just the dollar
- AgentGateway (Linux Foundation) gives enforcement free — we detect *why* the agent is spiraling
- Bifrost gives enforcement free — we show *what happened* and *why*

---

## Content Calendar Ideas

### Blog posts (already published)
1. "Why LLM Observability Tools Can't Stop Runaway Agent Costs" — the case study
2. "AgentWatch vs Portkey" — prevention vs observation
3. "Why Building Your Own Budget Enforcement Costs $15K+/Year" — DIY cost analysis
4. "Migrating from Helicone" — capture Helicone users
5. "What is LLM Budget Enforcement?" — category education

### Content to create
1. **Case study: "How [Company] saved $X with AgentWatch"** — need first customer
2. **"The $8,000 Loop"** — detailed breakdown of a real runaway incident
3. **"Agent Forensics 101"** — educational content on behavioral anomaly detection
4. **"Why Budget Caps Aren't Enough"** — comparison with Cloudflare/Bifrost/agentgateway
5. **"The Agent Governance Stack"** — architecture diagram showing where AgentWatch fits

---

## Channels

### Primary
- **Hacker News** — "Show HN: AgentWatch" post with the $8,000 loop story
- **Reddit** — r/LocalLLaMA, r/MachineLearning, r/artificial — share the case study
- **LinkedIn** — Thought leadership posts from the founder

### Secondary
- **Twitter/X** — Thread format: "We watched an agent burn $8K in 4 hours. Here's what we built."
- **Dev.to / Medium** — Republish blog posts
- **YouTube** — Demo video: "2 minutes to protect your AI agents"

### Outreach
- **GitHub repos** — Engineers using Bifrost, agentgateway, Cloudflare AI Gateway
- **Discord servers** — AI engineering communities, LangChain, CrewAI
- **Conference talks** — AI engineering meetups, Cloudflare TV

---

## Pricing (Current)

| Tier | Price | Target |
|------|-------|--------|
| Free | $0/mo | 50K req/mo — individual devs, hobbyists |
| Starter | $39/mo | 150K req/mo — small teams |
| Pro | $99/mo | 500K req/mo — production teams |
| Enterprise | Custom | Unlimited — compliance, SLA, SSO |

**Note:** Pricing may need revisiting based on the "price on risk, not compute" feedback from competitive analysis.

---

## What NOT to Say

- ❌ "We're an AI gateway" — commoditized, free alternatives exist
- ❌ "We do budget enforcement" — Cloudflare does this free
- ❌ "We're like Portkey but better" — they have Palo Alto's distribution
- ❌ "We support 10 providers" — this is plumbing, not a differentiator
- ❌ "Free tier" in enterprise conversations — signals cheap utility

## What TO Say

- ✅ "We detect the loop, not just the dollar amount"
- ✅ "Budget caps stop at $500. We detect the pattern at $2."
- ✅ "Your gateway watches the meter. We watch the driver."
- ✅ "Agent forensics — see exactly why your agent spiraled"
- ✅ "The security system, not the speed bump"

---

## Key Metrics to Track

| Metric | Target | Why |
|--------|--------|-----|
| Website visitors | 1,000/mo | Baseline awareness |
| Signup conversion | 5% | Free tier activation |
| Paid conversion | 2% | Free → Starter/Pro |
| Time to first value | <5 min | From signup to first blocked request |
| NPS | >50 | Customer satisfaction |
| Logo count | 10 | Social proof |

---

## Competitive Response Playbook

| Competitor says | We say |
|----------------|--------|
| "We do budget enforcement" | "We detect the *pattern*, not just the dollar. Budget caps stop at $500. We detect at $2." |
| "We're open source" | "So are we. And we add the intelligence layer that open-source gateways don't have." |
| "We support more providers" | "We don't need to support 1,600 models. We detect the behavior across the 10 that matter." |
| "We're backed by [big company]" | "Backed by distribution doesn't mean backed by intelligence. We detect *why* the agent is spiraling." |
| "We're cheaper" | "Insurance isn't priced on compute. It's priced on the disaster it prevents." |

---

## Files to Reference

- `BUSINESS_CONTEXT.md` — Full business context for AI agents
- `FUTURE_IMPLEMENTATIONS.md` — Roadmap and feature status
- `website/src/pages/blog/` — Published blog posts
- `docs/` — Technical documentation
