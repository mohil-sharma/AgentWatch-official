# AgentWatch — Future Implementations

_Authoritative list of features to build post-launch. Updated 2026-07-06._

---

## Already Built ✅

- **Per-Tool-Call Budgeting** — tool_call_budget_usd and workflow_budget_usd headers exist (src/index.ts:2981, 3007)
- **Pre-Execution Cost Estimation** — POST /v1/cost-estimate endpoint exists (src/index.ts:2475)
- **PII Blocking** — Governance modes (observe/soft/hard) + classifier.ts tags PII
- **State Repetition Detection** — Session tracker detects runaway loops (>50 requests)

---

## Tier 1: Trust & Conversion (Next 2 weeks)

### 1. Get 3 Real Testimonials
**Priority**: Critical | **Effort**: 1 week
Ask chunchu revanth, Parameshwari, and Sankit to try free tier and provide 1-sentence quote. Place on homepage, pricing page, about page.

### 2. Unblock AI Crawlers in Cloudflare
**Priority**: Critical | **Effort**: 5 minutes
Remove GPTBot, ClaudeBot, Google-Extended from block list. Opens GEO.

### 3. Blog Post: "Score Your AI Governance Maturity"
**Priority**: High | **Effort**: 1 week
Lead magnet. 10-question checklist scored 0-100.

### 4. "AI Token Cost" Landing Page
**Priority**: High | **Effort**: 3 days
Dedicated page at /ai-token-cost targeting "AI token cost optimization" keywords.

---

## Tier 2: Distribution (Weeks 2-4)

### 5. LinkedIn Thought Leadership Post
**Priority**: High | **Effort**: 1 day
"We watched a single AI agent burn $8,000 in 4 hours."

### 6. Follow Up LinkedIn Conversations
**Priority**: High | **Effort**: Ongoing
- Parameshwari — design partner
- chunchu revanth — send docs, offer walkthrough
- Manish Nayee — share session-level tracking
- Sankit Bhatnagar — ask about AI failure modes
- Manoj Adwani (Narad.io) — follow up with CC6.1 sample

### 7. Narad.io Partnership
**Priority**: Medium | **Effort**: Ongoing
Static compliance (Narad) + runtime enforcement (AgentWatch) = full governance stack.

---

## Tier 3: Product Improvements (Weeks 4-8)

### 8. Agent Behavior Timeline
**Priority**: Medium | **Effort**: 2-3 weeks
Session trace: tool calls, decisions, cost per step. Addresses "lack of visibility."

### 9. Owner Field on Teams
**Priority**: Medium | **Effort**: 1 day
Add owner_email. Addresses "ownership is unclear."

### 10. Outcome Tagging on Sessions
**Priority**: Medium | **Effort**: 1 week
Track cost per business outcome.

### 11. PII Blocking Enhancement
**Priority**: Medium | **Effort**: 1-2 weeks
Granular PII control — block specific types.

---

## Tier 4: Enterprise Readiness (Weeks 8-12)

### 12. AI Governance Maturity Checklist (Product)
**Priority**: Medium | **Effort**: 1 week

### 13. Role-Based Dashboard Views
**Priority**: Low | **Effort**: 2-3 weeks

### 14. Governance Report by Team
**Priority**: Low | **Effort**: 1-2 weeks

---

## Phase 2 (6-12 months)

### 15. Dynamic Model Routing
### 16. Bulk Token Negotiation

---

## Phase 3 (12-24 months)

### 17. Agent Wallets
### 18. Micro-Transactions
### 19. Agent Identity Layer

---

## Technical Debt

### 20. Modularize index.ts
### 21. Rate Limiting for Admin Endpoints
### 22. Fix Timing Leak in constantTimeLookup

---

## Priority Order

| Priority | Feature | Effort | Status |
|----------|---------|--------|--------|
| P0 | Get 3 testimonials | 1 week | Not started |
| P0 | Unblock AI crawlers | 5 min | Not started |
| P0 | Governance maturity blog post | 1 week | Not started |
| P0 | AI token cost landing page | 3 days | Not started |
| P1 | LinkedIn thought leadership | 1 day | Not started |
| P1 | Follow up LinkedIn conversations | Ongoing | 4 active |
| P1 | Narad.io partnership | Ongoing | Pending |
| P1 | Agent behavior timeline | 2-3 weeks | Not started |
| P1 | Owner field on teams | 1 day | Not started |
| P1 | Outcome tagging | 1 week | Not started |
| P2 | AI governance maturity checklist | 1 week | Not started |
| P2 | Role-based dashboard views | 2-3 weeks | Not started |
| P2 | Governance report by team | 1-2 weeks | Not started |
| -- | Per-tool-call budgeting | -- | Built |
| -- | Pre-execution cost estimation | -- | Built |
| -- | PII blocking | -- | Built |
| -- | State repetition detection | -- | Built |
