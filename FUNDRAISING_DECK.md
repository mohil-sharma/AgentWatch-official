# AgentWatch — Fundraising Deck

---

## Slide 1: Title

**AgentWatch**
Stop runaway AI agents before they burn your budget.

Pre-call budget enforcement for LLM agents. 2 lines of code. No SDK.

agent-watch.dev

---

## Slide 2: The Problem

**Autonomous AI agents are burning money — and nobody's watching until it's too late.**

When an agent gets stuck in a recursive loop, costs grow quadratically:

| Iteration | Tokens | Cost |
|-----------|--------|------|
| 1 | 1,000 | $0.005 |
| 50 | 10,000 | $0.03 |
| 100 | 250,000 | $0.75 |
| 500 | 5,000,000 | $25.00 |

A single stuck agent can burn **$8,000 in 4 hours** before a human intervenes.

Monitoring tools (Helicone, LangSmith, Langfuse) show you the bill **after it's paid**.

---

## Slide 3: The Solution

**AgentWatch blocks the call before it fires.**

We sit between your app and upstream LLM providers. Every request passes through our budget check. If the session is over budget, we return `402 Payment Required` — the upstream provider is never billed.

```
Your App → AgentWatch Proxy → OpenAI/Anthropic/etc.
                 ↓
          Budget check
          Block if over
          Log telemetry
```

**2 lines of code to integrate:**
```python
client = OpenAI(
    base_url="https://api.agent-watch.dev/v1/proxy/openai",
    api_key="aw_live_token:sk-proj-real-key"
)
```

---

## Slide 4: Why Now

**The agentic AI wave is creating a new category of financial risk.**

- 2026: AI agents go mainstream (Cursor, Claude Code, AutoGPT, CrewAI)
- Agents make 50-200 API calls per task
- One stuck loop = $500-$8,000 in minutes
- No tool exists to **prevent** this — only to **observe** it

**The market timing is perfect:**
- Portkey (acquired by Palo Alto) proved the category exists
- Helicone (maintenance mode) is exiting — users need a new home
- "LLM budget enforcement" is an unclaimed category

---

## Slide 5: Product

**Full-featured governance platform for AI agent costs.**

| Feature | What it does |
|---------|-------------|
| Budget Enforcement | Session + team caps, hard stop or soft mode |
| Anomaly Detection | Catches quadratic loops at iteration 4, not 100 |
| Streaming Cutoff | Terminates mid-generation when budget exceeded |
| Edge Prompt Caching | Eliminates upstream cost for repeated prompts |
| Custom Rules | Block/throttle/alert by model, provider, team, time |
| Data Residency | EU routing for GDPR compliance |
| SAML SSO | Enterprise identity integration |
| SLA Monitoring | Uptime, latency, error rate tracking |

**10 providers supported:** OpenAI, Anthropic, Groq, xAI, Gemini, Azure, Bedrock, Xiaomi, Mistral, Cohere

---

## Slide 6: Traction

**MVP live. Product complete. Seeking first customers.**

| Metric | Value |
|--------|-------|
| Product status | Live at agent-watch.dev |
| Architecture | Cloudflare Workers (edge, global) |
| Test coverage | 419 tests, all passing |
| Pricing tiers | Free ($0), Starter ($39), Pro ($99), Enterprise |
| Free tier | 50,000 requests/month |
| Documentation | Full VitePress docs + API reference |
| Onboarding | 4-step wizard with live API testing |
| TTHW | ~3 minutes from signup to first API call |

**What we've validated:**
- Teams ARE building DIY budget enforcement (middleware counters, circuit breakers)
- The pain is real — multiple Reddit threads about runaway agent costs
- Helicone users are up for grabs (maintenance mode)

**What we haven't validated:**
- Nobody has paid yet
- Zero testimonials
- Zero social proof

---

## Slide 7: Business Model

**Land-and-expand SaaS. Start free, grow with usage.**

| Tier | Price | Requests/mo | Target |
|------|-------|-------------|--------|
| Free | $0 | 50K | Solo devs, evaluation |
| Starter | $39/mo | 150K | Small teams, production |
| Pro | $99/mo | 500K | Scaling teams |
| Enterprise | Custom | Unlimited | Large orgs, compliance |

**Unit economics:**
- One prevented $500 runaway loop = 5 months of Starter
- Free tier drives adoption → usage limits drive upgrade
- BYOK model = zero cost to serve (users pay their own provider bills)

**Expansion levers:**
- Usage-based: more agents = more requests = higher tier
- Team seats: more engineers = more keys = more revenue
- Enterprise: SOC2, SSO, data residency = custom pricing

---

## Slide 8: Market

**The LLM infrastructure market is $50B+ by 2028.**

**Our slice: LLM cost governance**

| Segment | Size | Players |
|---------|------|---------|
| LLM Observability | $2B | Helicone, Langfuse, Arize |
| AI Gateways | $3B | Portkey, Respan |
| **LLM Budget Enforcement** | **$500M (emerging)** | **AgentWatch (only player)** |

**Why we win:**
- Observability = after the fact. We prevent.
- Gateways = routing + caching. We enforce.
- Budget enforcement is unclaimed territory.

**Competitive landscape:**
- Portkey (acquired by Palo Alto) — full gateway, budget is one feature
- Respan (YC-backed) — observability + gateway
- Langfuse (30K GitHub stars) — open-source observability
- Helicone — maintenance mode, exiting market
- Langsmith — coupled to LangChain

---

## Slide 9: Go-to-Market

**Bottom-up developer adoption → expansion to teams.**

**Phase 1 (Now): Direct outreach**
- Find 10 people who've posted about runaway agent costs
- DM them with working demo
- White-glove onboarding
- Collect testimonials

**Phase 2 (Month 2-3): Content + SEO**
- "LLM Budget Enforcement" category creation
- Blog posts targeting high-intent keywords
- Comparison pages (AgentWatch vs Monitoring)
- Open-source CLI tool for developer adoption

**Phase 3 (Month 4-6): Partnerships**
- Reseller program for AI consultants (like Navin Mirania)
- Integration with agent frameworks (LangChain, CrewAI, AutoGPT)
- Cloudflare Marketplace listing

**Phase 4 (Month 6-12): Enterprise**
- SOC2 Type II certification
- SAML/SSO for large teams
- Custom data residency
- Direct sales motion

---

## Slide 10: Competitive Advantage

**We own the only unclaimed territory in LLM tooling.**

| | AgentWatch | Portkey | Langfuse | Helicone |
|---|-----------|---------|----------|----------|
| Pre-call blocking | **Yes** | No (post-call) | No | No |
| Budget enforcement | **Core** | Feature | No | No |
| No SDK required | **Yes** | No | No | No |
| Edge deployment | **Yes** | Yes | No | No |
| Fail-open default | **Yes** | No | N/A | N/A |
| Zero data retention | **Yes** | No | No | No |

**Defensibility:**
1. **Category creation** — "LLM budget enforcement" is ours
2. **Edge architecture** — sub-100ms overhead, globally distributed
3. **BYOK model** — users keep their keys, zero trust risk
4. **Fail-open** — never causes customer outages (enterprise requirement)

---

## Slide 11: Team

**Built by engineers who've felt the pain.**

[Founder name] — CEO/CTO
- [Relevant background]
- Built AgentWatch after watching an agent burn $8,000

[Advisor/early hire if any]

**We're hiring:**
- Founding engineer (full-stack, edge infrastructure)
- Developer advocate (community, content, partnerships)

---

## Slide 12: Financials

**Pre-revenue. Capital efficient.**

| Metric | Current | 12-month target |
|--------|---------|-----------------|
| MRR | $0 | $10K |
| Customers | 0 | 50 |
| Free users | 0 | 500 |
| Burn rate | ~$0 (solo founder) | $15K/mo |
| Runway | Indefinite (no overhead) | 18 months post-raise |

**Cost structure:**
- Infrastructure: Cloudflare Workers (free tier covers MVP)
- Database: Supabase (free tier covers MVP)
- Email: Resend (free tier covers MVP)
- Payments: Razorpay (transaction-based)

**Break-even at:** ~$15K MRR (50 Pro customers)

---

## Slide 13: The Ask

**Raising $500K pre-seed to find PMF and get first 100 customers.**

| Use of funds | Allocation |
|--------------|------------|
| Engineering (2 hires, 12 months) | 60% |
| Marketing & GTM (content, outreach) | 25% |
| Infrastructure & operations | 10% |
| Legal & admin | 5% |

**Milestones with this capital:**
- Month 3: 10 paying customers, $3K MRR
- Month 6: 30 paying customers, $8K MRR
- Month 12: 100 paying customers, $25K MRR, seed round ready

**What we're NOT doing:**
- Not building a full platform yet — proving the wedge
- Not hiring a sales team — founder-led sales first
- Not raising a large round — staying lean until PMF

---

## Slide 14: Why This Wins

**The timing is perfect. The category is empty. The product works.**

1. **AI agents are mainstream** — every company is deploying them
2. **Nobody prevents** — every competitor observes after the fact
3. **The pain is quantified** — $8K runaway loops, $500 per incident
4. **The wedge is narrow** — budget enforcement, not full platform
5. **The market is growing** — LLM spend doubling every 6 months
6. **The moat is real** — edge architecture + category ownership

**One prevented $500 runaway loop pays for 5 months of Starter.**

The ROI is immediate and obvious. The question isn't "will teams need this?" — it's "how many teams are burning money right now?"

---

## Appendix: Technical Architecture

**Cloudflare Workers edge proxy:**
- Global deployment (300+ cities)
- Sub-100ms proxy overhead
- Fail-open (never blocks production traffic)
- KV-backed session state (24h TTL)
- Durable Objects for atomic budget counters
- Queues for async telemetry pipeline

**Security:**
- Zero-prompt retention (bodies dropped immediately)
- Timing-safe authentication
- SOC 2 CC6.1 controls
- BYOK model (users keep their keys)
- Header stripping before upstream forwarding

**Test coverage:**
- 419 tests, all passing
- Real Durable Object testing
- Boundary condition testing (budget exactly-at-limit)
- Security testing (SQL injection, XSS, timing attacks)
