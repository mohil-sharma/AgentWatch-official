# AgentWatch: Kill the loop before it burns the budget.

**Prevent runaway agent loops from burning your cloud budget.**

AgentWatch is an enterprise-grade, ultra-low latency edge proxy that intercepts, manages, and enforces budget constraints on LLM API requests. Operating entirely at the network edge with zero dependencies, AgentWatch provides a transparent governance layer between your application and upstream AI providers.

---

## 1. Executive Summary

As artificial intelligence rapidly transitions from stateless, static chatbots into autonomous, iterative agents (such as coding assistants, recursive planners, and autonomous researchers), the software industry faces an entirely new class of financial and operational vulnerabilities. The most critical of these is the **runaway loop**.

When an autonomous agent gets stuck in a recursive error-correction loop, it does not simply fail—it executes continuously. Because iterative agents append the result of their previous actions to their context window, the token size of each subsequent request grows quadratically. A single stuck agent can execute hundreds of API calls per minute, burning thousands of dollars before a human operator intervenes.

## 2. Our Future Vision: The Agentic Economy

We are not just building a proxy; we are laying the foundational infrastructure for the **Agentic Economy**. 

In the near future, the internet will not be navigated by humans clicking buttons, but by billions of autonomous AI agents interacting, negotiating, and transacting with each other at lightning speed. An agent booking a flight will negotiate directly with an airline's pricing agent; an autonomous dev-tool will hire a QA agent to write tests.

For this machine-to-machine economy to function, there must be a trustless, low-latency financial clearinghouse that governs these micro-transactions. **That is AgentWatch.**

### The Three Phases of Our Vision

1. **Phase 1: The Safety Net (Current)**
   We are establishing a beachhead by solving the most acute pain point for developers today: financial risk. By acting as a strict edge proxy, we prevent runaway loops and provide deterministic budget caps. We build trust by proving we can handle millions of requests with zero latency and absolute reliability.

2. **Phase 2: The Routing & Optimization Layer (12–18 Months)**
   As we capture the traffic of the top AI startups, AgentWatch becomes the universal router. Our edge network will dynamically route prompts to the most cost-efficient and capable model in real-time based on the semantic complexity of the task.

3. **Phase 3: The LLM Clearinghouse & Identity Layer (2–4 Years)**
   In the fully realized Agentic Economy, agents will need identities and wallets. AgentWatch will evolve from a governance proxy into a **transactional clearinghouse**. When an agent spins up a sub-agent, it will provision a temporary "AgentWatch sub-token" with a hardcoded micro-budget (e.g., $0.05). If an agent needs to pay another API for data, the transaction will settle on our edge ledgers instantly. We will become the Visa network for AI-to-AI transactions.
---

## 3. The Core Problem: The Economics of Autonomous Agents

A typical AI agent might make 50–200 API calls to complete a single complex task. At standard pricing (e.g., $5.00 per 1M tokens), a successful task costs $0.05–$0.20. This is economically viable.

However, when an agent encounters an edge case, a parsing error, or a hallucinated function call, it attempts to self-correct. It retries the action, fails, and retries again. Each retry appends the previous failure to the context window.
- **Iteration 1:** 1,000 tokens → $0.005
- **Iteration 50:** 50,000 tokens → $0.25
- **Iteration 100:** 200,000 tokens → $1.00
- **Iteration 200:** 800,000 tokens → $4.00
- **Iteration 500:** 5,000,000 tokens → $25.00 (per request)

Passive monitoring tools (like Datadog or standard API dashboards) operate asynchronously. They process logs and send an email alert 15 minutes *after* the incident began. By the time the email is read, the budget is gone.

---

## 4. The AgentWatch Solution

AgentWatch solves this by moving governance directly into the **synchronous hot path** of the API request. 

By operating as an edge proxy (hosted on Cloudflare's global network), AgentWatch sits geographically close to the user. When a request is made, AgentWatch evaluates the financial state of the session in single-digit milliseconds. If the request exceeds the predefined budget, AgentWatch blocks the request *before* it reaches OpenAI or Anthropic, returning a `402 Payment Required` response.

---

## 5. Technical Architecture

AgentWatch is built for extreme resilience and minimal latency. It is deployed globally on Cloudflare Workers. See [Architecture](docs/architecture.md) for the full technical deep-dive.

- **The Edge Proxy:** The core router. It handles authentication, validates headers, and enforces caching.
- **Cloudflare KV (Key-Value):** Used for microsecond-latency lookups of tenant identities, rate limits, and caching logic.
- **Cloudflare Durable Objects:** Used for strongly consistent, transactional budget enforcement. When a request requires strict financial tracking, Durable Objects ensure that concurrent requests from the same session cannot bypass the budget.
- **Cloudflare Queues:** Used for the Telemetry Pipeline. Payload logging, token counting, and anomaly detection are pushed to an async queue so they do not block the client's HTTP response.

### Fail-Open Resilience
AgentWatch is designed so that governance never becomes a single point of failure. If the AgentWatch infrastructure experiences a service degradation or a Durable Object timeout, the proxy is programmed to **fail open**. The request is forwarded to the upstream provider (e.g., OpenAI), ensuring that your production traffic remains online.

---

## 6. Comprehensive Feature Breakdown

### 6.1. Synchronous Pre-Call Budget Enforcement
Developers pass a specific budget ceiling header (e.g., `x-agentwatch-budget-usd: 2.00`) and a `x-agentwatch-session-id`. AgentWatch aggregates the estimated cost of all requests within that session. If a new request is estimated to push the total cost over $2.00, it is immediately blocked.

### 6.2. Session-Aware Identity Tracking & BYOK
AgentWatch utilizes a Bring-Your-Own-Key (BYOK) model. Users combine their AgentWatch token with their real provider token:
`aw_live_token:sk-proj-real-openai-key`
We never store your upstream API keys. We use your AgentWatch token to identify your tenant and apply routing rules, and then securely forward your real API key upstream.

### 6.3. Inline Anomaly Detection
Through the asynchronous telemetry pipeline, AgentWatch maintains a rolling window of the last 5 iterations for every active session. It utilizes a heuristic algorithm to detect runaway loops: if consecutive iterations demonstrate accelerating prompt growth (ratio > 1.2x and increasing), the system flags the session as an anomalous loop. This triggers an immediate Slack webhook alert to the engineering team.

### 6.4. Edge Prompt Caching
For exact prompt matches, AgentWatch caches upstream LLM responses directly at the Cloudflare Edge. When an identical request is received (a common occurrence in automated testing or static data extraction), AgentWatch serves the cached response instantly. This eliminates the upstream token cost entirely and reduces response latency from several seconds to under 50ms.

### 6.5. Streaming Budget Enforcement
AgentWatch monitors token usage in real-time during streaming responses. If a stream exceeds the session budget mid-generation, AgentWatch terminates the stream cleanly with an `agentwatch_budget_cutoff` event, preventing further token consumption.

### 6.6. Multi-Provider Routing
AgentWatch natively supports OpenAI, Anthropic, Groq, xAI, Azure, Bedrock, Gemini, Xiaomi (MiMo), Mistral, and Cohere.

### 6.7. Data Residency
Enterprise customers can append `x-agentwatch-residency: EU` to force traffic through EU-specific provider endpoints. AgentWatch routes to EU endpoints for OpenAI, Anthropic, Gemini, and Azure when available.

### 6.8. SLA Monitoring & Reporting
AgentWatch tracks uptime, latency percentiles (avg/p50/p99), and error rates across all proxied requests. The `/v1/dashboard/sla` endpoint provides real-time SLA reports for compliance and enterprise reporting.

### 6.9. Custom Rules Engine
Pro and Enterprise users can define custom rules to block, throttle, alert, or tag requests based on model, provider, team, token count, time of day, and more. Rules are evaluated synchronously before each request.

### 6.10. SAML SSO
Enterprise customers can integrate their identity provider via SAML 2.0. AgentWatch supports XML signature verification, subject-to-tenant mapping with domain-based routing, and session management.

### 6.11. Agent Behavior Replay
Every API call in a session is logged as a flight recorder. The replay system provides three levels of visibility:
- **Session Replay**: Every API call in a session as a vertical timeline — model, tokens, cost, latency, status, risks. Color-coded (green/red/amber).
- **Agent Behavior Summary**: Cost trends, model distribution, anomaly count across sessions. Behavioral fingerprinting detects when an agent deviates from its baseline.
- **Cross-Provider Analysis**: Track the same agent across OpenAI, Anthropic, Groq, and more. Cost comparison, latency analysis, optimization suggestions.
- **What-If Simulation**: "What if this session had a $5 budget instead of $2?" See which requests would have been blocked and how much would be saved.

### 6.12. Policy-as-Code
Define governance policies in YAML, version-controlled in your Git repo. AgentWatch syncs on every push via webhook.
- **Budget rules**: Per-session and per-team budget ceilings with monthly request limits.
- **Model controls**: Allowlist/blocklist specific models (e.g., block GPT-4 for cost control).
- **Provider controls**: Allowlist/blocklist providers (e.g., allow only OpenAI + Anthropic).
- **Custom rules**: Block, throttle, or alert based on estimated cost, PII detection, time of day.
- **Governance modes**: Observe (log only), Soft (warn + alert), Hard (block on violation).

### 6.13. Weekly Governance Digest
Automated weekly email summarizing your agent governance status:
- Total requests, blocked requests, cost saved
- Anomaly count, average latency
- Top agents by cost with breakdown
- Configurable per-tenant via dashboard or API

---

## 7. Business & Go-To-Market Strategy

### 7.1. Target Audience
Our Ideal Customer Profiles (ICPs) include:
1. **CTOs & VPs of Engineering at AI Startups:** Leaders who are shipping highly experimental, autonomous agent features and need a safety net to prevent bankruptcy due to a bug in their prompt logic.
2. **Enterprise AI Architects:** Teams integrating LLMs into massive, legacy enterprise systems who require granular, per-team cost attribution and budget hard-caps.
3. **Data Science & RPA Teams:** Groups running millions of automated data extraction tasks that are highly repetitive and would benefit massively from Edge Prompt Caching.

### 7.2. Marketing Strategy: Product-Led Growth (PLG)
AgentWatch relies on **bottom-up developer adoption**. Because it requires zero proprietary SDKs (developers just change their `BASE_URL`), the time-to-value is less than 30 seconds.
- **Acquisition:** Driven through open-source communities, technical blogs detailing the horrors of "runaway loops," and SEO targeting AI infrastructure terms.
- **Activation:** Developers sign up for the Free Tier to get instant visibility into their agent's token usage and basic rate limiting.
- **Monetization:** As their application scales to production, they organically hit the Free Tier limits and upgrade to the Pro Tier to unlock Edge Caching and higher rate limits.

### 7.3. Pricing Model
1. **Free Tier:** 50,000 requests/month. Budget enforcement, anomaly detection, basic dashboard. No credit card required.
2. **Starter ($39/mo):** 150,000 requests/month. Advanced analytics, policies, team budgets, Slack alerts.
3. **Pro ($99/mo):** 500,000 requests/month. Edge caching, real-time webhooks, custom anomaly rules.
4. **Enterprise (Custom):** Unlimited requests, SLA guarantee, SOC 2 compliance, SSO, custom data residency, dedicated support.

---

## 8. Security & Compliance

AgentWatch is designed for enterprise trust.
- **Zero-Payload Retention:** By default, AgentWatch drops the request body immediately after processing. Payloads are never stored in databases or logs.
- **Data Residency Rules:** Enterprise customers can append `x-agentwatch-residency: EU` to force all traffic to be routed exclusively through EU-based data centers, ensuring GDPR compliance.
- **PII Detection & Tagging:** Built-in heuristics scan headers and telemetry metadata to detect and tag potential Personally Identifiable Information for audit and compliance purposes.
- **Security Headers:** All responses include HSTS, X-Content-Type-Options, and X-Frame-Options headers.
- **Timing-Safe Authentication:** Token comparison uses `crypto.subtle.timingSafeEqual` to prevent timing attacks.

---

## 9. Quick Start Integration Guide

### Zero Dependency Setup

No proprietary SDK required. Use the standard OpenAI or Anthropic package.

```bash
# Python
pip install openai

# TypeScript/Node.js
npm install openai
```

### Code Integration

Combine your AgentWatch token with your real API key using a colon separator:

**Python:**
```python
from openai import OpenAI

client = OpenAI(
    base_url="https://api.agent-watch.dev/v1/proxy/openai",
    api_key="aw_live_your_token:sk-proj-your-real-openai-key"
)

# All calls are now proxied through AgentWatch.
# Budget enforcement, anomaly detection, and telemetry are instantly active.
# Your real API key is forwarded to OpenAI — you pay your own bill.
response = client.chat.completions.create(
    model="gpt-5.5",
    messages=[{"role": "user", "content": "Refactor this module..."}]
)
```

**TypeScript:**
```typescript
import OpenAI from 'openai';

const client = new OpenAI({
    baseURL: "https://api.agent-watch.dev/v1/proxy/openai",
    apiKey: "aw_live_your_token:sk-proj-your-real-openai-key"
});

const response = await client.chat.completions.create({
    model: "gpt-5.5",
    messages: [{ role: "user", content: "Refactor this module..." }]
});
```

---

## 10. Advanced CLI & Agent Integrations

For CLI-based AI tools (like Cursor, Claude Code, Antigravity, AutoGPT), simply set your environment variables globally:

**OpenAI-based tools:**
```bash
export OPENAI_BASE_URL="https://api.agent-watch.dev/v1/proxy/openai"
export OPENAI_API_KEY="aw_live_your_token:sk-proj-your-real-openai-key"
```

**Anthropic-based tools:**
```bash
export ANTHROPIC_BASE_URL="https://api.agent-watch.dev/v1/proxy/anthropic"
export ANTHROPIC_API_KEY="aw_live_your_token:sk-proj-your-real-anthropic-key"
```

### Utilizing Advanced Headers
Control proxy behavior per-request by appending headers to your HTTP client:
- `x-agentwatch-team`: Associate the request with a specific sub-team (e.g., "Frontend", "Data-Science").
- `x-agentwatch-session-id`: Unique ID for the agent session (required for budget enforcement).
- `x-agentwatch-iteration`: Current loop iteration number (required for anomaly detection).
- `x-agentwatch-budget-usd`: Hard limit ceiling for the session (e.g., `2.50`).
- `x-agentwatch-cache`: Set to `true` to enable edge caching for exact prompt matches (Pro/Enterprise).
- `x-agentwatch-residency`: Set to `EU` to route through EU-specific provider endpoints (Enterprise).

---

## 11. Roadmap

### Current (Built)
- Pre-call budget enforcement with session-level dollar caps
- Agent Behavior Replay (session, agent, cross-provider, what-if, fingerprint)
- Policy-as-Code (YAML sync via webhook, model/provider allowlist/blocklist)
- Weekly governance digest (automated email)
- PII detection, loop detection, kill switch, SOC 2 exports
- 10 providers: OpenAI, Anthropic, Groq, xAI, Gemini, Azure, Bedrock, Mistral, Cohere, Xiaomi

### Next (Validation Phase)
- Get 5 real users on free tier
- Collect 3 testimonials
- Activate channel partnerships
- Approval workflows (budget increase requires manager approval)

### Then (Moat Building)
- Cost optimization recommendations ("Switch GPT-4 to GPT-4o-mini, save $800/mo")
- Agent fleet health dashboard
- Compliance-as-code (Jira/Slack integration)
- Decision replay (why did the agent make this choice?)

### Long-Term (12-24 months)
- Dynamic model routing (cheapest/best model per prompt)
- Agent wallets (per-agent spending accounts)
- Agent identity layer (authentication for autonomous agents)
- AI-to-AI micro-transaction clearinghouse
