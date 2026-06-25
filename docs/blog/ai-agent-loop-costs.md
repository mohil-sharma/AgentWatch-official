---
title: "Why AI Agent Loops Burn Money (And How to Stop It)"
date: "2026-06-25"
description: "AI agent loops are the #1 cause of unexpected LLM costs. Learn why recursive error correction creates quadratic token growth, and how to detect and prevent runaway loops."
keywords: ["AI agent loops", "LLM recursive loop", "quadratic token growth", "agent error correction", "runaway AI cost"]
---

# Why AI Agent Loops Burn Money (And How to Stop It)

*Published June 25, 2026*

## The Hidden Cost of Agent Loops

AI agents are designed to be persistent. When they encounter an error, they don't give up — they try to fix it. This is a feature, not a bug. But it creates a financial vulnerability.

When an agent gets stuck in a recursive error-correction loop, costs don't grow linearly. They grow **quadratically**.

## The Mathematics of Quadratic Growth

Here's why: each retry appends the previous failure to the context window.

```
Iteration 1:  "Fix this error: [error message]"
Iteration 2:  "Fix this error: [error message] [previous attempt] [new error]"
Iteration 3:  "Fix this error: [error message] [attempt 1] [error 1] [attempt 2] [error 2] [new error]"
```

The prompt grows as O(n²) where n is the iteration count. At standard GPT-4 pricing ($5/1M tokens):

| Iteration | Prompt Size | Cost per Call | Cumulative Cost |
|-----------|------------|---------------|-----------------|
| 1 | 1,000 | $0.005 | $0.005 |
| 10 | 8,000 | $0.04 | $0.23 |
| 25 | 45,000 | $0.23 | $2.85 |
| 50 | 160,000 | $0.80 | $20.50 |
| 100 | 600,000 | $3.00 | $150.00 |
| 200 | 2,400,000 | $12.00 | $1,200.00 |
| 500 | 15,000,000 | $75.00 | $18,750.00 |

**By iteration 200, a single API call costs $12.** By iteration 500, it's $75 per call.

## Real-World Loop Patterns

### Pattern 1: The Parsing Loop
Agent tries to parse a response, fails, retries with the same prompt, fails again...

```
Attempt 1: Parse JSON → Invalid JSON
Attempt 2: Parse JSON (with error context) → Invalid JSON
Attempt 3: Parse JSON (with more context) → Invalid JSON
...repeats until budget exhausted
```

### Pattern 2: The Hallucination Loop
Agent calls a function that doesn't exist, gets an error, hallucinates a different version, fails again...

```
Attempt 1: call search(query="...") → Function not found
Attempt 2: call web_search(query="...") → Function not found
Attempt 3: call find_information(query="...") → Function not found
```

### Pattern 3: The Retry Storm
Agent encounters a transient error (rate limit, timeout), retries immediately, hits the same error...

```
Attempt 1: API call → 429 Rate Limited
Attempt 2: API call → 429 Rate Limited
Attempt 3: API call → 429 Rate Limited
```

## Detection Strategies

### 1. Prompt Growth Detection
Monitor the token count of each request. If it grows by >1.2x between consecutive iterations, flag the session.

```python
if current_tokens > previous_tokens * 1.2:
    alert("Potential loop detected")
```

### 2. Iteration Count Limits
Set a hard cap on iterations per session:

```python
MAX_ITERATIONS = 50

if iteration_count > MAX_ITERATIONS:
    block_request()
```

### 3. Error Pattern Detection
Track error types. If the same error occurs 3+ times, flag the session:

```python
if error_counts[error_type] >= 3:
    alert("Recurring error pattern")
```

### 4. Cost Velocity Monitoring
Track cost per minute. If it exceeds a threshold, alert:

```python
cost_per_minute = total_cost / elapsed_minutes
if cost_per_minute > 10.00:  # $10/min threshold
    alert("Abnormal cost velocity")
```

## Prevention Strategies

### 1. Session Budget Caps
The most effective prevention: set a hard dollar limit per session.

```python
response = client.chat.completions.create(
    ...,
    extra_headers={"x-agentwatch-budget-usd": "2.00"}
)
```

If the session exceeds $2.00, the request is blocked **before** it reaches the provider.

### 2. Fail-Open Design
Don't let budget enforcement become a single point of failure. If the enforcement system is down, requests should proceed (with logging).

### 3. Circuit Breakers
Implement circuit breakers that temporarily disable an agent after N consecutive failures:

```python
if consecutive_failures >= 5:
    disable_agent(duration=300)  # Disable for 5 minutes
```

### 4. Human-in-the-Loop
For high-cost operations, require human approval before proceeding:

```python
if estimated_cost > 1.00:
    request_human_approval()
```

## The Complete Prevention Stack

| Layer | Purpose | Example |
|-------|---------|---------|
| Budget caps | Hard financial limit | $2.00 per session |
| Iteration limits | Prevent infinite loops | Max 50 iterations |
| Growth detection | Catch quadratic growth | >1.2x prompt growth |
| Circuit breakers | Stop recurring errors | 5 failures = disable |
| Monitoring | Visibility into costs | Real-time cost dashboard |

## Conclusion

AI agent loops are the #1 cause of unexpected LLM costs. The quadratic growth pattern means costs escalate from pennies to thousands in minutes.

The fix is simple: enforce budgets at the edge, detect loops early, and implement circuit breakers. Don't rely on async monitoring — by the time you get the alert, the budget is gone.

---

*AgentWatch provides synchronous budget enforcement, loop detection, and real-time alerts. [Start free with 50,000 requests/month →](/)*
