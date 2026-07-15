# Sales Call Preparation: Navin Mirania
## 30-Minute Meeting — Complete Playbook

**Date:** Tomorrow
**Client:** Navin Mirania — AI Consultant | AI Automation | AI Agents | Workflow Optimization
**Company:** Mirania Data Systems
**Role:** Helps founders & SMBs scale operations and revenue through AI
**Goal:** Discovery call → Partnership discussion → First client onboarding

---

## PART 1: WHO IS NAVIN?

Navin is an AI consultant who builds automation and AI agent workflows for founders and SMBs. He's the person businesses call when they want to "add AI" to their operations.

**What he cares about:**
- **Cost predictability for his clients** — He recommends tools. If a client burns $500 on a runaway loop, it reflects on HIM.
- **Ease of integration** — He doesn't want to spend 3 days wiring up a tool. His clients are SMBs, not enterprise engineering teams.
- **Reliability** — If the tool he recommends breaks his client's production, he loses the client.
- **His own margin** — If he can resell or bundle AgentWatch into his consulting packages, that's recurring revenue for him.

**How to position for him:**
- He's NOT a developer — skip Durable Objects, KV storage, Cloudflare architecture
- He IS technically aware — he understands agents, LLMs, workflows
- He's a **channel partner opportunity**, not just an end user
- Frame everything as: "What your clients need" not "What you need"

---

## PART 2: 30-MINUTE MEETING FLOW

### Minute 0-3: Opening & Rapport

**You:** "Navin, thanks for making time. I know you help founders scale with AI automation. I'm building something that solves a specific problem your clients probably hit — runaway AI agent costs. Before I show you anything, I'd love to hear about your practice. What kinds of clients are you working with right now?"

**Why this works:** You're not pitching yet. You're learning about HIM. This builds trust and gives you context to tailor the rest of the conversation.

### Minute 3-8: The Problem (Tell the Story)

**You:** "Here's the problem I'm solving. When you build AI agents for clients, they make 50-200 API calls per task. If an agent gets stuck in a loop — which happens more often than people think — the costs grow quadratically. One stuck agent can burn $8,000 in 4 hours before anyone notices."

**Show the math:**
- Iteration 1: 1,000 tokens → $0.005
- Iteration 50: 10,000 tokens → $0.03
- Iteration 100: 250,000 tokens → $0.75
- Iteration 500: 5,000,000 tokens → $25.00

**You:** "Monitoring tools show you the bill after it's paid. By the time you get the alert, the damage is done. That's the gap."

**Ask:** "Have you seen this happen with any of your clients? Or have you had to build something to prevent it?"

### Minute 8-13: The Solution (Show, Don't Tell)

**You:** "AgentWatch blocks the call before it fires. Two lines of code, no SDK. Here's what it looks like:"

**Show the code:**
```python
client = OpenAI(
    base_url="https://api.agent-watch.dev/v1/proxy/openai",
    api_key="aw_live_token:sk-proj-real-key"
)
```

**You:** "That's it. Every request is now budget-enforced. If an agent loops past $2, it gets blocked. The upstream provider is never billed."

**Show the demo page:** Navigate to agent-watch.dev/demo and walk through the dashboard.

**Key points to hit:**
- "One prevented $500 runaway loop pays for 5 months of Starter"
- "2 lines of code, no SDK, no refactoring"
- "Your clients keep their own API keys — we never store them"
- "Sub-100ms overhead — doesn't slow down their agents"

### Minute 13-18: The Value for HIS Clients

**You:** "Let me frame this for your clients specifically. When you build AI automation for a founder, what happens when the agent loops? Who gets the blame?"

**Let him answer. Then:**

**You:** "Exactly. You get the call at 3 AM. AgentWatch prevents that call from ever happening. The agent loops, hits the budget cap, gets blocked. Your client's budget stays safe. And you look like the hero who set it up in 5 minutes."

**Key message:** "This isn't just a tool for your clients. It's a tool that makes YOU look good. When you recommend AgentWatch, you're recommending the thing that prevents the 3 AM panic call."

### Minute 18-23: The Partnership Discussion

**You:** "I'm building this for teams like yours — consultants who recommend AI tools to clients. Let me ask: when you recommend a tool to a client, how do you typically structure that? Do you bundle it into your packages, or do they sign up directly?"

**Let him answer. Then:**

**You:** "Here's what I'm thinking. If you bring me 5 clients who need budget enforcement, I can offer you:
- **Partner pricing** — discounted rates for your clients
- **Revenue share** — you get a cut of their monthly subscription
- **Priority support** — your clients get faster onboarding
- **Co-branded materials** — I can create case studies with your name on them"

**Ask:** "Does that kind of partnership structure interest you? Or would you prefer to just recommend it and let clients sign up directly?"

### Minute 23-28: Address Concerns

**Expected concerns and answers:**

**"What if AgentWatch goes down?"**
"Fail-open by default. If we break, your client's traffic still goes through. We never cause production outages. Enterprise customers can configure fail-closed if they want."

**"How does it work with different providers?"**
"10 providers supported out of the box — OpenAI, Anthropic, Groq, Gemini, Azure, Bedrock, and more. Your clients keep their own API keys. We never store them."

**"What about data privacy?"**
"Zero data retention by default. We never store prompt content. Only metadata: tokens, model, cost, latency. Your client's data stays theirs."

**"What if my client's agent doesn't use OpenAI?"**
"Works with any LLM client. Change the base URL, combine the keys. Python, TypeScript, curl — doesn't matter."

**"Is there a free tier?"**
"Yes. 50,000 requests/month free. Starter is $39/mo. Your clients can evaluate with zero risk."

### Minute 28-30: Next Steps & Close

**You:** "Navin, here's what I'd suggest as next steps:
1. **I'll send you a one-pager** summarizing what we discussed — the problem, the solution, the partnership model
2. **Pick one client** who's running AI agents in production. I'll set up their account personally — white-glove onboarding, no charge
3. **If it works for them**, we talk about scaling the partnership

**Ask:** "Does that sound like a good next step? And which client would be the best first test case?"

---

## PART 3: QUESTIONS NAVIN MIGHT ASK

### Business Questions

**Q: "What's your business model? How do you make money?"**
A: "SaaS subscription. Free tier (50K requests/mo), Starter $39/mo, Pro $99/mo, Enterprise custom. We charge per request volume, not per token or per seat. One prevented $500 runaway loop pays for 5 months of Starter."

**Q: "How many customers do you have?"**
A: "We're pre-revenue — MVP is live, we're validating with early design partners. That's why I'm talking to you. I need real feedback from someone who works with AI teams."

**Q: "Who are your competitors?"**
A: "Portkey is the closest — they have routing and observability. But they don't do pre-call budget enforcement. Helicone is in maintenance mode. Langfuse is open-source observability. We're the only tool that blocks the call before it fires."

**Q: "Why would a client choose you over building it themselves?"**
A: "They can. Teams do — middleware counters, circuit breakers, session caps. But they break when someone changes the model, adds a provider, or the agent uses streaming. We handle all of that for $39/mo. And the 2-line integration means no engineering time."

**Q: "What's your runway? Are you going to be around in a year?"**
A: "Solo founder, low burn rate. Infrastructure costs are near zero — Cloudflare Workers free tier covers the MVP. I'm focused on getting paying customers before raising money. The product is self-sustaining at $15K MRR."

**Q: "Can I white-label this for my clients?"**
A: "Not yet — but I'm open to discussing custom branding for partners who bring multiple clients. Let's start with one client and see if the value is there."

### Technical Questions (if he asks)

**Q: "How does the integration work technically?"**
A: "Change your OpenAI base URL to our proxy, combine your AgentWatch token with your real API key. That's it. No SDK, no middleware, no refactoring. Works with Python, TypeScript, curl, anything."

**Q: "What happens if AgentWatch goes down?"**
A: "Fail-open by default. If we break, requests go straight to OpenAI/Anthropic. Your client's production never goes down because of us. Enterprise customers can configure fail-closed if they want stricter enforcement."

**Q: "Do you store our clients' prompts?"**
A: "Never. We drop request bodies immediately. We only store: token counts, model names, latency, cost estimates, PII risk tags. Prompt content and completion content are never stored."

**Q: "What about data residency? GDPR?"**
A: "We support EU routing — your client can force traffic through EU-specific provider endpoints. Enterprise tier includes dedicated EU infrastructure."

**Q: "What providers do you support?"**
A: "10 providers: OpenAI, Anthropic, Groq, xAI, Gemini, Azure, Bedrock, Xiaomi, Mistral, Cohere. And we can add more on request."

### Partnership Questions

**Q: "What's in it for me if I recommend this?"**
A: "Three things: (1) You look good — your clients don't have 3 AM panic calls about runaway costs. (2) Recurring revenue — I can offer partner pricing and revenue share. (3) Priority support — your clients get faster onboarding and direct access to me."

**Q: "How do I get paid?"**
A: "We can structure this a few ways: referral commission on monthly subscriptions, discounted rates you mark up, or a flat bounty per client. Let's discuss what works for your practice."

**Q: "What if a client has a bad experience?"**
A: "Fail-open means they never lose production. If something goes wrong with AgentWatch, their traffic still goes through. I'm personally available for support — you're not calling a call center."

**Q: "Can I bundle this into my consulting packages?"**
A: "Absolutely. You could include AgentWatch as part of your AI automation package — "we set up your agents AND protect your budget." That's a complete solution, not just a tool."

**Q: "What's the minimum commitment?"**
A: "Zero. Free tier is 50,000 requests/month. No credit card. No contract. Your client can evaluate for free, then upgrade if they see value."

---

## PART 4: OBJECTION HANDLING

| Objection | Response |
|-----------|----------|
| "I already build this for my clients" | "You can. But you'll spend 2-3 engineering days building a middleware counter that breaks when someone changes the model. We handle that for $39/mo. And your clients get a dashboard, alerts, and compliance reports." |
| "My clients don't have budget problems" | "Ask them: 'When was the last time you checked your LLM spend?' Most teams don't know until the bill arrives. We make the invisible visible — and prevent the surprise." |
| "Portkey does this already" | "Portkey tracks costs. We prevent them. Different problem. They tell you what happened; we stop it from happening. You can use both — Portkey for routing, AgentWatch for enforcement." |
| "I need to think about it" | "Totally fair. Let me send you a one-pager. And let's pick one client to test with — no commitment, just a free trial. If it works for them, we scale. If not, no harm done." |
| "My clients are too small for this" | "Small teams are exactly who needs this. A $39/mo tool that prevents a $500 runaway loop is a no-brainer. Enterprise tools are too complex for SMBs." |

---

## PART 5: POST-CALL ACTION ITEMS

1. **Within 1 hour:** Send follow-up email with one-pager PDF
2. **Within 24 hours:** Set up a test account for his first client (if he identified one)
3. **Within 1 week:** Check in on the test client's experience
4. **Within 2 weeks:** If test went well, discuss partnership structure
5. **Ongoing:** Monthly check-in on client satisfaction and expansion opportunities

---

## PART 6: KEY METRICS TO TRACK

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Call completion | 30 min | Calendar |
| Partnership interest | Yes/No | His response |
| First client identified | 1 | He names a client |
| Test account set up | 1 | Within 24 hours |
| Client activation | 1 | First request through proxy |
| Testimonial collected | 1 | After 1 week of use |
| Partnership signed | 1 | Within 30 days |

---

## PART 7: WHAT TO BRING

- [ ] Laptop with agent-watch.dev demo ready
- [ ] One-pager PDF (I can create this if needed)
- [ ] Calculator for ROI framing ($500 loop = 5 months Starter)
- [ ] Pen and paper for his notes/questions
- [ ] Business cards (if in person)

---

## PART 8: CLOSING SCRIPT

**You:** "Navin, I appreciate your time. Here's the bottom line: your clients are building AI agents that can burn thousands of dollars in minutes. AgentWatch prevents that. Two lines of code, $39/mo, zero risk. Let me set up one of your clients for free. If it works, we talk about scaling. If not, you've lost nothing. Can I send you that one-pager and set up a test account?"
