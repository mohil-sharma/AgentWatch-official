# AgentWatch — Future Implementations

_Authoritative list of features to build post-launch. Updated 2026-06-30._

---

## Post-Launch Features (Next 3-6 months)

These features were validated by the Reddit/HN community and address real gaps in the current product.

### 1. Per-Tool-Call Budgeting
**Priority**: High
**Effort**: 2-3 weeks

Currently budgets are enforced at the session level. Users need finer granularity:
- Per tool call budget (e.g., "this search tool can cost max $0.10 per call")
- Per workflow run budget (e.g., "this entire pipeline costs max $5.00")
- Per session budget (existing)

**Implementation**:
- Extend `x-agentwatch-budget-usd` header to accept a `level` parameter
- Add `tool_call_budget_usd` and `workflow_budget_usd` headers
- Track spend at each level in KV
- Enforce at each level in the proxy hot path

---

### 2. Pre-Execution Cost Estimation
**Priority**: High
**Effort**: 1-2 weeks

Before a workflow run starts, estimate the total cost based on the workflow graph and model pricing.

**Implementation**:
- Accept a workflow description (JSON graph of planned steps)
- Use existing `pricing.ts` to estimate cost per step
- Return estimated total cost before execution begins
- Endpoint: `POST /v1/cost/estimate`

---

### 3. Cost Per Accepted Outcome Metric
**Priority**: Medium
**Effort**: 2-3 weeks

Track spend relative to successful task completion, not just total tokens.

**Implementation**:
- Add `outcome_id` field to telemetry logs
- Mark outcomes as "accepted" or "rejected" via API
- Dashboard shows cost/accepted-outcome ratio
- Correlate spend with task success rate

---

### 4. State Repetition Detection
**Priority**: Medium
**Effort**: 1 week

If the same tool call state repeats twice, stop the loop automatically. Complements the existing 50-iteration limit.

**Implementation**:
- Hash the tool call inputs + outputs
- Store last N states in KV per session
- If hash matches a previous state, trigger anomaly alert
- Configurable threshold (default: 2 repetitions)

---

### 5. Receipts/Trace View
**Priority**: Medium
**Effort**: 2 weeks

Show detailed trace of what happened during a session: spend by step, failed calls, retries, acceptance status.

**Implementation**:
- Extend telemetry logs with step-level details
- Add trace view to dashboard (new tab)
- Show: step name, model, tokens, cost, status, duration
- Export as JSON/CSV

---

### 6. PII Blocking
**Priority**: High
**Effort**: 2-3 weeks

Currently tags PII only. Future: block requests containing PII before they reach the LLM provider.

**Implementation**:
- Extend `classifier.ts` to return block decisions (not just tags)
- Add `block_on_pii: true` policy rule option
- Add PII blocking mode in dashboard Settings
- When enabled, requests with PII risk tags are blocked with 403

---

## Phase 2 Features (12-18 months)

### 7. Dynamic Model Routing
Route requests to the cheapest/fastest model based on task complexity.

### 8. Bulk Token Negotiation
Negotiate discounted rates with providers based on volume.


---

## Phase 3 Features (2-4 years)

### 10. Agent Wallets
Pre-funded accounts for AI-to-AI transactions ("Visa for AI-to-AI").

### 11. Micro-Transactions
Enable agents to pay for services from other agents.

### 12. Agent Identity Layer
Decentralized identity for autonomous agents.

---

## Technical Debt

### 13. Modularize index.ts
Split the 4700-line monolith into domain-specific modules:
- `auth.ts` — Authentication and authorization
- `proxy.ts` — Request routing and forwarding
- `billing.ts` — Payment processing and subscriptions
- `saml.ts` — SSO/SAML (already exists)
- `dashboard.ts` — Dashboard API endpoints

### 14. Add Rate Limiting to Admin Endpoints
Admin provision and budget endpoints currently have no rate limiting beyond the general rate limiter.

### 15. Fix Timing Leak in constantTimeLookup
The `timingSafeEqual` throws on length mismatch, which leaks timing information via exception handling.

---

## Community-Requested Features

From Reddit/HN feedback:

1. **Per-tool-call budgeting** — "Hard step limits per run, not just token budgets" (Kind-Plantain-2697)
2. **Cost per accepted outcome** — "The underrated metric is not total token cost" (Sad-Slide9083)
3. **State repetition detection** — "If the same state repeats twice, stop the loop" (Sad-Slide9083)
4. **Pre-execution cost estimation** — "You need pre-execution cost estimation on the workflow graph" (Kind-Plantain-2697)
5. **Receipts/trace view** — "Store a trace that shows spend by step, failed calls, retries" (Sad-Slide9083)

---

## Priority Order

| Priority | Feature | Effort | Impact |
|----------|---------|--------|--------|
| P0 | PII Blocking | 2-3 weeks | Security |
| P0 | Per-Tool-Call Budgeting | 2-3 weeks | Core value prop |
| P1 | Cost Per Accepted Outcome | 2-3 weeks | Metrics |
| P1 | State Repetition Detection | 1 week | Safety |
| P1 | Pre-Execution Cost Estimation | 1-2 weeks | UX |
| P2 | Receipts/Trace View | 2 weeks | Observability |
| P2 | Modularize index.ts | 2-3 weeks | Tech debt |
| P3 | Dynamic Model Routing | 4-6 weeks | Phase 2 roadmap |
| P3 | Bulk Token Negotiation | 4-6 weeks | Phase 2 roadmap |
