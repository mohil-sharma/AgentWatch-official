"""
AgentWatch Basic Usage Example
================================
This example demonstrates session-aware budget enforcement.
The agent loop will be blocked once the $0.05 budget is exceeded,
preventing runaway cost accumulation.

Install: pip install agentwatch-sdk openai
Run:     python examples/basic_usage.py
"""

import os
from agentwatch import WatchedOpenAI, AgentBudgetExceeded

# Drop-in replacement for openai.OpenAI
client = WatchedOpenAI(
    api_key=os.environ.get("OPENAI_API_KEY", "sk-mock"),
    agentwatch_api_key=os.environ.get("AGENTWATCH_API_KEY", "aw_mock"),
    agentwatch_project="demo",
    agentwatch_team="engineering",
    # Every call in this session shares a $0.05 budget ceiling.
    # Tracked server-side — survives process restarts.
    agentwatch_session_id="demo-session-001",
    agentwatch_session_budget_usd=0.05,
    agentwatch_enforcement_mode=True,
)

# Simulated agent loop — identical to a real autonomous coding agent
print("Starting agent loop. Budget: $0.05 per session.\n")

for i in range(10):
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": f"Iteration {i+1}: explain recursion in one sentence."}]
        )
        print(f"[{i+1}] {response.choices[0].message.content[:80]}...")

    except AgentBudgetExceeded as e:
        # This is the circuit breaker.
        # Without AgentWatch, this loop runs until the monthly bill arrives.
        print(f"\n[BLOCKED] Session budget exceeded at iteration {i+1}.")
        print(f"  Spent: ${e.spent:.4f} | Limit: ${e.limit:.4f}")
        print("  AgentWatch prevented runaway cost accumulation.")
        break
