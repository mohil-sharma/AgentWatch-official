"""
AgentWatch Basic Usage Example
================================
This example demonstrates how to integrate AgentWatch using the standard OpenAI SDK.
AgentWatch is a zero-dependency proxy. You simply change the base_url and pass
governance headers directly.

Install: pip install openai
Run:     python examples/basic_usage.py
"""

import os
from openai import OpenAI

# 1. Initialize the standard OpenAI client.
# 2. Point the base_url to the AgentWatch proxy.
# 3. Use the BYOK (Bring Your Own Key) pattern: pass your AgentWatch token AND your OpenAI key.
client = OpenAI(
    base_url="https://api.agent-watch.dev/v1/proxy/openai",
    api_key=f"aw_live_demo:{os.environ.get('OPENAI_API_KEY', 'sk-mock')}",
    default_headers={
        "x-agentwatch-project": "demo",
        "x-agentwatch-cache": "true", # Opt-in to edge caching
        # "x-agentwatch-team": "engineering" # Only needed if using a Global key
    }
)

print("Starting agent loop.\n")

for i in range(3):
    try:
        response = client.chat.completions.create(
            model="gpt-5.4-mini",
            messages=[{"role": "user", "content": f"Iteration {i+1}: explain recursion in one sentence."}]
        )
        print(f"[{i+1}] {response.choices[0].message.content[:80]}...")

    except Exception as e:
        print(f"\n[ERROR] Request failed: {e}")
        break

