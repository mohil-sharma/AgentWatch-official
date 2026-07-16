# AGENTS.md — AgentWatch

## What this is

Cloudflare Worker edge proxy that intercepts LLM API requests for budget enforcement, anomaly detection, PII scanning, and telemetry. Single Worker, no microservices. Deployed to `agent-watch.dev` and `api.agent-watch.dev`.

## Stack

- **Runtime**: Cloudflare Workers (ES2022, `nodejs_compat` flag)
- **Storage**: KV (session state, caching, audit logs), Durable Objects (atomic budget/balance counters), Supabase (Postgres for telemetry + dashboard RPCs)
- **Async**: Cloudflare Queues (telemetry pipeline, batch size 100)
- **Payments**: Razorpay (not Stripe)
- **Email**: Resend
- **Website**: Astro + Tailwind in `website/` — built to `assets/` via `predeploy` script
- **Docs**: VitePress in `docs/`

## Commands

```bash
npm test              # vitest run — runs in Workers runtime via @cloudflare/vitest-pool-workers
npm run typecheck     # tsc --noEmit (includes only src/**/*.ts)
npm run dev           # wrangler dev (local dev server)
npm run deploy        # predeploy builds website, then wrangler deploy
npm run generate:pricing  # regenerates pricing data from llm_pricing_database.csv
```

**No linter or formatter is configured.** There is no eslint, prettier, or biome setup. Run typecheck and tests as your verification.

## Architecture

Single monolith entrypoint at `src/index.ts` (~5000 lines). All route handling, proxy logic, auth, payments, and dashboard endpoints live here. Helper modules are split out:

| File | Purpose |
|------|---------|
| `src/session_do.ts` | SessionTracker DO — atomic token/USD increment, runaway detection (>50 requests) |
| `src/balance_do.ts` | TenantBalance DO — credit add/deduct with KV sync |
| `src/budget_do.ts` | BudgetTracker DO — session budget check-then-deduct, promo counts, SLA tracking |
| `src/pricing.ts` | Cost calculation, exact-match pricing from CSV |
| `src/rules.ts` | Custom rules engine (block/throttle/alert by model, provider, tokens, time) |
| `src/classifier.ts` | PII/secret detection in payloads |
| `src/residency.ts` | EU data residency routing |
| `src/saml.ts` | SAML 2.0 SSO (XML signature verification) |
| `src/compliance.ts` | SOC2/compliance report generation |
| `src/sla.ts` | SLA monitoring (uptime, latency percentiles) |
| `src/cron.ts` | Scheduled handler (daily at 08:00 UTC) — drip emails, cleanup |
| `src/dashboard.ts` | HTML for `/v1/dashboard` SPA |
| `src/utils.ts` | `escapeHtml` and helpers |
| `src/types.ts` | `Provider` type union, `Env` interface (all bindings) |
| `src/demo.ts` | Demo page HTML template |
| `src/login.ts` | Login page HTML template |
| `src/seo.ts` | `robots.txt` and `sitemap.xml` generation |

Durable Objects are exported from `src/index.ts` via `export { SessionTracker } from "./session_do"` etc. and registered in `wrangler.toml` migrations (v1/v2/v3).

## Testing

Tests run in the **Cloudflare Workers runtime** (Miniflare), not Node.js. This means:
- `cloudflare:test` module is available (`env`, `createExecutionContext`)
- `crypto.subtle.timingSafeEqual` and other Web APIs work natively
- Durable Objects are real (not mocked) — tests can call stub methods directly

Test helpers at `tests/helpers.ts` provide:
- `makeEnv()` — injects test tokens (`aw_test_token_1` → `tenant_a`, `aw_test_token_2` → `tenant_b`), spies on KV/Queue/DO bindings
- `makeRequest()` — factory for test requests with auto-Bearer header
- `makeCtx()` — mock ExecutionContext with `waitUntil` spy
- `seedKV()` — pre-populate KV entries
- `mockSupabaseRPC()` — mock Supabase fetch responses

**Pattern**: Every test file does `vi.resetModules()` + fresh import in `beforeEach`. This ensures global state (like `tenantCache`) doesn't leak between tests.

To run a single test file: `npx vitest run tests/auth.test.ts`

## Auth model

- **BYOK**: Users combine `aw_live_token:sk-proj-real-key` in the Authorization header
- Token lookup: KV (`tenant:token:<token>`) first, then static `TENANT_TOKEN_MAP` env var fallback
- Timing-safe comparison via `crypto.subtle.timingSafeEqual`
- Revoked keys stored at `revoked:<key_prefix>` in KV (no TTL — permanent)

## Secrets

Managed via `wrangler secret put <NAME>`. See `SECRETS.md` (gitignored) for full inventory. Key secrets:
- `TENANT_TOKEN_MAP` — JSON map of tokens to tenant IDs
- `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` — all DB operations
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` — payment processing
- Provider API keys: `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GROQ_API_KEY`, etc.
- Fallback keys: `FALLBACK_OPENAI_API_KEY`, etc. (also serve as feature toggles)

Local dev: copy `.dev.vars.example` to `.dev.vars` and fill in values.

## Key conventions

- **No npm packages for crypto**: All HMAC, hashing, and comparison uses native `crypto.subtle` Web Crypto API
- **Provider routing**: Path-based (`/v1/proxy/openai`, `/v1/proxy/anthropic`, etc.). Provider name extracted from URL path segment.
- **Fail-open**: If DO timeout or infrastructure error, request forwards to upstream provider (never blocks production traffic)
- **KV TTLs**: Auth tokens = 90 days, audit logs = 30 days, cache entries = configurable, revoked keys = no TTL
- **Plan enforcement**: `isProOrHigher()` helper checks KV plan data. Free tier = 50K req/mo, Pro = 500K, Enterprise = unlimited.
- **Supabase RPCs**: Dashboard data fetched via `callRpc()` wrapper — all dashboard endpoints are thin wrappers around Supabase stored procedures.
- **Token counting**: Uses `js-tiktoken` with `cl100k_base` and `o200k_base` encoders, cached in a module-level `Map` (max 20 entries).
- **Cron**: `0 8 * * *` UTC — handles email drip sequences, KV cleanup, SLA snapshots.

## Website (`website/`)

Astro + Tailwind marketing site. Built separately with `npm run build` inside `website/`, then copied to `assets/` by the `predeploy` script. Has its own `node_modules` and `package.json`. The Worker serves `assets/` via the `ASSETS` binding with `run_worker_first = true`.

## Gotchas

- `src/index.ts` declares `pathname` twice (line 173 and 181) — the second shadows the first. This is intentional (inner scope uses the raw pathname for routing while normalized version is used for matching).
- `tenantCache` is a module-level global that caches the parsed `TENANT_TOKEN_MAP`. Tests work around this with `vi.resetModules()`.
- Promo codes use timing-safe comparison and atomic redemption via BudgetTracker DO.
- The `llm_pricing_database.csv` drives `src/pricing.ts` — regenerate with `npm run generate:pricing` after updating the CSV.

## gstack

Use the `/browse` skill from gstack for all web browsing. **Never** use `mcp__claude-in-chrome__*` tools.

Available skills: `/office-hours`, `/plan-ceo-review`, `/plan-eng-review`, `/plan-design-review`, `/design-consultation`, `/design-shotgun`, `/design-html`, `/review`, `/ship`, `/land-and-deploy`, `/canary`, `/benchmark`, `/browse`, `/connect-chrome`, `/qa`, `/qa-only`, `/design-review`, `/setup-browser-cookies`, `/setup-deploy`, `/setup-gbrain`, `/retro`, `/investigate`, `/document-release`, `/document-generate`, `/codex`, `/cso`, `/autoplan`, `/plan-devex-review`, `/devex-review`, `/careful`, `/freeze`, `/guard`, `/unfreeze`, `/gstack-upgrade`, `/learn`.
