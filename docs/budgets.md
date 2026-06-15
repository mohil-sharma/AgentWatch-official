---
title: "Hard USD Team Budgets"
description: "Enforce strict financial constraints on entire engineering teams."
---

While session budgets protect individual agent runs, **Team Budgets** allow administrators to cap the total spend of an entire team across all models and environments.

## Setting the Budget

Administrators can programmatically assign a monthly USD budget to a team using the Admin API:

```bash
curl -X POST https://agent-watch.dev/v1/admin/budget \
  -H "x-admin-secret: YOUR_ADMIN_SECRET" \
  -H "Content-Type: application/json" \
  -d '{
    "tenantId": "tenant_abc123",
    "team": "backend-engineers",
    "monthlyBudgetUsd": 500.00,
    "hardStop": true
  }'
```

## Enforcing the Budget

To enforce the budget in code, developers simply need to pass the `AgentWatch-Team` header (or SDK configuration) with the name of their team.


```python Python
from agentwatch import WatchedOpenAI

client = WatchedOpenAI(
    api_key="your-openai-key",
    agentwatch_api_key="aw_live_xxx",
    agentwatch_team="backend-engineers" # Links this traffic to the $500 budget
)
```


When the total cost of all tokens processed for `backend-engineers` hits `$500.00`, AgentWatch will intercept the request and return a `429 Too Many Requests` (Budget Exceeded) error before the provider is billed.
