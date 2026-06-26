---
title: "How a Stuck AI Agent Cost Us $2,000 in 15 Minutes"
date: "2026-06-25"
description: "A real-world case study of how an autonomous AI coding agent entered a recursive error loop, burning through $2,000 in API credits before anyone noticed. Learn how to prevent this with budget enforcement."
keywords: ["AI agent costs", "runaway AI agent", "OpenAI billing", "LLM cost control", "agent loop detection"]
---

# How a Stuck AI Agent Cost Us $2,000 in 15 Minutes

*Published June 25, 2026*

## The Incident

It was a Tuesday afternoon. Our CI/CD pipeline kicked off an autonomous coding agent to refactor a legacy module. The task was simple: migrate 12 API endpoints from Express to Hono.

The agent started well. First few iterations were clean — it analyzed the codebase, generated migration plans, and began rewriting endpoints. Everything looked normal.

Then it hit a edge case.

A particular endpoint had a complex middleware chain that the agent couldn't parse correctly. Instead of failing gracefully, the agent did what autonomous agents do: it tried to fix itself.

## The Loop

Here's what happened, iteration by iteration:

| Iteration | Prompt Tokens | Cumulative Cost |
|-----------|--------------|-----------------|
| 1 | 1,200 | $0.006 |
| 10 | 8,500 | $0.043 |
| 25 | 32,000 | $0.16 |
| 50 | 95,000 | $0.48 |
| 100 | 280,000 | $1.40 |
| 150 | 620,000 | $3.10 |
| 200 | 1,200,000 | $6.00 |
| 300 | 3,500,000 | $17.50 |
| 400 | 7,200,000 | $36.00 |
| 500 | 12,000,000 | $60.00 |

Each iteration appended the previous failure to the context window. The prompt grew quadratically. By iteration 200, each single API call cost $6 — more than the entire task should have cost.

**Total damage: $2,000 in 15 minutes.**

The agent never stopped. It had no budget limit, no timeout, no circuit breaker. It just kept trying, kept failing, kept burning.

## Why This Happens

This isn't a bug in the agent. It's a **structural vulnerability** in how autonomous agents work:

1. **Context accumulation** — Each retry appends the previous attempt to the prompt
2. **Quadratic token growth** — Prompt size grows as O(n²) where n is iteration count
3. **No cost awareness** — The agent has no concept of how much each call costs
4. **No circuit breaker** — Nothing stops the loop except human intervention

At standard GPT-4 pricing ($5/1M tokens), here's how costs scale:

```
Iteration 1:    1,000 tokens  → $0.005
Iteration 50:  50,000 tokens  → $0.25
Iteration 100: 200,000 tokens → $1.00
Iteration 200: 800,000 tokens → $4.00
Iteration 500: 5,000,000 tokens → $25.00 (per request!)
```

By iteration 500, a single API call costs more than most developers spend on API credits in a month.

## The Fix

After this incident, we built AgentWatch — a budget enforcement layer that sits between your application and LLM providers.

### How it works:

```python
from openai import OpenAI

client = OpenAI(
    base_url="https://api.agent-watch.dev/v1/proxy/openai",
    api_key="aw_live_your_token:sk-proj-your-real-key"
)

# Set a budget ceiling for this session
response = client.chat.completions.create(
    model="gpt-4",
    messages=[{"role": "user", "content": "..."}],
    extra_headers={
        "x-agentwatch-budget-usd": "2.00",
        "x-agentwatch-session-id": "my-agent-session"
    }
)
```

If the session exceeds $2.00, AgentWatch returns a `402 Payment Required` **before** the request reaches OpenAI. The agent is blocked. Your wallet is safe.

### The math:

| Without AgentWatch | With AgentWatch ($2 cap) |
|-------------------|------------------------|
| 500 iterations × $25 = $12,500 | Blocked at $2.00 |
| 15 minutes of runaway spend | Instant block |
| Email alert 15 min later | Real-time Slack alert |

## Prevention Checklist

1. **Set session budgets** — Always set a dollar ceiling per agent session
2. **Monitor iteration counts** — Flag sessions with >50 iterations
3. **Detect prompt growth** — Alert when prompt size grows >1.2x between iterations
4. **Use fail-open** — Don't let governance become a single point of failure
5. **Log everything** — You need an audit trail when things go wrong

## Conclusion

Autonomous AI agents are powerful. But they're also financially dangerous without guardrails. The runaway loop problem isn't hypothetical — it happens every day to companies burning through API credits.

The fix is simple: enforce budgets at the edge, before the call reaches the provider. Two lines of code. No SDK. No vendor lock-in.

**Don't let your agents burn your budget.**

---

*AgentWatch provides pre-call budget enforcement for LLM API requests. [Start free with 50,000 requests/month →](/)*
