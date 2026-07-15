# AgentWatch Partner Operations — Mirania Data Systems

Internal reference for the pilot partnership (July 2026).

---

## Support SLA

| Tier | Response Time | Resolution Target | Availability |
|------|---------------|-------------------|--------------|
| **Standard Issues** (dashboard, setup, questions) | ≤ 24 hours | Best effort, 3 business days | Business hours (M-F, 9am-6pm EST) |
| **Production-Blocking Issues** (proxy down, budget enforcement failing) | ≤ 4 hours | Best effort, 8 hours | 24/7 |
| **Critical Issues** (data loss, security) | ≤ 1 hour | Best effort, 4 hours | 24/7 |

**Channels:** Email (support@agent-watch.dev), in-dashboard support widget, Slack (if customer has shared workspace).

**Escalation:** If a production-blocking issue is not resolved within 4 hours, escalate to engineering lead.

---

## Onboarding Scope (Included in $150/mo)

**What's included:**
- 30-minute kickoff call (identify proxy endpoint, providers, budget needs)
- Proxy configuration walkthrough (base URL setup, API key generation)
- Budget setup (team budgets, agent budgets, hard-stop thresholds)
- Dashboard walkthrough (sessions, spend, anomalies, settings)
- 1 follow-up call within 7 days to address questions
- Email support for setup issues during first 30 days

**What's NOT included (billable separately):**
- Custom integrations beyond standard proxy setup
- On-site or extended consulting (>2 hours)
- Custom anomaly rule development
- Data migration from other tools

**Onboarding timeline:** Customer live within 48 hours of kickoff call.

---

## Fair Usage Policy

**Normal production workloads (included in $150/mo):**
- Up to 100,000 API requests per month
- Up to 50 active sessions per day
- Up to 10 teams configured
- Dashboard access with 30-day data retention

**"Unusually high-volume" thresholds (triggers custom plan conversation):**
- >500,000 API requests per month, OR
- >500 active sessions per day, OR
- >50 teams configured, OR
- Sustained traffic >10,000 requests/hour for >24 hours

**What happens at threshold:**
1. AgentWatch reaches out to discuss a custom plan
2. No service interruption during conversation
3. Client is never cut off or surprised with new charges
4. Custom plan pricing based on actual usage volume

**Hard limits (never enforced on referred clients during pilot):**
- Proxy rejects requests only if: upstream provider returns 429, or budget is exhausted with hard-stop enabled
- Fair usage is a conversation, not a cutoff

---

## Unit Economics

| Metric | Value | Notes |
|--------|-------|-------|
| **Revenue per client** | $150/mo | Pro tier feature set |
| **Commission to Mirania** | $90/mo (60%) | Net-15 payout |
| **AgentWatch keeps** | $60/mo (40%) | Must cover all costs below |

**AgentWatch cost breakdown per client (estimated):**

| Cost Item | Monthly | Notes |
|-----------|---------|-------|
| Cloudflare Workers (proxy) | ~$2-5 | ~100K requests × $0.40/million |
| KV storage | ~$1-2 | Auth tokens, settings, cache |
| Durable Objects (budget/session) | ~$3-5 | Active sessions, budget tracking |
| Supabase (dashboard RPCs) | ~$5-10 | Query costs, storage |
| Monitoring/logging | ~$1-2 | Error tracking, audit logs |
| **Total infrastructure** | **~$12-24** | |
| **Margin after infra** | **~$36-48** | |

**Break-even:** ~15-20 active clients covers infrastructure + 1 part-time support person.

**Risks to margin:**
- High-support clients (multiple onboarding calls, custom requests)
- High-traffic clients (proxy costs scale linearly)
- Churn (commission is recurring, but clients may leave early)

**Mitigation:**
- Fair Usage Policy caps outlier costs
- Self-serve onboarding reduces support burden
- Dashboard + docs handle most questions without human support

---

## Pilot Success Criteria

After 30 days or 5 active clients (whichever comes first):

| Metric | Target | Actual |
|--------|--------|--------|
| Clients onboarded | ≥3 | ___ |
| Clients active (billing) | ≥2 | ___ |
| Average support tickets/client | ≤5 | ___ |
| Onboarding time (kickoff → live) | ≤48 hours | ___ |
| Client satisfaction (NPS) | ≥8 | ___ |

**If targets met:** Expand partnership, consider territory exclusivity.
**If targets missed:** Diagnose root cause, adjust terms or pause.

---

## Commission Payout Schedule

- **Payout:** Net-15 after month close
- **Payment method:** Bank transfer or Razorpay payout
- **Minimum payout:** $50 (if below, rolls to next month)
- **Invoices:** AgentWatch provides monthly commission statement
- **Disputes:** 30-day window to dispute, then settled

---

## Termination Terms

- **Either party:** 30 days written notice
- **Commission protection:** Mirania receives commission for 6 months on clients referred before termination
- **Client ownership:** Mirania retains relationship with referred clients (can continue consulting)
- **Data:** AgentWatch retains operational data per its data retention policy
- **Post-termination:** AgentWatch continues serving referred clients; no obligation to remove proxy
