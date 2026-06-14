import { Tiktoken } from "js-tiktoken/lite";
import cl100kBase from "js-tiktoken/ranks/cl100k_base";
import o200kBase from "js-tiktoken/ranks/o200k_base";
import { analyzePayload } from "./classifier";
import { handleScheduled } from "./cron";
import { landingHtml } from "./landing";
import { dashboardHtml } from "./dashboard";
import { robotsTxt, sitemapXml, logoSocialSvg, faviconSvg } from "./seo";

import { type Provider, type Env } from "./types";

interface RouteMatch {
  provider: Provider;
  upstreamPath: string;
  upstreamUrl: string;
}

interface CapturedPayload {
  json: unknown;
  rawText: string;
  parseError?: string;
}

interface Usage {
  promptTokens?: number;
  completionTokens?: number;
}

interface CapturedResponse {
  completionText: string;
  usage: Usage;
  isStream: boolean;
  model?: string;
  error?: string;
}

interface LogRecord {
  tenant_id: string;
  provider: Provider;
  upstream_path: string;
  model: string | null;
  request_started_at: string;
  response_status: number | null;
  is_stream: boolean;
  prompt_tokens: number;
  completion_tokens: number;
  upstream_ttfb_ms: number | null;
  total_latency_ms: number;
  upstream_request_id: string | null;
  identified_risks: string[];
  project: string | null;
  team: string | null;
  session_id: string | null;
  iteration_index: number | null;
  cumulative_tokens_in_session: number | null;
  error: string | null;
}

const OPENAI_DEFAULT_BASE_URL = "https://api.openai.com";
const ANTHROPIC_DEFAULT_BASE_URL = "https://api.anthropic.com";
const GROQ_DEFAULT_BASE_URL = "https://api.groq.com/openai";
const XAI_DEFAULT_BASE_URL = "https://api.x.ai";
const GEMINI_DEFAULT_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai";
const DEFAULT_ANTHROPIC_VERSION = "2023-06-01";
const DEFAULT_LOG_WRITE_TIMEOUT_MS = 1500;

const VALID_RISK_TAGS: ReadonlySet<string> = new Set([
  "PII_EMAIL",
  "PII_SSN",
  "FINANCIAL_CREDIT_CARD",
  "SECRET_AWS_ACCESS_KEY",
  "SECRET_STRIPE",
  "SECRET_GITHUB",
  "SECRET_JWT",
]);

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 100;
const rateLimitCounters = new Map<string, { count: number; resetAt: number }>();

const MAX_INGEST_PAYLOAD_BYTES = 1024 * 1024; // 1MB
const ALLOWED_PROVIDERS: ReadonlySet<string> = new Set(["openai", "anthropic", "groq", "xai", "gemini"]);

let tenantCache: { raw: string; tokens: Map<string, string> } | undefined;
const encoderCache = new Map<string, Tiktoken>();

const worker: ExportedHandler<Env> = {
  scheduled: handleScheduled,

  async fetch(request, env, ctx): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && new URL(request.url).pathname === "/healthz") {
      return new Response("ok", { status: 200, headers: { "content-type": "text/plain" } });
    }

    if (request.method === "GET" && new URL(request.url).pathname === "/") {
      return new Response(landingHtml, {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          ...corsHeaders(env)
        }
      });
    }

    if (request.method === "GET" && new URL(request.url).pathname === "/robots.txt") {
      return new Response(robotsTxt, { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }

    if (request.method === "GET" && new URL(request.url).pathname === "/sitemap.xml") {
      return new Response(sitemapXml, { status: 200, headers: { "Content-Type": "application/xml; charset=utf-8" } });
    }

    if (request.method === "GET" && new URL(request.url).pathname === "/logo_social.svg") {
      return new Response(logoSocialSvg, { status: 200, headers: { "Content-Type": "image/svg+xml; charset=utf-8" } });
    }

    if (request.method === "GET" && new URL(request.url).pathname === "/favicon.svg") {
      return new Response(faviconSvg, { status: 200, headers: { "Content-Type": "image/svg+xml; charset=utf-8" } });
    }

    if (request.method === "GET" && new URL(request.url).pathname === "/v1/dashboard") {
      return new Response(dashboardHtml, {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8", ...corsHeaders(env) },
      });
    }

    if (request.method === "GET" && new URL(request.url).pathname === "/v1/dashboard/summary") {
      const tenantId = await authenticateTenant(request, env);
      if (tenantId === "CONFIG_ERROR") return jsonError(500, "Tenant token map is not valid JSON.");
      if (!tenantId) return jsonError(401, "Missing or invalid AgentWatch bearer token.");

      const url = new URL(request.url);
      const days = parseInt(url.searchParams.get("days") || "30", 10);
      const result = await env.SUPABASE_URL
        ? callRpc(env, "get_dashboard_summary", tenantId, days)
        : null;
      return Response.json(result || { error: "Supabase not configured" }, { status: result ? 200 : 500, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && new URL(request.url).pathname === "/v1/dashboard/sessions") {
      const tenantId = await authenticateTenant(request, env);
      if (tenantId === "CONFIG_ERROR") return jsonError(500, "Tenant token map is not valid JSON.");
      if (!tenantId) return jsonError(401, "Missing or invalid AgentWatch bearer token.");

      const url = new URL(request.url);
      const days = parseInt(url.searchParams.get("days") || "7", 10);
      const result = await env.SUPABASE_URL
        ? callRpc(env, "get_dashboard_sessions", tenantId, days)
        : null;
      return Response.json(result || { error: "Supabase not configured" }, { status: result ? 200 : 500, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && new URL(request.url).pathname === "/v1/dashboard/anomalies") {
      const tenantId = await authenticateTenant(request, env);
      if (tenantId === "CONFIG_ERROR") return jsonError(500, "Tenant token map is not valid JSON.");
      if (!tenantId) return jsonError(401, "Missing or invalid AgentWatch bearer token.");

      const url = new URL(request.url);
      const days = parseInt(url.searchParams.get("days") || "7", 10);
      const result = await env.SUPABASE_URL
        ? callRpc(env, "get_dashboard_anomalies", tenantId, days)
        : null;
      return Response.json(result || { error: "Supabase not configured" }, { status: result ? 200 : 500, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && new URL(request.url).pathname === "/v1/dashboard/spend-trend") {
      const tenantId = await authenticateTenant(request, env);
      if (tenantId === "CONFIG_ERROR") return jsonError(500, "Tenant token map is not valid JSON.");
      if (!tenantId) return jsonError(401, "Missing or invalid AgentWatch bearer token.");

      const result = await env.SUPABASE_URL
        ? callRpc(env, "get_dashboard_spend_trend", tenantId)
        : null;
      return Response.json(result || { error: "Supabase not configured" }, { status: result ? 200 : 500, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && new URL(request.url).pathname === "/v1/dashboard/providers") {
      const tenantId = await authenticateTenant(request, env);
      if (tenantId === "CONFIG_ERROR") return jsonError(500, "Tenant token map is not valid JSON.");
      if (!tenantId) return jsonError(401, "Missing or invalid AgentWatch bearer token.");

      const url = new URL(request.url);
      const days = parseInt(url.searchParams.get("days") || "30", 10);
      const result = await env.SUPABASE_URL
        ? callRpc(env, "get_dashboard_provider_breakdown", tenantId, days)
        : null;
      return Response.json(result || { error: "Supabase not configured" }, { status: result ? 200 : 500, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && new URL(request.url).pathname === "/v1/teams/budgets") {
      const tenantId = await authenticateTenant(request, env);
      if (tenantId === "CONFIG_ERROR") return jsonError(500, "Tenant token map is not valid JSON.");
      if (!tenantId) return jsonError(401, "Missing or invalid AgentWatch bearer token.");

      const result = await env.SUPABASE_URL
        ? callRpc(env, "check_team_budgets", tenantId)
        : null;
      return Response.json(result || { error: "Supabase not configured" }, { status: result ? 200 : 500, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && new URL(request.url).pathname === "/v1/teams/budget-check") {
      const url = new URL(request.url);
      const team = url.searchParams.get("team");
      if (!team) return jsonError(400, "Missing team parameter");

      const tenantId = await authenticateTenant(request, env);
      if (tenantId === "CONFIG_ERROR") return jsonError(500, "Tenant token map is not valid JSON.");
      if (!tenantId) return jsonError(401, "Missing or invalid AgentWatch bearer token.");

      const result = await env.SUPABASE_URL
        ? callRpc(env, "get_team_monthly_spend", tenantId, team)
        : null;
      return Response.json(result || { error: "Supabase not configured" }, { status: result ? 200 : 500, headers: corsHeaders(env) });
    }

    if (request.method === "POST" && new URL(request.url).pathname === "/v1/teams/budgets") {
      const tenantId = await authenticateTenant(request, env);
      if (tenantId === "CONFIG_ERROR") return jsonError(500, "Tenant token map is not valid JSON.");
      if (!tenantId) return jsonError(401, "Missing or invalid AgentWatch bearer token.");

      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; } catch { return jsonError(400, "Invalid JSON"); }

      const team = typeof body.team === "string" ? body.team : null;
      const monthlyBudgetUsd = typeof body.monthly_budget_usd === "number" ? body.monthly_budget_usd : null;
      const alertThresholdPct = typeof body.alert_threshold_pct === "number" ? body.alert_threshold_pct : 80;
      const hardStop = typeof body.hard_stop === "boolean" ? body.hard_stop : false;

      if (!team || !monthlyBudgetUsd) return jsonError(400, "team and monthly_budget_usd are required");

      const upsertResult = await upsertTeamBudget(env, tenantId, team, monthlyBudgetUsd, alertThresholdPct, hardStop);
      if (!upsertResult) return jsonError(500, "Failed to save team budget");
      return Response.json({ success: true }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "POST" && new URL(request.url).pathname === "/v1/contact") {
      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; } catch { return jsonError(400, "Invalid JSON"); }

      const name = typeof body.name === "string" ? body.name.trim() : "";
      const email = typeof body.email === "string" ? body.email.trim() : "";
      const company = typeof body.company === "string" ? body.company.trim() : "";
      const spend = typeof body.spend === "string" ? body.spend.trim() : "";

      if (!name || !email || !company) {
        return jsonError(400, "name, email, and company are required");
      }

      if (!env.RESEND_API_KEY) {
        return jsonError(500, "Email service not configured");
      }

      const html = `
        <h2>New AgentWatch Access Request</h2>
        <table style="border-collapse:collapse;font-family:sans-serif;font-size:14px;">
          <tr><td style="padding:4px 12px 4px 0;font-weight:bold;color:#555;">Name</td><td style="padding:4px 0;">${name}</td></tr>
          <tr><td style="padding:4px 12px 4px 0;font-weight:bold;color:#555;">Email</td><td style="padding:4px 0;"><a href="mailto:${email}">${email}</a></td></tr>
          <tr><td style="padding:4px 12px 4px 0;font-weight:bold;color:#555;">Company</td><td style="padding:4px 0;">${company}</td></tr>
          <tr><td style="padding:4px 12px 4px 0;font-weight:bold;color:#555;">Est. Monthly Spend</td><td style="padding:4px 0;">${spend || "Not specified"}</td></tr>
        </table>
      `;

      try {
        const resp = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: env.REPORT_FROM_EMAIL || "AgentWatch <hello@agent-watch.dev>",
            to: ["mohil.sharma@agent-watch.dev"],
            replyTo: email,
            subject: `AgentWatch Access Request — ${company}`,
            html,
          }),
        });

        if (!resp.ok) {
          console.error("AgentWatch contact email failed", resp.status);
          return jsonError(500, "Failed to send message");
        }

        return Response.json({ success: true }, { status: 200, headers: corsHeaders(env) });
      } catch (err) {
        console.error("AgentWatch contact email error", err);
        return jsonError(500, "Failed to send message");
      }
    }

    if (request.method === "GET" && new URL(request.url).pathname === "/v1/budget-check") {
      const url = new URL(request.url);
      const sessionId = url.searchParams.get("session_id");
      const limitUsd = parseFloat(url.searchParams.get("limit_usd") || "0");
      if (!sessionId) return jsonError(400, "Missing session_id");

      const tenantId = await authenticateTenant(request, env);
      if (tenantId === "CONFIG_ERROR") {
        return jsonError(500, "Tenant token map is not valid JSON.");
      }
      if (!tenantId) {
        return jsonError(401, "Missing or invalid AgentWatch bearer token.");
      }

      if (!checkRateLimit(tenantId)) {
        return jsonError(429, "Rate limit exceeded. Try again later.");
      }

      const sessionKey = `t:${tenantId}:s:${sessionId}:tokens`;
      const currentTotalTokens = parseInt(await env.KV.get(sessionKey) || "0", 10);
      const spentUsd = currentTotalTokens * 0.000003;

      const exceeded = limitUsd > 0 && spentUsd >= limitUsd;

      return new Response(JSON.stringify({
        exceeded,
        spent_usd: spentUsd,
        limit_usd: limitUsd,
        cumulative_tokens: currentTotalTokens
      }), { status: 200, headers: { "content-type": "application/json" } });
    }

    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, "");

    if (pathname === "/v1/webhook") {
      if (request.method === "GET") {
        return new Response("Webhook endpoint is live and ready to receive POST requests.", { status: 200 });
      }

      if (request.method !== "POST") {
        return new Response("Method Not Allowed", { status: 405 });
      }

      const stripeSignature = request.headers.get("stripe-signature");
      if (!stripeSignature) {
        return new Response("Missing stripe-signature header", { status: 400 });
      }

      let rawBody: string;
      try {
        rawBody = await request.text();
      } catch {
        return new Response("Failed to read request body", { status: 400 });
      }

      if (!env.STRIPE_WEBHOOK_SECRET) {
        return new Response("Stripe webhook secret not configured", { status: 500 });
      }

      const event = await verifyStripeWebhook(rawBody, stripeSignature, env.STRIPE_WEBHOOK_SECRET);
      if (!event) {
        return new Response("Invalid webhook signature", { status: 401 });
      }

      if (event.type === "checkout.session.completed") {
        const customerEmail = event.data?.object?.customer_email as string | undefined;
        const customerId = event.data?.object?.customer as string | undefined;
        const subscriptionId = event.data?.object?.subscription as string | undefined;

        if (customerEmail) {
          const newTenantId = `tenant_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
          const newTenantToken = `aw_live_${crypto.randomUUID().replace(/-/g, "")}`;

          ctx.waitUntil(
            (async () => {
              await env.KV.put(
                `tenant:token:${newTenantToken}`,
                JSON.stringify({
                  tenantId: newTenantId,
                  email: customerEmail,
                  customerId: customerId || null,
                  subscriptionId: subscriptionId || null,
                  createdAt: new Date().toISOString(),
                }),
              );

              if (env.RESEND_API_KEY) {
                const emailHtml = `
                  <h2>Welcome to AgentWatch</h2>
                  <p>Your subscription is active. Here is your AgentWatch API key:</p>
                  <p><code>${newTenantToken}</code></p>
                  <p><strong>Next steps:</strong></p>
                  <ol>
                    <li>Install the SDK: <code>pip install aw-sdk</code></li>
                    <li>Pass your API key into <code>WatchedOpenAI(agentwatch_api_key="${newTenantToken}", ...)</code></li>
                    <li>Run your agent. Your dashboard and weekly reports will begin generating automatically.</li>
                  </ol>
                  <p>If you have any questions, reply to this email.</p>
                `;

                await fetch("https://api.resend.com/emails", {
                  method: "POST",
                  headers: {
                    "Authorization": `Bearer ${env.RESEND_API_KEY}`,
                    "Content-Type": "application/json"
                  },
                  body: JSON.stringify({
                    from: env.REPORT_FROM_EMAIL || "AgentWatch Onboarding <mohil.sharma@agent-watch.dev>",
                    to: [customerEmail],
                    subject: "Welcome to AgentWatch - Your API Key Inside",
                    html: emailHtml
                  })
                }).catch(() => {});
              }
            })()
          );
        }
      }

      return new Response("Webhook processed", { status: 200 });
    }

    if (request.method === "POST" && new URL(request.url).pathname === "/v1/ingest") {
      if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
        return jsonError(500, "Supabase config is missing.");
      }

      const tenantId = await authenticateTenant(request, env);
      if (tenantId === "CONFIG_ERROR") {
        return jsonError(500, "Tenant token map is not valid JSON.");
      }
      if (!tenantId) {
        return jsonError(401, "Missing or invalid AgentWatch bearer token.");
      }

      if (!checkRateLimit(tenantId)) {
        return jsonError(429, "Rate limit exceeded. Try again later.");
      }

      const contentLength = parseInt(request.headers.get("content-length") || "0", 10);
      if (contentLength > MAX_INGEST_PAYLOAD_BYTES) {
        return jsonError(413, "Payload too large. Maximum size is 1MB.");
      }

      let rawBody: string;
      try {
        rawBody = await request.text();
      } catch {
        return jsonError(400, "Failed to read request body.");
      }

      if (rawBody.length > MAX_INGEST_PAYLOAD_BYTES) {
        return jsonError(413, "Payload too large. Maximum size is 1MB.");
      }

      let payload: Record<string, unknown>;
      try {
        payload = JSON.parse(rawBody) as Record<string, unknown>;
      } catch {
        return jsonError(400, "Invalid JSON payload.");
      }

      let sessionId = typeof payload.session_id === "string" ? payload.session_id.slice(0, 100) : null;
      let iterationIndex = typeof payload.iteration_index === "number" && Number.isFinite(payload.iteration_index) ? payload.iteration_index : null;
      let cumulativeTokens: number | null = null;
      let promptTokens = typeof payload.prompt_tokens === "number" && Number.isFinite(payload.prompt_tokens) && payload.prompt_tokens >= 0 ? Math.floor(payload.prompt_tokens) : 0;
      let completionTokens = typeof payload.completion_tokens === "number" && Number.isFinite(payload.completion_tokens) && payload.completion_tokens >= 0 ? Math.floor(payload.completion_tokens) : 0;

      if (sessionId) {
        const sessionKey = `t:${tenantId}:s:${sessionId}:tokens`;
        const currentTotal = parseInt(await env.KV.get(sessionKey) || "0", 10);
        cumulativeTokens = currentTotal + promptTokens + completionTokens;
        await env.KV.put(sessionKey, cumulativeTokens.toString(), { expirationTtl: 86400 });

        const historyKey = `t:${tenantId}:s:${sessionId}:history`;
        const historyStr = await env.KV.get(historyKey);
        let recentIterations: number[] = historyStr ? JSON.parse(historyStr) : [];
        recentIterations.push(promptTokens);
        if (recentIterations.length > 5) {
          recentIterations = recentIterations.slice(-5);
        }
        await env.KV.put(historyKey, JSON.stringify(recentIterations), { expirationTtl: 86400 });

        if (recentIterations.length >= 4) {
          const growthRatios = recentIterations
            .slice(1)
            .map((tokens, i) => {
              const prev = recentIterations[i];
              return prev > 0 ? tokens / prev : 0;
            });

          const quadraticSignature = growthRatios
            .slice(-3)
            .every(ratio => ratio > 1.4);

          if (quadraticSignature && env.SLACK_WEBHOOK_URL) {
            const alertKey = `t:${tenantId}:s:${sessionId}:alerted`;
            if (!(await env.KV.get(alertKey))) {
              await env.KV.put(alertKey, "1", { expirationTtl: 86400 });

              const slackPayload = JSON.stringify({
                text: `🚨 *Runaway Agent Detected* 🚨\nSession \`${sessionId}\` showed quadratic growth signature.\nRecent prompt tokens: ${JSON.stringify(recentIterations)}`
              });

              ctx.waitUntil(
                fetch(env.SLACK_WEBHOOK_URL, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: slackPayload
                }).catch(() => {})
              );
            }
          }
        }
      }

      try {
        const rawRisks = Array.isArray(payload.identified_risks) ? payload.identified_risks : [];
        const sanitizedRisks: string[] = Array.from(new Set(
          rawRisks.filter((tag: unknown): tag is string => typeof tag === "string" && VALID_RISK_TAGS.has(tag))
        ));

        const providerStr = typeof payload.provider === "string" && ALLOWED_PROVIDERS.has(payload.provider) ? payload.provider : "openai";

        const sanitizedRecord: LogRecord = {
          tenant_id: tenantId,
          provider: providerStr as Provider,
          upstream_path: typeof payload.upstream_path === "string" ? payload.upstream_path.slice(0, 255) : "/v1/chat/completions",
          model: typeof payload.model === "string" && payload.model.length > 0 ? payload.model.slice(0, 255) : "unknown",
          request_started_at: new Date().toISOString(),
          response_status: 200,
          is_stream: false,
          prompt_tokens: promptTokens,
          completion_tokens: completionTokens,
          upstream_ttfb_ms: typeof payload.latency_ms === "number" && Number.isFinite(payload.latency_ms) ? payload.latency_ms : 0,
          total_latency_ms: typeof payload.latency_ms === "number" && Number.isFinite(payload.latency_ms) ? payload.latency_ms : 0,
          upstream_request_id: null,
          identified_risks: sanitizedRisks,
          project: typeof payload.project === "string" ? payload.project.slice(0, 100) : null,
          team: typeof payload.team === "string" ? payload.team.slice(0, 100) : null,
          session_id: sessionId,
          iteration_index: iterationIndex,
          cumulative_tokens_in_session: cumulativeTokens,
          error: null
        };

        ctx.waitUntil(writeSupabaseLog(env, sanitizedRecord));

        return new Response("Success", { status: 200, headers: { "content-type": "text/plain" } });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unknown error";
        return new Response(JSON.stringify({ error: message }), { status: 500, headers: { "content-type": "application/json" } });
      }
    }

    const route = matchRoute(request.url, env);
    if (!route) {
      return jsonError(404, "No AgentWatch proxy route matched this request.");
    }

    const tenantId = await authenticateTenant(request, env);
    if (tenantId === "CONFIG_ERROR") {
      return jsonError(500, "Tenant token map is not valid JSON.");
    }

    if (!tenantId) {
      return jsonError(401, "Missing or invalid AgentWatch bearer token.");
    }

    if (!checkRateLimit(tenantId)) {
      return jsonError(429, "Rate limit exceeded. Try again later.");
    }

    const configError = validateRuntimeConfig(route.provider, env);
    if (configError) {
      return jsonError(500, configError);
    }

    const requestStartedAt = new Date();
    const startMs = Date.now();
    const requestForLogging = request.clone();
    const capturedPayload = capturePayload(requestForLogging);

    let upstreamResponse: Response;
    let upstreamTtfbMs: number;
    let failoverUsed = false;
    let failoverReason: string | null = null;
    const requestForFailover = request.clone();

    try {
      upstreamResponse = await fetch(buildUpstreamRequest(request, route, env));
      upstreamTtfbMs = Date.now() - startMs;

      if (shouldFailover(upstreamResponse.status)) {
        const fallbackRoute = getFallbackRoute(requestForFailover, route, env);
        if (fallbackRoute) {
          failoverReason = `Primary returned ${upstreamResponse.status}`;
          const fallbackModel = requestForFailover.headers.get("x-agentwatch-fallback-model");
          const req = await prepareFallbackRequest(requestForFailover.clone(), fallbackRoute, env, fallbackModel, route.provider);
          upstreamResponse = await fetch(req);
          upstreamTtfbMs = Date.now() - startMs;
          failoverUsed = true;

          ctx.waitUntil(logFailoverEvent(env, tenantId, route.provider, fallbackRoute.provider, failoverReason, requestStartedAt));

          if (env.SLACK_WEBHOOK_URL) {
            ctx.waitUntil(
              fetch(env.SLACK_WEBHOOK_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  text: `⚠️ *Provider Failover*\nPrimary \`${route.provider}\` returned ${failoverReason}.\nRouted to \`${fallbackRoute.provider}\`.`
                })
              }).catch(() => {})
            );
          }
        }
      }
    } catch (error) {
      const totalLatencyMs = Date.now() - startMs;

      const fallbackRoute = getFallbackRoute(requestForFailover, route, env);
      if (fallbackRoute) {
        try {
          failoverReason = `Primary error: ${error instanceof Error ? error.message : String(error)}`;
          const fallbackModel = requestForFailover.headers.get("x-agentwatch-fallback-model");
          const req = await prepareFallbackRequest(requestForFailover.clone(), fallbackRoute, env, fallbackModel, route.provider);
          upstreamResponse = await fetch(req);
          upstreamTtfbMs = Date.now() - startMs;
          failoverUsed = true;

          ctx.waitUntil(logFailoverEvent(env, tenantId, route.provider, fallbackRoute.provider, failoverReason, requestStartedAt));

          if (env.SLACK_WEBHOOK_URL) {
            ctx.waitUntil(
              fetch(env.SLACK_WEBHOOK_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  text: `⚠️ *Provider Failover*\nPrimary \`${route.provider}\` failed: ${failoverReason}.\nRouted to \`${fallbackRoute.provider}\`.`
                })
              }).catch(() => {})
            );
          }
        } catch (fallbackError) {
          ctx.waitUntil(
            logFailedExchange({
              capturedPayload,
              env,
              error: `Primary: ${error instanceof Error ? error.message : String(error)}; Fallback: ${fallbackError instanceof Error ? fallbackError.message : String(fallbackError)}`,
              requestStartedAt,
              route,
              tenantId,
              totalLatencyMs: Date.now() - startMs,
            }),
          );
          return jsonError(502, "Both primary and fallback providers failed.");
        }
      } else {
        ctx.waitUntil(
          logFailedExchange({
            capturedPayload,
            env,
            error: error instanceof Error ? error.message : String(error),
            requestStartedAt,
            route,
            tenantId,
            totalLatencyMs,
          }),
        );
        return jsonError(502, "Upstream LLM provider request failed.");
      }
    }

    const responseForLogging = upstreamResponse.clone();

    ctx.waitUntil(
      logCompletedExchange({
        capturedPayload,
        env,
        requestStartedAt,
        response: responseForLogging,
        route,
        tenantId,
        upstreamTtfbMs,
        startMs,
      }),
    );

    if (failoverUsed) {
      const failoverHeaders = new Headers(upstreamResponse.headers);
      failoverHeaders.set("x-agentwatch-failover", "true");
      failoverHeaders.set("x-agentwatch-failover-reason", failoverReason || "unknown");
      return new Response(upstreamResponse.body, {
        status: upstreamResponse.status,
        statusText: upstreamResponse.statusText,
        headers: failoverHeaders,
      });
    }

    return upstreamResponse;
  },

  async queue(batch: MessageBatch<any>, env: Env): Promise<void> {
    for (const msg of batch.messages) {
      try {
        await writeSupabaseLogDirect(env, msg.body);
        msg.ack();
      } catch (err) {
        console.error("AgentWatch Queue sync error", err);
        msg.retry();
      }
    }
  }
};

export default worker;

function matchRoute(rawUrl: string, env: Env): RouteMatch | null {
  const url = new URL(rawUrl);
  const prefix = "/v1/proxy/";

  if (!url.pathname.startsWith(prefix)) {
    return null;
  }

  const rest = url.pathname.slice(prefix.length);
  const [providerSegment, ...pathParts] = rest.split("/").filter(Boolean);

  const allowedProviders: ReadonlySet<string> = new Set(["openai", "anthropic", "groq", "xai", "gemini"]);
  if (!allowedProviders.has(providerSegment) || pathParts.length === 0) {
    return null;
  }

  const provider = providerSegment as Provider;
  const upstreamPath = `/v1/${pathParts.join("/")}`;
  let baseUrl = OPENAI_DEFAULT_BASE_URL;
  if (provider === "anthropic") baseUrl = env.ANTHROPIC_BASE_URL || ANTHROPIC_DEFAULT_BASE_URL;
  else if (provider === "groq") baseUrl = GROQ_DEFAULT_BASE_URL;
  else if (provider === "xai") baseUrl = XAI_DEFAULT_BASE_URL;
  else if (provider === "gemini") baseUrl = GEMINI_DEFAULT_BASE_URL;
  else if (provider === "openai") baseUrl = env.OPENAI_BASE_URL || OPENAI_DEFAULT_BASE_URL;

  const upstreamUrl = new URL(`${baseUrl.replace(/\/+$/, "")}${upstreamPath}`);
  upstreamUrl.search = url.search;

  return {
    provider,
    upstreamPath,
    upstreamUrl: upstreamUrl.toString(),
  };
}

async function authenticateTenant(request: Request, env: Env): Promise<string | null | "CONFIG_ERROR"> {
  const token = parseBearerToken(request.headers.get("authorization"));
  if (!token) {
    return null;
  }

  const kvResult = await env.KV.get(`tenant:token:${token}`);
  if (kvResult) {
    try {
      const record = JSON.parse(kvResult) as { tenantId: string };
      if (typeof record.tenantId === "string" && record.tenantId.length > 0) {
        return record.tenantId;
      }
    } catch {
      // Fall through to static map
    }
  }

  const tenantTokens = getTenantTokens(env);
  if (!tenantTokens) {
    return kvResult ? null : "CONFIG_ERROR";
  }

  return constantTimeLookup(token, tenantTokens);
}

function constantTimeLookup(token: string, tokens: Map<string, string>): string | null {
  const encoder = new TextEncoder();
  const tokenBytes = encoder.encode(token);
  let matched: string | null = null;

  for (const [storedToken, tenantId] of tokens) {
    const storedBytes = encoder.encode(storedToken);
    if (tokenBytes.byteLength === storedBytes.byteLength) {
      try {
        if ((crypto.subtle as unknown as { timingSafeEqual(a: BufferSource, b: BufferSource): boolean }).timingSafeEqual(tokenBytes, storedBytes)) {
          matched = tenantId;
        }
      } catch {
        // timingSafeEqual throws if lengths differ (shouldn't happen here)
      }
    }
  }

  return matched;
}

function parseBearerToken(header: string | null): string | null {
  if (!header) {
    return null;
  }

  const [scheme, token] = header.trim().split(/\s+/, 2);
  if (scheme?.toLowerCase() !== "bearer" || !token) {
    return null;
  }

  return token;
}

function getTenantTokens(env: Env): Map<string, string> | null {
  if (tenantCache?.raw === env.TENANT_TOKEN_MAP) {
    return tenantCache.tokens;
  }

  const parsed = safeJsonParse(env.TENANT_TOKEN_MAP);
  if (!isRecord(parsed)) {
    return null;
  }

  const tokens = new Map<string, string>();

  for (const [token, tenantId] of Object.entries(parsed)) {
    if (typeof token === "string" && token.length > 0 && typeof tenantId === "string" && tenantId.length > 0) {
      tokens.set(token, tenantId);
    }
  }

  tenantCache = { raw: env.TENANT_TOKEN_MAP, tokens };
  return tokens;
}

function validateRuntimeConfig(provider: Provider, env: Env): string | null {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return "Supabase logging is not configured.";
  }

  if (provider === "openai" && !env.OPENAI_API_KEY) return "OpenAI upstream API key is not configured.";
  if (provider === "anthropic" && !env.ANTHROPIC_API_KEY) return "Anthropic upstream API key is not configured.";
  if (provider === "groq" && !env.GROQ_API_KEY) return "Groq upstream API key is not configured.";
  if (provider === "xai" && !env.XAI_API_KEY) return "xAI upstream API key is not configured.";
  if (provider === "gemini" && !env.GEMINI_API_KEY) return "Gemini upstream API key is not configured.";

  return null;
}

function buildUpstreamRequest(request: Request, route: RouteMatch, env: Env): Request {
  const headers = new Headers(request.headers);

  headers.delete("authorization");
  headers.delete("host");
  headers.delete("content-length");
  headers.delete("cf-connecting-ip");
  headers.delete("cf-ipcountry");
  headers.delete("cf-ray");
  headers.delete("x-forwarded-for");
  headers.delete("x-forwarded-proto");

  if (route.provider === "openai") {
    headers.set("authorization", `Bearer ${env.OPENAI_API_KEY}`);
  } else if (route.provider === "groq") {
    headers.set("authorization", `Bearer ${env.GROQ_API_KEY}`);
  } else if (route.provider === "xai") {
    headers.set("authorization", `Bearer ${env.XAI_API_KEY}`);
  } else if (route.provider === "gemini") {
    headers.set("authorization", `Bearer ${env.GEMINI_API_KEY}`);
  } else {
    headers.set("x-api-key", env.ANTHROPIC_API_KEY || "");
    if (!headers.has("anthropic-version")) {
      headers.set("anthropic-version", env.ANTHROPIC_VERSION || DEFAULT_ANTHROPIC_VERSION);
    }
  }

  return new Request(route.upstreamUrl, {
    body: request.method === "GET" || request.method === "HEAD" ? undefined : request.body,
    headers,
    method: request.method,
    redirect: "manual",
  });
}

function translateOpenAIToAnthropic(payload: Record<string, any>, model: string): any {
  const messages = payload.messages || [];
  let system = undefined;
  const anthropicMessages = [];

  for (const msg of messages) {
    if (msg.role === "system") {
      system = system ? `${system}\n${msg.content}` : msg.content;
    } else {
      anthropicMessages.push({
        role: msg.role === "assistant" ? "assistant" : "user",
        content: msg.content
      });
    }
  }

  return {
    model: model,
    system: system,
    messages: anthropicMessages,
    max_tokens: payload.max_tokens || payload.max_completion_tokens || 4096,
    temperature: payload.temperature,
    top_p: payload.top_p,
    stream: payload.stream,
  };
}

function translateAnthropicToOpenAI(payload: Record<string, any>, model: string): any {
  const messages = [];
  if (payload.system) {
    messages.push({ role: "system", content: payload.system });
  }
  for (const msg of (payload.messages || [])) {
    messages.push({
      role: msg.role === "assistant" ? "assistant" : "user",
      content: msg.content
    });
  }

  return {
    model: model,
    messages: messages,
    max_tokens: payload.max_tokens,
    temperature: payload.temperature,
    top_p: payload.top_p,
    stream: payload.stream,
  };
}

async function prepareFallbackRequest(
  originalRequest: any,
  fallbackRoute: RouteMatch,
  env: Env,
  fallbackModel: string | null,
  primaryProvider: Provider
): Promise<Request> {
  let text = "";
  try {
    text = await originalRequest.text();
  } catch {
    return buildUpstreamRequest(originalRequest, fallbackRoute, env);
  }

  if (!text) {
    return buildUpstreamRequest(originalRequest, fallbackRoute, env);
  }

  let payload: Record<string, any>;
  try {
    payload = JSON.parse(text) as Record<string, any>;
  } catch {
    return buildUpstreamRequest(originalRequest, fallbackRoute, env);
  }

  const modelToUse = fallbackModel || payload.model;

  if (primaryProvider === "openai" && fallbackRoute.provider === "anthropic") {
    payload = translateOpenAIToAnthropic(payload, modelToUse);
  } else if (primaryProvider === "anthropic" && fallbackRoute.provider === "openai") {
    payload = translateAnthropicToOpenAI(payload, modelToUse);
  } else {
    payload.model = modelToUse;
  }

  const newBody = JSON.stringify(payload);
  const newRequest = new Request(originalRequest.url, {
    method: originalRequest.method,
    headers: originalRequest.headers,
    body: newBody,
  });

  return buildUpstreamRequest(newRequest, fallbackRoute, env);
}

async function capturePayload(request: { text(): Promise<string> }): Promise<CapturedPayload> {
  let rawText: string;

  try {
    rawText = await request.text();
  } catch (error) {
    return {
      json: null,
      rawText: "",
      parseError: error instanceof Error ? error.message : String(error),
    };
  }

  if (!rawText) {
    return { json: null, rawText };
  }

  try {
    return { json: JSON.parse(rawText) as unknown, rawText };
  } catch (error) {
    return {
      json: null,
      rawText,
      parseError: error instanceof Error ? error.message : String(error),
    };
  }
}

async function logCompletedExchange(params: {
  capturedPayload: Promise<CapturedPayload>;
  env: Env;
  requestStartedAt: Date;
  response: Response;
  route: RouteMatch;
  tenantId: string;
  upstreamTtfbMs: number;
  startMs: number;
}): Promise<void> {
  const [payload, capturedResponse] = await Promise.all([
    params.capturedPayload,
    captureResponse(params.response, params.route.provider),
  ]);

  const model = extractModel(payload.json) || capturedResponse.model || null;
  const identifiedRisks = analyzePayload(payload.rawText);
  const promptTokens =
    capturedResponse.usage.promptTokens ?? estimatePromptTokens(payload, params.route.provider, model);
  const completionTokens =
    capturedResponse.usage.completionTokens ?? estimateTextTokens(capturedResponse.completionText, model);
  const totalLatencyMs = Date.now() - params.startMs;

  await writeSupabaseLog(params.env, {
    completion_tokens: completionTokens,
    error: payload.parseError || capturedResponse.error || null,
    is_stream: capturedResponse.isStream,
    model,
    prompt_tokens: promptTokens,
    provider: params.route.provider,
    request_started_at: params.requestStartedAt.toISOString(),
    response_status: params.response.status,
    tenant_id: params.tenantId,
    total_latency_ms: totalLatencyMs,
    upstream_path: params.route.upstreamPath,
    upstream_request_id: getProviderRequestId(params.response),
    upstream_ttfb_ms: params.upstreamTtfbMs,
    identified_risks: identifiedRisks,
    project: null,
    team: null,
    session_id: null,
    iteration_index: null,
    cumulative_tokens_in_session: null,
  });
}

async function logFailedExchange(params: {
  capturedPayload: Promise<CapturedPayload>;
  env: Env;
  error: string;
  requestStartedAt: Date;
  route: RouteMatch;
  tenantId: string;
  totalLatencyMs: number;
}): Promise<void> {
  const payload = await params.capturedPayload;
  const model = extractModel(payload.json);
  const identifiedRisks = analyzePayload(payload.rawText);

  await writeSupabaseLog(params.env, {
    completion_tokens: 0,
    error: params.error,
    is_stream: isStreamRequest(payload.json),
    model,
    prompt_tokens: estimatePromptTokens(payload, params.route.provider, model),
    provider: params.route.provider,
    request_started_at: params.requestStartedAt.toISOString(),
    response_status: null,
    tenant_id: params.tenantId,
    total_latency_ms: params.totalLatencyMs,
    upstream_path: params.route.upstreamPath,
    upstream_request_id: null,
    upstream_ttfb_ms: null,
    identified_risks: identifiedRisks,
    project: null,
    team: null,
    session_id: null,
    iteration_index: null,
    cumulative_tokens_in_session: null,
  });
}

async function captureResponse(response: Response, provider: Provider): Promise<CapturedResponse> {
  const contentType = response.headers.get("content-type") || "";
  const isStream = contentType.includes("text/event-stream");

  if (!response.body) {
    return { completionText: "", usage: {}, isStream };
  }

  try {
    const bodyText = await response.text();
    return isStream
      ? captureStreamingResponse(bodyText, provider)
      : captureJsonResponse(bodyText, provider);
  } catch (error) {
    return {
      completionText: "",
      error: error instanceof Error ? error.message : String(error),
      isStream,
      usage: {},
    };
  }
}

function captureJsonResponse(bodyText: string, provider: Provider): CapturedResponse {
  const parsed = safeJsonParse(bodyText);
  if (!isRecord(parsed)) {
    return { completionText: bodyText, usage: {}, isStream: false };
  }

  return {
    completionText: provider === "openai" ? extractOpenAICompletionText(parsed) : extractAnthropicCompletionText(parsed),
    isStream: false,
    model: typeof parsed.model === "string" ? parsed.model : undefined,
    usage: normalizeProviderUsage(provider, parsed.usage),
  };
}

function captureStreamingResponse(bodyText: string, provider: Provider): CapturedResponse {
  let completionText = "";
  let model: string | undefined;
  const usage: Usage = {};

  for (const line of bodyText.split(/\r?\n/)) {
    if (!line.startsWith("data:")) {
      continue;
    }

    const data = line.slice("data:".length).trim();
    if (!data || data === "[DONE]") {
      continue;
    }

    const parsed = safeJsonParse(data);
    if (!isRecord(parsed)) {
      continue;
    }

    if (typeof parsed.model === "string") {
      model = parsed.model;
    }

    mergeUsage(usage, normalizeProviderUsage(provider, parsed.usage));
    completionText += provider === "openai" ? extractOpenAIStreamDelta(parsed) : extractAnthropicStreamDelta(parsed);
  }

  return { completionText, isStream: true, model, usage };
}

function normalizeProviderUsage(provider: Provider, usage: unknown): Usage {
  if (!isRecord(usage)) {
    return {};
  }

  if (provider === "openai") {
    return {
      completionTokens: numberOrUndefined(usage.completion_tokens),
      promptTokens: numberOrUndefined(usage.prompt_tokens),
    };
  }

  return {
    completionTokens: numberOrUndefined(usage.output_tokens),
    promptTokens: numberOrUndefined(usage.input_tokens),
  };
}

function mergeUsage(target: Usage, next: Usage): void {
  if (typeof next.promptTokens === "number") {
    target.promptTokens = next.promptTokens;
  }

  if (typeof next.completionTokens === "number") {
    target.completionTokens = next.completionTokens;
  }
}

function extractModel(payload: unknown): string | null {
  return isRecord(payload) && typeof payload.model === "string" ? payload.model : null;
}

function isStreamRequest(payload: unknown): boolean {
  return isRecord(payload) && payload.stream === true;
}

function estimatePromptTokens(payload: CapturedPayload, provider: Provider, model: string | null): number {
  if (isRecord(payload.json)) {
    if (Array.isArray(payload.json.messages)) {
      return estimateMessagesTokens(payload.json.messages, model);
    }

    if (provider === "openai" && typeof payload.json.input === "string") {
      return estimateTextTokens(payload.json.input, model);
    }

    if (provider === "anthropic") {
      return estimateAnthropicPayloadTokens(payload.json, model);
    }
  }

  return estimateTextTokens(payload.rawText, model);
}

function estimateMessagesTokens(messages: unknown[], model: string | null): number {
  const perMessageOverhead = 3;
  const replyPrimerOverhead = 3;
  let tokens = replyPrimerOverhead;

  for (const message of messages) {
    tokens += perMessageOverhead;

    if (!isRecord(message)) {
      tokens += estimateTextTokens(String(message), model);
      continue;
    }

    if (typeof message.role === "string") {
      tokens += estimateTextTokens(message.role, model);
    }

    if (typeof message.name === "string") {
      tokens += estimateTextTokens(message.name, model);
    }

    tokens += estimateUnknownContentTokens(message.content, model);
    tokens += estimateUnknownContentTokens(message.tool_calls, model);
    tokens += estimateUnknownContentTokens(message.function_call, model);
  }

  return tokens;
}

function estimateAnthropicPayloadTokens(payload: Record<string, unknown>, model: string | null): number {
  let tokens = 0;

  if (typeof payload.system === "string") {
    tokens += estimateTextTokens(payload.system, model);
  } else {
    tokens += estimateUnknownContentTokens(payload.system, model);
  }

  if (Array.isArray(payload.messages)) {
    tokens += estimateMessagesTokens(payload.messages, model);
  }

  return tokens;
}

function estimateUnknownContentTokens(value: unknown, model: string | null): number {
  if (value === null || value === undefined) {
    return 0;
  }

  if (typeof value === "string") {
    return estimateTextTokens(value, model);
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return estimateTextTokens(String(value), model);
  }

  if (Array.isArray(value)) {
    return value.reduce<number>((sum, item) => sum + estimateUnknownContentTokens(item, model), 0);
  }

  if (isRecord(value)) {
    return Object.values(value).reduce<number>((sum, item) => sum + estimateUnknownContentTokens(item, model), 0);
  }

  return 0;
}

function estimateTextTokens(text: string, model: string | null): number {
  if (!text) {
    return 0;
  }

  return encoderFor(model).encode(text).length;
}

function encoderFor(model: string | null): Tiktoken {
  const key = encodingNameFor(model);
  const cached = encoderCache.get(key);
  if (cached) {
    return cached;
  }

  const encoder = new Tiktoken(key === "cl100k_base" ? cl100kBase : o200kBase);
  encoderCache.set(key, encoder);
  return encoder;
}

function encodingNameFor(model: string | null): "o200k_base" | "cl100k_base" {
  const normalized = (model || "").toLowerCase();

  if (
    normalized.includes("gpt-3.5") ||
    normalized.includes("gpt-4-") ||
    normalized.includes("gpt-4.") ||
    normalized.includes("text-embedding-3") ||
    normalized.includes("claude")
  ) {
    return "cl100k_base";
  }

  return "o200k_base";
}

function extractOpenAICompletionText(response: Record<string, unknown>): string {
  if (typeof response.output_text === "string") {
    return response.output_text;
  }

  const choices = Array.isArray(response.choices) ? response.choices : [];
  let text = "";

  for (const choice of choices) {
    if (!isRecord(choice)) {
      continue;
    }

    if (typeof choice.text === "string") {
      text += choice.text;
    }

    if (isRecord(choice.message)) {
      text += extractContentText(choice.message.content);
    }
  }

  if (Array.isArray(response.output)) {
    for (const outputItem of response.output) {
      if (!isRecord(outputItem) || !Array.isArray(outputItem.content)) {
        continue;
      }

      for (const contentItem of outputItem.content) {
        if (isRecord(contentItem) && typeof contentItem.text === "string") {
          text += contentItem.text;
        }
      }
    }
  }

  return text;
}

function extractAnthropicCompletionText(response: Record<string, unknown>): string {
  return extractContentText(response.content);
}

function extractOpenAIStreamDelta(event: Record<string, unknown>): string {
  const choices = Array.isArray(event.choices) ? event.choices : [];
  let text = "";

  for (const choice of choices) {
    if (!isRecord(choice) || !isRecord(choice.delta)) {
      continue;
    }

    text += extractContentText(choice.delta.content);
    text += typeof choice.delta.reasoning_content === "string" ? choice.delta.reasoning_content : "";
  }

  if (isRecord(event.response)) {
    text += extractOpenAICompletionText(event.response);
  }

  return text;
}

function extractAnthropicStreamDelta(event: Record<string, unknown>): string {
  if (event.type === "content_block_delta" && isRecord(event.delta)) {
    return typeof event.delta.text === "string" ? event.delta.text : "";
  }

  return "";
}

function extractContentText(content: unknown): string {
  if (typeof content === "string") {
    return content;
  }

  if (!Array.isArray(content)) {
    return "";
  }

  let text = "";
  for (const item of content) {
    if (!isRecord(item)) {
      continue;
    }

    if (typeof item.text === "string") {
      text += item.text;
    }

    if (typeof item.input === "string") {
      text += item.input;
    }
  }

  return text;
}

async function upsertTeamBudget(env: Env, tenantId: string, team: string, monthlyBudgetUsd: number, alertThresholdPct: number, hardStop: boolean): Promise<boolean> {
  const url = `${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/team_budgets`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        prefer: "resolution=merge-duplicates",
      },
      body: JSON.stringify({
        tenant_id: tenantId,
        team,
        monthly_budget_usd: monthlyBudgetUsd,
        alert_threshold_pct: alertThresholdPct,
        hard_stop: hardStop,
        updated_at: new Date().toISOString(),
      }),
      signal: controller.signal,
    });
    return response.ok;
  } catch (error) {
    console.error("AgentWatch upsertTeamBudget error", error);
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

async function callRpc(env: Env, functionName: string, tenantId: string, ...args: (string | number)[]): Promise<unknown> {
  const url = `${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/rpc/${functionName}`;
  const params: Record<string, string> = { tenant_id_param: tenantId };
  if (args.length > 0) {
    if (typeof args[0] === "number") params.days_back = String(args[0]);
    if (typeof args[0] === "string") params.team_param = args[0];
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      },
      body: JSON.stringify(params),
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error(`AgentWatch RPC ${functionName} failed`, response.status);
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error(`AgentWatch RPC ${functionName} error`, error);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function writeSupabaseLog(env: Env, record: LogRecord): Promise<void> {
  if (env.TELEMETRY_QUEUE) {
    try {
      await env.TELEMETRY_QUEUE.send(record);
      return;
    } catch (error) {
      console.error("AgentWatch queue dispatch failed, falling back to direct insert", error);
    }
  }
  await writeSupabaseLogDirect(env, record);
}

async function writeSupabaseLogDirect(env: Env, record: LogRecord): Promise<void> {
  const configuredTimeoutMs = Number(env.LOG_WRITE_TIMEOUT_MS || DEFAULT_LOG_WRITE_TIMEOUT_MS);
  const timeoutMs = Number.isFinite(configuredTimeoutMs) ? configuredTimeoutMs : DEFAULT_LOG_WRITE_TIMEOUT_MS;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/llm_request_logs`, {
      body: JSON.stringify(record),
      headers: {
        "content-type": "application/json",
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        prefer: "return=minimal",
      },
      method: "POST",
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error("AgentWatch Supabase log insert failed", response.status, await response.text());
      throw new Error(`Supabase insert failed: ${response.status}`);
    }
  } catch (error) {
    console.error("AgentWatch Supabase log insert error", error);
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function getProviderRequestId(response: Response): string | null {
  return response.headers.get("x-request-id") || response.headers.get("request-id");
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

function numberOrUndefined(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function jsonError(status: number, message: string): Response {
  return new Response(
    JSON.stringify({
      error: {
        message,
        type: "agentwatch_proxy_error",
      },
    }),
    {
      headers: { "content-type": "application/json" },
      status,
    },
  );
}

function checkRateLimit(tenantId: string): boolean {
  const now = Date.now();
  const entry = rateLimitCounters.get(tenantId);

  if (!entry || now >= entry.resetAt) {
    rateLimitCounters.set(tenantId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }

  entry.count += 1;
  return entry.count <= RATE_LIMIT_MAX_REQUESTS;
}

function shouldFailover(status: number): boolean {
  return status === 403 || status === 429 || status >= 500;
}

function getFallbackRoute(request: any, route: RouteMatch, env: Env): RouteMatch | null {
  const headerFallback = request.headers.get("x-agentwatch-fallback-provider");
  let fallbackProvider: Provider | null = null;
  const allowedProviders: ReadonlySet<string> = new Set(["openai", "anthropic", "groq", "xai", "gemini"]);
  
  if (headerFallback && allowedProviders.has(headerFallback)) {
    fallbackProvider = headerFallback as Provider;
  } else {
    const fallbackMap: Record<Provider, Provider> = {
      openai: "anthropic",
      anthropic: "openai",
      groq: "openai",
      xai: "openai",
      gemini: "openai",
    };
    fallbackProvider = fallbackMap[route.provider];
  }

  if (!fallbackProvider) return null;

  // FALLBACK_ keys serve as a feature toggle: if set, failover is enabled.
  // buildUpstreamRequest uses the primary provider's key, so failover only
  // avoids rate limits when routing to a DIFFERENT provider (e.g. Anthropic -> OpenAI).
  // Same-provider failover (e.g. OpenAI primary -> OpenAI fallback) uses the same key.

  const fallbackKeyMap: Record<Provider, string | undefined> = {
    openai: env.FALLBACK_OPENAI_API_KEY,
    anthropic: env.FALLBACK_ANTHROPIC_API_KEY || env.FALLBACK_OPENAI_API_KEY,
    groq: env.FALLBACK_GROQ_API_KEY || env.FALLBACK_OPENAI_API_KEY,
    xai: env.FALLBACK_XAI_API_KEY || env.FALLBACK_OPENAI_API_KEY,
    gemini: env.FALLBACK_GEMINI_API_KEY || env.FALLBACK_OPENAI_API_KEY,
  };

  if (!fallbackKeyMap[fallbackProvider]) return null;

  let baseUrl = OPENAI_DEFAULT_BASE_URL;
  if (fallbackProvider === "anthropic") baseUrl = env.ANTHROPIC_BASE_URL || ANTHROPIC_DEFAULT_BASE_URL;
  else if (fallbackProvider === "groq") baseUrl = GROQ_DEFAULT_BASE_URL;
  else if (fallbackProvider === "xai") baseUrl = XAI_DEFAULT_BASE_URL;
  else if (fallbackProvider === "gemini") baseUrl = GEMINI_DEFAULT_BASE_URL;
  else if (fallbackProvider === "openai") baseUrl = env.OPENAI_BASE_URL || OPENAI_DEFAULT_BASE_URL;

  const upstreamUrl = new URL(`${baseUrl.replace(/\/+$/, "")}${route.upstreamPath}`);

  return {
    provider: fallbackProvider,
    upstreamPath: route.upstreamPath,
    upstreamUrl: upstreamUrl.toString(),
  };
}

async function logFailoverEvent(
  env: Env,
  tenantId: string,
  primaryProvider: Provider,
  fallbackProvider: Provider,
  reason: string,
  requestStartedAt: Date,
): Promise<void> {
  await writeSupabaseLog(env, {
    tenant_id: tenantId,
    provider: fallbackProvider,
    upstream_path: "/v1/failover",
    model: null,
    request_started_at: requestStartedAt.toISOString(),
    response_status: 200,
    is_stream: false,
    prompt_tokens: 0,
    completion_tokens: 0,
    upstream_ttfb_ms: null,
    total_latency_ms: 0,
    upstream_request_id: null,
    identified_risks: [],
    project: null,
    team: null,
    session_id: null,
    iteration_index: null,
    cumulative_tokens_in_session: null,
    error: `failover:${primaryProvider}->${fallbackProvider}:${reason}`,
  });
}

function corsHeaders(env: Env): Record<string, string> {
  const origin = env.CORS_ALLOWED_ORIGIN;
  if (!origin) {
    return {};
  }
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
  };
}

interface StripeEvent {
  id: string;
  type: string;
  data: { object: Record<string, unknown> };
}

async function verifyStripeWebhook(
  body: string,
  signature: string,
  secret: string
): Promise<StripeEvent | null> {
  const parts = signature.split(",").reduce<Record<string, string>>((acc, part) => {
    const [key, val] = part.split("=");
    if (key && val) acc[key] = val;
    return acc;
  }, {});

  const timestamp = parts.t;
  const sig = parts.v1;

  if (!timestamp || !sig) return null;

  const tolerance = 300;
  const eventAge = Math.floor(Date.now() / 1000) - parseInt(timestamp, 10);
  if (eventAge > tolerance) return null;

  const signedPayload = `${timestamp}.${body}`;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signatureBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(signedPayload));
  const expectedSig = Array.from(new Uint8Array(signatureBuffer))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");

  if (!timingSafeEqualStrings(sig, expectedSig)) return null;

  try {
    return JSON.parse(body) as StripeEvent;
  } catch {
    return null;
  }
}

function timingSafeEqualStrings(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}
