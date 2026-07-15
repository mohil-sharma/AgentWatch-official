# Changelog

All notable changes to AgentWatch are documented here.

## [1.0.1] - 2026-07-08

### Added
- Website redesign with Astro + Tailwind (marketing site separate from docs)
- 4-step onboarding wizard with live API testing
- Demo page with interactive dashboard preview
- Per-agent spend endpoint and demand data
- Average Proxy Overhead column in providers dashboard
- Gemini provider example in onboarding
- Proxy-only latency tracking (separate from provider latency)
- Slack webhook alerts for anomalies
- Custom anomaly rules engine (Pro tier)
- Team budgets with hard_stop and soft modes
- Agent-level budget caps
- SOC 2 compliance report export
- SAML/SSO integration with XML signature verification
- GitHub OAuth login
- Alternative pages for Helicone, Portkey, LangSmith, Langfuse, Respan
- Blog posts: agent loop costs, LLM cost control, OpenAI budget limits
- SLA monitoring with uptime tracking and breach detection
- Enterprise dashboard tab with SLA, SOC 2, SSO, residency
- Kill switches and granular policy enforcement
- PII detection and governance modes (observe/soft/hard)
- State repetition detection (runaway loops at >50 requests)
- Per-tool-call budgeting (tool_call_budget_usd, workflow_budget_usd)
- Pre-execution cost estimation endpoint (POST /v1/cost-estimate)
- Dynamic models API with 1,063+ supported models
- Newsletter backend and request logging
- Contact form wired to live worker API
- AI Governance Maturity lead magnet (blog post)
- AI Token Cost landing page (SEO)
- Xiaomi/MiMo provider support
- Modern Gemini 2.x/3.x, OpenAI 5.x, Anthropic 4/5 series pricing
- Mistral, Cohere, Xiaomi to integrations grid
- Windsurf, Aider, Cline, LangChain, MIMO Code to tools list
- Azure EU endpoints for data residency routing
- PH50 promo code system for Product Hunt launch

### Changed
- Pricing restructured: Free ($0), Starter ($39), Pro ($99), Enterprise (Custom)
- Currency unified to USD across all pricing
- Pro tier badge updated from "Apply" to "Upgrade to Pro"
- Fail-open resilience documentation clarified
- Onboarding always shows on signup (removed per-browser localStorage check)
- Migrated repo to 2026 models with legacy backward compatibility
- Pivot marketing copy from observability to runtime governance
- Base URLs updated to api.agent-watch.dev
- Support email updated to hello@agent-watch.dev

### Fixed
- Dashboard HTML route and demo route restoration
- Login and GitHub OAuth routes (accidentally deleted in prior commit)
- CSP headers updated for Razorpay checkout domains
- Deprecated Xiaomi API endpoint updated
- API_BASE bug in dashboard
- Payment history display
- Dynamic pricing display
- Features headline no longer dismisses dashboard value
- Favicon handler (removed hardcoded, now served from assets)
- 12 security audit findings remediated
- 17 repository inconsistencies resolved
- Root 404 (routing fix for marketing site)
- Broken links, contradictory messaging, and pricing math
- Mobile horizontal overflow
- Gemini proxy path stripping
- Budget deduction for failed provider responses
- Auth returns 401 instead of 500 when TENANT_TOKEN_MAP missing
- Onboarding test request uses correct proxy path
- Console.log leaking RPC params removed
- Unauthenticated debug endpoints exposing tenant data removed
- TENANT_TOKEN_MAP moved from plaintext [vars] to secret
- .gitignore hardened, sensitive/backup files removed
- Razorpay and ts-node removed from production dependencies
- Stale agentwatch-ts reference removed from vitest workspace

### Removed
- Failover and fallback from codebase and docs
- Team-mode gstack hooks (solo founder setup)
- Hardcoded favicon handler
- Obsolete SDKs and old documentation
- Mock data from dashboard
- Unnecessary backup, debug, and migration files
- Competitor mentions from codebase

## [1.0.0] - 2026-06-01

### Added
- Initial release: Cloudflare Worker edge proxy for LLM budget enforcement
- Pre-call budget blocking with session and team budgets
- Anomaly detection with context-growth signature (1.2x threshold)
- Fail-open resilience (AgentWatch downtime never causes customer outages)
- BYOK model: combine AgentWatch token with provider API key
- Support for 10 providers: OpenAI, Anthropic, Groq, xAI, Gemini, Azure, Bedrock, Xiaomi, Mistral, Cohere
- KV-backed session state with 24-hour TTL
- Durable Object-based atomic budget counters
- Telemetry pipeline via Cloudflare Queues
- Real-time dashboard with spend tracking, provider breakdown, team management
- Razorpay payment integration
- Resend email service for drip sequences
- VitePress documentation site
- Provider failover routing infrastructure
- Admin provisioning API for zero-touch onboarding
- Auto-fetch KV tenants for weekly cron reports
- Mintlify documentation portal (later migrated to VitePress)
- Combined Key (BYOK) proxy architecture
- Exact per-model cost calculation in USD
- Model-specific API cost enforcement
- Landing page with SEO optimizations, dynamic sitemap, robots.txt
- Founder insights UI with custom assets
- Deep space background with 3D rotating moon and Mars
- Immersive canvas stars with parallax tracking
- FAQ with JSON-LD schema for rich snippets
- Contact and modal forms wired to worker API
