# AgentWatch — Future Implementations

_Authoritative list of features to build post-launch. Updated 2026-07-14._

---

## Already Built ✅

### Core Product
- **Per-Tool-Call Budgeting** — tool_call_budget_usd and workflow_budget_usd headers (src/index.ts)
- **Pre-Execution Cost Estimation** — POST /v1/cost-estimate endpoint
- **PII Blocking** — Governance modes (observe/soft/hard) + classifier.ts
- **State Repetition Detection** — Session tracker detects runaway loops (>50 requests)
- **Fail-Open Architecture** — DO timeout, KV failure, Supabase failure all fail open
- **Timing-Safe Auth** — crypto.subtle.timingSafeEqual with length padding
- **SSRF Protection** — Provider allowlist, Azure/Bedrock regex validation
- **Header Stripping** — 18 headers stripped before forwarding to upstream

### Agent Behavior Replay (Built 2026-07-14)
- **Session Replay** — Every API call in a session as a vertical timeline (GET /v1/replay/session)
- **Agent Behavior Summary** — Cost trends, model distribution, anomaly count (GET /v1/replay/agent)
- **Cross-Provider Analysis** — Agent behavior across OpenAI/Anthropic/Groq with cost comparison (GET /v1/replay/cross-provider)
- **What-If Simulation** — "What if budget was $5 instead of $2?" (POST /v1/replay/what-if)
- **Behavior Fingerprinting** — Statistical baseline + anomaly detection (GET /v1/replay/fingerprint)
- **5 Supabase RPCs** — get_session_replay, get_agent_replay, get_cross_provider_replay, simulate_budget, get_agent_fingerprint

### Policy-as-Code (Built 2026-07-14)
- **YAML Policy Schema** — Budgets, governance mode, model/provider allowlist/blocklist, custom rules
- **Git Webhook Sync** — POST /v1/policy/sync receives GitHub push events, fetches YAML, stores in KV
- **Policy Enforcement** — enforcePolicy() in proxy hot path checks provider/model against stored policy
- **Dashboard Policy Tab** — Policy viewer, manual YAML upload, sync status display
- **parsePolicyYaml()** — Simple YAML parser for the policy schema (no external dependencies)

### Weekly Governance Digest (Built 2026-07-14)
- **Supabase RPC** — get_weekly_governance_digest (aggregated 7-day stats)
- **API Endpoints** — GET /v1/digest/weekly, POST /v1/digest/configure
- **Cron Job** — Sends digest email every Monday 8am UTC
- **Email Template** — Requests, blocked, cost saved, anomalies, top agents

### Architecture & Performance (Built 2026-07-14)
- **Parallelized KV Reads** — incrementMonthlyRequests + checkRateLimit + settings in Promise.all (~20-50ms saved)
- **In-Memory Plan Cache** — getTenantPlan with 60s TTL (zero-latency for hot tenants)
- **budgetRpcInflight Cap** — Max 500 entries, evicts oldest when full
- **Request ID in Logs** — request_id added to proxy logApiAccess metadata
- **Health Check 503** — Returns 503 when checks fail (was always 200)
- **Dead-Letter Queue** — Failed audit log messages stored in KV with 7-day retention
- **EnforcementDegraded Alerting** — Consolidated console.warn with tenant ID
- **sanitizeErrorText()** — Redacts emails, long numbers, truncates to 200 chars

### DX & Design (Built 2026-07-14)
- **Enhanced 404 Page** — Helpful links grid (Homepage, Docs, Pricing, Blog, Demo, Quickstart)
- **Docs Feedback Widget** — Text input after "No" + GitHub issues link
- **Changelog in Docs Nav** — Added to top navigation
- **Provider Ticker** — Replaces floating feature bubbles with 10 providers scrolling
- **Cost Line Visibility** — GSAP opacity increased from 0.35 to 0.55
- **Pro Pricing Clarity** — /mo added to promo price, muted strikethrough

### Content (Built 2026-07-14)
- **Case Study Blog Post** — "Why LLM Observability Tools Can't Stop Runaway Agent Costs"
- **Blog Index Updated** — New post as first entry

### Security Fixes (Built 2026-07-14)
- **Health check returns 503** when checks fail (H1)
- **Dead-letter audit logs** in KV with 7-day retention (H2)
- **EnforcementDegraded alerting** (H3)
- **sanitizeErrorText** for all Supabase/RPC error logging (M2)
- **100MB response size limit** on proxy upstream (M3)
- **2 XSS vectors fixed** in dashboard (M5)
- **4 silent catch blocks** now log errors (M1)
- **Monthly counter DO failure** documented as accepted risk (M4)

### Tests
- **464 tests** across 35 test files (up from 440)
- **23 new tests** — policy enforcement, replay API endpoints, YAML parsing

---

## Tier 1: Validation (Now — Before More Building)

### 1. Get 3 Real Testimonials
**Priority**: Critical | **Effort**: 1 week
Ask chunchu revanth, Parameshwari, and Sankit to try free tier and provide 1-second quote. Place on homepage, pricing page, about page.

### 2. Follow Up LinkedIn Conversations
**Priority**: Critical | **Effort**: Ongoing
- chunchu revanth — warmest lead, send docs + offer walkthrough
- Parameshwari — enterprise AI PM, design partner
- Manoj Adwani (Narad.io) — follow up with passive scans list + CC6.1 sample
- Sankit Bhatnagar — ask about AI failure modes

### 3. Activate Navin Mirania Partnership
**Priority**: High | **Effort**: 1 week
Proposal ready. Get his first client using AgentWatch through him. 60/40 split at $150/mo.

### 4. Post on Reddit/HN
**Priority**: High | **Effort**: 1 day
Share "observability is not prevention" narrative with blog post. r/LocalLLaMA, AI engineering Discord, Hacker News.

### 5. Unblock AI Crawlers in Cloudflare
**Priority**: High | **Effort**: 5 minutes
Remove GPTBot, ClaudeBot, Google-Extended from block list. Opens GEO.

---

## Tier 2: Moat Building (After First 5 Users)

### 6. Approval Workflows
**Priority**: High | **Effort**: 2-3 days
Budget increase requires manager approval. Pending approval DB table, dashboard approval UI, Slack integration.

### 7. Cost Optimization Recommendations
**Priority**: High | **Effort**: 2 days
"Agent-47 is using GPT-4 for simple classification. Switch to GPT-4o-mini to save $800/mo." Requires usage pattern analysis.

### 8. Agent Fleet Health Dashboard
**Priority**: Medium | **Effort**: 1 week
Overview of all agents across org: health scores, cost trends, anomaly frequency.

### 9. Compliance-as-Code
**Priority**: Medium | **Effort**: 1 week
"All requests to GPT-5 must have PII scanning. Violations block + create JIRA ticket." Requires Jira/Slack integration.

### 10. Decision Replay
**Priority**: Medium | **Effort**: 1 week
Bundle related API calls into "decision records" (input → tool calls → output). One-click human review for non-technical experts.

---

## Tier 3: Enterprise Scale (After 10 Paying Customers)

### 11. Role-Based Dashboard Views
**Priority**: Low | **Effort**: 2-3 weeks

### 12. Governance Report by Team
**Priority**: Low | **Effort**: 1-2 weeks

### 13. Structured Logging
**Priority**: Medium | **Effort**: 1-2 days
JSON logging with request ID, correlation, log levels. Enables Datadog/Sentry integration.

### 14. CI/CD Pipeline (GitHub Actions)
**Priority**: Medium | **Effort**: 1 day
Deferred — not needed until team grows. Manual deploy is sufficient for solo founder.

### 15. Owner Field on Teams
**Priority**: Low | **Effort**: 1 day
Add owner_email. Addresses "ownership is unclear."

### 16. Outcome Tagging on Sessions
**Priority**: Low | **Effort**: 1 week
Track cost per business outcome.

### 17. PII Blocking Enhancement
**Priority**: Low | **Effort**: 1-2 weeks
Granular PII control — block specific types.

---

## Tier 4: Long-Term Vision (12-24 months)

### 18. Dynamic Model Routing
Route to cheapest/best model based on prompt complexity.

### 19. Agent Wallets
Per-agent spending accounts with micro-budgets.

### 20. Agent Identity Layer
Identity and authentication for autonomous agents.

### 21. Micro-Transactions
AI-to-AI payment clearinghouse.

---

## Technical Debt

### 22. Modularize index.ts
6,300-line monolith. Extract route handlers into registry or middleware chain. Defer until 10 paying customers.

### 23. Fix Timing Leak in constantTimeLookup
Custom XOR comparison could be replaced with native crypto.subtle.timingSafeEqual. Low priority — current implementation is safe.

### 24. Cron O(n²) KV Scan
sendExpiryReminders iterates tenant:plan:* keys, then scans user_auth:* for each. Will timeout at scale. Low priority — only affects large tenant bases.

### 25. Dashboard O(n) KV Reads
Agent-spend endpoint lists 1000 KV keys and reads each sequentially. Use Promise.all or batch reads.

---

## Supabase SQL to Run

After deploy, run these in Supabase SQL Editor:

1. `supabase/replay_rpcs.sql` — 5 replay RPCs
2. `supabase/weekly_digest_rpc.sql` — weekly digest RPC
3. `supabase/schema.sql` — if not already run (creates tables)
