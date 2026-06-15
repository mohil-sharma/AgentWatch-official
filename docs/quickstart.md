---
title: "Quickstart"
description: "Start protecting your agents in under 2 minutes."
---

## 1. Install the SDK

Install the official AgentWatch SDK for your language:


```bash Python
pip install aw-sdk
```

```bash TypeScript
npm install @agentwatch-sdk/sdk
```


## 2. Initialize the Proxy Client

AgentWatch seamlessly wraps your existing LLM clients. You simply provide your AgentWatch API key and define the budget for the agent's current session.


```python Python
from agentwatch import WatchedOpenAI, AgentBudgetExceeded

client = WatchedOpenAI(
    api_key="your-openai-key",
    agentwatch_api_key="aw_live_xxx",
    agentwatch_session_id="ci-run-123",
    agentwatch_session_budget_usd=2.00,
    agentwatch_enforcement_mode=True,
)

try:
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": "Refactor this module..."}]
    )
except AgentBudgetExceeded as e:
    print(f"Blocked: spent ${e.spent:.4f}, limit ${e.limit:.4f}")
```


## 3. How It Works

Once initialized, the client routes traffic through `https://agent-watch.dev`. The edge network calculates token costs in real-time. If the cumulative cost of `ci-run-123` exceeds `$2.00`, the proxy blocks the request and raises a budget exceeded exception.
