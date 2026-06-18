# AgentWatch: Proactive LLM Governance Platform

AgentWatch is an ultra-low latency API proxy and SDK designed to solve the "runaway agent" problem for enterprise engineering teams. It intercepts, manages, and enforces budget constraints on LLM API requests at the edge, acting as a proactive governance layer between your application and upstream providers like OpenAI and Anthropic.

## The Problem It Solves

As engineering teams adopt autonomous LLM agents (e.g., coding assistants, research bots, recursive planners), they face a critical financial vulnerability: **the runaway loop**. 

If an agent gets stuck in a recursive error-correction loop, it can execute hundreds of API calls per minute. Because each iteration typically appends the previous output to the context window, the token size grows quadratically. This can result in a single stuck agent burning thousands of dollars in minutes—a scenario that passive monitoring tools will only report *after* the budget is already gone.

AgentWatch was rebuilt from the ground up to prevent this.

## Core Features

### 1. Session-Aware Identity Tracking
Instead of treating API requests as isolated events, AgentWatch tracks iterative agent loops as **Sessions**.
- Every request is tagged with a `session_id` and an `iteration_index`.
- The cumulative token count for a session is securely computed and maintained server-side in the AgentWatch Global Distributed State. This ensures that even if a local agent process crashes, restarts, or runs in parallel, the session's financial state cannot be bypassed or reset.

### 2. Synchronous Pre-Call Budget Enforcement
AgentWatch acts as a strict financial gatekeeper for agent sessions.
- Developers define a budget ceiling (e.g., `$2.00`) per session via the AgentWatch SDK.
- Before any upstream LLM call is made, the SDK performs a low-latency synchronous pre-flight check to the AgentWatch Edge Engine.
- If the session's cumulative token cost exceeds the limit, the SDK instantly blocks the execution and raises an `AgentBudgetExceeded` exception.
- **Fail-Open Resilience:** By default, if the AgentWatch infrastructure experiences downtime, the budget check silently fails open. This ensures our infrastructure never causes a hard outage for your production traffic.

### 3. Inline Anomaly Detection
AgentWatch heuristically detects runaway behavior before the budget is even exhausted.
- The AgentWatch Edge Engine maintains a rolling window of the last 5 iterations for every active session.
- It calculates the token growth ratio synchronously on every ingest request.
- If three consecutive iterations show a `>1.4x` prompt growth—a hallmark signature of a context-appending loop—it asynchronously fires a webhook alert to your security team, adding zero latency to the critical API path.

### 4. Zero-Latency Proxying & Resilient Telemetry
- **Ultra-Low Latency:** The hot path of the proxy only handles authentication, routing, and credential management. 
- **Asynchronous Telemetry:** Payload logging and risk scanning are offloaded to our Async Telemetry Pipeline. The client receives the provider's response immediately.
- **Data Security & Compliance:** Strict data retention policies automatically purge payloads according to your enterprise compliance requirements.

## AgentWatch Cloud — Managed Enterprise

AgentWatch Cloud adds enterprise features:

→ SOC 2 CC6.1 evidence export — compliance telemetry reports with audit-ready summaries
→ Anomaly models trained on aggregate session data across the entire AgentWatch network — not just your sessions  
→ SSO (Okta, Google Workspace, Azure AD)
→ EU AI Act compliance module (2026)

*AgentWatch runs on Cloudflare's global edge infrastructure with built-in redundancy. No uptime SLA is offered at current pricing tiers.*

Pricing starts at $299/month (Starter) to $1,499/month (Scale).


## Architecture Stack & Privacy

1. **Edge Engine:** Low-latency routing and enforcement.
2. **Global Distributed State:** Sub-millisecond session and budget tracking.
3. **Async Telemetry Pipeline:** Resilient, non-blocking telemetry ingestion.
4. **Analytics Lake:** High-performance data storage for reporting and compliance.
5. **Client Integration:** Zero-dependency integration via standard OpenAI/Anthropic SDKs.
6. **Zero Data Retention (ZDR):** Strict privacy guarantees. Prompt and completion payloads are explicitly dropped at the edge and never logged.

## Enterprise Key Management

AgentWatch supports two integration models to suit different security postures:

1. **SaaS (Bring Your Own Key):** End-users combine their AgentWatch token with their provider key (`aw_live_...:sk-proj-...`).
2. **Enterprise (Centralized Key):** AgentWatch holds the master provider keys securely in Cloudflare Secrets. Internal corporate developers are issued strict AgentWatch tokens (`aw_live_...`), preventing them from bypassing the proxy and hitting OpenAI directly.

## Quick Integration

AgentWatch integrates seamlessly via the standard OpenAI client. No SDK required:

```python
from openai import OpenAI

client = OpenAI(
    base_url="https://api.agent-watch.dev/v1",
    api_key="aw_live_your_token:sk-proj-your-real-openai-key"
)

# Standard OpenAI API usage
response = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "Refactor this module..."}]
)
```
