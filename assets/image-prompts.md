# AgentWatch Image Generation Prompts — "The Breach" Theme

> **Visual identity:** Deep black (#06080f) → electric blue (#58A6FF) → amber (#D29922) → angry red (#EF4444) → "Blocked." snap back to calm blue. Every image tells part of the story: an agent burns money, then AgentWatch stops it.

**All images:** **1536x1024** (landscape, OG ratio) or **2048x1152** (2K landscape).
**Background:** Pure black (#06080f) or near-black. No gradients that compete with text overlay.
**No text. No logos. No watermarks. No literal objects.** Abstract, premium, technical.

---

## Blog Post OG Images

### 1. AgentWatch vs Helicone vs Portkey
**File:** `website/public/og-agentwatch-vs-helicone-vs-portkey.png`
**Story:** Three paths converge — only one blocks the threat.

```
Pure black background. Three glowing circuit paths converge from left, center, and right toward a single bright node at center-right. Left path: electric blue (#58A6FF), thin and precise. Center path: cyan (#39D2C0), thickest and boldest — this is AgentWatch. Right path: purple (#BC8CFF), slightly faded. Where the center path meets the node, a bright white-blue pulse radiates outward. The other two paths dim where they intersect. Abstract, no literal products. Circuit board traces faintly visible in background. Premium, minimal, dark.
```

### 2. How a Stuck Agent Cost $2,000 in 15 Minutes
**File:** `website/public/og-runaway-agent-cost.png`
**Story:** Recursive loops spiraling out of control — the pain point visualized.

```
Pure black background. A single red (#EF4444) node at center glows intensely, with recursive spiral arms extending outward. Inner spiral: tight, controlled, blue (#58A6FF). Middle spiral: amber (#D29922), wider, more chaotic. Outer spiral: bright red (#EF4444), massive, overlapping, out of control. Faint circuit board traces in background. The spiral suggests exponential growth — small at center, catastrophic at edges. Urgency, danger, loss of control. No text, no logos.
```

### 3. The Complete Guide to LLM Cost Control
**File:** `website/public/og-llm-cost-control-guide.png`
**Story:** Order from chaos — data streams under governance.

```
Pure black background. Flowing data streams in electric blue (#58A6FF) and cyan (#39D2C0) move from left to right. Streams are organized into clean parallel lines — suggesting control, governance, precision. A subtle grid overlay gives structure. On the far left, a few streams are tangled and red (#EF4444) — the chaos before governance. As they move right, they straighten, turn blue, and converge into a single focused beam. Clean, authoritative, technical. No text, no logos.
```

### 4. OpenAI Budget Limits
**File:** `website/public/og-openai-budget-limits.png`
**Story:** The shield — AgentWatch as the barrier between your app and runaway spend.

```
Pure black background. A vertical line of glowing circuit traces forms a shield-like barrier in the center. Left side: scattered red (#EF4444) and amber (#D29922) nodes approaching — threats, runaway spend, over-budget requests. Right side: calm blue (#58A6FF) and green (#3FB950) nodes — protected, controlled, safe. The barrier itself glows electric blue (#58A6FF) with a soft pulse. The contrast tells the story: danger on one side, safety on the other, AgentWatch in between. No text, no logos.
```

### 5. Why AI Agent Loops Burn Money
**File:** `website/public/og-ai-agent-loop-costs.png`
**Story:** Exponential cost — one loop destroys everything.

```
Pure black background. A single blue (#58A6FF) node at center-left has a single thin line extending right — representing one API call. The line splits into two, then four, then eight — exponential branching. Each branch grows thicker and shifts color: blue → amber (#D29922) → red (#EF4444). By the right edge, the branches are massive, overlapping, a wall of red. The visual progression tells the story: one call becomes hundreds, costs explode. Abstract, no literal dollar signs. No text, no logos.
```

### 6. The EU AI Act Is Here
**File:** `website/public/og-eu-ai-act.png`
**Story:** Compliance as structured circuit paths — order, audit, governance.

```
Pure black background. Parallel horizontal circuit lines in electric blue (#58A6FF) run from left to right. Each line has evenly spaced checkpoint nodes — small bright blue dots that pulse faintly. The lines are perfectly organized and parallel, suggesting regulation, audit trails, compliance. A very faint geometric grid pattern in the background (barely visible). The overall feel: structured, official, precise. Not decorative — functional. No text, no logos.
```

### 7. Why Your AI Agents Are Burning Money
**File:** `website/public/og-why-llm-agents-burn-money.png`
**Story:** One bad node ruins the system — the red agent among calm blue peers.

```
Pure black background. A grid of calm blue (#58A6FF) nodes arranged in a neat 5x4 pattern — each node connected to its neighbors by thin blue lines. One node in the center is bright red (#EF4444), glowing intensely, with visible energy sparks radiating outward. The red node's neighbors are flickering amber (#D29922) — being affected by the runaway agent. The rest of the grid is calm and stable. The contrast tells the story: one bad actor disrupts the entire system. No text, no logos.
```

---

## Usage

After generating, place files in `website/public/` and update OG meta tags.

**For each blog post `.astro` file, add the image to the frontmatter:**
```astro
---
import Base from '../../layouts/Base.astro';
---
<Base title="..." description="..." image="https://agent-watch.dev/og-filename.png">
```

**For the default OG image (fallback), update `Base.astro`:**
```js
image = "https://agent-watch.dev/og-default.png"
```

Generate a default OG image:
```
Pure black background. A single thin glowing line in electric blue (#58A6FF) curves gently from bottom-left to top-right — representing controlled, governed data flow. Minimal, abstract, premium. The AgentWatch visual identity in its simplest form. No text, no logos.
```

**File:** `website/public/og-default.png`
