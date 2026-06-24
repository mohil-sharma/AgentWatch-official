# AgentWatch — Inconsistency Report

Generated: Thu Jun 25 2026

---

## Executive Summary

**18 inconsistencies found** across the repository: 4 HIGH, 6 MEDIUM, 8 LOW severity.
Most critical: free tier limit mismatch (affects billing), provider routing bug (xiaomi), leaked production data in committed file.

---

## HIGH Severity

### 1. Free Tier Limit Mismatch — Billing Impact

| Source | Value |
|--------|-------|
| `src/index.ts:144` `PLAN_LIMITS` | **50,000** requests/mo |
| `README.md:108` | **100,000** requests/mo |
| `website/src/pages/pricing.astro` | **100,000** requests/mo |

The code enforces 50K but all user-facing materials promise 100K. Users will hit limits unexpectedly.

**Fix:** Update `PLAN_LIMITS` in `src/index.ts:144` to 100000, or update README + website to say 50K.

---

### 2. `ALLOWED_PROVIDERS` Missing "xiaomi" — Routing Bug

- `src/types.ts:1` — `Provider` type includes `"xiaomi"`
- `src/index.ts:135` — `ALLOWED_PROVIDERS = new Set(["openai", "anthropic", "groq", "xai", "gemini", "azure", "bedrock"])` — **"xiaomi" missing**
- `src/index.ts:2329` — `matchRoute` has its own local `allowedProviders` that **does** include "xiaomi"

Result: The `/v1/ingest` endpoint (lines 1775, 1793) defaults `provider: "xiaomi"` payloads to `"openai"`, corrupting telemetry data.

**Fix:** Add `"xiaomi"` to the `ALLOWED_PROVIDERS` set at `src/index.ts:135`.

---

### 3. `STRIPE_WEBHOOK_SECRET` Declared but Never Used

- `src/types.ts:32` — `STRIPE_WEBHOOK_SECRET?: string`
- No `env.STRIPE_WEBHOOK_SECRET` reference exists anywhere in `src/`
- Payment processing uses Razorpay (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`)

**Fix:** Remove `STRIPE_WEBHOOK_SECRET` from the `Env` interface.

---

### 4. `tail.json` Contains Production IP/TLS Data

- `tail.json` — Contains Cloudflare Workers tail log with IP address `122.161.72.73`, TLS session fingerprints, and worker error details
- This file is **committed to git** but not in `.gitignore`
- Exposes internal infrastructure details

**Fix:** Add `tail.json` to `.gitignore` and remove from git tracking: `git rm --cached tail.json`

---

## MEDIUM Severity

### 5. Anomaly Detection Threshold Mismatch

| Source | Threshold |
|--------|-----------|
| `src/index.ts:1737` | `ratio > 1.2` (1.2x growth) |
| `README.md:83` | "three consecutive iterations demonstrate a >1.4x prompt growth" |

The README describes a different algorithm than what's implemented.

**Fix:** Update README to match actual implementation (1.2x ratio with acceleration check).

---

### 6. Website Lists Mistral & Cohere as Integrations (Not Routable)

- `website/src/components/Integrations.astro:70-84` — Shows Mistral and Cohere cards
- Neither is in the `Provider` type, `ALLOWED_PROVIDERS`, or `matchRoute` function
- These providers cannot be routed through the proxy

**Fix:** Remove Mistral and Cohere from the website integrations page, or add them as supported providers.

---

### 7. Website Lists LangChain as Current Integration (It's Future)

- `website/src/components/Integrations.astro:127` — "LangChain" listed as integration
- `README.md:204` — "Q3 2026: Native integration with LangChain and LlamaIndex" (future roadmap item)

**Fix:** Remove LangChain from current integrations or mark as "coming soon".

---

### 8. Dead Code: `getEstimatedCostPerToken()`

- `src/index.ts:3759-3761` — Function defined but never called
- Cost calculation actually uses `calculateCost()` from `pricing.ts`

**Fix:** Remove the unused function.

---

### 9. `loadAuditLogs` Defined Twice in demo.ts

- `src/demo.ts:617` — First definition (loads from `tryApi`)
- `src/demo.ts:670` — Second definition (returns hardcoded HTML)

The second definition silently overwrites the first, making the API-driven version dead code.

**Fix:** Remove one of the duplicate definitions.

---

### 10. Multiple Env Fields Declared but Never Read

| Field | types.ts Line | Used in src/? |
|-------|--------------|---------------|
| `OPENAI_API_KEY` | 9 | No (BYOK model) |
| `ANTHROPIC_API_KEY` | 11 | No (BYOK model) |
| `GROQ_API_KEY` | 14 | No |
| `XAI_API_KEY` | 15 | No |
| `GEMINI_API_KEY` | 16 | No |
| `XIAOMI_API_KEY` | 17 | No |

The proxy uses BYOK exclusively — customer keys come from the `Authorization` header, not env vars.

**Fix:** Remove unused fields from `Env` interface, or add comments marking them as optional/future-use.

---

## LOW Severity

### 11. `escapeHtml` Duplicated in 5 Files

| File | Line |
|------|------|
| `src/compliance.ts` | 99-101 |
| `src/sla.ts` | 151-153 |
| `src/saml.ts` | 132-134 |
| `src/index.ts` | 1416 (as `esc`) |
| `src/cron.ts` | 102 (as `esc`) |

Same logic, different variable names. DRY violation.

**Fix:** Extract to a shared utility (e.g., `src/utils.ts`).

---

### 12. README Doesn't Mention SLA Monitoring

- `src/sla.ts` — Full SLA monitoring module (17 tests)
- `src/index.ts:1355-1387` — `/v1/dashboard/sla` endpoint
- `README.md` — No mention of SLA as a feature

**Fix:** Add SLA monitoring to the feature list in README Section 6.

---

### 13. README Claims PII "Scrubbing" but Only Detection Exists

- `README.md:119` — "Built-in heuristics scan headers and telemetry metadata to strip potential Personally Identifiable Information"
- `src/classifier.ts` — Detects PII (emails, SSNs) and tags them in metadata
- No actual stripping/scrubbing is implemented

**Fix:** Either implement scrubbing, or update README to say "detection and tagging" instead of "strip".

---

### 14. Latency Claims Inconsistent

| Source | Claim |
|--------|-------|
| `website/src/components/Hero.astro:53` | "<1ms edge latency" |
| `website/src/pages/about.astro:39` | "Under 1ms Latency Added" |
| `README.md:53` | "single-digit milliseconds" |

**Fix:** Align all sources. "<1ms" is the more aggressive claim; if accurate, update README.

---

### 15. Hero Banner References Unreleased Products

- `website/src/components/Hero.astro:16` — "CLAUDE FABLE 5 AND MYTHOS COMING SOON"

References product names that don't exist anywhere in the codebase.

**Fix:** Remove or update the banner text.

---

### 16. Pricing Data Errors — Likely Per-Token Instead of Per-1M-Token

These models have suspiciously high values:

| Model | Prompt | Completion | Expected Range |
|-------|--------|------------|----------------|
| `meta.llama3-8b-instruct-v1%3A0` | 220 | 720 | 0.05-0.5 |
| `codestral` | 300 | 900 | 1-50 |
| `devstral-medium` | 400 | 2000 | 1-50 |
| `magistral-medium` | 2000 | 5000 | 1-50 |
| `mistral-large` | 2000 | 6000 | 1-50 |
| `mistral-large-latest` | 2000 | 6000 | 1-50 |
| `mixtral-8x22b` | 2000 | 6000 | 1-50 |
| `pixtral-large` | 2000 | 6000 | 1-50 |

**Fix:** Review the CSV source data and regenerate with corrected prices.

---

### 17. wrangler.toml Missing Secret Comments

Secrets referenced in `src/types.ts` but not listed in `wrangler.toml` comments:

- `GROQ_API_KEY`
- `XAI_API_KEY`
- `GEMINI_API_KEY`
- `SLACK_WEBHOOK_URL`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `STRIPE_WEBHOOK_SECRET`
- `FALLBACK_GROQ_API_KEY`
- `FALLBACK_XAI_API_KEY`
- `FALLBACK_GEMINI_API_KEY`

**Fix:** Add these to the wrangler.toml secrets comment block.

---

### 18. `ALLOWED_PROVIDERS` Inconsistent Within Same File

- `src/index.ts:135` — Excludes "xiaomi"
- `src/index.ts:2329` (inside `matchRoute`) — Includes "xiaomi"

Two different allow-lists in the same file with different values.

**Fix:** Use the single `ALLOWED_PROVIDERS` constant everywhere.

---

## Not Issues (Confirmed OK)

- Durable Object names match between wrangler.toml and exports
- No circular dependencies detected
- Pricing auto-generation pipeline (`generate-pricing.cjs`) exists and matches CSV
- Test coverage is solid (286 passing tests across 23 files)
- Package.json scripts reference valid targets

---

## Recommended Fix Priority

1. **#1** (50K vs 100K) — Affects billing, fix immediately
2. **#2** (xiaomi in ALLOWED_PROVIDERS) — Corrupts telemetry data
3. **#4** (tail.json leak) — Remove from git, add to .gitignore
4. **#18** (dual provider sets) — Simplifies to one source of truth
5. **#13** (PII scrubbing claim) — Documentation honesty
6. Everything else — Normal cleanup
