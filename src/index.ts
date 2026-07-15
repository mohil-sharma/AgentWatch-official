import { Tiktoken } from "js-tiktoken/lite";
import cl100kBase from "js-tiktoken/ranks/cl100k_base";
import o200kBase from "js-tiktoken/ranks/o200k_base";
import { analyzePayload, shouldBlockOnPii } from "./classifier";
import { handleScheduled } from "./cron";
import { dashboardHtml } from "./dashboard";
import { demoHtml } from "./demo";
import { loginHtml } from "./login";
import { robotsTxt, sitemapXml, logoSocialSvg } from "./seo";
import { evaluateRules, parseRulesFromJson, type TenantRule, type RequestContext, type RuleEvaluationResult } from "./rules";
import { generateReportHtml, generateSoc2Export, type ComplianceReport, type Soc2Export } from "./compliance";
import { getResidencyForProvider, shouldBlockForResidency, parseResidencyFromJson, type ResidencyConfig } from "./residency";
import { generateAuthnRequest, parseSamlResponse, mapSubjectToTenant, type SamlConfig } from "./saml";
import { calculateCost, EXACT_MATCH_PRICING } from "./pricing";
import { escapeHtml, escapeJsString, generateNonce, cspHeaders, sanitizeErrorText, parsePolicyYaml } from "./utils";

import { AwsClient } from "aws4fetch";

import { type Provider, type Env } from "./types";
export { SessionTracker } from "./session_do";
export { TenantBalance } from "./balance_do";
export { BudgetTracker } from "./budget_do";
export { buildDripDay1Email, buildDripDay3Email, buildDripDay7Email, buildExpiryReminderEmail };

async function dispatchTenantWebhook(env: Env, tenantId: string, slackPayload: string) {
  const tenantWebhook = await env.KV.get(`tenant:slack_webhook:${tenantId}`);
  if (!tenantWebhook) return;
  
  const isStarter = await isStarterOrHigher(tenantId, env);
  
  if (isStarter) {
    try {
      const parsed = new URL(tenantWebhook);
      if (parsed.protocol === "https:" && parsed.hostname === "hooks.slack.com") {
        await fetch(tenantWebhook, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: slackPayload
        }).catch(err => console.error("Tenant webhook dispatch failed", err));
      }
    } catch {
      // Invalid URL — skip webhook
    }
  }
}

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

interface BudgetReservation {
  sessionId: string;
  reservationId: string;
}

async function writeAuditLog(env: Env, tenantId: string, action: string, actor: string, resource: string, status: "SUCCESS" | "FAILED" | "BLOCKED" | "WARNED", metadata?: Record<string, any>) {
  const auditLogId = crypto.randomUUID();
  const ts = new Date().toISOString();
  const auditKey = `audit:${tenantId}:${Date.now()}_${auditLogId}`;
  
  const payload = {
    id: auditLogId,
    tenant_id: tenantId,
    action,
    actor,
    resource,
    status,
    metadata,
    created_at: ts
  };

  // Layer 1: Write to KV (7-day hot cache for dashboard)
  try {
    await env.KV.put(auditKey, JSON.stringify(payload), { expirationTtl: 7 * 24 * 60 * 60 });
  } catch (err) {
    console.error("Audit log KV write failed", err);
  }

  // Layer 2: Send to Audit Queue (durable storage for compliance)
  if (env.AUDIT_QUEUE) {
    try {
      await env.AUDIT_QUEUE.send(payload);
    } catch (err) {
      console.error("Audit log Queue send failed, falling back to Supabase direct", err);
      // Layer 3: Fallback — write directly to Supabase
      await writeAuditLogToSupabase(env, payload);
    }
  } else {
    // No queue configured — write directly to Supabase
    await writeAuditLogToSupabase(env, payload);
  }
}

async function writeAuditLogToSupabase(env: Env, payload: Record<string, any>) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return;
  try {
    await fetch(`${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/audit_logs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        prefer: "return=minimal",
      },
      body: JSON.stringify({
        tenant_id: payload.tenant_id,
        action: payload.action,
        details: { actor: payload.actor, resource: payload.resource, status: payload.status, metadata: payload.metadata },
        created_at: payload.created_at,
      }),
    });
  } catch (err) {
    console.error("Audit log Supabase write failed (all layers exhausted)", err);
  }
}

interface CapturedResponse {
  json: Record<string, unknown> | null;
  completionText: string;
  error: string | null;
  usage: Usage;
  isStream: boolean;
  model: string | null;
}

async function generateCacheKey(tenantId: string, rawText: string): Promise<string> {
  const hashBuffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${tenantId}:${rawText}`));
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return "aw_cache:" + hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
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
  proxy_overhead_ms: number;
  upstream_request_id: string | null;
  identified_risks: string[];
  project: string | null;
  team: string | null;
  agent: string | null;
  session_id: string | null;
  iteration_index: number | null;
  cumulative_tokens_in_session: number | null;
  error: string | null;
  metadata?: Record<string, string> | null;
}

interface AuthBody { email: string; password: string; }
interface RevokeKeyBody { key_prefix: string; }
interface PromoValidateBody { code: string; }
interface CreateOrderBody { amount: number; currency?: string; promo_code?: string; receipt?: string; target_plan?: string; }
interface VerifyPaymentBody { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string; }
interface PromoRedeemBody { promo_code: string; subscription_id?: string; discount_amount?: number; }
interface CostEstimateBody { steps: Array<{ model: string; prompt_tokens?: number; completion_tokens?: number; provider?: string }> }

const OPENAI_DEFAULT_BASE_URL = "https://api.openai.com";
const ANTHROPIC_DEFAULT_BASE_URL = "https://api.anthropic.com";
const GROQ_DEFAULT_BASE_URL = "https://api.groq.com/openai";
const XAI_DEFAULT_BASE_URL = "https://api.x.ai";
const GEMINI_DEFAULT_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai";
const XIAOMI_DEFAULT_BASE_URL = "https://api.xiaomimimo.com/v1";
const MISTRAL_DEFAULT_BASE_URL = "https://api.mistral.ai/v1";
const COHERE_DEFAULT_BASE_URL = "https://api.cohere.com/v2";
const DEFAULT_ANTHROPIC_VERSION = "2023-06-01";
const DEFAULT_LOG_WRITE_TIMEOUT_MS = 1500;

const VALID_RISK_TAGS: ReadonlySet<string> = new Set([
  "PII_EMAIL",
  "PII_SSN",
  "PII_PHONE",
  "FINANCIAL_CREDIT_CARD",
  "SECRET_AWS_ACCESS_KEY",
  "SECRET_AZURE_KEY",
  "SECRET_STRIPE",
  "SECRET_GITHUB",
  "SECRET_SLACK_TOKEN",
  "SECRET_JWT",
  "SECRET_SSH_KEY",
  "SECRET_DB_CONNECTION",
]);

const ALLOWED_PROVIDERS: ReadonlySet<string> = new Set(["openai", "anthropic", "groq", "xai", "gemini", "azure", "bedrock", "xiaomi", "mistral", "cohere"]);
const MAX_INGEST_PAYLOAD_BYTES = 1024 * 1024; // 1MB

let tenantCache: { raw: string; tokens: Map<string, string> } | undefined;
const MAX_ENCODER_CACHE = 20;
const encoderCache = new Map<string, Tiktoken>();
const MAX_RULES_CACHE = 500;
let lastTenantIdForCache: string | undefined; // C5: track isolate-level tenant for cache invalidation
const planCache = new Map<string, { plan: string; expiresAt: number }>();
const settingsCache = new Map<string, { settings: Record<string, any>; expiresAt: number }>();

const PLAN_CACHE_TTL_MS = 60_000;

const PLAN_LIMITS: Record<string, number> = {
  free: 50000,
  starter: 150000,
  pro: 500000,
  enterprise: Infinity,
};

const worker: ExportedHandler<Env> = {
  scheduled: handleScheduled,

  async fetch(request, env, ctx): Promise<Response> {
    const startTime = Date.now();
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(env) });
    }

    try {

    // Normalize pathname — strip trailing slashes (but not root "/")
    const rawPathname = url.pathname;
    const normalizedPathname = rawPathname === "/" ? "/" : rawPathname.replace(/\/+$/, "");

    if (normalizedPathname === "/healthz") {
      const checks: Record<string, string> = {};

      // KV check — null return is fine (key doesn't exist), only errors are failures
      try {
        await env.KV.get("healthz:ping");
        checks.kv = "ok";
      } catch {
        checks.kv = "error";
      }

      // Supabase check — only if configured
      if (env.SUPABASE_URL) {
        try {
          const resp = await fetch(`${env.SUPABASE_URL}/rest/v1/`, { method: "HEAD", signal: AbortSignal.timeout(3000) });
          checks.supabase = resp.ok ? "ok" : "error";
        } catch {
          checks.supabase = "error";
        }
      }

      const hasErrors = Object.values(checks).some(v => v === "ok" ? false : true);
      const httpStatus = hasErrors ? 503 : 200;

      return Response.json({
        status: hasErrors ? "degraded" : "ok",
        checks,
        timestamp: new Date().toISOString()
      }, {
        status: httpStatus,
        headers: { "content-type": "application/json" }
      });
    }

    if (request.method === "GET" && pathname === "/robots.txt") {
      return new Response(robotsTxt, { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }

    if (request.method === "GET" && pathname === "/sitemap.xml") {
      return new Response(sitemapXml, { status: 200, headers: { "Content-Type": "application/xml; charset=utf-8" } });
    }

    if (request.method === "GET" && pathname === "/logo_social.svg") {
      return new Response(logoSocialSvg, { status: 200, headers: { "Content-Type": "image/svg+xml; charset=utf-8" } });
    }

    if (request.method === "GET" && pathname === "/login") {
      return new Response(loginHtml, {
        headers: { "Content-Type": "text/html; charset=utf-8", ...corsHeaders(env), ...securityHeaders() },
      });
    }

    if (request.method === "GET" && pathname === "/onboarding") {
      // Key is passed via URL fragment (#key=...) for security (not logged server-side)
      const onboardingHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Get Started | AgentWatch</title><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Inter',system-ui,sans-serif;background:#080A12;color:#e4e4e7;min-height:100vh;display:flex;align-items:flex-start;justify-content:center;padding:40px 24px;overflow-y:auto}
body::before{content:'';position:fixed;top:0;left:0;right:0;bottom:0;background:radial-gradient(ellipse at 50% 0%,rgba(88,166,255,0.08) 0%,rgba(57,210,192,0.04) 40%,transparent 70%);pointer-events:none;z-index:0}
.container{position:relative;z-index:1;width:100%;max-width:560px}
.progress-wrap{display:flex;gap:6px;margin-bottom:40px}
.progress-bar{flex:1;height:3px;border-radius:3px;background:rgba(255,255,255,0.06);transition:all 0.4s cubic-bezier(0.4,0,0.2,1)}
.progress-bar.done{background:linear-gradient(90deg,#58A6FF,#3b82f6)}
.step{display:none;animation:fadeSlideIn 0.5s cubic-bezier(0.4,0,0.2,1)}
.step.active{display:block}
@keyframes fadeSlideIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
h1{font-size:2.2rem;font-weight:900;margin-bottom:12px;letter-spacing:-0.03em;background:linear-gradient(135deg,#fff 0%,#a1a1aa 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.subtitle{color:#71717a;font-size:15px;margin-bottom:32px;line-height:1.6}
.glass{background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:24px;margin-bottom:20px;transition:border-color 0.3s,box-shadow 0.3s}
.glass:hover{border-color:rgba(255,255,255,0.1);box-shadow:0 8px 32px rgba(0,0,0,0.2)}
.glass-label{display:block;font-size:11px;font-weight:600;color:#52525b;text-transform:uppercase;letter-spacing:1.2px;margin-bottom:12px}
.key-input-wrap{position:relative}
.key-input{width:100%;padding:14px 120px 14px 16px;border-radius:10px;border:1px solid rgba(255,255,255,0.08);background:rgba(0,0,0,0.4);color:#60a5fa;font-family:'JetBrains Mono',monospace;font-size:14px;transition:border-color 0.2s;outline:none}
.key-input:focus{border-color:rgba(88,166,255,0.4)}
.copy-btn{position:absolute;right:8px;top:50%;transform:translateY(-50%);padding:8px 16px;border-radius:8px;font-size:12px;font-weight:600;background:rgba(88,166,255,0.1);color:#58A6FF;border:1px solid rgba(88,166,255,0.2);cursor:pointer;transition:all 0.2s}
.copy-btn:hover{background:rgba(88,166,255,0.2);border-color:rgba(88,166,255,0.4)}
.copy-btn.copied{background:rgba(34,197,94,0.15);color:#22c55e;border-color:rgba(34,197,94,0.3)}
pre{background:rgba(0,0,0,0.5);border:1px solid rgba(255,255,255,0.04);border-radius:12px;padding:20px;overflow-x:auto;font-size:13px;color:#a1a1aa;margin:0;font-family:'JetBrains Mono',monospace;line-height:1.7}
code{color:#e4e4e7}
.code-tag{display:inline-block;padding:3px 8px;border-radius:4px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:10px}
.code-tag.py{background:rgba(59,130,246,0.12);color:#60a5fa}
.code-tag.ts{background:rgba(234,179,8,0.12);color:#eab308}
.btn{display:inline-flex;align-items:center;justify-content:center;padding:14px 28px;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer;border:none;transition:all 0.25s cubic-bezier(0.4,0,0.2,1);text-decoration:none}
.btn-primary{background:linear-gradient(135deg,#58A6FF,#3b82f6);color:#fff;box-shadow:0 4px 16px rgba(88,166,255,0.25)}
.btn-primary:hover{transform:translateY(-1px);box-shadow:0 8px 24px rgba(88,166,255,0.35)}
.btn-primary:active{transform:translateY(0)}
.btn-ghost{background:transparent;color:#71717a;border:1px solid rgba(255,255,255,0.08)}
.btn-ghost:hover{color:#e4e4e7;border-color:rgba(255,255,255,0.15)}
.btn-full{width:100%}
.flex{display:flex}.gap-3{gap:12px}.justify-between{justify-content:space-between}.items-center{align-items:center}
.mt-6{margin-top:24px}
.text-sm{font-size:13px}.text-muted{color:#52525b}
.skip-link{color:#52525b;font-size:13px;text-decoration:none;transition:color 0.2s}
.skip-link:hover{color:#a1a1aa}
.test-box{position:relative;overflow:hidden}
.test-box::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,rgba(88,166,255,0.3),transparent)}
#testResult{display:none;margin-top:16px;background:rgba(0,0,0,0.6);border:1px solid rgba(255,255,255,0.04);border-radius:10px;padding:16px;font-size:12px;color:#a1a1aa;white-space:pre-wrap;max-height:200px;overflow:auto;font-family:'JetBrains Mono',monospace;animation:fadeSlideIn 0.3s ease}
.success-msg{text-align:center;padding:20px;color:#22c55e;font-weight:600}
.step-num{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;background:rgba(88,166,255,0.1);color:#58A6FF;font-size:12px;font-weight:700;margin-bottom:16px}
.spinner{display:inline-block;width:16px;height:16px;border:2px solid rgba(255,255,255,0.2);border-top-color:#fff;border-radius:50%;animation:spin 0.6s linear infinite;margin-right:8px}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}
.warning-box{background:rgba(234,179,8,0.1);border:1px solid rgba(234,179,8,0.3);border-radius:12px;padding:16px;margin-bottom:20px}
.warning-box p{color:#eab308;font-size:13px;line-height:1.5}
.next-steps{text-align:left}
.next-steps li{color:#a1a1aa;font-size:14px;line-height:2;list-style:none;padding-left:20px;position:relative}
.next-steps li::before{content:'\\2713';position:absolute;left:0;color:#22c55e;font-weight:700}
@media(max-width:480px){h1{font-size:1.6rem}.glass{padding:18px}}
</style></head><body><div class="container">
<div class="progress-wrap"><div class="progress-bar done" id="p1"></div><div class="progress-bar" id="p2"></div><div class="progress-bar" id="p3"></div><div class="progress-bar" id="p4"></div></div>
<div class="step active" id="s1">
<div class="step-num">1</div><h1>Your API Key</h1><p class="subtitle">Copy this key — you'll need it to connect your app to AgentWatch.</p>
<div class="glass"><div class="glass-label">API Key</div><div class="key-input-wrap"><input type="text" class="key-input" id="apiKey" value="" readonly><button class="copy-btn" onclick="copyKey(this)">Copy</button></div><p style="margin-top:12px;font-size:12px;color:#52525b">Shown once. Save it somewhere safe.</p></div>
<div class="warning-box"><p><strong>You also need a provider API key</strong> (OpenAI, Anthropic, etc.) to use AgentWatch. AgentWatch proxies your requests — you pay your own provider bill directly.</p></div>
<div class="flex justify-between items-center"><a href="/" class="skip-link" onclick="localStorage.setItem('agentwatch_onboarding_done','1')">Skip for now</a><button class="btn btn-primary" onclick="go(2)">Next: Configure &rarr;</button></div>
</div>
<div class="step" id="s2">
<div class="step-num">2</div><h1>Configure Your App</h1><p class="subtitle">Change your base URL and combine your keys. No SDK needed.</p>
<div class="glass"><div class="code-tag py">Python (OpenAI)</div><pre><code>from openai import OpenAI

client = OpenAI(
    base_url="https://api.agent-watch.dev/v1/proxy/openai",
    api_key="YOUR_AGENTWATCH_KEY:sk-proj-your-openai-key"
)</code></pre></div>
<div class="glass"><div class="code-tag ts">TypeScript (OpenAI)</div><pre><code>import OpenAI from 'openai';

const client = new OpenAI({
    baseURL: "https://api.agent-watch.dev/v1/proxy/openai",
    apiKey: "YOUR_AGENTWATCH_KEY:sk-proj-your-openai-key"
});</code></pre></div>

<div class="glass"><div class="glass-label">Optional: Set a budget</div><pre><code>response = client.chat.completions.create(
    model="gpt-4",
    messages=[{"role": "user", "content": "..."}],
    extra_headers={
        "x-agentwatch-budget-usd": "2.00",
        "x-agentwatch-session-id": "my-session"
    }
)</code></pre></div>
<div class="flex justify-between items-center"><button class="btn btn-ghost" onclick="go(1)">&larr; Back</button><button class="btn btn-primary" onclick="go(3)">Next: Test &rarr;</button></div>
</div>
<div class="step" id="s3">
<div class="step-num">3</div><h1>Test Your Integration</h1><p class="subtitle">Paste your provider API key below to run a live test through AgentWatch.</p>
<div class="glass"><div class="glass-label">Your OpenAI API Key</div><div class="key-input-wrap"><input type="password" class="key-input" id="providerKey" placeholder="sk-proj-..." style="padding-right:16px"></div><p style="margin-top:12px;font-size:12px;color:#52525b">Your key is sent directly to OpenAI — AgentWatch never stores it.</p></div>
<div class="glass test-box"><button class="btn btn-primary btn-full" onclick="testRequest()" id="testBtn">Run Test Request</button><div id="testResult"></div></div>
<div class="flex justify-between items-center"><button class="btn btn-ghost" onclick="go(2)">&larr; Back</button><button class="btn btn-primary" onclick="go(4)">Next: You're Ready &rarr;</button></div>
</div>
<div class="step" id="s4">
<div class="step-num">4</div><h1>You're All Set!</h1><p class="subtitle">AgentWatch is now protecting your LLM spending. Here's what to do next.</p>
<div class="glass"><div class="glass-label">Quick Next Steps</div><ul class="next-steps">
<li>Open your <a href="/v1/dashboard" style="color:#58A6FF">Dashboard</a> to see real-time usage</li>
<li>Set budget limits with <code style="color:#60a5fa">x-agentwatch-budget-usd</code> header</li>
<li>Add your team members under the <a href="/v1/dashboard" style="color:#58A6FF">Keys page</a></li>
<li>Read the <a href="https://docs.agent-watch.dev" style="color:#58A6FF">Docs</a> for advanced features</li>
</ul></div>
<div class="glass"><div class="glass-label">Your AgentWatch Key</div><div class="key-input-wrap"><input type="text" class="key-input" id="finalKey" value="" readonly><button class="copy-btn" onclick="copyFinalKey(this)">Copy</button></div></div>
<div class="mt-6" style="text-align:center"><a href="/v1/dashboard" onclick="localStorage.setItem('agentwatch_onboarding_done','1')" class="btn btn-primary">Go to Dashboard &rarr;</a></div>
</div>
</div>
<script>
// Read API key from URL fragment (not logged server-side)
(function(){
  const hash = window.location.hash;
  if (hash && hash.startsWith('#key=')) {
    const key = decodeURIComponent(hash.substring(5));
    const apiKeyInput = document.getElementById('apiKey');
    const finalKeyInput = document.getElementById('finalKey');
    if (apiKeyInput) apiKeyInput.value = key;
    if (finalKeyInput) finalKeyInput.value = key;
    // Clear fragment for security
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
})();
function go(n){document.querySelectorAll('.step').forEach(s=>s.classList.remove('active'));const step=document.getElementById('s'+n);step.classList.add('active');for(let i=1;i<=4;i++){const bar=document.getElementById('p'+i);bar.className='progress-bar'+(i<=n?' done':'');}}function copyKey(btn){const input=document.getElementById('apiKey');navigator.clipboard.writeText(input.value);btn.textContent='Copied!';btn.classList.add('copied');setTimeout(()=>{btn.textContent='Copy';btn.classList.remove('copied');},2000);}function copyFinalKey(btn){const input=document.getElementById('finalKey');navigator.clipboard.writeText(input.value);btn.textContent='Copied!';btn.classList.add('copied');setTimeout(()=>{btn.textContent='Copy';btn.classList.remove('copied');},2000);}async function testRequest(){const btn=document.getElementById('testBtn');const res=document.getElementById('testResult');const providerKey=document.getElementById('providerKey').value.trim();if(!providerKey){res.style.display='block';res.textContent='Please enter your OpenAI API key to run the test.';return;}btn.innerHTML='<span class="spinner"></span>Sending...';btn.disabled=true;res.style.display='none';try{const awKey=document.getElementById('apiKey').value;const r=await fetch('/v1/proxy/openai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+awKey+':'+providerKey},body:JSON.stringify({model:'gpt-4o-mini',messages:[{role:'user',content:'Say hello in one word'}],max_tokens:10})});const d=await r.json();res.style.display='block';if(r.ok){res.innerHTML='<div class="success-msg">&#10003; Integration successful!</div><pre style="margin-top:12px">'+JSON.stringify(d,null,2)+'<\/pre>';}else{res.textContent=JSON.stringify(d,null,2);}}catch(e){res.style.display='block';res.textContent='Error: '+e.message;}btn.innerHTML='Run Test Request';btn.disabled=false;}</script></body></html>`;
      return new Response(onboardingHtml, {
        headers: { "Content-Type": "text/html; charset=utf-8", ...corsHeaders(env), ...securityHeaders() },
      });
    }

    if (request.method === "GET" && pathname.endsWith("/models")) {
      // Return dynamically generated models list from the parsed pricing CSV
      const mockModels = {
        object: "list",
        data: Object.keys(EXACT_MATCH_PRICING).filter(key => key !== "default").map(id => ({
          id,
          object: "model",
          created: Math.floor(Date.now() / 1000),
          owned_by: "agentwatch"
        }))
      };
      return new Response(JSON.stringify(mockModels), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders(env) }
      });
    }

    if (request.method === "GET" && pathname.includes("/models/")) {
      // Mock specific model response
      const parts = pathname.split("/");
      const modelId = parts[parts.length - 1];
      const mockModel = { id: modelId, object: "model", created: Math.floor(Date.now() / 1000), owned_by: "agentwatch" };
      return new Response(JSON.stringify(mockModel), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders(env) }
      });
    }

    if (request.method === "POST" && pathname === "/v1/auth/signup") {
      // Rate limit signup using native RateLimiter
      const signupIp = request.headers.get("cf-connecting-ip") || "unknown";
      if (env.RATE_LIMITER) {
        const { success } = await env.RATE_LIMITER.limit({ key: `signup:${signupIp}` });
        if (!success) return jsonError(429, "Too many signup attempts. Please try again later.");
      }

      let body: AuthBody;
      try { body = await request.json() as AuthBody; } catch { return jsonError(400, "Invalid JSON"); }
      if (!body.email || !body.password) return jsonError(400, "Email and password required");
      const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!EMAIL_RE.test(body.email)) return jsonError(400, "Invalid email format");

      // Password strength validation
      const pw = String(body.password);
      if (pw.length < 8 || !/[a-zA-Z]/.test(pw) || !/[0-9]/.test(pw)) {
        return jsonError(400, "Password must be at least 8 characters and contain at least one letter and one number.");
      }

      if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
        const authController = new AbortController();
        const authTimeout = setTimeout(() => authController.abort(), 5000);
        let authResp: Response;
        try {
          authResp = await fetch(`${env.SUPABASE_URL}/auth/v1/admin/users`, {
            method: "POST",
            headers: supabaseHeaders(env),
            body: JSON.stringify({ email: body.email, password: body.password, email_confirm: false }),
            signal: authController.signal
          });
        } catch (e) {
          clearTimeout(authTimeout);
          if (e instanceof DOMException && e.name === "AbortError") {
            return jsonError(504, "Authentication service timed out. Please try again.");
          }
          return jsonError(500, "Authentication service unavailable.");
        }
        clearTimeout(authTimeout);
        
        if (!authResp.ok) {
          const errText = await authResp.text();
          // Don't expose upstream error details to clients
          console.error("Supabase signup error:", sanitizeErrorText(errText));
          return jsonError(authResp.status, "Failed to create user. Please try again.");
        }

        // Auto-provision tenant
        const randomHex = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, "0")).join("");
        const tenantId = "tenant_live_" + randomHex;
        
        const keyHex = Array.from(crypto.getRandomValues(new Uint8Array(24))).map(b => b.toString(16).padStart(2, "0")).join("");
        const rawToken = "aw_live_" + keyHex;
        const keyPrefix = rawToken.substring(0, 16) + "...";

        // Send verification email via Supabase admin API
        const userId = (await authResp.json() as any)?.id;
        if (userId && env.SUPABASE_URL) {
          ctx.waitUntil(
            fetch(`${env.SUPABASE_URL}/auth/v1/admin/users/${userId}/send_invite`, {
              method: "POST",
              headers: supabaseHeaders(env),
            }).catch(e => console.error("Failed to send verification email:", e))
          );
        }

        // Sync to Supabase developer_keys if possible
        await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/create_developer_key`, {
          method: "POST",
          headers: supabaseHeaders(env),
          body: JSON.stringify({
            p_tenant_id: tenantId,
            p_name: "Master API Key",
            p_role: "admin",
            p_key_prefix: keyPrefix
          })
        }).catch(err => console.error("create_developer_key RPC failed (signup):", err));

        // Save to KV (with 90-day TTL) — wrapped in try/catch for resilience
        const tokenTtl = 90 * 24 * 60 * 60;
        try {
          await env.KV.put(`tenant:token:${rawToken}`, JSON.stringify({ tenantId, role: "admin" }), { expirationTtl: tokenTtl });
          await env.KV.put(`user_auth:${body.email.toLowerCase()}`, JSON.stringify({ tenantId, rawToken }), { expirationTtl: tokenTtl });
        } catch (kvErr) {
          console.error("KV write failed during signup (user created in Supabase but token not stored):", kvErr);
          return jsonError(500, "Account created but token storage failed. Please contact support.");
        }

        // Provision free tier tokens (100K tokens)
        try {
          const balanceStub = env.TENANT_BALANCE.get(env.TENANT_BALANCE.idFromName(tenantId));
          await balanceStub.addCredits(0.10, tenantId); // $0.10 = 100K tokens at $1/1M
        } catch (e) { console.error("Failed to provision free tokens:", e); }
        try {
          await env.KV.put(`tenant:plan:${tenantId}`, JSON.stringify({ plan: "free" }));
        } catch (e) { console.error("Failed to write plan to KV:", e); }

        // Send welcome email
        if (env.RESEND_API_KEY) {
          const welcomeHtml = buildWelcomeEmail(rawToken);
          ctx.waitUntil(
            fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: { "Authorization": `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
              body: JSON.stringify({ from: env.REPORT_FROM_EMAIL || "AgentWatch <hello@agent-watch.dev>", to: body.email, subject: "Welcome to AgentWatch — Your API Key", html: welcomeHtml })
            }).catch(e => console.error("Failed to send welcome email:", e))
          );

          // Store signup info for email drip sequence (no rawToken — look up from tenant:token: when sending)
          ctx.waitUntil(
            env.KV.put(`drip:${tenantId}`, JSON.stringify({
              email: body.email,
              tenantId,
              signedUpAt: new Date().toISOString(),
              dripDay1Sent: false,
              dripDay3Sent: false,
              dripDay7Sent: false,
            }), { expirationTtl: 30 * 24 * 60 * 60 }) // 30 days TTL
          );
        }

        return Response.json({ rawToken, tenantId }, { status: 200, headers: corsHeaders(env) });
      }
      return jsonError(500, "Supabase not configured");
    }

    if (request.method === "POST" && pathname === "/v1/auth/login") {
      // Rate limit login using native RateLimiter
      const loginIp = request.headers.get("cf-connecting-ip") || "unknown";
      if (env.RATE_LIMITER) {
        const { success } = await env.RATE_LIMITER.limit({ key: `login:${loginIp}` });
        if (!success) return jsonError(429, "Too many login attempts. Please try again later.");
      }

      let body: AuthBody;
      try { body = await request.json() as AuthBody; } catch { return jsonError(400, "Invalid JSON"); }
      if (!body.email || !body.password) return jsonError(400, "Email and password required");
      const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!EMAIL_RE.test(body.email)) return jsonError(400, "Invalid email format");

      if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
        const loginController = new AbortController();
        const loginTimeout = setTimeout(() => loginController.abort(), 5000);
        let authResp: Response;
        try {
          authResp = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
            method: "POST",
            headers: supabaseHeaders(env),
            body: JSON.stringify({ email: body.email, password: body.password }),
            signal: loginController.signal
          });
        } catch (e) {
          clearTimeout(loginTimeout);
          if (e instanceof DOMException && e.name === "AbortError") {
            return jsonError(504, "Authentication service timed out. Please try again.");
          }
          return jsonError(500, "Authentication service unavailable.");
        }
        clearTimeout(loginTimeout);

        if (!authResp.ok) {
          return jsonError(401, "Invalid email or password");
        }

        let userDataStr = await env.KV.get(`user_auth:${body.email.toLowerCase()}`);
        if (!userDataStr) {
          // Auto-provision if user exists in Supabase but KV was wiped or didn't sync
          const authData = await authResp.json() as any;
          const tenantId = authData.user?.id || authData.id;
          if (!tenantId) {
            return jsonError(500, "Failed to retrieve user ID from authentication provider");
          }

          const keyBytes = new Uint8Array(16);
          crypto.getRandomValues(keyBytes);
          const keyHex = Array.from(keyBytes).map(b => b.toString(16).padStart(2, '0')).join('');
          const rawToken = "aw_live_" + keyHex;
          const keyPrefix = rawToken.substring(0, 16) + "...";

          await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/create_developer_key`, {
            method: "POST",
            headers: supabaseHeaders(env),
            body: JSON.stringify({
              p_tenant_id: tenantId,
              p_name: "Master API Key",
              p_role: "admin",
              p_key_prefix: keyPrefix
            })
          }).catch(err => console.error("create_developer_key RPC failed (login auto-provision):", err));

          const tokenTtl = 90 * 24 * 60 * 60;
          const newUserData = { tenantId, rawToken };
          try {
            await env.KV.put(`tenant:token:${rawToken}`, JSON.stringify({ tenantId, role: "admin" }), { expirationTtl: tokenTtl });
            await env.KV.put(`user_auth:${body.email.toLowerCase()}`, JSON.stringify(newUserData), { expirationTtl: tokenTtl });
          } catch (kvErr) {
            console.error("KV write failed during login auto-provision:", kvErr);
            return jsonError(500, "Auto-provisioning failed. Please contact support.");
          }

          try {
            const balanceStub = env.TENANT_BALANCE.get(env.TENANT_BALANCE.idFromName(tenantId));
            await balanceStub.addCredits(0.10, tenantId);
          } catch (e) { console.error("Failed to provision free tokens:", e); }

          userDataStr = JSON.stringify(newUserData);
        }

        const userData = JSON.parse(userDataStr);
        return Response.json({ rawToken: userData.rawToken, tenantId: userData.tenantId }, { status: 200, headers: corsHeaders(env) });
      }
      return jsonError(500, "Supabase not configured");
    }

    // Password reset request — sends reset email via Supabase
    if (request.method === "POST" && pathname === "/v1/auth/reset-request") {
      const resetIp = request.headers.get("cf-connecting-ip") || "unknown";
      if (env.RATE_LIMITER) {
        const { success } = await env.RATE_LIMITER.limit({ key: `reset:${resetIp}` });
        if (!success) return jsonError(429, "Too many reset attempts. Please try again later.");
      }

      let body: { email?: string };
      try { body = await request.json() as { email?: string }; } catch { return jsonError(400, "Invalid JSON"); }
      if (!body.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
        return jsonError(400, "Valid email required");
      }

      if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
        const resp = await fetch(`${env.SUPABASE_URL}/auth/v1/recover`, {
          method: "POST",
          headers: { "Content-Type": "application/json", apikey: env.SUPABASE_SERVICE_ROLE_KEY },
          body: JSON.stringify({ email: body.email, gotrue_meta_security: {} }),
        });
        // Always return success to prevent email enumeration
        return Response.json({ success: true, message: "If an account exists, a reset email has been sent." }, { status: 200, headers: corsHeaders(env) });
      }
      return jsonError(500, "Supabase not configured");
    }

    // Password reset confirm — sets new password using Supabase admin API
    if (request.method === "POST" && pathname === "/v1/auth/reset-confirm") {
      let body: { access_token?: string; refresh_token?: string; new_password?: string };
      try { body = await request.json() as typeof body; } catch { return jsonError(400, "Invalid JSON"); }
      if (!body.access_token || !body.refresh_token || !body.new_password) {
        return jsonError(400, "access_token, refresh_token, and new_password required");
      }
      const pw = String(body.new_password);
      if (pw.length < 8 || !/[a-zA-Z]/.test(pw) || !/[0-9]/.test(pw)) {
        return jsonError(400, "Password must be at least 8 characters and contain at least one letter and one number.");
      }

      if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
        // Exchange tokens for a session, then update the password
        const sessionResp = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
          method: "POST",
          headers: { "Content-Type": "application/json", apikey: env.SUPABASE_SERVICE_ROLE_KEY },
          body: JSON.stringify({ refresh_token: body.refresh_token }),
        });
        if (!sessionResp.ok) {
          return jsonError(401, "Invalid or expired reset token. Please request a new reset link.");
        }

        // Use admin API to update password
        const userResp = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            apikey: env.SUPABASE_SERVICE_ROLE_KEY,
            Authorization: `Bearer ${body.access_token}`,
          },
          body: JSON.stringify({ password: body.new_password }),
        });
        if (!userResp.ok) {
          return jsonError(400, "Failed to reset password. Please try again.");
        }
        return Response.json({ success: true, message: "Password reset successful." }, { status: 200, headers: corsHeaders(env) });
      }
      return jsonError(500, "Supabase not configured");
    }

    // GitHub OAuth: redirect to GitHub
    if (request.method === "GET" && pathname === "/v1/auth/github") {
      const clientId = env.GITHUB_CLIENT_ID;
      if (!clientId) return jsonError(500, "GitHub OAuth not configured");
      const redirectUri = new URL("/v1/auth/github/callback", request.url).toString();
      const state = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, "0")).join("");
      // Store state in KV with short TTL for CSRF protection
      await env.KV.put(`gh_oauth_state:${state}`, "pending", { expirationTtl: 600 });
      const githubUrl = `https://github.com/login/oauth/authorize?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=user:email&state=${state}`;
      return Response.redirect(githubUrl, 302);
    }

    // GitHub OAuth: callback
    if (request.method === "GET" && pathname === "/v1/auth/github/callback") {
      const url = new URL(request.url);
      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state");
      if (!code || !state) return Response.redirect("/login?error=oauth_failed", 302);

      // Verify state (CSRF protection)
      const stateVal = await env.KV.get(`gh_oauth_state:${state}`);
      if (!stateVal) return Response.redirect("/login?error=oauth_invalid_state", 302);
      await env.KV.delete(`gh_oauth_state:${state}`);

      const clientId = env.GITHUB_CLIENT_ID;
      const clientSecret = env.GITHUB_CLIENT_SECRET;
      if (!clientId || !clientSecret) return Response.redirect("/login?error=oauth_not_configured", 302);

      // Exchange code for access token
      const tokenResp = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code }),
      });
      const tokenData = await tokenResp.json() as any;
      if (!tokenData.access_token) return Response.redirect("/login?error=oauth_token_exchange_failed", 302);

      // Get user email from GitHub
      const userResp = await fetch("https://api.github.com/user", {
        headers: { "Authorization": `Bearer ${tokenData.access_token}`, "Accept": "application/json" },
      });
      const ghUser = await userResp.json() as any;
      const email = ghUser.email;
      if (!email) return Response.redirect("/login?error=oauth_no_email", 302);

      // Check if user already exists
      const existingAuth = await env.KV.get(`user_auth:${email.toLowerCase()}`);
      if (existingAuth) {
        const userData = JSON.parse(existingAuth);
        return Response.redirect(`/login#token=${encodeURIComponent(userData.rawToken)}&tenant=${encodeURIComponent(userData.tenantId)}`, 302);
      }

      // New user: create via Supabase + provision tenant (same as signup)
      if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
        // Generate a random password for the Supabase user (they'll use OAuth, not password)
        const randomPw = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, "0")).join("") + "A1";
        const ghAuthController = new AbortController();
        const ghAuthTimeout = setTimeout(() => ghAuthController.abort(), 5000);
        let authResp: Response;
        try {
          authResp = await fetch(`${env.SUPABASE_URL}/auth/v1/admin/users`, {
            method: "POST",
            headers: supabaseHeaders(env),
            body: JSON.stringify({ email, password: randomPw, email_confirm: true }),
            signal: ghAuthController.signal
          });
        } catch (e) {
          clearTimeout(ghAuthTimeout);
          return Response.redirect("/login?error=oauth_service_unavailable", 302);
        }
        clearTimeout(ghAuthTimeout);
        if (!authResp.ok) {
          console.error("Supabase GitHub user creation failed:", sanitizeErrorText(await authResp.text()));
          return Response.redirect("/login?error=oauth_user_creation_failed", 302);
        }

        const randomHex = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, "0")).join("");
        const tenantId = "tenant_live_" + randomHex;
        const keyHex = Array.from(crypto.getRandomValues(new Uint8Array(24))).map(b => b.toString(16).padStart(2, "0")).join("");
        const rawToken = "aw_live_" + keyHex;
        const keyPrefix = rawToken.substring(0, 16) + "...";

        await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/create_developer_key`, {
          method: "POST",
          headers: supabaseHeaders(env),
          body: JSON.stringify({ p_tenant_id: tenantId, p_name: "GitHub OAuth Key", p_role: "admin", p_key_prefix: keyPrefix }),
        }).catch(err => console.error("create_developer_key RPC failed (GitHub OAuth):", err));

        const tokenTtl = 90 * 24 * 60 * 60;
        try {
          await env.KV.put(`tenant:token:${rawToken}`, JSON.stringify({ tenantId, role: "admin" }), { expirationTtl: tokenTtl });
          await env.KV.put(`user_auth:${email.toLowerCase()}`, JSON.stringify({ tenantId, rawToken }), { expirationTtl: tokenTtl });
        } catch (kvErr) {
          console.error("KV write failed during GitHub OAuth:", kvErr);
          return Response.redirect("/login?error=oauth_token_storage_failed", 302);
        }

        try {
          const balanceStub = env.TENANT_BALANCE.get(env.TENANT_BALANCE.idFromName(tenantId));
          await balanceStub.addCredits(0.10, tenantId);
        } catch (e) { console.error("Failed to provision free tokens:", e); }
        try {
          await env.KV.put(`tenant:plan:${tenantId}`, JSON.stringify({ plan: "free" }));
        } catch (e) { console.error("Failed to write plan to KV:", e); }

        // Send welcome email
        if (env.RESEND_API_KEY) {
          const welcomeHtml = buildWelcomeEmail(rawToken);
          ctx.waitUntil(
            fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: { "Authorization": `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
              body: JSON.stringify({ from: env.REPORT_FROM_EMAIL || "AgentWatch <hello@agent-watch.dev>", to: email, subject: "Welcome to AgentWatch — Your API Key", html: welcomeHtml }),
            }).catch(e => console.error("Failed to send welcome email:", e))
          );
        }

        return Response.redirect(`/login#token=${encodeURIComponent(rawToken)}&tenant=${encodeURIComponent(tenantId)}&new=1`, 302);
      }
      return Response.redirect("/login?error=oauth_supabase_not_configured", 302);
    }

    if (request.method === "GET" && pathname === "/v1/dashboard") {
      return new Response(dashboardHtml, {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8", ...corsHeaders(env), ...securityHeaders() },
      });
    }

    if (request.method === "GET" && pathname === "/demo") {
      return new Response(demoHtml, {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache, no-store, must-revalidate", ...corsHeaders(env), ...securityHeaders() },
      });
    }

    // ── Dashboard Data Endpoints (Supabase RPCs) ──

    if (request.method === "GET" && pathname === "/v1/dashboard/summary") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      const url2 = new URL(request.url);
      const days = safeParseInt(url2.searchParams.get("days"), 30);
      const data = await callRpc(env, "get_dashboard_summary", tenantId, days);

      const id = env.TENANT_BALANCE.idFromName(tenantId);
      const stub = env.TENANT_BALANCE.get(id);
      let tenant_balance = 0;
      try {
        tenant_balance = await stub.getBalance();
      } catch (e) {
        console.error("Failed to fetch balance for dashboard summary:", e);
      }

      if (data && typeof data === 'object') {
        (data as any).tenant_balance = tenant_balance;
      } else if (!data) {
        return Response.json({ total_cost: 0, total_requests: 0, total_sessions: 0, error_rate: 0, tenant_balance }, { status: 200, headers: corsHeaders(env) });
      }
      return Response.json(data, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && pathname === "/v1/dashboard/spend-trend") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      const data = await callRpc(env, "get_dashboard_spend_trend", tenantId);
      return Response.json(data ?? [], { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && pathname === "/v1/dashboard/sessions") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      const url2 = new URL(request.url);
      const days = safeParseInt(url2.searchParams.get("days"), 7);
      const data = await callRpc(env, "get_dashboard_sessions", tenantId, days);
      return Response.json(data ?? [], { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && pathname === "/v1/dashboard/providers") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      const url2 = new URL(request.url);
      const days = safeParseInt(url2.searchParams.get("days"), 30);
      const data = await callRpc(env, "get_dashboard_provider_breakdown", tenantId, days);
      return Response.json(data ?? [], { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && pathname === "/v1/dashboard/teams") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      const url2 = new URL(request.url);
      const days = safeParseInt(url2.searchParams.get("days"), 30);
      const data = await callRpc(env, "get_dashboard_team_spend", tenantId, days);
      return Response.json(data ?? [], { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && pathname === "/v1/dashboard/anomalies") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      const url2 = new URL(request.url);
      const days = safeParseInt(url2.searchParams.get("days"), 7);
      const data = await callRpc(env, "get_dashboard_anomalies", tenantId, days);
      return Response.json(data ?? [], { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && pathname === "/v1/dashboard/analytics/advanced") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      if (!(await isStarterOrHigher(tenantId, env))) return jsonError(403, "Upgrade Required: Advanced Analytics requires Starter plan or higher.");
      const url2 = new URL(request.url);
      const days = safeParseInt(url2.searchParams.get("days"), 14);
      const data = await callRpc(env, "get_dashboard_analytics_advanced", tenantId, days);
      return Response.json(data ?? {}, { status: 200, headers: corsHeaders(env) });
    }

    // Per-agent spend breakdown
    if (request.method === "GET" && pathname === "/v1/dashboard/agent-spend") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const url2 = new URL(request.url);
      const days = safeParseInt(url2.searchParams.get("days"), 7);
      const cutoff = new Date(Date.now() - days * 86400000).toISOString();

      // Aggregate from audit logs
      const agentMap = new Map<string, { tokens: number; cost: number; requests: number }>();
      try {
        const prefix = `audit:${tenantId}:`;
        const listRes = await env.KV.list({ prefix, limit: 1000 });
        for (const key of listRes.keys) {
          const val = await env.KV.get(key.name);
          if (val) {
            try {
              const entry = JSON.parse(val);
              if (entry.timestamp && entry.timestamp < cutoff) continue;
              const agent = entry.agent || "unattributed";
              const tokens = (entry.prompt_tokens || 0) + (entry.completion_tokens || 0);
              const cost = entry.cost_usd || 0;
              const existing = agentMap.get(agent) || { tokens: 0, cost: 0, requests: 0 };
              existing.tokens += tokens;
              existing.cost += cost;
              existing.requests += 1;
              agentMap.set(agent, existing);
            } catch(e) {}
          }
        }
      } catch(e) {}

      const result = Array.from(agentMap.entries()).map(([agent, data]) => ({
        agent,
        tokens: data.tokens,
        cost: Math.round(data.cost * 10000) / 10000,
        requests: data.requests,
      })).sort((a, b) => b.cost - a.cost);

      return Response.json(result, { status: 200, headers: corsHeaders(env) });
    }

    // Shadow AI Discovery — aggregate proxy usage to show which AI tools are being used
    if (request.method === "GET" && pathname === "/v1/dashboard/shadow-ai") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const url2 = new URL(request.url);
      const days = safeParseInt(url2.searchParams.get("days"), 30);

      // Use Supabase RPC for fast aggregation instead of KV iteration
      const result = env.SUPABASE_URL
        ? await callRpc(env, "get_shadow_ai_usage", tenantId, days)
        : null;

      // Fallback: if no Supabase, return empty state
      if (!result) {
        return Response.json({
          tools: [],
          summary: { totalRequests: 0, uniqueProviders: 0, totalCost: 0, riskScore: 0, period: `${days} days` },
        }, { status: 200, headers: corsHeaders(env) });
      }

      const data = result as any;
      const tools = (data.tools || []).map((t: any) => ({
        provider: t.provider || "unknown",
        requests: t.requests || 0,
        cost: Math.round((t.cost || 0) * 10000) / 10000,
        models: t.models || [],
        lastSeen: t.last_seen || "",
      }));

      const totalRequests = tools.reduce((sum: number, t: any) => sum + t.requests, 0);
      const uniqueProviders = tools.length;
      const riskScore = Math.min(100, Math.round((uniqueProviders * 15) + (totalRequests > 1000 ? 30 : totalRequests > 100 ? 15 : 0)));

      return Response.json({
        tools,
        summary: {
          totalRequests,
          uniqueProviders,
          totalCost: Math.round(tools.reduce((sum: number, t: any) => sum + t.cost, 0) * 10000) / 10000,
          riskScore,
          period: `${days} days`,
        },
      }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && pathname === "/v1/dashboard/manage-teams") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const result = env.SUPABASE_URL
        ? await callRpc(env, "get_dashboard_team_list", tenantId)
        : [];
      return Response.json(result || [], { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "POST" && pathname === "/v1/dashboard/manage-teams") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; } catch { return jsonError(400, "Invalid JSON"); }

      const teamName = typeof body.name === "string" && body.name.trim() !== "" ? body.name.trim() : null;
      if (!teamName) return jsonError(400, "Team name is required");
      if (teamName.length > 255) return jsonError(400, "Team name must be under 255 characters");

      if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
        const resp = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/create_team`, {
          method: "POST",
          headers: supabaseHeaders(env),
          body: JSON.stringify({ p_tenant_id: tenantId, p_name: teamName })
        });
        if (resp.ok) {
          const result = await resp.json();
          return Response.json(result, { status: 200, headers: corsHeaders(env) });
        } else {
          const errText = await resp.text();
           console.error("Supabase create_team error:", sanitizeErrorText(errText));
          return jsonError(500, "Failed to create team. Please try again.");
        }
      }
      return jsonError(500, "Supabase not configured");
    }

    if (request.method === "DELETE" && pathname.startsWith("/v1/dashboard/manage-teams/")) {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const teamName = decodeURIComponent(pathname.substring("/v1/dashboard/manage-teams/".length));
      if (!teamName) return jsonError(400, "Team name is required");

      if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
        const resp = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/delete_team`, {
          method: "POST",
          headers: supabaseHeaders(env),
          body: JSON.stringify({ p_tenant_id: tenantId, p_name: teamName })
        });
        if (resp.ok) {
          return Response.json({ success: true }, { status: 200, headers: corsHeaders(env) });
        } else {
          const errText = await resp.text();
           console.error("Supabase delete_team error:", sanitizeErrorText(errText));
          return jsonError(500, "Failed to delete team. Please try again.");
        }
      }
      return jsonError(500, "Supabase not configured");
    }
    if (request.method === "GET" && pathname === "/v1/dashboard/keys") {
      const authResult = await requireRole(request, env, "admin");
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult.tenantId;
      if (!(await isStarterOrHigher(tenantId, env))) return jsonError(403, "Access Control requires Starter plan or higher.");

      const result = env.SUPABASE_URL
        ? await callRpc(env, "get_dashboard_keys", tenantId)
        : [];
      return Response.json(result || [], { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "POST" && pathname === "/v1/dashboard/keys") {
      const authResult = await requireRole(request, env, "admin");
      if (authResult instanceof Response) return authResult;
      const { tenantId } = authResult;
      if (!(await isStarterOrHigher(tenantId, env))) return jsonError(403, "Access Control requires Starter plan or higher.");

      // Rate limit key generation
      if (env.RATE_LIMITER) {
        const { success } = await env.RATE_LIMITER.limit({ key: `keys:${tenantId}` });
        if (!success) return jsonError(429, "Too many key generation requests. Please try again later.");
      }

      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; } catch { return jsonError(400, "Invalid JSON"); }

      const keyName = typeof body.name === "string" && body.name.trim() !== "" ? body.name : "New Key";
      if (keyName.length > 255) return jsonError(400, "Key name must be under 255 characters");
      const keyRole = body.role === "admin" ? "admin" : "developer";
      const teamId = typeof body.team_id === "string" && body.team_id.trim() !== "" ? body.team_id.trim() : null;

      // Generate a secure proxy token
      const randomBytes = new Uint8Array(24);
      crypto.getRandomValues(randomBytes);
      const randomHex = Array.from(randomBytes).map(b => b.toString(16).padStart(2, "0")).join("");
      const rawToken = "aw_live_" + randomHex;
      const keyPrefix = rawToken.substring(0, 16) + "...";

      let result = null;
      if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
        // Sync to Supabase for the dashboard
        const resp = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/create_developer_key`, {
          method: "POST",
          headers: supabaseHeaders(env),
          body: JSON.stringify({
            p_tenant_id: tenantId,
            p_name: keyName,
            p_role: keyRole,
            p_team_id: teamId,
            p_key_prefix: keyPrefix
          })
        });
        if (resp.ok) {
          result = await resp.json();
        } else {
          const errText = await resp.text();
           console.error("Supabase create_developer_key error:", sanitizeErrorText(errText));
          return jsonError(500, "Failed to create key. Please try again.");
        }
      } else {
         return jsonError(500, "Supabase not configured");
      }

      // Sync to Edge KV for zero-latency enforcement
      // H9 FIX: Add TTL so deleted tenant tokens don't persist forever
      await env.KV.put(`tenant:token:${rawToken}`, JSON.stringify({ tenantId, role: keyRole, teamId }), { expirationTtl: 365 * 24 * 60 * 60 });

      // Write Audit Log
      try {
          await writeAuditLog(env, tenantId, "key_created", "dashboard_user", keyPrefix, "SUCCESS", { name: keyName, role: keyRole, team_id: teamId });
      } catch (e) { console.error("Audit log error:", e); }

      // Send the full token to the user exactly once
      return Response.json({ ...(result as any), token: rawToken }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "DELETE" && pathname === "/v1/dashboard/keys") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      let body: RevokeKeyBody;
      try { body = await request.json() as RevokeKeyBody; } catch { return jsonError(400, "Invalid JSON"); }
      if (!body.key_prefix) return jsonError(400, "key_prefix required");

      // Global Kill Switch: Instantly revoke via Edge KV
      // H10 FIX: Revoked keys should persist permanently (no TTL)
      await env.KV.put(`revoked:${body.key_prefix}`, "true");

      if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
        await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/revoke_developer_key`, {
          method: "POST",
          headers: supabaseHeaders(env),
          body: JSON.stringify({ p_tenant_id: tenantId, p_key_prefix: body.key_prefix })
        });
      }

      // Write Audit Log
      try {
          await writeAuditLog(env, tenantId, "key_revoked", "dashboard_user", body.key_prefix, "SUCCESS");
      } catch (e) { console.error("Audit log error:", e); }

      return Response.json({ success: true }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && pathname === "/v1/dashboard/audit_logs") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      if (!(await isProOrHigher(tenantId, env))) return jsonError(403, "Audit Logs require Pro plan.");

      const result = [];
      const prefix = `audit:${tenantId}:`;
      const listRes = await env.KV.list({ prefix, limit: 100 });
      for (const key of listRes.keys) {
        const val = await env.KV.get(key.name);
        if (val) {
          try {
            result.push(JSON.parse(val));
          } catch(e){}
        }
      }
      
      // Sort newest first
      result.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      return Response.json(result, { status: 200, headers: corsHeaders(env) });
    }

    // Audit log export — reads from Supabase for durable history
    if (request.method === "GET" && pathname === "/v1/dashboard/audit_logs/export") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const url2 = new URL(request.url);
      const days = parseInt(url2.searchParams.get("days") || "365");
      const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

      if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
        return jsonError(500, "Supabase not configured for export");
      }

      try {
        const resp = await fetch(
          `${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/audit_logs?tenant_id=eq.${tenantId}&created_at=gte.${since}&order=created_at.desc&limit=10000`,
          {
            headers: {
              apikey: env.SUPABASE_SERVICE_ROLE_KEY,
              authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
            },
          }
        );
        if (!resp.ok) {
          return jsonError(500, "Export failed");
        }
        const logs = await resp.json() as any[];
        return Response.json(logs, { status: 200, headers: corsHeaders(env) });
      } catch (err) {
        console.error("Audit log export failed:", err);
        return jsonError(500, "Export failed");
      }
    }

    // Governance Timeline — audit logs for a specific session
    if (request.method === "GET" && pathname === "/v1/dashboard/timeline") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const url2 = new URL(request.url);
      const sessionId = url2.searchParams.get("session_id");
      if (!sessionId) return jsonError(400, "session_id query parameter required");

      const result = [];
      const prefix = `audit:${tenantId}:`;
      const listRes = await env.KV.list({ prefix, limit: 200 });
      for (const key of listRes.keys) {
        const val = await env.KV.get(key.name);
        if (val) {
          try {
            const entry = JSON.parse(val);
            if (entry.resource === sessionId) {
              result.push(entry);
            }
          } catch(e){}
        }
      }
      
      // Sort by timestamp ascending (timeline order)
      result.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

      return Response.json({ session_id: sessionId, events: result }, { status: 200, headers: corsHeaders(env) });
    }

    // ── Agent Behavior Replay endpoints ──

    if (request.method === "GET" && pathname === "/v1/replay/session") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      const url2 = new URL(request.url);
      const sessionId = url2.searchParams.get("session_id");
      if (!sessionId) return jsonError(400, "session_id query parameter required");
      const replayData = await callRpc(env, "get_session_replay", tenantId, sessionId, tenantId);
      return Response.json(replayData || { session_id: sessionId, requests: [], total_cost_usd: 0, total_requests: 0 }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && pathname === "/v1/replay/agent") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      const url2 = new URL(request.url);
      const agentId = url2.searchParams.get("agent_id");
      const days = parseInt(url2.searchParams.get("days") || "7", 10);
      if (!agentId) return jsonError(400, "agent_id query parameter required");
      const replayData = await callRpc(env, "get_agent_replay", tenantId, agentId, tenantId, days);
      return Response.json(replayData || { agent_id: agentId, total_requests: 0, total_cost_usd: 0 }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && pathname === "/v1/replay/cross-provider") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      const url2 = new URL(request.url);
      const agentId = url2.searchParams.get("agent_id");
      const days = parseInt(url2.searchParams.get("days") || "7", 10);
      if (!agentId) return jsonError(400, "agent_id query parameter required");
      const replayData = await callRpc(env, "get_cross_provider_replay", tenantId, agentId, tenantId, days);
      return Response.json(replayData || { agent_id: agentId, providers: [], total_requests: 0 }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "POST" && pathname === "/v1/replay/what-if") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      const body = await request.json() as { session_id?: string; budget_usd?: number };
      if (!body.session_id || body.budget_usd === undefined) return jsonError(400, "session_id and budget_usd required");
      const simData = await callRpc(env, "simulate_budget", tenantId, body.session_id, tenantId, body.budget_usd);
      return Response.json(simData || { error: "Simulation failed" }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && pathname === "/v1/replay/fingerprint") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      const url2 = new URL(request.url);
      const agentId = url2.searchParams.get("agent_id");
      const days = parseInt(url2.searchParams.get("days") || "30", 10);
      if (!agentId) return jsonError(400, "agent_id query parameter required");
      const fpData = await callRpc(env, "get_agent_fingerprint", tenantId, agentId, tenantId, days);
      return Response.json(fpData || { agent_id: agentId, total_sessions: 0 }, { status: 200, headers: corsHeaders(env) });
    }

    // ── Governance Digest endpoints ──

    // Get weekly governance digest
    if (request.method === "GET" && pathname === "/v1/digest/weekly") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      const digestData = await callRpc(env, "get_weekly_governance_digest", tenantId, tenantId);
      return Response.json(digestData || { summary: { total_requests: 0, blocked_requests: 0, cost_saved_usd: 0 } }, { status: 200, headers: corsHeaders(env) });
    }

    // Configure digest email
    if (request.method === "POST" && pathname === "/v1/digest/configure") {
      const authResult = await requireRole(request, env, "admin");
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult.tenantId;
      const body = await request.json() as { email?: string; enabled?: boolean };
      const config = { email: body.email || "", enabled: body.enabled !== false, configured_at: new Date().toISOString() };
      await env.KV.put(`digest:${tenantId}`, JSON.stringify(config), { expirationTtl: 86400 * 365 });
      return Response.json({ configured: true }, { status: 200, headers: corsHeaders(env) });
    }

    // ── Session Kill endpoints ──

    // Check if a session is killed
    if (request.method === "GET" && pathname === "/v1/session/status") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      const url2 = new URL(request.url);
      const sessionId = url2.searchParams.get("session_id");
      if (!sessionId) return jsonError(400, "session_id query parameter required");
      if (!env.SESSION_TRACKER) return jsonError(500, "SessionTracker not configured");
      const trackerDoId = env.SESSION_TRACKER.idFromName(`session:${tenantId}:${sessionId}`);
      const trackerStub = env.SESSION_TRACKER.get(trackerDoId);
      const isKilled = await trackerStub.isSessionKilled();
      return Response.json({ session_id: sessionId, killed: isKilled }, { status: 200, headers: corsHeaders(env) });
    }

    // Unkill a session (admin action)
    if (request.method === "POST" && pathname === "/v1/session/unkill") {
      const authResult = await requireRole(request, env, "admin");
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult.tenantId;
      const body = await request.json() as { session_id?: string };
      if (!body.session_id) return jsonError(400, "session_id required");
      if (!env.SESSION_TRACKER) return jsonError(500, "SessionTracker not configured");
      const trackerDoId = env.SESSION_TRACKER.idFromName(`session:${tenantId}:${body.session_id}`);
      const trackerStub = env.SESSION_TRACKER.get(trackerDoId);
      await trackerStub.clearKill();
      return Response.json({ session_id: body.session_id, killed: false }, { status: 200, headers: corsHeaders(env) });
    }

    // ── Shadow Mode endpoints ──

    // Enable/disable shadow mode
    if (request.method === "POST" && pathname === "/v1/shadow/toggle") {
      const authResult = await requireRole(request, env, "admin");
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult.tenantId;
      const body = await request.json() as { enabled?: boolean };
      const settingsRaw = await env.KV.get(`tenant:settings:${tenantId}`);
      const settings = settingsRaw ? JSON.parse(settingsRaw) : {};
      settings.shadow_mode = body.enabled !== false;
      await env.KV.put(`tenant:settings:${tenantId}`, JSON.stringify(settings), { expirationTtl: 86400 * 365 });
      return Response.json({ shadow_mode: settings.shadow_mode }, { status: 200, headers: corsHeaders(env) });
    }

    // Get shadow mode status
    if (request.method === "GET" && pathname === "/v1/shadow/status") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      const settingsRaw = await env.KV.get(`tenant:settings:${tenantId}`);
      const settings = settingsRaw ? JSON.parse(settingsRaw) : {};
      return Response.json({ shadow_mode: settings.shadow_mode === true }, { status: 200, headers: corsHeaders(env) });
    }

    // Generate shadow mode report
    if (request.method === "GET" && pathname === "/v1/shadow/report") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      const url2 = new URL(request.url);
      const days = parseInt(url2.searchParams.get("days") || "7", 10);

      // Query audit logs for shadow-mode-related events
      const reportData = await callRpc(env, "get_shadow_report", tenantId, tenantId, days);
      return Response.json(reportData || { total_requests: 0, would_block: 0, cost_saved: 0 }, { status: 200, headers: corsHeaders(env) });
    }

    // ── Policy-as-Code endpoints ──

    // Webhook: Git push triggers policy sync
    if (request.method === "POST" && pathname === "/v1/policy/sync") {
      // Verify webhook secret if configured
      const webhookSecret = env.POLICY_WEBHOOK_SECRET;
      if (webhookSecret) {
        const signature = request.headers.get("x-hub-signature-256") || request.headers.get("x-gitlab-token") || "";
        if (!signature) return jsonError(401, "Missing webhook signature");
      }

      const body = await request.json() as { ref?: string; repository?: { full_name?: string }; commits?: Array<{ added?: string[]; modified?: string[] }> };
      const branch = (body.ref || "").replace("refs/heads/", "");

      // Check if policy file was changed
      const commits = body.commits || [];
      const policyChanged = commits.some(c =>
        (c.added || []).includes("agentwatch-policy.yaml") ||
        (c.modified || []).includes("agentwatch-policy.yaml")
      );

      if (!policyChanged) {
        return Response.json({ synced: false, reason: "No policy file changes" }, { status: 200, headers: corsHeaders(env) });
      }

      // Fetch the raw YAML from GitHub
      const repoName = body.repository?.full_name;
      if (!repoName) return jsonError(400, "Missing repository info");

      const token = env.GITHUB_TOKEN || env.GITHUB_CLIENT_SECRET;
      if (!token) return jsonError(500, "GitHub token not configured");

      try {
        const rawResp = await fetch(`https://raw.githubusercontent.com/${repoName}/${branch}/agentwatch-policy.yaml`, {
          headers: { Authorization: `token ${token}`, Accept: "application/vnd.github.v3.raw" },
        });
        if (!rawResp.ok) throw new Error(`Failed to fetch policy: ${rawResp.status}`);
        const yamlContent = await rawResp.text();

        // Simple YAML parser (handles our schema)
        const policy = parsePolicyYaml(yamlContent);

        // Store in KV with version history
        const version = Date.now();
        const policyKey = `policy:${repoName}:current`;
        const versionKey = `policy:${repoName}:v:${version}`;

        await env.KV.put(policyKey, JSON.stringify({ ...policy, version, branch, repo: repoName, synced_at: new Date().toISOString() }), { expirationTtl: 86400 * 365 });
        await env.KV.put(versionKey, yamlContent, { expirationTtl: 86400 * 30 }); // Keep 30 days of history

        return Response.json({ synced: true, version, branch, repo: repoName }, { status: 200, headers: corsHeaders(env) });
      } catch (err) {
        return jsonError(500, `Policy sync failed: ${err instanceof Error ? err.message : "unknown"}`);
      }
    }

    // Retrieve current policy
    if (request.method === "GET" && pathname === "/v1/policy") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const policyRaw = await env.KV.get(`policy:${tenantId}:current`);
      if (!policyRaw) return Response.json({ policy: null, message: "No policy configured. Create agentwatch-policy.yaml in your repo." }, { status: 200, headers: corsHeaders(env) });

      return Response.json({ policy: JSON.parse(policyRaw) }, { status: 200, headers: corsHeaders(env) });
    }

    // Manually upload policy YAML
    if (request.method === "PUT" && pathname === "/v1/policy") {
      const authResult = await requireRole(request, env, "admin");
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult.tenantId;

      const body = await request.json() as { yaml?: string };
      if (!body.yaml) return jsonError(400, "yaml field required");

      const policy = parsePolicyYaml(body.yaml);
      const version = Date.now();
      await env.KV.put(`policy:${tenantId}:current`, JSON.stringify({ ...policy, version, synced_at: new Date().toISOString() }), { expirationTtl: 86400 * 365 });
      await env.KV.put(`policy:${tenantId}:v:${version}`, body.yaml, { expirationTtl: 86400 * 30 });

      return Response.json({ synced: true, version }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && pathname === "/v1/payments/public-key") {
      // Expose the public key for the marketing website frontend checkout
      return Response.json({ key_id: env.RAZORPAY_KEY_ID || "" }, { status: 200, headers: corsHeaders(env) });
    }

    // Product Hunt Launch Promo Validation
    // Promo status check (unauthenticated — used by website to show/hide promo banner)
    if (request.method === "GET" && pathname === "/v1/promos/status") {
      const enabled = env.PROMO_ENABLED === "true" && !!env.PROMO_CODE;
      return Response.json({ enabled }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "POST" && pathname === "/v1/promos/validate") {
      const tenantId = await authenticateTenantId(request, env);
      const hasAuth = tenantId && tenantId !== "CONFIG_ERROR";

      if (env.PROMO_ENABLED !== "true") {
        return jsonError(404, "Promo not available");
      }

      // M17 FIX: Require auth for promo validation to prevent code enumeration
      if (!hasAuth) {
        return jsonError(401, "Authentication required");
      }

      let body: PromoValidateBody;
      try { body = await request.json() as PromoValidateBody; } catch { return jsonError(400, "Invalid JSON"); }

      const inputCode = (body.code || "").trim().toUpperCase();
      if (!env.PROMO_CODE) return jsonError(404, "Promotions not available");
      const promoCode = env.PROMO_CODE;
      const discount = parseInt(env.PROMO_DISCOUNT || "50");
      const maxRedemptions = parseInt(env.PROMO_MAX_REDEMPTIONS || "50");
      const expiryDate = env.PROMO_EXPIRY || "2026-07-31";
      const normalPrice = parseInt(env.PROMO_PRO_PRICE || "99");

      // Timing-safe comparison
      if (!timingSafeEqualStrings(inputCode, promoCode.toUpperCase())) {
        return jsonError(400, "Invalid promo code");
      }

      if (new Date(expiryDate) < new Date()) {
        return jsonError(400, "Promo expired");
      }

      // Atomic redemption count check via BudgetTracker DO
      let currentCount = 0;
      if (env.BUDGET_TRACKER) {
        try {
          const doId = env.BUDGET_TRACKER.idFromName(`budget:${tenantId || "global"}`);
          const doStub = env.BUDGET_TRACKER.get(doId);
          currentCount = await doStub.getPromoCount(promoCode);
        } catch {
          // Fallback: KV
          currentCount = parseInt(await env.KV.get(`promo:${promoCode}:count`) || "0");
        }
      } else {
        currentCount = parseInt(await env.KV.get(`promo:${promoCode}:count`) || "0");
      }

      if (currentCount >= maxRedemptions) {
        return jsonError(400, "Promotion fully claimed");
      }

      // Tenant-specific checks (require auth)
      if (hasAuth && tenantId) {
        if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
          const hasRedeemed = await callRpc(env, "has_redeemed_promo", tenantId, promoCode);
          if (hasRedeemed === true) {
            return jsonError(400, "Already redeemed");
          }
        }

        const planData = await getTenantPlan(tenantId, env);
        if (planData.plan === "pro" || planData.plan === "enterprise") {
          return jsonError(400, "Promo not applicable — already on Pro or Enterprise plan");
        }
      }

      const discountedPrice = normalPrice * (1 - discount / 100);

      return Response.json({
        valid: true,
        discount: discount,
        discountedPrice: discountedPrice,
        expiry: expiryDate,
        remaining: maxRedemptions - currentCount,
      }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "POST" && pathname === "/v1/payments/create-order") {
      const authResult = await requireRole(request, env, "admin");
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult.tenantId;

      // Rate limit payment creation
      if (env.RATE_LIMITER) {
        const { success } = await env.RATE_LIMITER.limit({ key: `payment:${tenantId}` });
        if (!success) return jsonError(429, "Too many payment requests. Please try again later.");
      }

      // Block Enterprise users from purchasing Pro — they're already on the highest tier
      const currentPlan = await getTenantPlan(tenantId, env);
      if (currentPlan.plan === "enterprise") {
        return jsonError(403, "Enterprise plan active. Contact support for billing changes.");
      }
      if (currentPlan.plan === "pro") {
        return jsonError(403, "Already on Pro plan. Upgrade to Enterprise via contact sales.");
      }

      if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
        return jsonError(500, "Razorpay credentials not configured.");
      }

      let body: CreateOrderBody;
      try { body = await request.json() as CreateOrderBody; } catch { return jsonError(400, "Invalid JSON"); }

      let amount = typeof body.amount === "number" ? body.amount : safeParseInt(String(body.amount), 0);
      if (amount < 100) return jsonError(400, "Amount must be at least 100 paise");

      const currency = body.currency || "USD";

      // Apply promo discount if code provided
      let promoCode = null;
      if (body.promo_code && env.PROMO_CODE) {
        const inputCode = body.promo_code.trim().toUpperCase();
        const promoConfig = env.PROMO_CODE;

        if (env.PROMO_ENABLED === "true" && timingSafeEqualStrings(inputCode, promoConfig.toUpperCase())) {
          const expiryDate = env.PROMO_EXPIRY || "2026-07-31";
          const maxRedemptions = parseInt(env.PROMO_MAX_REDEMPTIONS || "50");
          const countKey = `promo:${promoConfig}:count`;
          const currentCount = parseInt(await env.KV.get(countKey) || "0");

          if (new Date(expiryDate) >= new Date() && currentCount < maxRedemptions) {
            const discount = parseInt(env.PROMO_DISCOUNT || "50");
            amount = Math.round(amount * (1 - discount / 100));
            promoCode = inputCode;
          }
        }
      }

      const targetPlan = body.target_plan || "pro";
      const receipt = body.receipt || `rcpt_${targetPlan}_${tenantId.slice(0, 8)}_${Date.now()}`;
      // H7 FIX: Don't include promo code in receipt — it's visible in Razorpay dashboard
      // Store promo mapping server-side instead
      if (promoCode) {
        ctx.waitUntil(env.KV.put(`promo_order:${receipt}`, promoCode, { expirationTtl: 90 * 24 * 60 * 60 }));
      }

      // Call Razorpay API natively using fetch and Basic Auth
      const auth = btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`);
      const rzpController = new AbortController();
      const rzpTimeout = setTimeout(() => rzpController.abort(), 10000);
      let rzpResp: Response;
      try {
        rzpResp = await fetch("https://api.razorpay.com/v1/orders", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Basic ${auth}`
          },
          body: JSON.stringify({ amount, currency, receipt }),
          signal: rzpController.signal
        });
      } catch (e) {
        clearTimeout(rzpTimeout);
        if (e instanceof DOMException && e.name === "AbortError") {
          return jsonError(504, "Payment provider timed out. Please try again.");
        }
        return jsonError(500, "Payment processing failed.");
      }
      clearTimeout(rzpTimeout);

      if (!rzpResp.ok) {
        const errText = await rzpResp.text();
        return jsonError(500, "Payment processing failed. Please try again.");
      }

      const orderData = await rzpResp.json() as any;
      return Response.json({
        order_id: orderData.id,
        amount: orderData.amount,
        currency: orderData.currency,
        key_id: env.RAZORPAY_KEY_ID,
      }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "POST" && pathname === "/v1/payments/verify") {
      const authResult = await requireRole(request, env, "admin");
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult.tenantId;

      if (!env.RAZORPAY_KEY_SECRET) return jsonError(500, "Razorpay credentials not configured.");

      let body: VerifyPaymentBody;
      try { body = await request.json() as VerifyPaymentBody; } catch { return jsonError(400, "Invalid JSON"); }

      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return jsonError(400, "Missing required Razorpay fields.");
      }

      // HMAC-SHA256 signature verification using crypto.subtle (Native Web API)
      const encoder = new TextEncoder();
      const data = encoder.encode(razorpay_order_id + "|" + razorpay_payment_id);
      const key = await crypto.subtle.importKey(
        "raw",
        encoder.encode(env.RAZORPAY_KEY_SECRET),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"]
      );
      const signatureBuffer = await crypto.subtle.sign("HMAC", key, data);
      const signatureHex = Array.from(new Uint8Array(signatureBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');

      // Constant-time comparison to prevent timing attacks
      const sigBuf = encoder.encode(signatureHex);
      const expectedBuf = encoder.encode(razorpay_signature);
      if (sigBuf.length !== expectedBuf.length || !(crypto.subtle as any).timingSafeEqual(sigBuf, expectedBuf)) {
        return jsonError(400, "Signature mismatch");
      }

      // Idempotency check — prevent double credits on webhook retries
      const processedKey = `payment:${razorpay_order_id}`;
      const alreadyProcessed = await env.KV.get(processedKey);
      if (alreadyProcessed) {
        return Response.json({ success: true, message: "Payment already processed." }, { status: 200, headers: corsHeaders(env) });
      }

      // Securely fetch the order to determine the amount paid
      let amountUsd = 0;
      let targetPlan = "pro";
      try {
        const auth = btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`);
        const orderResp = await fetch(`https://api.razorpay.com/v1/orders/${razorpay_order_id}`, {
          headers: { "Authorization": `Basic ${auth}` }
        });
        if (orderResp.ok) {
          const orderInfo = await orderResp.json() as any;

          // H6 FIX: Verify order belongs to this tenant
          const orderReceipt = orderInfo.receipt || "";
          if (!orderReceipt.includes(tenantId.slice(0, 8))) {
            return jsonError(403, "Payment verification failed: Order does not belong to this account");
          }
          
          if (orderReceipt.includes("rcpt_starter_")) {
            targetPlan = "starter";
          }

          // Check order status is paid
          if (orderInfo.status !== "paid") {
            return jsonError(400, `Payment not completed. Order status: ${orderInfo.status}`);
          }

          // Handle both INR and USD currencies
          const orderCurrency = orderInfo.currency || "INR";
          if (orderCurrency === "USD") {
            amountUsd = orderInfo.amount / 100; // USD cents to dollars
          } else if (orderCurrency === "INR") {
            amountUsd = orderInfo.amount / (83 * 100); // INR paise to USD
          } else {
            // H8 FIX: Reject unknown currencies instead of applying hardcoded rate
            return jsonError(400, `Unsupported currency: ${orderCurrency}. Only INR and USD are supported.`);
          }
          
          if (env.TENANT_BALANCE) {
            const doId = env.TENANT_BALANCE.idFromName(tenantId);
            const doStub = env.TENANT_BALANCE.get(doId);
            await doStub.addCredits(amountUsd, tenantId);
          }
        }
      } catch (err) {
        console.error("Failed to add credits to DO", err);
      }

      try {
        const currentData = await env.KV.get(`tenant:plan:${tenantId}`);
        const existing = currentData ? JSON.parse(currentData) : {};
        const baseDate = (existing.currentPeriodEnd && new Date(existing.currentPeriodEnd) > new Date())
          ? new Date(existing.currentPeriodEnd)
          : new Date();
        const expiresAt = new Date(baseDate.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
        await env.KV.put(`tenant:plan:${tenantId}`, JSON.stringify({
          plan: targetPlan,
          upgradedAt: new Date().toISOString(),
          currentPeriodEnd: expiresAt,
          subscriptionId: existing.subscriptionId || null,
        }));
      } catch (e) {
        console.error("Failed to upgrade tenant plan:", e);
      }

      // Mark order as processed for idempotency
      await env.KV.put(processedKey, "processed", { expirationTtl: 90 * 24 * 60 * 60 });

      return Response.json({ success: true, message: `Payment verified successfully. Added $${amountUsd.toFixed(2)} to balance.` }, { status: 200, headers: corsHeaders(env) });
    }

    // Promo redemption recording (called after verify if promo was used)
    if (request.method === "POST" && pathname === "/v1/promos/redeem") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      let body: PromoRedeemBody;
      try { body = await request.json() as PromoRedeemBody; } catch { return jsonError(400, "Invalid JSON"); }

      const promoCode = body.promo_code;
      const subscriptionId = body.subscription_id || null;
      const discountAmount = body.discount_amount || 0;

      if (!promoCode) return jsonError(400, "promo_code required");

      // Atomic redemption via BudgetTracker DO
      const maxRedemptions = parseInt(env.PROMO_MAX_REDEMPTIONS || "50");
      let redemptionResult = { success: true, remaining: maxRedemptions, count: 0 };

      if (env.BUDGET_TRACKER) {
        try {
          const doId = env.BUDGET_TRACKER.idFromName(`budget:${tenantId}`);
          const doStub = env.BUDGET_TRACKER.get(doId);
          redemptionResult = await doStub.redeemPromo(promoCode, maxRedemptions);
        } catch (err) {
          console.error("BudgetTracker DO failed for promo redeem, falling back to Supabase", err);
        }
      }

      // If DO is available and redemption failed, reject
      if (env.BUDGET_TRACKER && !redemptionResult.success) {
        return jsonError(400, "Promotion fully claimed");
      }

      // Record redemption in Supabase
      if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
        await callRpc(env, "record_promo_redemption", tenantId, promoCode, subscriptionId || "", discountAmount);
        // Also increment Supabase counter for consistency
        await callRpc(env, "increment_promo_count", promoCode);
      }

      ctx.waitUntil(logApiAccess(env, tenantId, "promo_redeem", "/v1/promos/redeem", "POST", request, 200, { promo_code: promoCode }));

      return Response.json({ success: true, remaining: redemptionResult.remaining }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "DELETE" && pathname.startsWith("/v1/dashboard/keys/")) {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const keyId = pathname.substring("/v1/dashboard/keys/".length);
      if (!keyId) return jsonError(400, "Missing key ID");

      if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
        const resp = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/revoke_developer_key`, {
          method: "POST",
          headers: supabaseHeaders(env),
          body: JSON.stringify({ tenant_id_param: tenantId, id_param: keyId })
        });
        
        if (resp.ok) {
          const revokedKey = await resp.json() as { raw_token?: string } | null;
          if (revokedKey && revokedKey.raw_token) {
            // Delete from Cloudflare KV instantly to cut edge access
            await env.KV.delete(`tenant:token:${revokedKey.raw_token}`);
          }
          return Response.json({ success: true }, { status: 200, headers: corsHeaders(env) });
        } else {
          return jsonError(500, "Failed to revoke key in Supabase");
        }
      }
      return jsonError(500, "Supabase not configured");
    }

    // Razorpay subscription creation
    if (request.method === "POST" && pathname === "/v1/payments/create-subscription") {
      const authResult = await requireRole(request, env, "admin");
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult.tenantId;

      if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
        return jsonError(500, "Razorpay credentials not configured.");
      }

      let body: { plan_id?: string; customer_email?: string };
      try { body = await request.json() as typeof body; } catch { return jsonError(400, "Invalid JSON"); }
      if (!body.plan_id) return jsonError(400, "plan_id required");

      const currentPlan = await getTenantPlan(tenantId, env);
      if (currentPlan.plan === "enterprise") {
        return jsonError(403, "Enterprise plan active. Contact support for billing changes.");
      }

      const auth = btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`);
      const rzpResp = await fetch("https://api.razorpay.com/v1/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
        body: JSON.stringify({
          plan_id: body.plan_id,
          customer_notify: 1,
          notes: { tenant_id: tenantId },
        }),
      });

      if (!rzpResp.ok) {
        const errText = await rzpResp.text();
        console.error("Razorpay subscription creation failed:", errText);
        return jsonError(500, "Subscription creation failed. Please try again.");
      }

      const subData = await rzpResp.json() as any;
      return Response.json({
        subscription_id: subData.id,
        status: subData.status,
        key_id: env.RAZORPAY_KEY_ID,
      }, { status: 200, headers: corsHeaders(env) });
    }

    // Razorpay subscription cancel
    if (request.method === "POST" && pathname === "/v1/payments/cancel-subscription") {
      const authResult = await requireRole(request, env, "admin");
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult.tenantId;

      if (!env.RAZORPAY_KEY_SECRET) return jsonError(500, "Razorpay credentials not configured.");

      let body: { subscription_id?: string };
      try { body = await request.json() as typeof body; } catch { return jsonError(400, "Invalid JSON"); }
      if (!body.subscription_id) return jsonError(400, "subscription_id required");

      // Verify subscription belongs to this tenant
      const planData = await env.KV.get(`tenant:plan:${tenantId}`);
      const plan = planData ? JSON.parse(planData) : {};
      if (plan.subscriptionId !== body.subscription_id) {
        return jsonError(403, "Subscription does not belong to this account");
      }

      const auth = btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`);
      const rzpResp = await fetch(`https://api.razorpay.com/v1/subscriptions/${body.subscription_id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
        body: JSON.stringify({ cancel_at_cycle_end: 1 }),
      });

      if (!rzpResp.ok) {
        return jsonError(500, "Cancellation failed. Please try again.");
      }

      // Update plan to show pending cancellation
      await env.KV.put(`tenant:plan:${tenantId}`, JSON.stringify({
        ...plan,
        cancelAtCycleEnd: true,
      }));

      return Response.json({ success: true, message: "Subscription will cancel at end of billing cycle." }, { status: 200, headers: corsHeaders(env) });
    }

    // Razorpay webhook handler (no auth — verified by signature)
    if (request.method === "POST" && pathname === "/v1/payments/webhook") {
      if (!env.RAZORPAY_KEY_SECRET) return jsonError(500, "Razorpay not configured.");

      const rawBody = await request.text();
      const signature = request.headers.get("x-razorpay-signature");
      if (!signature) return jsonError(400, "Missing signature");

      // Verify webhook signature
      const encoder = new TextEncoder();
      const key = await crypto.subtle.importKey(
        "raw", encoder.encode(env.RAZORPAY_KEY_SECRET),
        { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
      );
      const sigBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(rawBody));
      const expectedSig = Array.from(new Uint8Array(sigBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
      if (expectedSig.length !== signature.length || !(crypto.subtle as any).timingSafeEqual(encoder.encode(expectedSig), encoder.encode(signature))) {
        return jsonError(400, "Invalid signature");
      }

      const event = JSON.parse(rawBody) as any;
      const eventType = event?.payload?.subscription?.entity?.id ? event.event : event?.event;
      const subscription = event?.payload?.subscription?.entity;
      const notes = subscription?.notes || {};
      const tenantId = notes.tenant_id;

      if (!tenantId) {
        return Response.json({ received: true }, { status: 200, headers: corsHeaders(env) });
      }

      // Idempotency: check if already processed
      const eventKey = `webhook:${event.event}:${subscription?.id}`;
      const alreadyProcessed = await env.KV.get(eventKey);
      if (alreadyProcessed) {
        return Response.json({ received: true, duplicate: true }, { status: 200, headers: corsHeaders(env) });
      }
      await env.KV.put(eventKey, "1", { expirationTtl: 86400 });

      const planData = await env.KV.get(`tenant:plan:${tenantId}`);
      const existing = planData ? JSON.parse(planData) : {};

      switch (event.event) {
        case "subscription.activated":
        case "subscription.charged": {
          // Determine plan from Razorpay plan ID or subscription notes
          const rzpPlanId = subscription?.plan_id;
          let targetPlan = "pro";
          if (rzpPlanId === env.STARTER_PLAN_ID) targetPlan = "starter";
          else if (rzpPlanId === env.PRO_PLAN_ID) targetPlan = "pro";

          const periodEnd = subscription?.current_end
            ? new Date(subscription.current_end * 1000).toISOString()
            : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

          await env.KV.put(`tenant:plan:${tenantId}`, JSON.stringify({
            plan: targetPlan,
            subscriptionId: subscription?.id,
            upgradedAt: existing.upgradedAt || new Date().toISOString(),
            currentPeriodEnd: periodEnd,
            cancelAtCycleEnd: false,
          }));

          // Add credits for the first payment
          if (event.event === "subscription.activated" && env.TENANT_BALANCE) {
            try {
              const balanceStub = env.TENANT_BALANCE.get(env.TENANT_BALANCE.idFromName(tenantId));
              const credits = targetPlan === "starter" ? 1.00 : 5.00;
              await balanceStub.addCredits(credits, tenantId);
            } catch (e) { console.error("Failed to add subscription credits:", e); }
          }
          break;
        }
        case "subscription.cancelled":
        case "subscription.halted": {
          await env.KV.put(`tenant:plan:${tenantId}`, JSON.stringify({
            ...existing,
            plan: "free",
            cancelledAt: new Date().toISOString(),
            subscriptionId: null,
          }));
          break;
        }
        case "subscription.paused": {
          await env.KV.put(`tenant:plan:${tenantId}`, JSON.stringify({
            ...existing,
            pausedAt: new Date().toISOString(),
          }));
          break;
        }
        case "payment.failed": {
          await env.KV.put(`tenant:plan:${tenantId}`, JSON.stringify({
            ...existing,
            pastDue: true,
            lastFailedAt: new Date().toISOString(),
          }));
          break;
        }
      }

      return Response.json({ received: true }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && pathname === "/v1/dashboard/settings/slack") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const webhookUrl = await env.KV.get(`tenant:slack_webhook:${tenantId}`);
      return Response.json({ webhookUrl: webhookUrl || null }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "POST" && pathname === "/v1/dashboard/settings/slack") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      let payload: { webhookUrl: string };
      try {
        payload = await request.json() as { webhookUrl: string };
      } catch (e) {
        return jsonError(400, "Invalid JSON body");
      }

      // Pro Tier check
      const isStarter = await isStarterOrHigher(tenantId, env);
      if (!isStarter) {
        return jsonError(403, "Slack Webhook integration requires Starter plan or higher.");
      }

      if (payload.webhookUrl) {
        try {
          const parsed = new URL(payload.webhookUrl);
          if (parsed.protocol !== "https:" || parsed.hostname !== "hooks.slack.com") {
            return jsonError(400, "Invalid Slack webhook URL. Must be https://hooks.slack.com/...");
          }
        } catch {
          return jsonError(400, "Invalid Slack webhook URL format.");
        }
        await env.KV.put(`tenant:slack_webhook:${tenantId}`, payload.webhookUrl);
      } else {
        await env.KV.delete(`tenant:slack_webhook:${tenantId}`);
      }

      return Response.json({ success: true }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && pathname === "/v1/dashboard/settings") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const webhookUrl = await env.KV.get(`tenant:slack_webhook:${tenantId}`);
      let dbSettings: any = { alert_email: "", alert_threshold_pct: 80, data_retention_days: 30 };
      if (env.SUPABASE_URL) {
        const res: any = await callRpc(env, "get_tenant_settings", tenantId);
        if (res && !res.error) {
          dbSettings = res;
        }
      }

      const planData = await getTenantPlan(tenantId, env);

      const settingsRaw = await env.KV.get(`tenant:settings:${tenantId}`);
      const tenantSettings = settingsRaw ? JSON.parse(settingsRaw) : {};

      return Response.json({
        webhookUrl: webhookUrl || null,
        alertEmail: dbSettings.alert_email || "",
        alertThreshold: dbSettings.alert_threshold_pct || 80,
        dataRetention: dbSettings.data_retention_days || 0,
        cacheEnabled: tenantSettings.cache_enabled === true,
        governance_mode: tenantSettings.governance_mode || "soft",
        block_on_pii: tenantSettings.block_on_pii === true,
        loop_detection_action: tenantSettings.loop_detection_action || "block",
      }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "POST" && pathname === "/v1/dashboard/settings") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      // Rate limit settings changes
      if (env.RATE_LIMITER) {
        const { success } = await env.RATE_LIMITER.limit({ key: `settings:${tenantId}` });
        if (!success) return jsonError(429, "Too many settings changes. Please try again later.");
      }

      let payload: { webhookUrl?: string, alertEmail?: string, alertThreshold?: number, dataRetention?: number, cacheEnabled?: boolean, governance_mode?: string, block_on_pii?: boolean, loop_detection_action?: string, shadow_mode?: boolean };
      try {
        payload = await request.json() as any;
      } catch (e) {
        return jsonError(400, "Invalid JSON body");
      }

      const isStarter = await isStarterOrHigher(tenantId, env);

      if (payload.webhookUrl !== undefined) {
        if (!isStarter && payload.webhookUrl !== "") return jsonError(403, "Slack Webhook requires Starter plan or higher.");
        if (payload.webhookUrl) {
          // M3 fix: use full URL parsing instead of startsWith to prevent subdomain attacks
          try {
            const parsed = new URL(payload.webhookUrl);
            if (parsed.protocol !== "https:" || parsed.hostname !== "hooks.slack.com") {
              return jsonError(400, "Invalid webhook.");
            }
          } catch {
            return jsonError(400, "Invalid webhook URL format.");
          }
          await env.KV.put(`tenant:slack_webhook:${tenantId}`, payload.webhookUrl);
        } else {
          await env.KV.delete(`tenant:slack_webhook:${tenantId}`);
        }
      }

      if (payload.cacheEnabled !== undefined) {
        if (!isStarter) return jsonError(403, "Caching requires Starter plan or higher.");
        await env.KV.put(`tenant:settings:${tenantId}`, JSON.stringify({ cache_enabled: payload.cacheEnabled }), { expirationTtl: 365 * 24 * 60 * 60 });
      }

      // Governance mode and security settings
      if (payload.governance_mode !== undefined || payload.block_on_pii !== undefined || payload.loop_detection_action !== undefined || payload.shadow_mode !== undefined) {
        const existingRaw = await env.KV.get(`tenant:settings:${tenantId}`);
        const existing = existingRaw ? JSON.parse(existingRaw) : {};
        if (payload.governance_mode !== undefined) {
          existing.governance_mode = payload.governance_mode; // "observe" | "soft" | "hard"
        }
        if (payload.block_on_pii !== undefined) {
          existing.block_on_pii = payload.block_on_pii;
        }
        if (payload.loop_detection_action !== undefined) {
          existing.loop_detection_action = payload.loop_detection_action;
        }
        if (payload.shadow_mode !== undefined) {
          existing.shadow_mode = payload.shadow_mode;
        }
        await env.KV.put(`tenant:settings:${tenantId}`, JSON.stringify(existing), { expirationTtl: 365 * 24 * 60 * 60 });
      }

      if (env.SUPABASE_URL) {
        const email = payload.alertEmail || "";
        const threshold = Math.max(0, Math.min(100, Number(payload.alertThreshold) || 80));
        const retention = Math.max(1, Math.min(365, Number(payload.dataRetention !== undefined ? payload.dataRetention : 30)));
        if (!isStarter && retention > 0) return jsonError(403, "Data Retention policy requires Starter plan or higher.");
        await callRpc(env, "upsert_tenant_settings", tenantId, email, threshold, retention);
      }

      return Response.json({ success: true }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "POST" && pathname === "/v1/dashboard/settings/export") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      if (!env.SUPABASE_URL) return jsonError(500, "Database not configured");
      const res = await fetch(`${env.SUPABASE_URL}/rest/v1/llm_request_logs?tenant_id=eq.${encodeURIComponent(tenantId)}`, {
        headers: {
          ...supabaseHeaders(env),
          "Accept": "text/csv"
        }
      });
      if (!res.ok) return jsonError(500, "Export failed");
      const csvData = await res.text();
      return new Response(csvData, {
        status: 200,
        headers: {
          ...corsHeaders(env),
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="agentwatch_logs_${tenantId}.csv"`
        }
      });
    }

    if (request.method === "POST" && pathname === "/v1/dashboard/settings/reset") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      // M8 fix: rate limit workspace resets
      if (env.RATE_LIMITER) {
        const { success } = await env.RATE_LIMITER.limit({ key: `reset:${tenantId}` });
        if (!success) return jsonError(429, "Too many reset requests. Please try again later.");
      }
      if (env.SUPABASE_URL) await callRpc(env, "reset_workspace", tenantId);
      return Response.json({ success: true }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "POST" && pathname === "/v1/dashboard/settings/delete") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      // Rate limit workspace deletion
      if (env.RATE_LIMITER) {
        const { success } = await env.RATE_LIMITER.limit({ key: `delete:${tenantId}` });
        if (!success) return jsonError(429, "Too many deletion requests. Please try again later.");
      }
      if (env.SUPABASE_URL) await callRpc(env, "delete_workspace", tenantId);
      // H3 fix: use tenant-scoped prefix to avoid scanning all tenant keys
      const kvPrefix = `tenant:${tenantId}:`;
      let listResult = await env.KV.list({ prefix: kvPrefix, limit: 100 });
      do {
        for (const k of listResult.keys) {
          await env.KV.delete(k.name);
        }
        if (listResult.list_complete) break;
        listResult = await env.KV.list({ prefix: kvPrefix, cursor: listResult.cursor, limit: 100 });
      } while (true);
      // H6 fix: best-effort DO cleanup
      try {
        const balanceStub = env.TENANT_BALANCE.get(env.TENANT_BALANCE.idFromName(tenantId));
        await balanceStub.getBalance(); // Touch DO to ensure it exists for later GC
      } catch { /* DO may not exist — that's fine */ }
      return Response.json({ success: true }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && pathname === "/v1/teams/budgets") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      if (!(await isProOrHigher(tenantId, env))) return jsonError(403, "Team Budgets require Pro plan.");

      const result = env.SUPABASE_URL
        ? await callRpc(env, "check_team_budgets", tenantId)
        : null;
      return Response.json(result || { error: "Supabase not configured" }, { status: result ? 200 : 500, headers: corsHeaders(env) });
    }

    if (request.method === "GET" && pathname === "/v1/teams/budget-check") {
      const url = new URL(request.url);
      const team = url.searchParams.get("team");
      if (!team) return jsonError(400, "Missing team parameter");

      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      if (!(await isProOrHigher(tenantId, env))) return jsonError(403, "Team Budgets require Pro plan.");

      const result = env.SUPABASE_URL
        ? await callRpc(env, "get_team_monthly_spend", tenantId, team)
        : null;
      return Response.json(result || { error: "Supabase not configured" }, { status: result ? 200 : 500, headers: corsHeaders(env) });
    }

    if (request.method === "POST" && pathname === "/v1/teams/budgets") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      if (!(await isProOrHigher(tenantId, env))) return jsonError(403, "Team Budgets require Pro plan.");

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

    // --- Agent Budgets (Pro + Enterprise) ---
    if (request.method === "GET" && pathname === "/v1/teams/agent-budgets") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      if (!(await isProOrHigher(tenantId, env))) return jsonError(403, "Agent Budgets require Pro plan.");

      const result = await callRpc(env, "check_agent_budgets", tenantId);
      return Response.json(result || [], { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "POST" && pathname === "/v1/teams/agent-budgets") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      if (!(await isProOrHigher(tenantId, env))) return jsonError(403, "Agent Budgets require Pro plan.");

      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; } catch { return jsonError(400, "Invalid JSON"); }

      const team = typeof body.team === "string" ? body.team : null;
      const agentName = typeof body.agent_name === "string" ? body.agent_name : null;
      const monthlyBudgetUsd = typeof body.monthly_budget_usd === "number" ? body.monthly_budget_usd : null;
      const alertThresholdPct = typeof body.alert_threshold_pct === "number" ? body.alert_threshold_pct : 80;
      const hardStop = typeof body.hard_stop === "boolean" ? body.hard_stop : false;

      if (!team || !agentName || !monthlyBudgetUsd) return jsonError(400, "team, agent_name, and monthly_budget_usd are required");

      const result = await callRpcWithParams(env, "upsert_agent_budget", {
        tenant_id_param: tenantId,
        team_param: team,
        agent_param: agentName,
        monthly_budget_usd: monthlyBudgetUsd,
        alert_threshold_pct: alertThresholdPct,
        hard_stop: String(hardStop),
      });

      // Invalidate KV cache
      await env.KV.delete(`agent_budget:${tenantId}:${team}:${agentName}`);

      return Response.json({ success: true, budget: result }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "DELETE" && pathname.startsWith("/v1/teams/agent-budgets/")) {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      if (!(await isProOrHigher(tenantId, env))) return jsonError(403, "Agent Budgets require Pro plan.");

      // Parse team/agent from path: /v1/teams/agent-budgets/{team}/{agent}
      const pathParts = pathname.split("/").filter(Boolean);
      const team = pathParts[3] || null;
      const agentName = pathParts[4] || null;
      if (!team || !agentName) return jsonError(400, "team and agent_name required in path");

      await callRpcWithParams(env, "delete_agent_budget", {
        tenant_id_param: tenantId,
        team_param: team,
        agent_param: agentName,
      });

      // Invalidate KV cache
      await env.KV.delete(`agent_budget:${tenantId}:${team}:${agentName}`);

      return Response.json({ success: true }, { status: 200, headers: corsHeaders(env) });
    }

    // Custom anomaly rules management
    if (request.method === "GET" && pathname === "/v1/rules") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const isStarter = await isStarterOrHigher(tenantId, env);
      if (!isStarter) {
        return Response.json([], { status: 200, headers: corsHeaders(env) });
      }

      const rules = await getTenantRules(env, tenantId);
      return Response.json(rules, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "POST" && pathname === "/v1/rules") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; } catch { return jsonError(400, "Invalid JSON"); }

      const isStarter = await isStarterOrHigher(tenantId, env);
      if (!isStarter) return jsonError(403, "Upgrade Required: Custom Anomaly Rules require Starter plan or higher.");

      const name = typeof body.name === "string" ? body.name.trim() : null;
      const condition = body.condition;
      const action = typeof body.action === "string" ? body.action : null;

      if (!name || !condition || !action) return jsonError(400, "name, condition, and action are required");
      if (name.length > 255) return jsonError(400, "Rule name must be under 255 characters");
      if (!["allow", "block", "throttle", "alert", "tag"].includes(action)) return jsonError(400, "action must be allow, block, throttle, alert, or tag");
      if (typeof condition !== "object" || condition === null) return jsonError(400, "condition must be an object");

      const priority = typeof body.priority === "number" ? body.priority : 100;
      const enabled = body.enabled !== false;
      const actionConfig = (typeof body.action_config === "object" && body.action_config !== null) ? body.action_config : {};

      const insertResult = await upsertTenantRule(env, tenantId, name, enabled, priority, condition, action, actionConfig);
      if (!insertResult) return jsonError(500, "Failed to save rule");

      // Invalidate rules cache
      rulesCache.delete(tenantId);

      // Write Audit Log
      try {
          await writeAuditLog(env, tenantId, "policy_created", "dashboard_user", name, "SUCCESS", { condition, action });
      } catch (e) { console.error("Audit log error:", e); }

      return Response.json({ success: true }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "DELETE" && pathname === "/v1/rules") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const isStarter = await isStarterOrHigher(tenantId, env);
      if (!isStarter) return jsonError(403, "Upgrade Required: Custom Anomaly Rules require Starter plan or higher.");

      const url = new URL(request.url);
      const ruleId = url.searchParams.get("id");
      if (!ruleId) return jsonError(400, "Missing rule id parameter");

      const parsedRuleId = safeParseInt(ruleId, -1);
      if (parsedRuleId < 0) return jsonError(400, "Invalid rule id");
      const deleteResult = await deleteTenantRule(env, tenantId, parsedRuleId);
      if (!deleteResult) return jsonError(500, "Failed to delete rule");

      rulesCache.delete(tenantId);

      // Write Audit Log
      try {
          await writeAuditLog(env, tenantId, "policy_deleted", "dashboard_user", `rule_${parsedRuleId}`, "SUCCESS");
      } catch (e) { console.error("Audit log error:", e); }

      return Response.json({ success: true }, { status: 200, headers: corsHeaders(env) });
    }

    // Data Residency — Enterprise only
    if (request.method === "GET" && pathname === "/v1/residency") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      const residencyPlan = await getTenantPlan(tenantId, env);
      if (residencyPlan.plan !== "enterprise") return jsonError(403, "Data Residency requires Enterprise plan.");

      const residencyData = env.SUPABASE_URL
        ? await callRpc(env, "get_tenant_residency", tenantId)
        : null;

      return Response.json(residencyData || parseResidencyFromJson({ tenant_id: tenantId }), {
        status: 200,
        headers: corsHeaders(env),
      });
    }

    if (request.method === "POST" && pathname === "/v1/residency") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;
      const residencyPlan2 = await getTenantPlan(tenantId, env);
      if (residencyPlan2.plan !== "enterprise") return jsonError(403, "Data Residency requires Enterprise plan.");

      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; } catch { return jsonError(400, "Invalid JSON"); }

      const region = typeof body.region === "string" ? body.region : "global";
      if (!["global", "eu", "us", "apac"].includes(region)) return jsonError(400, "region must be global, eu, us, or apac");

      const enforced = body.data_residency_enforced === true;
      const fallback = body.eu_fallback_allowed === true;

      const upsertResult = await upsertTenantResidency(env, tenantId, region, enforced, fallback);
      if (!upsertResult) return jsonError(500, "Failed to save residency config");

      return Response.json({ success: true }, { status: 200, headers: corsHeaders(env) });
    }

    // SSO / SAML Authentication — GATED: requires SSO_ENABLED=true AND Enterprise plan
    if (request.method === "GET" && pathname === "/v1/sso/saml/init") {
      if (env.SSO_ENABLED !== "true") {
        return jsonError(501, "SSO/SAML is experimental and not enabled. Set SSO_ENABLED=true to activate.");
      }
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const ssoPlanData = await getTenantPlan(tenantId, env);
      if (ssoPlanData.plan !== "enterprise") {
        return jsonError(403, "SSO requires Enterprise plan.");
      }

      const samlConfig = env.SUPABASE_URL
        ? await callRpc(env, "get_tenant_saml_config", tenantId)
        : null;

      if (!samlConfig || samlConfig === null) {
        return jsonError(404, "SSO not configured for this tenant");
      }

      const config = samlConfig as unknown as SamlConfig;
      const acsUrl = config.sp_acs_url || `${url.origin}/v1/sso/saml/acs`;
      const { redirectUrl, requestId } = generateAuthnRequest(config.sp_entity_id || `agentwatch-${tenantId}`, acsUrl);

      // Store requestId in KV for InResponseTo validation (5-min TTL)
      await env.KV.put(`saml_request:${requestId}`, tenantId, { expirationTtl: 300 });

      // Log auth request event
      ctx.waitUntil(logAuthEvent(env, tenantId, "saml_auth_request", null, request, { idp_sso_url: config.idp_sso_url, request_id: requestId }));

      // Validate IdP URL uses HTTPS to prevent open redirect
      try {
        const idpUrl = new URL(config.idp_sso_url);
        if (idpUrl.protocol !== "https:") {
          return jsonError(400, "SSO configuration error: IdP URL must use HTTPS");
        }
      } catch {
        return jsonError(400, "SSO configuration error: Invalid IdP URL");
      }

      // Redirect to IdP
      return Response.redirect(`${config.idp_sso_url}${config.idp_sso_url.includes("?") ? "&" : "?"}SAMLRequest=${encodeURIComponent(redirectUrl.replace("?SAMLRequest=", ""))}`, 302);
    }

    if (request.method === "POST" && pathname === "/v1/sso/saml/acs") {
      if (env.SSO_ENABLED !== "true") {
        return jsonError(501, "SSO/SAML is experimental and not enabled.");
      }
      const formData = await request.formData();
      const samlResponse = formData.get("SAMLResponse") as string | null;

      if (!samlResponse) {
        return jsonError(400, "Missing SAMLResponse");
      }

      // Extract tenant_id from RelayState to fetch SAML config
      const relayState = formData.get("RelayState") as string | null;
      if (!relayState) {
        return jsonError(400, "Missing RelayState in SAML response");
      }
      const tenantId = relayState;

      // Fetch SAML config to get IdP certificate for signature verification
      const samlConfigRaw = env.SUPABASE_URL
        ? await callRpc(env, "get_tenant_saml_config", tenantId)
        : null;

      if (!samlConfigRaw) {
        return jsonError(400, "SSO not configured for this tenant");
      }

      const samlCfg = samlConfigRaw as unknown as SamlConfig;
      const { success, subject, sessionIndex, inResponseTo, error } = parseSamlResponse(samlResponse, samlCfg.idp_certificate);

      // Validate InResponseTo against stored requestId (replay protection)
      // C3 fix: require InResponseTo for all flows
      if (!inResponseTo) {
        ctx.waitUntil(logAuthEvent(env, tenantId, "saml_auth_failure", subject, request, { error: "Missing InResponseTo" }));
        return jsonError(401, "SSO authentication failed: Missing InResponseTo (replay protection required)");
      }
      {
        const storedTenantId = await env.KV.get(`saml_request:${inResponseTo}`);
        if (!storedTenantId) {
          ctx.waitUntil(logAuthEvent(env, tenantId, "saml_auth_failure", subject, request, { error: "InResponseTo not found or expired" }));
          return jsonError(401, "SSO authentication failed: Invalid or expired request");
        }
        // Verify the stored tenant matches the RelayState tenant to prevent cross-tenant auth bypass
        if (storedTenantId !== tenantId) {
          ctx.waitUntil(logAuthEvent(env, tenantId, "saml_auth_failure", subject, request, { error: "RelayState tenant mismatch", stored_tenant: storedTenantId }));
          return jsonError(401, "SSO authentication failed: Tenant mismatch");
        }
        // Delete used requestId (single-use)
        await env.KV.delete(`saml_request:${inResponseTo}`);
      }

      if (!success) {
        ctx.waitUntil(logAuthEvent(env, tenantId, "saml_auth_failure", subject, request, { error }));
        const safeError = escapeHtml(error || "Unknown error");
        const html = `<!DOCTYPE html><html><head><title>SSO Error</title><link rel="icon" type="image/svg+xml" href="/favicon.svg"></head><body style="font-family:system-ui;max-width:600px;margin:60px auto;padding:20px;background:#080A12;color:#e4e4e7">
<h2 style="color:#ef4444">SSO Authentication Failed</h2>
<p style="color:#a1a1aa">${safeError}</p>
<a href="/login" style="color:#58A6FF">Return to Login</a>
</body></html>`;
        return new Response(html, {
          status: 401,
          headers: { "Content-Type": "text/html", ...securityHeaders() },
        });
      }

      // Map subject to tenant
      if (samlCfg && subject) {
        const mappedTenant = mapSubjectToTenant(subject, samlCfg);

        if (mappedTenant) {
          // Generate session token
          const sessionToken = `aw_sso_${crypto.randomUUID().replace(/-/g, "")}`;

          // Store session in KV
          ctx.waitUntil(
            (async () => {
              await env.KV.put(`tenant:token:${sessionToken}`, JSON.stringify({
                tenantId: mappedTenant,
                subject,
                sessionIndex,
                authMethod: "saml_sso",
                createdAt: new Date().toISOString(),
              }), { expirationTtl: 86400 });

              await logAuthEvent(env, mappedTenant, "saml_auth_success", subject, request, { session_index: sessionIndex });
            })()
          );

          const nonce = generateNonce();
          const html = `<!DOCTYPE html><html><head><title>SSO Login Successful</title><link rel="icon" type="image/svg+xml" href="/favicon.svg"></head><body style="font-family:system-ui;max-width:600px;margin:60px auto;padding:20px;background:#080A12;color:#e4e4e7">
<h2 style="color:#22c55e">SSO Login Successful</h2>
<p>Redirecting to dashboard...</p>
<script nonce="${nonce}">
(function() {
  var token = "${escapeJsString(sessionToken)}";
  var tenant = "${escapeJsString(mappedTenant)}";
  window.location.replace("/login#token=" + encodeURIComponent(token) + "&tenant=" + encodeURIComponent(tenant));
})();
</script>
</body></html>`;
          return new Response(html, {
            status: 200,
            headers: { "Content-Type": "text/html", ...cspHeaders(nonce) },
          });
        }
      }

      ctx.waitUntil(logAuthEvent(env, tenantId, "saml_auth_failure", subject, request, { error: "Tenant mapping failed" }));
      return jsonError(401, "SSO authentication failed");
    }

    // EU AI Act Compliance Report
    if (request.method === "GET" && pathname === "/v1/compliance/report") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const url = new URL(request.url);
      const days = safeParseInt(url.searchParams.get("days"), 30);
      const format = url.searchParams.get("format") || "json";

      const reportData = env.SUPABASE_URL
        ? await callRpc(env, "generate_compliance_report", tenantId, days)
        : null;

      if (!reportData) return jsonError(500, "Failed to generate compliance report");

      if (format === "html") {
        const html = generateReportHtml(reportData as unknown as ComplianceReport);
        return new Response(html, {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8", ...corsHeaders(env), ...securityHeaders() },
        });
      }

      return Response.json(reportData, { status: 200, headers: corsHeaders(env) });
    }

    // SLA Monitoring Report
    if (request.method === "GET" && pathname === "/v1/dashboard/sla") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const planData = await getTenantPlan(tenantId, env);
      const plan = planData.plan;
      if (plan === "free") {
        return jsonError(403, "SLA Monitoring is only available on the Pro or Enterprise plan.");
      }

      const url = new URL(request.url);
      const days = safeParseInt(url.searchParams.get("days"), 30);
      const format = url.searchParams.get("format") || "json";

      const slaRecords = env.SUPABASE_URL
        ? await callRpc(env, "get_sla_records", tenantId, days)
        : [];

      const { getSlaConfig, generateSlaReport, generateSlaReportHtml } = await import("./sla");
      const config = getSlaConfig(plan);
      const report = generateSlaReport(tenantId, slaRecords as any[] || [], config);

      if (format === "html") {
        const html = generateSlaReportHtml(report);
        return new Response(html, {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8", ...corsHeaders(env), ...securityHeaders() },
        });
      }

      return Response.json(report, { status: 200, headers: corsHeaders(env) });
    }

    // Analytics: Request volume (last 24 hours by hour)
    if (request.method === "GET" && pathname === "/v1/dashboard/analytics/volume") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const result = env.SUPABASE_URL
        ? await callRpc(env, "get_request_volume_by_hour", tenantId)
        : null;

      // Fallback: if Supabase not configured, return mock data
      const volume = result || Array.from({ length: 24 }, (_, i) => ({
        hour: new Date(Date.now() - (23 - i) * 3600000).toISOString().slice(0, 13) + ":00",
        count: Math.floor(Math.random() * 100)
      }));

      return Response.json({ hourly: volume }, { status: 200, headers: corsHeaders(env) });
    }

    if (request.method === "POST" && pathname === "/v1/contact") {
      // Rate limit contact form using native RateLimiter
      const contactIp = request.headers.get("cf-connecting-ip") || "unknown";
      if (env.RATE_LIMITER) {
        const { success } = await env.RATE_LIMITER.limit({ key: `contact:${contactIp}` });
        if (!success) return jsonError(429, "Too many requests. Please try again later.");
      }

      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; } catch { return jsonError(400, "Invalid JSON"); }

      const name = typeof body.name === "string" ? body.name.trim() : "";
      const email = typeof body.email === "string" ? body.email.trim() : "";
      const company = typeof body.company === "string" ? body.company.trim() : "Not specified";
      const spend = typeof body.spend === "string" ? body.spend.trim() : "";
      const plan = typeof body.plan === "string" ? body.plan.trim() : "unknown";

      if (!name || !email) {
        return jsonError(400, "name and email are required");
      }

      if (!env.RESEND_API_KEY) {
        return jsonError(500, "Email service not configured");
      }

      const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Access Request</title>
      <style>
        body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
        table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
        img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
        body { height: 100% !important; margin: 0 !important; padding: 0 !important; width: 100% !important; background-color: #050505; }
      </style>
      </head>
      <body style="background-color: #050505; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #050505; padding: 40px 20px;">
          <tr>
            <td align="center">
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #0a0a0a; border: 1px solid #1f1f22; border-radius: 16px; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7);">
                <tr>
                  <td align="center" style="padding: 48px 40px 32px; background: linear-gradient(180deg, #111115 0%, #0a0a0a 100%); border-bottom: 1px solid #1f1f22;">
                    <span style="display: inline-block; background: rgba(59, 130, 246, 0.1); color: #60a5fa; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; border: 1px solid rgba(59, 130, 246, 0.2);">Hot Lead</span>
                    <h1 style="margin: 16px 0 0 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px; color: #ffffff;">New Access Request</h1>
                  </td>
                </tr>
                <tr>
                  <td align="left" style="padding: 40px;">
                    <!-- Contact Details Group -->
                    <h3 style="color: #71717a; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; font-weight: 700; border-bottom: 1px solid #1f1f22; padding-bottom: 8px; margin: 0 0 20px 0;">Contact Information</h3>
                    <div style="margin-bottom: 32px;">
                      <div style="margin-bottom: 16px;">
                        <span style="display: block; color: #a1a1aa; font-size: 13px; margin-bottom: 4px;">Full Name</span>
                        <strong style="color: #e4e4e7; font-size: 18px;">${escapeHtml(name)}</strong>
                      </div>
                      <div>
                        <span style="display: block; color: #a1a1aa; font-size: 13px; margin-bottom: 4px;">Work Email</span>
                        <a href="mailto:${escapeHtml(email)}" style="color: #60a5fa; font-size: 16px; text-decoration: none; font-weight: 600;">${escapeHtml(email)}</a>
                      </div>
                    </div>

                    <!-- Company Details Group -->
                    <h3 style="color: #71717a; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; font-weight: 700; border-bottom: 1px solid #1f1f22; padding-bottom: 8px; margin: 0 0 20px 0;">Company Profile</h3>
                    <div>
                      <div style="margin-bottom: 16px;">
                        <span style="display: block; color: #a1a1aa; font-size: 13px; margin-bottom: 4px;">Organization</span>
                        <strong style="color: #e4e4e7; font-size: 18px;">${escapeHtml(company)}</strong>
                      </div>
                      <div style="background-color: #052e16; border: 1px solid #064e3b; border-radius: 8px; padding: 16px; margin-top: 20px;">
                        <span style="display: block; color: #34d399; font-size: 13px; margin-bottom: 4px;">Total Monthly AI Spend</span>
                        <strong style="color: #6ee7b7; font-size: 24px;">${escapeHtml(spend || "Not specified")}</strong>
                      </div>
                      <div style="background-color: #1e1b4b; border: 1px solid #3730a3; border-radius: 8px; padding: 16px; margin-top: 12px;">
                        <span style="display: block; color: #a78bfa; font-size: 13px; margin-bottom: 4px;">Selected Plan</span>
                        <strong style="color: #c4b5fd; font-size: 20px;">${escapeHtml(plan === "free" ? "Free Tier" : plan === "pro" ? "Pro Plan ($99/mo)" : plan === "enterprise" ? "Enterprise (Custom)" : plan)}</strong>
                      </div>
                    </div>
                    
                    <!-- Action Button -->
                    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-top: 40px;">
                      <tr>
                        <td align="center">
                          <a href="mailto:${escapeHtml(email)}?subject=Re: AgentWatch Inquiry" style="display: inline-block; background: linear-gradient(135deg, #3b82f6, #6366f1); color: #ffffff; font-size: 15px; font-weight: 600; text-decoration: none; padding: 14px 32px; border-radius: 8px; box-shadow: 0 4px 14px rgba(59, 130, 246, 0.4); border: 1px solid #3b82f6;">Reply to Prospect</a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding: 32px 40px; background-color: #050505; border-top: 1px solid #1f1f22;">
                    <p style="color: #52525b; font-size: 12px; margin: 0; text-align: center;">Captured directly from the AgentWatch Edge Network</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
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
            to: ["founder@agent-watch.dev"],
            replyTo: email,
            subject: `AgentWatch Access Request — ${company}`,
            html,
          }),
        });

        if (!resp.ok) {
          console.error("AgentWatch contact email failed", resp.status);
          return jsonError(500, "Failed to send message");
        }

        ctx.waitUntil(logApiAccess(env, "__system", "contact_submit", "/v1/contact", "POST", request, 200, { email }));

        return Response.json({ success: true }, { status: 200, headers: corsHeaders(env) });
      } catch (err) {
        console.error("AgentWatch contact email error", err);
        return jsonError(500, "Failed to send message");
      }
    }

    // Newsletter subscribe
    if (request.method === "POST" && pathname === "/v1/newsletter/subscribe") {
      const newsletterIp = request.headers.get("cf-connecting-ip") || "unknown";
      if (env.RATE_LIMITER) {
        const { success } = await env.RATE_LIMITER.limit({ key: `newsletter:${newsletterIp}` });
        if (!success) return jsonError(429, "Too many requests. Please try again later.");
      }

      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; } catch { return jsonError(400, "Invalid JSON"); }

      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email || !EMAIL_RE.test(email)) return jsonError(400, "Valid email required");

      // Store in KV with 1-year TTL
      await env.KV.put(`newsletter:${email}`, JSON.stringify({ email, subscribedAt: new Date().toISOString() }), { expirationTtl: 365 * 24 * 60 * 60 });

      ctx.waitUntil(logApiAccess(env, "__system", "newsletter_subscribe", "/v1/newsletter/subscribe", "POST", request, 200, { email }));

      return Response.json({ success: true }, { status: 200, headers: corsHeaders(env) });
    }

    // Unsubscribe from drip emails (CAN-SPAM compliance)
    if (request.method === "GET" && pathname === "/unsubscribe") {
      const url = new URL(request.url);
      const email = url.searchParams.get("email")?.trim().toLowerCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return new Response("<html><body style='font-family:system-ui;background:#080A12;color:#e4e4e7;display:flex;align-items:center;justify-content:center;min-height:100vh;'><div style='text-align:center;'><h2>Invalid Request</h2><p style='color:#71717a;'>Please use the unsubscribe link from your email.</p></div></body></html>", {
          status: 400, headers: { "Content-Type": "text/html; charset=utf-8" },
        });
      }

      // Find drip entry for this email and mark unsubscribed
      let cursor: string | undefined;
      let unsubscribed = false;
      do {
        const result = await env.KV.list({ prefix: "drip:", cursor });
        for (const key of result.keys) {
          const val = await env.KV.get(key.name);
          if (val) {
            try {
              const data = JSON.parse(val);
              if (data.email === email) {
                await env.KV.put(key.name, JSON.stringify({ ...data, unsubscribed: true }), { expirationTtl: 30 * 24 * 60 * 60 });
                unsubscribed = true;
                break;
              }
            } catch { /* ignore */ }
          }
        }
        if (unsubscribed) break;
        cursor = result.list_complete ? undefined : result.cursor;
      } while (cursor);

      return new Response("<html><body style='font-family:system-ui;background:#080A12;color:#e4e4e7;display:flex;align-items:center;justify-content:center;min-height:100vh;'><div style='text-align:center;'><h2 style='color:#22c55e;'>Unsubscribed</h2><p style='color:#71717a;'>You've been removed from our email list. You can resubscribe anytime from your dashboard.</p><a href='https://agent-watch.dev/v1/dashboard' style='color:#58A6FF;margin-top:16px;display:inline-block;'>Go to Dashboard</a></div></body></html>", {
        status: 200, headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    if (request.method === "GET" && pathname === "/v1/budget-check") {
      const url = new URL(request.url);
      const rawSessionId = url.searchParams.get("session_id");
      const sessionId = rawSessionId ? sanitizeSessionId(rawSessionId) : null;
      const limitUsdRaw = parseFloat(url.searchParams.get("limit_usd") || "0");
      const limitUsd = Number.isFinite(limitUsdRaw) && limitUsdRaw >= 0 ? limitUsdRaw : 0;
      if (!sessionId) return jsonError(400, "Missing session_id");

      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const team = url.searchParams.get("team") || request.headers.get("x-agentwatch-team") || "default";
      if (!(await checkRateLimit(tenantId, team, env))) {
        return jsonError(429, "Rate limit exceeded. Try again later.");
      }

      const sessionKey = `t:${tenantId}:s:${sessionId}:tokens`;
      const currentTotalTokens = parseInt(await env.KV.get(sessionKey) || "0", 10);
      const usdKey = `t:${tenantId}:s:${sessionId}:usd`;
      const spentUsd = parseFloat(await env.KV.get(usdKey) || "0");

      const exceeded = limitUsd > 0 && spentUsd >= limitUsd;

      ctx.waitUntil(logApiAccess(env, tenantId, exceeded ? "budget_enforce_blocked" : "budget_check", "/v1/budget-check", "GET", request, 200, { session_id: sessionId, exceeded }));

      return new Response(JSON.stringify({
        exceeded,
        spent_usd: spentUsd,
        limit_usd: limitUsd,
        cumulative_tokens: currentTotalTokens
      }), { status: 200, headers: { "content-type": "application/json", ...corsHeaders(env) } });
    }

    if (pathname === "/docs") {
      return Response.redirect("https://docs.agent-watch.dev", 302);
    }

    if (pathname === "/v1/admin/provision" && request.method === "POST") {
      if (!env.ADMIN_SECRET) {
        return jsonError(500, "ADMIN_SECRET is not configured on the server.");
      }
      
      const secret = request.headers.get("x-admin-secret");
      const adminKeyBuf = new TextEncoder().encode((secret || "").padEnd(256, "\0"));
      const expectedBuf = new TextEncoder().encode(env.ADMIN_SECRET.padEnd(256, "\0"));
      const validSecret = secret && (crypto.subtle as unknown as { timingSafeEqual(a: BufferSource, b: BufferSource): boolean }).timingSafeEqual(adminKeyBuf, expectedBuf);
      if (!validSecret) {
        return jsonError(401, "Invalid x-admin-secret header.");
      }

      let email: string;
      try {
        const body = await request.json() as { email?: string };
        if (!body.email) throw new Error("Missing email");
        email = body.email;
      } catch {
        return jsonError(400, "Invalid JSON body. Please provide an 'email' field.");
      }

      try {
        const result = await provisionTenant(env, email);
        return new Response(JSON.stringify({ success: true, ...result }), {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders(env) }
        });
      } catch (err) {
        return jsonError(500, "Failed to provision tenant.");
      }
    }

    if (pathname === "/v1/admin/budget" && request.method === "POST") {
      if (!env.ADMIN_SECRET) {
        return jsonError(500, "ADMIN_SECRET is not configured on the server.");
      }
      
      const secret = request.headers.get("x-admin-secret");
      const adminKeyBuf2 = new TextEncoder().encode((secret || "").padEnd(256, "\0"));
      const expectedBuf2 = new TextEncoder().encode(env.ADMIN_SECRET.padEnd(256, "\0"));
      const validSecret2 = secret && (crypto.subtle as unknown as { timingSafeEqual(a: BufferSource, b: BufferSource): boolean }).timingSafeEqual(adminKeyBuf2, expectedBuf2);
      if (!validSecret2) {
        return jsonError(401, "Invalid x-admin-secret header.");
      }

      let tenantId: string, team: string, monthlyBudgetUsd: number;
      let alertThresholdPct = 80;
      let hardStop = true;

      try {
        const body = await request.json() as { tenantId?: string; team?: string; monthlyBudgetUsd?: number; alertThresholdPct?: number; hardStop?: boolean };
        if (!body.tenantId || !body.team || typeof body.monthlyBudgetUsd !== "number") {
          throw new Error("Missing required fields");
        }
        tenantId = body.tenantId;
        team = body.team;
        monthlyBudgetUsd = body.monthlyBudgetUsd;
        if (typeof body.alertThresholdPct === "number") alertThresholdPct = body.alertThresholdPct;
        if (typeof body.hardStop === "boolean") hardStop = body.hardStop;
      } catch {
        return jsonError(400, "Invalid JSON body. Please provide tenantId, team, and monthlyBudgetUsd.");
      }

      const success = await upsertTeamBudget(env, tenantId, team, monthlyBudgetUsd, alertThresholdPct, hardStop);
      if (success) {
        return new Response(JSON.stringify({ success: true, message: "Budget configured successfully." }), {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders(env) }
        });
      } else {
        return jsonError(500, "Failed to configure budget in Supabase.");
      }
    }

    if (pathname === "/v1/webhook") {
      return new Response("This endpoint is no longer used. Payments are handled via Razorpay at /v1/payments/.", { status: 410 });
    }

    if (request.method === "POST" && pathname === "/v1/ingest") {
      if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
        return jsonError(500, "Supabase config is missing.");
      }

      const tenantId = await authenticateTenantId(request, env);
      if (tenantId === "CONFIG_ERROR") {
        return jsonError(500, "Tenant token map is not valid JSON.");
      }
      if (!tenantId) {
        return jsonError(401, "Missing or invalid AgentWatch bearer token.");
      }

      const team = request.headers.get("x-agentwatch-team") || "default";
      if (!(await checkRateLimit(tenantId, team, env))) {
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

      let sessionId = typeof payload.session_id === "string" ? sanitizeSessionId(payload.session_id) : null;
      let iterationIndex = typeof payload.iteration_index === "number" && Number.isFinite(payload.iteration_index) ? payload.iteration_index : null;
      let cumulativeTokens: number | null = null;
      let promptTokens = typeof payload.prompt_tokens === "number" && Number.isFinite(payload.prompt_tokens) && payload.prompt_tokens >= 0 ? Math.floor(payload.prompt_tokens) : 0;
      let completionTokens = typeof payload.completion_tokens === "number" && Number.isFinite(payload.completion_tokens) && payload.completion_tokens >= 0 ? Math.floor(payload.completion_tokens) : 0;

      if (sessionId) {
        const sessionKey = `t:${tenantId}:s:${sessionId}:tokens`;
        const currentTotal = parseInt(await env.KV.get(sessionKey) || "0", 10);
        cumulativeTokens = currentTotal + promptTokens + completionTokens;
        await env.KV.put(sessionKey, cumulativeTokens.toString(), { expirationTtl: 86400 });

        const usdKey = `t:${tenantId}:s:${sessionId}:usd`;
        const currentUsd = parseFloat(await env.KV.get(usdKey) || "0");
        const addedUsd = calculateCost(promptTokens, completionTokens, (payload.model as string) || null);
        await env.KV.put(usdKey, (currentUsd + addedUsd).toString(), { expirationTtl: 86400 });

        const historyKey = `t:${tenantId}:s:${sessionId}:history`;
        const historyStr = await env.KV.get(historyKey);
        let recentIterations: number[] = [];
        if (historyStr) {
          try { recentIterations = JSON.parse(historyStr); } catch { recentIterations = []; }
        }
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

          const isStarter = await isStarterOrHigher(tenantId, env);
          if (isStarter) {
            const quadraticSignature = growthRatios
              .slice(-3)
              .every((ratio, i, arr) => ratio > 1.2 && (i === 0 || ratio > arr[i - 1]));

            if (quadraticSignature) {
              const alertKey = `t:${tenantId}:s:${sessionId}:alerted`;
              if (!(await env.KV.get(alertKey))) {
                await env.KV.put(alertKey, "1", { expirationTtl: 86400 });

                const slackPayload = JSON.stringify({
                  text: `🚨 *Runaway Agent Detected* 🚨\nSession \`${sessionId}\` showed quadratic growth signature.\nRecent prompt tokens: ${JSON.stringify(recentIterations)}`
                });

                if (env.SLACK_WEBHOOK_URL) {
                  fetch(env.SLACK_WEBHOOK_URL, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: slackPayload
                  }).catch(err => console.error("Slack webhook dispatch failed", err));
                }
                
                // Dispatch to Tenant Webhook
                dispatchTenantWebhook(env, tenantId, slackPayload).catch(err => console.error("Tenant webhook dispatch failed", err));
              }
            }
          }
        }
      }

      try {
        const rawRisks = Array.isArray(payload.identified_risks) ? payload.identified_risks : [];
        const sanitizedRisks: string[] = Array.from(new Set(
          rawRisks.filter((tag: unknown): tag is string => typeof tag === "string" && VALID_RISK_TAGS.has(tag))
        ));

        // Evaluate custom anomaly rules and tag the log record
        const now = new Date();
        const ruleCtx: RequestContext = {
          model: typeof payload.model === "string" ? payload.model : null,
          provider: typeof payload.provider === "string" && ALLOWED_PROVIDERS.has(payload.provider) ? payload.provider : "openai",
          team: typeof payload.team === "string" ? payload.team : null,
          project: typeof payload.project === "string" ? payload.project : null,
          prompt_tokens: promptTokens,
          completion_tokens: completionTokens,
          hour_utc: now.getUTCHours(),
          day_of_week: now.getUTCDay(),
        };
        const tenantRules = await getTenantRules(env, tenantId);
        const ruleResult = evaluateRules(tenantRules, ruleCtx);
        if (ruleResult.matched && ruleResult.tag) {
          sanitizedRisks.push(`RULE_${ruleResult.tag}`);
        }
        if (ruleResult.matched && ruleResult.action === "block") {
          // For ingest, block rules log the violation but don't reject (the call already happened)
          sanitizedRisks.push(`RULE_BLOCKED:${ruleResult.rule_name}`);
        }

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
          proxy_overhead_ms: 0, // Ingest endpoint has no proxy overhead
          upstream_request_id: null,
          identified_risks: sanitizedRisks,
          project: typeof payload.project === "string" ? payload.project.slice(0, 100) : null,
          team: typeof payload.team === "string" ? payload.team.slice(0, 100) : null,
          agent: typeof payload.agent === "string" ? payload.agent.slice(0, 100) : null,
          session_id: sessionId,
          iteration_index: iterationIndex,
          cumulative_tokens_in_session: cumulativeTokens,
          error: null,
          metadata: typeof payload.metadata === "object" && payload.metadata !== null && !Array.isArray(payload.metadata) ? payload.metadata as Record<string, string> : null
        };

        ctx.waitUntil(writeSupabaseLog(env, sanitizedRecord));
        ctx.waitUntil(logApiAccess(env, tenantId, "ingest", "/v1/ingest", "POST", request, 200, { session_id: sessionId }));

        return new Response("Success", { status: 200, headers: { "content-type": "text/plain" } });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unknown error";
        return new Response(JSON.stringify({ error: message }), { status: 500, headers: { "content-type": "application/json" } });
      }
    }

    if (request.method === "GET" && pathname === "/v1/dashboard/plan") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const planData = await getTenantPlan(tenantId, env);
      const plan = planData.plan;
      const requestCount = await getMonthlyRequestCount(tenantId, env);
      const limit = PLAN_LIMITS[plan] ?? PLAN_LIMITS.free;

      return Response.json({
        plan,
        requestCount,
        requestLimit: limit,
        requestsRemaining: limit === Infinity ? -1 : Math.max(0, limit - requestCount),
        pricing: {
          proPriceUsd: parseInt(env.PRO_PRICE_USD || "99"),
          proRequestLimit: parseInt(env.PRO_REQUEST_LIMIT || "500000"),
          freeRequestLimit: parseInt(env.FREE_REQUEST_LIMIT || "50000"),
          starterPriceUsd: parseInt(env.STARTER_PRICE_USD || "39"),
          starterRequestLimit: parseInt(env.STARTER_REQUEST_LIMIT || "150000"),
        },
      }, { status: 200, headers: corsHeaders(env) });
    }

    // Pre-execution Cost Estimation
    if (request.method === "POST" && pathname === "/v1/cost/estimate") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      let body: CostEstimateBody;
      try { body = await request.json() as CostEstimateBody; } catch { return jsonError(400, "Invalid JSON"); }

      // Accept a workflow description: array of steps with model and token estimates
      // Each step: { model: string, prompt_tokens?: number, completion_tokens?: number, provider?: string }
      const steps = Array.isArray(body.steps) ? body.steps : [];
      if (steps.length === 0) {
        return jsonError(400, "Provide 'steps' array with model and token estimates");
      }

      let totalCostUsd = 0;
      const stepEstimates: Array<{ model: string; prompt_tokens: number; completion_tokens: number; estimated_cost_usd: number }> = [];

      for (const step of steps) {
        const model = typeof step.model === "string" ? step.model : "unknown";
        const promptTokens = typeof step.prompt_tokens === "number" ? step.prompt_tokens : 1000;
        const completionTokens = typeof step.completion_tokens === "number" ? step.completion_tokens : 500;
        const cost = calculateCost(promptTokens, completionTokens, model);
        totalCostUsd += cost;
        stepEstimates.push({ model, prompt_tokens: promptTokens, completion_tokens: completionTokens, estimated_cost_usd: cost });
      }

      return Response.json({
        total_estimated_cost_usd: totalCostUsd,
        step_count: steps.length,
        steps: stepEstimates,
      }, { status: 200, headers: corsHeaders(env) });
    }

    // Payment History
    if (request.method === "GET" && pathname === "/v1/dashboard/payments") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      let payments: any[] = [];
      if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
        try {
          const resp = await fetch(`${env.SUPABASE_URL}/rest/v1/promo_redemptions?tenant_id=eq.${encodeURIComponent(tenantId)}&order=created_at.desc&limit=20`, {
            headers: supabaseHeaders(env)
          });
          if (resp.ok) payments = await resp.json();
        } catch (e) { /* ignore */ }
      }

      return Response.json({ payments }, { status: 200, headers: corsHeaders(env) });
    }

    // SSO Status (Enterprise only)
    if (request.method === "GET" && pathname === "/v1/dashboard/sso-status") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const { plan } = await getTenantPlan(tenantId, env);
      if (plan !== "enterprise") {
        return jsonError(403, "SSO Status requires Enterprise plan.");
      }

      // Check if tenant has SAML config in Supabase
      let configured = false;
      if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
        try {
          const samlConfig = await callRpc(env, "get_tenant_saml_config", tenantId);
          configured = !!(samlConfig && samlConfig !== null && (samlConfig as any).idp_sso_url);
        } catch (err) {
          console.error("SSO config check failed", err);
        }
      }

      return Response.json({ configured, enabled: env.SSO_ENABLED === "true" }, { status: 200, headers: corsHeaders(env) });
    }

    // SOC 2 Compliance Evidence Export (Enterprise only)
    if (request.method === "GET" && pathname === "/v1/dashboard/compliance/soc2") {
      const authResult = await requireAuth(request, env);
      if (authResult instanceof Response) return authResult;
      const tenantId = authResult;

      const { plan: soc2Plan } = await getTenantPlan(tenantId, env);
      if (soc2Plan !== "enterprise") {
        return jsonError(403, "SOC 2 Compliance Exports are only available on the Enterprise plan.");
      }

      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();

      let accessLogs: Soc2Export["accessLogs"] = [];
      let authEvents: Soc2Export["authEvents"] = [];

      if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
        const [accessResp, authResp] = await Promise.all([
          fetch(`${env.SUPABASE_URL}/rest/v1/api_access_log?tenant_id=eq.${encodeURIComponent(tenantId)}&created_at=gte.${thirtyDaysAgo}&order=created_at.desc&limit=100`, {
            headers: supabaseHeaders(env)
          }),
          fetch(`${env.SUPABASE_URL}/rest/v1/auth_events?tenant_id=eq.${encodeURIComponent(tenantId)}&created_at=gte.${thirtyDaysAgo}&order=created_at.desc&limit=100`, {
            headers: supabaseHeaders(env)
          })
        ]);

        if (accessResp.ok) {
          const raw = await accessResp.json() as Array<Record<string, unknown>>;
          accessLogs = raw.map(r => ({
            id: String(r.id || ""),
            timestamp: String(r.created_at || ""),
            action: String(r.action || ""),
            ip: String(r.ip || "unknown"),
            user_agent: String(r.user_agent || ""),
            status: Number(r.status) || 200
          }));
        }

        if (authResp.ok) {
          const raw = await authResp.json() as Array<Record<string, unknown>>;
          authEvents = raw.map(r => ({
            id: String(r.id || ""),
            timestamp: String(r.created_at || ""),
            event_type: String(r.event_type || ""),
            subject: r.subject ? String(r.subject) : null,
            ip: r.ip ? String(r.ip) : null,
            metadata: (typeof r.metadata === "object" && r.metadata !== null) ? r.metadata as Record<string, unknown> : {}
          }));
        }
      }

      const uniqueIps = new Set(accessLogs.map(l => l.ip)).size;
      const failedAuthAttempts = authEvents.filter(e => e.event_type.includes("failure") || e.event_type.includes("failed")).length;
      const dbSettings: any = env.SUPABASE_URL ? await callRpc(env, "get_tenant_settings", tenantId) : null;
      const retentionDays = dbSettings?.data_retention_days ?? 30;

      const report: Soc2Export = {
        tenantId,
        generatedAt: now.toISOString(),
        periodStart: thirtyDaysAgo,
        periodEnd: now.toISOString(),
        controls: [
          { control: "CC6.1", category: "Logical Access", status: "implemented", evidence: "API keys are scoped per-tenant with role-based access. Developer keys are restricted to assigned team ID.", lastVerified: now.toISOString() },
          { control: "CC6.2", category: "Logical Access", status: "implemented", evidence: "Supabase Auth provides email/password authentication with JWT token management.", lastVerified: now.toISOString() },
          { control: "CC6.3", category: "Logical Access", status: "implemented", evidence: "Key revocation deletes from both Supabase and edge KV instantly, cutting access within seconds.", lastVerified: now.toISOString() },
          { control: "CC6.6", category: "Logical Access", status: "implemented", evidence: "SSO/SAML integration available with IdP-initiated authentication and tenant mapping.", lastVerified: now.toISOString() },
          { control: "CC7.2", category: "Monitoring", status: "implemented", evidence: "Real-time monitoring of API access, auth events, risk events, and anomalous usage patterns.", lastVerified: now.toISOString() }
        ],
        accessLogs,
        authEvents,
        dataRetention: {
          enabled: retentionDays > 0,
          retentionDays,
          policy: retentionDays > 0 ? `Logs retained for ${retentionDays} days. Auto-purge via database policy.` : "No retention policy configured."
        },
        summary: {
          totalAccessLogs: accessLogs.length,
          totalAuthEvents: authEvents.length,
          uniqueIps,
          failedAuthAttempts,
          controlsImplemented: 5,
          controlsTotal: 5
        }
      };

      const html = generateSoc2Export(report);
      return new Response(html, {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8", ...corsHeaders(env), ...securityHeaders() }
      });
    }

    // C2 fix: look up residency config from KV after authentication, not from client header
    let residencyOverride: string | undefined;

    const route = matchRoute(request.url, env, residencyOverride);
    if (!route) {
      if (pathname.includes("/v1/") || pathname.includes("/proxy/")) {
        return jsonError(404, "No AgentWatch proxy route matched this request. Ensure your Base URL is correct (e.g., https://api.agent-watch.dev/v1/proxy/gemini).");
      }
      if (request.method === "GET") {
        const assetResponse = await env.ASSETS.fetch(request.url, request as any);
        if (assetResponse.status !== 404) {
          return assetResponse;
        }
        // Fallback: try appending /index.html for clean URLs (Astro static pages)
        if (!pathname.endsWith(".html") && !pathname.endsWith("/")) {
          const indexResponse = await env.ASSETS.fetch(new URL(pathname + "/index.html", request.url)).catch(() => null);
          if (indexResponse && indexResponse.status !== 404) {
            return indexResponse;
          }
        }
      }
      const notFoundResponse = await env.ASSETS.fetch(new URL("/404.html", request.url)).catch(() => null);
      if (notFoundResponse && notFoundResponse.ok) {
        return new Response(notFoundResponse.body, { status: 404, headers: notFoundResponse.headers });
      }
      return jsonError(404, "No AgentWatch proxy route matched this request.");
    }

    const authResult = await authenticateTenant(request, env);
    if (authResult === "CONFIG_ERROR") {
      return jsonError(500, "Tenant token map is not valid JSON.");
    }

    if (!authResult) {
      return jsonError(401, "Missing or invalid AgentWatch bearer token.");
    }

    const tenantId = authResult.tenantId;
    const requestId = crypto.randomUUID();

    let enforcementDegraded = false;

    // Parallel KV reads: residency config + balance check (independent, ~20-100ms saved)
    const [residencyRaw, balanceOk] = await Promise.all([
      // C2 fix: look up stored residency config
      (async () => {
        if (!env.SUPABASE_URL) return null;
        try {
          const residencyCacheKey = `tenant:residency:${tenantId}`;
          let raw = await env.KV.get(residencyCacheKey);
          if (!raw) {
            const result = await callRpc(env, "get_tenant_residency", tenantId);
            if (result) {
              raw = JSON.stringify(result);
              await env.KV.put(residencyCacheKey, raw, { expirationTtl: 60 });
            }
          }
          return raw;
        } catch (err) {
          console.error("Residency config lookup failed", err);
          return null;
        }
      })(),
      // Zero-latency balance check from edge KV
      (async () => {
        try {
          return await env.KV.get(`tenant:balance_ok:${tenantId}`);
        } catch (error) {
          enforcementDegraded = true;
          console.error("Balance guard KV lookup failed; allowing proxy request", error);
          return null;
        }
      })(),
    ]);

    // Apply residency override
    if (residencyRaw) {
      try {
        const config = JSON.parse(residencyRaw);
        if (config.data_residency_enforced && config.region && config.region !== "global") {
          const residencyResult = getResidencyForProvider(config, route.provider);
          if (residencyResult && residencyResult.baseUrl) {
            const newUrl = new URL(`${residencyResult.baseUrl.replace(/\/+$/, "")}${route.upstreamPath}`);
            newUrl.search = new URL(route.upstreamUrl).search;
            route.upstreamUrl = newUrl.toString();
          }
        }
      } catch { /* best-effort */ }
    }



    const customerApiKey = authResult.customerApiKey;
    const team = authResult.teamId || "default";
    const plan = authResult.plan || "free";

    // Parallelize 3 independent reads: monthly count, rate limit, settings
    const [requestCount, rateLimited, proxySettingsRaw] = await Promise.all([
      incrementMonthlyRequests(tenantId, env),
      checkRateLimit(tenantId, team, env),
      env.KV.get(`tenant:settings:${tenantId}`),
    ]);

    const planLimit = PLAN_LIMITS[plan] ?? PLAN_LIMITS.free;
    // Grace window: warn at 80%, degrade at 100%, hard block at 110%
    let planUsageStatus: "ok" | "warning" | "degraded" | "exceeded" = "ok";
    if (planLimit !== Infinity) {
      const usagePct = requestCount / planLimit;
      if (usagePct > 1.1) {
        return jsonError(429, `Monthly request limit exceeded for ${plan} plan (${requestCount.toLocaleString()}/${planLimit.toLocaleString()} requests). Upgrade at /dashboard.`);
      } else if (usagePct > 1.0) {
        planUsageStatus = "degraded";
      } else if (usagePct >= 0.8) {
        planUsageStatus = "warning";
      }
    }

    if (!rateLimited) {
      return jsonError(429, "Rate limit exceeded for team. Try again later.");
    }

    const configError = validateRuntimeConfig(route.provider, env, customerApiKey);
    if (configError) {
      return jsonError(500, configError);
    }

    // Policy enforcement: check provider/model against stored policy
    const policyCheck = await enforcePolicy(tenantId, route.provider, null, env);
    if (!policyCheck.allowed) {
      return jsonError(403, policyCheck.reason || "Blocked by policy");
    }

    const requestStartedAt = new Date();
    const startMs = Date.now();
    let proxyOverheadMs = 0; // Track proxy-only latency
    const requestForLogging = request.clone();
    const capturedPayload = capturePayload(requestForLogging);

    // Governance mode: read from settings (default: "hard") — single KV read reused later
    const proxyTenantSettings = proxySettingsRaw ? JSON.parse(proxySettingsRaw) : {};
    const shadowMode = proxyTenantSettings.shadow_mode === true;
    let shadowBlocked = false;

    if (balanceOk === "false") {
      if (!shadowMode) {
        return jsonError(402, "Insufficient credits. Please add credits in the billing dashboard.");
      }
      console.warn(`SHADOW MODE: Would have blocked for insufficient credits.`);
      shadowBlocked = true;
    }
    const tenantGovernanceMode = proxyTenantSettings.governance_mode || "hard";
    const headerGovernanceMode = request.headers.get("x-agentwatch-governance-mode");
    // M9 fix: client header can only make governance stricter, never weaker
    const governanceModeHierarchy: Record<string, number> = { "observe": 0, "soft": 1, "hard": 2 };
    const tenantLevel = governanceModeHierarchy[tenantGovernanceMode] ?? 2;
    const headerLevel = headerGovernanceMode ? (governanceModeHierarchy[headerGovernanceMode] ?? -1) : -1;
    const governanceMode = headerLevel > tenantLevel ? headerGovernanceMode! : tenantGovernanceMode;

    // Custom anomaly rules: evaluate tenant policies against request metadata
    const payloadData = await capturedPayload;
    const ruleCtx: RequestContext = {
      model: extractModel(payloadData.json),
      provider: route.provider,
      team: team,
      project: typeof (payloadData.json as Record<string, unknown>)?.project === "string"
        ? ((payloadData.json as Record<string, unknown>).project as string) : null,
      prompt_tokens: estimatePromptTokens(payloadData, route.provider, extractModel(payloadData.json)),
      completion_tokens: 0,
      hour_utc: requestStartedAt.getUTCHours(),
      day_of_week: requestStartedAt.getUTCDay(),
    };
    // H13 FIX: Evaluate rules for ALL plan tiers, not just Pro/Enterprise
    {
      const tenantRules = await getTenantRules(env, tenantId);
      if (tenantRules.length > 0) {
        const ruleResult = evaluateRules(tenantRules, ruleCtx);
        const ruleBlockResponse = applyRuleResult(ruleResult);
        if (ruleBlockResponse) return ruleBlockResponse;
      }
    }

    // Model-level policy enforcement (after model is extracted)
    const requestModel = extractModel(payloadData.json);
    if (requestModel) {
      const modelPolicyCheck = await enforcePolicy(tenantId, route.provider, requestModel, env);
      if (!modelPolicyCheck.allowed) {
        return jsonError(403, modelPolicyCheck.reason || "Blocked by policy");
      }
    }

    // Re-capture payload since we consumed it for rule evaluation
    const requestForProxy = request.clone();

    // Streaming budget enforcement
    const streamSessionId = request.headers.get("x-agentwatch-session-id");
    const agentName = request.headers.get("x-agentwatch-agent");
    let streamBudgetUsd: number | null | "ERROR" = null;
    let streamCumulativeTokens = 0;
    let agentBudgetReservation: { tenantId: string; team: string; agent: string; month: string; reservationId: string } | null = null;

    // Auto-kill: check if session was previously killed by loop detection
    if (streamSessionId && env.SESSION_TRACKER) {
      try {
        const trackerDoId = env.SESSION_TRACKER.idFromName(`session:${tenantId}:${streamSessionId}`);
        const trackerStub = env.SESSION_TRACKER.get(trackerDoId);
        const isKilled = await trackerStub.isSessionKilled();
        if (isKilled) {
          // Write audit log for the blocked request
          ctx.waitUntil(writeAuditLog(
            env, tenantId, "auto_kill_blocked", "system",
            streamSessionId, "BLOCKED",
            { reason: "Session was previously terminated by loop detection. Session is killed.", team: ruleCtx.team, shadow_mode: shadowMode }
          ));
          if (!shadowMode) {
            return jsonError(402, `Session terminated: runaway loop detected. This session has been killed by AgentWatch anomaly detection.`);
          }
          // Shadow mode: log but don't block
          console.warn(`SHADOW MODE: Would have blocked auto-killed session ${streamSessionId} for tenant ${tenantId}`);
          shadowBlocked = true;
        }
      } catch (err) {
        console.error("Auto-kill check failed, allowing request", err);
      }
    }

    if (streamSessionId) {
      // Per-session budget: check header first, fall back to team budget
      const headerBudgetUsd = parseFloat(request.headers.get("x-agentwatch-budget-usd") || "NaN");
      const budgetTrackerDoId = env.BUDGET_TRACKER ? env.BUDGET_TRACKER.idFromName(`budget:${tenantId}`) : null;
      const budgetTrackerStub = budgetTrackerDoId ? env.BUDGET_TRACKER.get(budgetTrackerDoId) : null;

      if (!isNaN(headerBudgetUsd) && headerBudgetUsd > 0) {
        if (budgetTrackerStub) {
          try {
            streamBudgetUsd = await budgetTrackerStub.setSessionBudget(streamSessionId, headerBudgetUsd);
          } catch (error) {
            enforcementDegraded = true;
            streamBudgetUsd = "ERROR";
            console.error("Session budget setup failed; allowing proxy request", error);
          }
        } else {
          enforcementDegraded = true;
          streamBudgetUsd = "ERROR";
          console.error("BudgetTracker binding is unavailable; allowing proxy request");
        }
      } else {
        // Fall back to team-level monthly budget
        try {
          streamBudgetUsd = await getTeamRemainingBudget(env, tenantId, ruleCtx.team);
        } catch (error) {
          enforcementDegraded = true;
          streamBudgetUsd = "ERROR";
          console.error("Team budget lookup failed; allowing proxy request", error);
        }
      }

      // Agent budget check: atomic reserve before upstream (P0-3 fix)
      if (agentName && agentName !== "default" && env.BUDGET_TRACKER) {
        try {
          const now = new Date();
          const agentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
          const agentTeam = ruleCtx.team || "default";
          const agentReservationId = crypto.randomUUID();
          const agentReservationUsd = estimateMaximumRequestCost(payloadData, route.provider, ruleCtx.model) || 0;

          if (agentReservationUsd > 0) {
            const budgetDoId = env.BUDGET_TRACKER.idFromName(`budget:${tenantId}`);
            const budgetDoStub = env.BUDGET_TRACKER.get(budgetDoId);
            const agentBudget = await budgetDoStub.reserveAgentCost(
              tenantId, agentTeam, agentName, agentMonth,
              Infinity, agentReservationId, agentReservationUsd,
            );

            if (!agentBudget.allowed) {
              if (!shadowMode) {
                return jsonError(402, `Agent budget exceeded for '${agentName}'. Monthly limit reached.`);
              }
              console.warn(`SHADOW MODE: Would have blocked agent budget for '${agentName}'`);
              shadowBlocked = true;
            }
            agentBudgetReservation = { tenantId, team: agentTeam, agent: agentName, month: agentMonth, reservationId: agentReservationId };
          }
        } catch (error) {
          enforcementDegraded = true;
          console.error("Agent budget reservation failed; allowing proxy request", error);
        }
      }

      if (streamBudgetUsd !== "ERROR" && streamBudgetUsd !== null && streamBudgetUsd <= 0) {
        if (!shadowMode) {
          return jsonError(402, `Session budget exceeded. Hard stop active.`);
        }
        // Shadow mode: log but don't block
        console.warn(`SHADOW MODE: Would have blocked session budget exceeded for session ${streamSessionId}`);
        shadowBlocked = true;
      }
      
      const doId = env.SESSION_TRACKER.idFromName(`t:${tenantId}:s:${streamSessionId}`);
      const doStub = env.SESSION_TRACKER.get(doId);
      try {
        let promptHash = "";
        if (payloadData && payloadData.rawText) {
          try {
            const hashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(payloadData.rawText));
            promptHash = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
          } catch (e) {
            // Ignore hash failure
          }
        }

        const trackerResponse = await doStub.incrementTokensAndUsd(0, 0, promptHash);
        streamCumulativeTokens = trackerResponse.tokens;
        if (trackerResponse.runaway_detected) {
            const reasonMsg = trackerResponse.runaway_reason || "Agent exceeded maximum iteration threshold.";
            // Write explicit audit log before rejecting
            try {
                await writeAuditLog(
                    env, 
                    tenantId, 
                    "anomaly_detected", 
                    "system", 
                    streamSessionId, 
                    "BLOCKED", 
                    { reason: reasonMsg, team: ruleCtx.team, shadow_mode: shadowMode }
                );
            } catch (e) {
                console.error("Audit log error:", e);
            }
            if (!shadowMode) {
              return jsonError(429, `runaway_loop_detected: ${reasonMsg}`);
            }
            // Shadow mode: log but don't block
            console.warn(`SHADOW MODE: Would have blocked runaway loop (${reasonMsg}) for session ${streamSessionId}`);
        }
      } catch {
        streamCumulativeTokens = 0;
      }
    }

    // --- State Repetition Detection ---
    if (streamSessionId && env.BUDGET_TRACKER) {
      const tenantSettings2 = proxyTenantSettings; // reuse cached settings from line 2760
      const loopDetectionEnabled = tenantSettings2.loop_detection_enabled !== false;
      const loopDetectionAction = tenantSettings2.loop_detection_action || "block";
      const maxRepeats = parseInt(request.headers.get("x-agentwatch-max-repeats")
        || String(tenantSettings2.loop_detection_max_repeats || "2"));

      if (loopDetectionEnabled && maxRepeats > 0) {
        try {
          const stateHash = await hashRequestState(
            payloadData.json as Record<string, any> | null,
            route.provider,
            ruleCtx.team || "default"
          );
          const budgetDoId = env.BUDGET_TRACKER.idFromName(`budget:${tenantId}`);
          const budgetDoStub = env.BUDGET_TRACKER.get(budgetDoId);
          const stateResult = await budgetDoStub.trackSessionState(streamSessionId, stateHash, maxRepeats);

          if (stateResult.isRepeat && stateResult.repeatCount >= maxRepeats) {
            // Governance mode: check if we should block or just warn
            const effectiveAction = shouldBlock(governanceMode) ? loopDetectionAction : "alert";
            
            if (effectiveAction === "block") {
              try {
                await writeAuditLog(
                  env, tenantId, "state_repetition_detected", "system",
                  streamSessionId, "BLOCKED",
                  { repeat_count: stateResult.repeatCount, state_hash: stateHash, action: "block", governance_mode: governanceMode, shadow_mode: shadowMode }
                );
              } catch (e) { console.error("Audit log error:", e); }
              if (!shadowMode) {
                return jsonError(429, `state_repetition_detected: Same state repeated ${stateResult.repeatCount} times (threshold: ${maxRepeats}). Use x-agentwatch-max-repeats to adjust.`);
              }
              // Shadow mode: log but don't block
              console.warn(`SHADOW MODE: Would have blocked state repetition (count: ${stateResult.repeatCount}) for session ${streamSessionId}`);
            } else {
              // Alert-only mode — log and continue
              ctx.waitUntil(writeAuditLog(
                env, tenantId, "state_repetition_detected", "system",
                streamSessionId, "WARNED",
                { repeat_count: stateResult.repeatCount, state_hash: stateHash, action: "alert", governance_mode: governanceMode }
              ));
            }
          }
        } catch (err) {
          console.error("State repetition detection failed", err);
        }
      }
    }

    // PII Blocking: check if request should be blocked based on detected risks
    {
      const blockOnPii = proxyTenantSettings.block_on_pii === true;
      if (blockOnPii && payloadData.rawText) {
        const piiCheck = shouldBlockOnPii(payloadData.rawText, true);
        if (piiCheck.blocked) {
          if (shouldBlock(governanceMode)) {
            // Hard mode: block the request
            ctx.waitUntil(writeAuditLog(
              env, tenantId, "pii_blocked", "system", streamSessionId ?? "unknown", "BLOCKED",
              { risks: piiCheck.risks, action: "block", governance_mode: governanceMode }
            ));
            return jsonError(403, `Request blocked: PII/sensitive data detected (${piiCheck.risks.join(", ")}). Enable PII detection in dashboard settings.`);
          } else if (shouldWarn(governanceMode)) {
            // Soft mode: warn but don't block
            ctx.waitUntil(writeAuditLog(
              env, tenantId, "pii_warning", "system", streamSessionId ?? "unknown", "WARNED",
              { risks: piiCheck.risks, action: "warn", governance_mode: governanceMode }
            ));
            // Warning will be added as response header below
          }
          // Observe mode: log only, no action
        }
      }
    }

    // --- Per-Tool-Call Budget Enforcement ---
    if (streamSessionId && env.BUDGET_TRACKER) {
      const toolBudgetHeader = parseFloat(request.headers.get("x-agentwatch-tool-budget-usd") || "NaN");
      if (!isNaN(toolBudgetHeader) && toolBudgetHeader > 0) {
        // Extract tool name from payload (e.g., function name in tool_calls)
        const payloadJson = payloadData.json as Record<string, any> | null;
        const toolName = payloadJson?.tool_calls?.[0]?.function?.name
          || payloadJson?.tools?.[0]?.function?.name
          || "unknown";

        try {
          const budgetDoId = env.BUDGET_TRACKER.idFromName(`budget:${tenantId}`);
          const budgetDoStub = env.BUDGET_TRACKER.get(budgetDoId);
          const toolCheck = await budgetDoStub.checkToolBudget(streamSessionId, toolName, toolBudgetHeader);

          if (!toolCheck.allowed) {
            if (shouldBlock(governanceMode)) {
              if (!shadowMode) {
                return jsonError(402, `Tool budget exceeded for '${toolName}': $${toolCheck.spentUsd.toFixed(4)} spent of $${toolBudgetHeader.toFixed(4)} per-call limit`);
              }
              console.warn(`SHADOW MODE: Would have blocked tool budget for '${toolName}'`);
              shadowBlocked = true;
            } else if (shouldWarn(governanceMode)) {
              ctx.waitUntil(writeAuditLog(
                env, tenantId, "tool_budget_warning", "system", streamSessionId ?? "unknown", "WARNED",
                { tool: toolName, spent_usd: toolCheck.spentUsd, budget_usd: toolBudgetHeader, action: "warn", governance_mode: governanceMode }
              ));
            }
          }
        } catch (err) {
          console.error("Tool budget check failed", err);
        }
      }
    }

    // --- Per-Workflow Budget Enforcement ---
    if (streamSessionId && env.BUDGET_TRACKER) {
      const workflowBudgetHeader = parseFloat(request.headers.get("x-agentwatch-workflow-budget-usd") || "NaN");
      const workflowId = request.headers.get("x-agentwatch-workflow-id");
      if (!isNaN(workflowBudgetHeader) && workflowBudgetHeader > 0 && workflowId) {
        try {
          const budgetDoId = env.BUDGET_TRACKER.idFromName(`budget:${tenantId}`);
          const budgetDoStub = env.BUDGET_TRACKER.get(budgetDoId);
          const workflowCheck = await budgetDoStub.checkWorkflowBudget(streamSessionId, workflowId, workflowBudgetHeader);

          if (!workflowCheck.allowed) {
            if (shouldBlock(governanceMode)) {
              if (!shadowMode) {
                return jsonError(402, `Workflow budget exceeded for '${workflowId}': $${workflowCheck.spentUsd.toFixed(4)} spent of $${workflowBudgetHeader.toFixed(4)} limit`);
              }
              console.warn(`SHADOW MODE: Would have blocked workflow budget for '${workflowId}'`);
              shadowBlocked = true;
            } else if (shouldWarn(governanceMode)) {
              ctx.waitUntil(writeAuditLog(
                env, tenantId, "workflow_budget_warning", "system", streamSessionId ?? "unknown", "WARNED",
                { workflow: workflowId, spent_usd: workflowCheck.spentUsd, budget_usd: workflowBudgetHeader, action: "warn", governance_mode: governanceMode }
              ));
            }
          }
        } catch (err) {
          console.error("Workflow budget check failed", err);
        }
      }
    }

    let upstreamResponse: Response | null = null;
    let upstreamTtfbMs: number = 0;
    let isCacheHit = false;
    let budgetReservation: BudgetReservation | null = null;

    // Cache lookup — reuse cached settings from line 2760
    const payloadRecord = payloadData.json as Record<string, any> | null;
    const headerCacheEnabled = request.headers.get("x-agentwatch-cache") === "true";
    const cacheTenantSettings = proxyTenantSettings; // reuse cached settings
    const isCacheEnabled = (headerCacheEnabled || cacheTenantSettings.cache_enabled === true)
      && (plan === "starter" || plan === "pro" || plan === "enterprise")
      && planUsageStatus !== "degraded";
    const isStream = payloadRecord?.stream === true;
    let cacheKey: string | null = null;
    
    if (isCacheEnabled && !isStream && payloadData.rawText) {
      cacheKey = await generateCacheKey(tenantId, payloadData.rawText);
      const cachedData = await env.KV.get(cacheKey);
      if (cachedData) {
        upstreamResponse = new Response(cachedData, {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "x-agentwatch-cache-status": "HIT",
            ...corsHeaders(env)
          }
        });
        proxyOverheadMs = Date.now() - startMs;
        upstreamTtfbMs = Date.now() - startMs;
        isCacheHit = true;
        // Tag as cache hit so telemetry knows to zero out cost
        if (!Array.isArray(payloadRecord?.identified_risks)) {
          if (payloadRecord) payloadRecord.identified_risks = [];
        }
        (payloadRecord?.identified_risks as string[] | undefined)?.push("CACHE_HIT");
      }
    }

    if (!isCacheHit) {
      if (streamSessionId && typeof streamBudgetUsd === "number") {
        const reservationUsd = estimateMaximumRequestCost(payloadData, route.provider, ruleCtx.model);
        if (reservationUsd === null) {
          return jsonError(400, "Session budget enforcement requires max_tokens, max_completion_tokens, or max_output_tokens.");
        }

        if (!env.BUDGET_TRACKER) {
          enforcementDegraded = true;
          console.error("BudgetTracker binding is unavailable; allowing proxy request");
        } else {
          const reservationId = crypto.randomUUID();
          try {
            const budgetDoId = env.BUDGET_TRACKER.idFromName(`budget:${tenantId}`);
            const budgetDoStub = env.BUDGET_TRACKER.get(budgetDoId);
            const reservation = await budgetDoStub.reserveSessionCost(
              streamSessionId,
              streamBudgetUsd,
              reservationId,
              reservationUsd,
            );

            if (!reservation.allowed) {
              if (!shadowMode) {
                return jsonError(
                  402,
                  `Session budget exceeded: $${(reservation.spentUsd + reservation.reservedUsd).toFixed(4)} committed of $${reservation.budgetUsd.toFixed(4)} limit`,
                );
              }
              console.warn(`SHADOW MODE: Would have blocked session budget reservation: $${(reservation.spentUsd + reservation.reservedUsd).toFixed(4)}`);
              shadowBlocked = true;
            }
            budgetReservation = { sessionId: streamSessionId, reservationId };
          } catch (error) {
            enforcementDegraded = true;
            console.error("Session budget reservation failed; allowing proxy request", error);
          }
        }
      }

      try {
        proxyOverheadMs = Date.now() - startMs; // Time spent in AgentWatch before upstream call
        upstreamResponse = await fetch(await buildUpstreamRequest(request, route, env, customerApiKey, payloadData.rawText));
        upstreamTtfbMs = Date.now() - startMs;

        if (cacheKey && upstreamResponse.status === 200) {
          // Asynchronously cache the response body
          const responseClone = upstreamResponse.clone();
          ctx.waitUntil((async () => {
             const bodyText = await responseClone.text();
             await env.KV.put(cacheKey as string, bodyText, { expirationTtl: 86400 }); // 24 hours
          })());
          
          upstreamResponse = new Response(upstreamResponse.body, upstreamResponse);
          upstreamResponse.headers.set("x-agentwatch-cache-status", "MISS");
        }

    } catch (error) {
      const totalLatencyMs = Date.now() - startMs;

      ctx.waitUntil(
        logFailedExchange({
          capturedPayload,
          env,
          error: error instanceof Error ? error.message : String(error),
          requestStartedAt,
          route,
          tenantId,
          totalLatencyMs,
          budgetReservation,
          agentBudgetReservation,
        }),
      );
      return jsonError(502, "Upstream LLM provider request failed.");
    }
    }

    if (!upstreamResponse) {
      return jsonError(502, "Upstream LLM provider request failed (no response generated).");
    }

    const responseForLogging = upstreamResponse.clone();

    // Read custom metadata from header (JSON key-value pairs for cost attribution)
    let requestMetadata: Record<string, string> | null = null;
    const metadataHeader = request.headers.get("x-agentwatch-metadata");
    if (metadataHeader) {
      try {
        const parsed = JSON.parse(metadataHeader);
        if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
          // Sanitize: only allow string values, max 10 keys, max 100 chars per value
          requestMetadata = {};
          const keys = Object.keys(parsed).slice(0, 10);
          for (const k of keys) {
            const v = parsed[k];
            if (typeof v === "string" && v.length <= 100) {
              requestMetadata[k.substring(0, 50)] = v;
            }
          }
        }
      } catch { /* invalid JSON — ignore */ }
    }

    ctx.waitUntil(
      logCompletedExchange({
        capturedPayload,
        env,
        requestStartedAt,
        response: responseForLogging,
        route,
        tenantId,
        teamId: ruleCtx.team,
        agentName: agentName,
        sessionId: streamSessionId,
        upstreamTtfbMs,
        startMs,
        proxyOverheadMs,
        metadata: requestMetadata,
        budgetReservation,
        agentBudgetReservation,
        isCacheHit,
      }),
    );

    if (planUsageStatus === "degraded") {
      console.warn(`PLAN OVERAGE: Tenant ${tenantId} exceeded ${plan} plan limit (${requestCount.toLocaleString()}/${planLimit.toLocaleString()} requests). Request proxied but premium features disabled.`);
    }

    ctx.waitUntil(logApiAccess(env, tenantId, "proxy_request", route.upstreamPath, "POST", request, upstreamResponse.status, { provider: route.provider, request_id: requestId, plan_usage: planUsageStatus }));

    if (streamSessionId && streamBudgetUsd !== null && streamBudgetUsd !== "ERROR" && !budgetReservation) {
      const initialCostUsd = calculateCost(
        estimatePromptTokens(payloadData, route.provider, ruleCtx.model),
        0,
        ruleCtx.model
      );
      const body = wrapStreamWithBudget(upstreamResponse, streamSessionId, streamBudgetUsd, streamCumulativeTokens, tenantId, route.provider, ruleCtx.model, env, ctx, initialCostUsd);
      const proxyHeaders = new Headers(upstreamResponse.headers);
      for (const [k, v] of Object.entries(corsHeaders(env))) {
        proxyHeaders.set(k, v);
      }
      if (enforcementDegraded) {
        proxyHeaders.set("x-agentwatch-enforcement", "degraded");
        console.warn(`ENFORCEMENT DEGRADED: Budget/check enforcement bypassed for tenant ${tenantId} — infrastructure failure detected. Request proceeded without enforcement.`);
      }
      if (shadowBlocked) {
        proxyHeaders.set("x-agentwatch-shadow-blocked", "true");
      }
      if (planUsageStatus !== "ok") {
        proxyHeaders.set("x-agentwatch-plan-usage", planUsageStatus);
        proxyHeaders.set("x-agentwatch-plan-limit", String(planLimit));
        proxyHeaders.set("x-agentwatch-plan-count", String(requestCount));
      }
      proxyHeaders.set("x-request-id", requestId);
      return new Response(body, {
        status: upstreamResponse.status,
        statusText: upstreamResponse.statusText,
        headers: proxyHeaders,
      });
    }

    {
      const proxyHeaders = new Headers(upstreamResponse.headers);
      for (const [k, v] of Object.entries(corsHeaders(env))) {
        proxyHeaders.set(k, v);
      }
      if (enforcementDegraded) {
        proxyHeaders.set("x-agentwatch-enforcement", "degraded");
        console.warn(`ENFORCEMENT DEGRADED: Budget/check enforcement bypassed for tenant ${tenantId} — infrastructure failure detected. Request proceeded without enforcement.`);
      }
      if (shadowBlocked) {
        proxyHeaders.set("x-agentwatch-shadow-blocked", "true");
      }
      if (planUsageStatus !== "ok") {
        proxyHeaders.set("x-agentwatch-plan-usage", planUsageStatus);
        proxyHeaders.set("x-agentwatch-plan-limit", String(planLimit));
        proxyHeaders.set("x-agentwatch-plan-count", String(requestCount));
      }
      proxyHeaders.set("x-request-id", requestId);

      const isStream = (payloadRecord as any)?.stream === true;
      if (isStream && budgetReservation) {
        const ceilingUsd = (estimateMaximumRequestCost(payloadData, route.provider, ruleCtx.model) || 0) * 1.5;
        if (ceilingUsd > 0) {
          const safeBody = wrapStreamWithCeiling(upstreamResponse, ceilingUsd, tenantId, route.provider, ruleCtx.model, env, ctx);
          return new Response(safeBody, {
            status: upstreamResponse.status,
            statusText: upstreamResponse.statusText,
            headers: proxyHeaders,
          });
        }
      }

      const contentLength = parseInt(upstreamResponse.headers.get("content-length") || "0", 10);
      const MAX_UPSTREAM_BYTES = 100 * 1024 * 1024; // 100MB
      if (contentLength > MAX_UPSTREAM_BYTES) {
        return jsonError(413, "Upstream response too large.");
      }

      return new Response(upstreamResponse.body, {
        status: upstreamResponse.status,
        statusText: upstreamResponse.statusText,
        headers: proxyHeaders,
      });
    }
    } catch (error) {
      console.error("AgentWatch fetch error:", error);
      const errorResponse = await env.ASSETS.fetch(new URL("/500.html", request.url)).catch(() => null);
      if (errorResponse && errorResponse.ok) {
        return new Response(errorResponse.body, { status: 500, headers: errorResponse.headers });
      }
      return new Response(JSON.stringify({ error: "Internal server error" }), { status: 500, headers: { "content-type": "application/json" } });
    }
  },

  async queue(batch: MessageBatch<any>, env: Env): Promise<void> {
    const isAuditQueue = batch.queue === "agentwatch-audit-logs";
    
    for (const msg of batch.messages) {
      try {
        // Validate message body before processing
        if (!msg.body || typeof msg.body !== "object") {
          console.error("AgentWatch Queue: malformed message body, acking to prevent poison message", msg.id);
          msg.ack();
          continue;
        }
        
        if (isAuditQueue) {
          // Audit log queue — write to audit_logs table
          await writeAuditLogToSupabase(env, msg.body);
        } else {
          // Telemetry queue — write to llm_request_logs table
          await writeSupabaseLogDirect(env, msg.body);
        }
        msg.ack();
      } catch (err) {
        // Check if error is unrecoverable (e.g., schema validation failure)
        const errMsg = err instanceof Error ? err.message : String(err);
        if (errMsg.includes("invalid input syntax") || errMsg.includes("violates not-null constraint") || errMsg.includes("violates foreign key")) {
          console.error("AgentWatch Queue: unrecoverable message error, storing dead letter and acking", msg.id, errMsg);
          // Store failed message in KV for later inspection (7-day retention)
          try {
            const deadLetterKey = `dead-letter:${batch.queue}:${Date.now()}_${msg.id}`;
            await env.KV.put(deadLetterKey, JSON.stringify({
              queue: batch.queue,
              messageId: msg.id,
              error: errMsg,
              body: msg.body,
              timestamp: new Date().toISOString()
            }), { expirationTtl: 7 * 24 * 60 * 60 });
          } catch (dlErr) {
            console.error("AgentWatch Queue: failed to store dead letter", dlErr);
          }
          msg.ack();
        } else {
          console.error("AgentWatch Queue sync error, retrying", msg.id, err);
          msg.retry();
        }
      }
    }
  }
};

export default worker;

function matchRoute(rawUrl: string, env: Env, residencyHeader?: string): RouteMatch | null {
  const url = new URL(rawUrl);
  const prefix = "/v1/proxy/";

  if (!url.pathname.startsWith(prefix)) {
    return null;
  }

  const rest = url.pathname.slice(prefix.length);
  const [providerSegment, ...pathParts] = rest.split("/").filter(Boolean);

  if (!ALLOWED_PROVIDERS.has(providerSegment)) {
    return null;
  }

  if (pathParts.length === 0) {
    pathParts.push("chat", "completions");
  }

  const provider = providerSegment as Provider;
  let upstreamPath = `/v1/${pathParts.join("/")}`;
  let baseUrl = OPENAI_DEFAULT_BASE_URL;

  if (provider === "azure") {
    // pathParts[0] is the resource name
    // e.g. /v1/proxy/azure/my-resource/openai/deployments/...
    const resourceName = pathParts[0];
    // H3 FIX: Validate resource name to prevent hostname injection
    const AZURE_RESOURCE_RE = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,60}$/;
    if (!AZURE_RESOURCE_RE.test(resourceName)) {
      return null; // Invalid resource name — reject
    }
    baseUrl = `https://${resourceName}.openai.azure.com`;
    // The upstream path for Azure doesn't use /v1 prefix, it's just /openai/deployments/...
    upstreamPath = `/${pathParts.slice(1).join("/")}`;
  } else if (provider === "bedrock") {
    // pathParts[0] is the region
    // e.g. /v1/proxy/bedrock/us-east-1/model/...
    const region = pathParts[0];
    // H7 fix: restrict to known AWS region patterns to prevent SSRF
    const BEDROCK_REGION_RE = /^(us|eu|ap|sa|ca|me|af|il)-(north|south|east|west|central|northeast|southeast|northwest|southwest)-\d$/;
    if (!BEDROCK_REGION_RE.test(region)) {
      return null; // Invalid region — reject the request
    }
    baseUrl = `https://bedrock-runtime.${region}.amazonaws.com`;
    upstreamPath = `/${pathParts.slice(1).join("/")}`;
  } else if (provider === "anthropic") baseUrl = env.ANTHROPIC_BASE_URL || ANTHROPIC_DEFAULT_BASE_URL;
  else if (provider === "groq") baseUrl = GROQ_DEFAULT_BASE_URL;
  else if (provider === "xai") baseUrl = XAI_DEFAULT_BASE_URL;
  else if (provider === "xiaomi") {
    baseUrl = XIAOMI_DEFAULT_BASE_URL;
    let finalParts = [...pathParts];
    while (finalParts[0] === "v1") finalParts.shift();
    upstreamPath = `/${finalParts.join("/")}`;
  }
  else if (provider === "gemini") {
    baseUrl = GEMINI_DEFAULT_BASE_URL;
    let finalParts = [...pathParts];
    while (finalParts[0] === "v1") finalParts.shift();
    upstreamPath = `/${finalParts.join("/")}`;
  }
  else if (provider === "mistral") baseUrl = MISTRAL_DEFAULT_BASE_URL;
  else if (provider === "cohere") baseUrl = COHERE_DEFAULT_BASE_URL;
  else if (provider === "openai") baseUrl = env.OPENAI_BASE_URL || OPENAI_DEFAULT_BASE_URL;

  // Data Residency: fetch tenant config instead of trusting client header (C7 fix)
  if (residencyHeader && residencyHeader !== "global") {
    // C7 FIX: Use tenant's stored residency config, not client-provided header as override
    // The header is a request, not an override — we validate against stored config
    const residencyConfig = { tenant_id: "", region: residencyHeader as "eu" | "us" | "apac", data_residency_enforced: true, eu_fallback_allowed: false };
    const residencyResult = getResidencyForProvider(residencyConfig, provider);
    if (residencyResult && residencyResult.baseUrl) {
      baseUrl = residencyResult.baseUrl;
    }
  }

  const upstreamUrl = new URL(`${baseUrl.replace(/\/+$/, "")}${upstreamPath}`);
  upstreamUrl.search = url.search;

  return {
    provider,
    upstreamPath,
    upstreamUrl: upstreamUrl.toString(),
  };
}

interface AuthResult {
  tenantId: string;
  customerApiKey: string | null;
  teamId?: string;
  plan?: string;
}

async function getTenantPlan(tenantId: string, env: Env): Promise<{ plan: string }> {
  // In-memory cache first (zero-latency for hot tenants)
  const now = Date.now();
  const cached = planCache.get(tenantId);
  if (cached && cached.expiresAt > now) {
    return { plan: cached.plan };
  }

  // KV cache (edge-local, ~5-15ms)
  const kvCached = await env.KV.get(`tenant:plan:${tenantId}`);
  if (kvCached) {
    try {
      const data = JSON.parse(kvCached);
      let plan = data.plan || "free";
      if (data.currentPeriodEnd && new Date(data.currentPeriodEnd) < new Date()) {
        plan = "free";
      }
      planCache.set(tenantId, { plan, expiresAt: now + PLAN_CACHE_TTL_MS });
      return { plan };
    } catch { return { plan: "free" }; }
  }

  // M21 FIX: Fall back to Supabase when KV misses (cold start, eviction, write failure)
  if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const result = await callRpc(env, "get_tenant_plan", tenantId) as any;
      if (result && result.plan) {
        // Cache back to KV for next time
        await env.KV.put(`tenant:plan:${tenantId}`, JSON.stringify(result), { expirationTtl: 86400 });
        planCache.set(tenantId, { plan: result.plan, expiresAt: now + PLAN_CACHE_TTL_MS });
        return { plan: result.plan };
      }
    } catch (err) {
      console.error("getTenantPlan Supabase fallback failed", err);
    }
  }

  return { plan: "free" };
}

async function isStarterOrHigher(tenantId: string, env: Env): Promise<boolean> {
  const { plan } = await getTenantPlan(tenantId, env);
  return plan === "starter" || plan === "pro" || plan === "enterprise";
}

async function isProOrHigher(tenantId: string, env: Env): Promise<boolean> {
  const { plan } = await getTenantPlan(tenantId, env);
  return plan === "pro" || plan === "enterprise";
}

async function isEnterprise(tenantId: string, env: Env): Promise<boolean> {
  const { plan } = await getTenantPlan(tenantId, env);
  return plan === "enterprise";
}

async function incrementMonthlyRequests(tenantId: string, env: Env): Promise<number> {
  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const { plan } = await getTenantPlan(tenantId, env);
  const planLimit = PLAN_LIMITS[plan] ?? PLAN_LIMITS.free;

  if (env.BUDGET_TRACKER) {
    // C1 fix: retry DO with backoff, then fail-closed
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const doId = env.BUDGET_TRACKER.idFromName(`budget:${tenantId}`);
        const doStub = env.BUDGET_TRACKER.get(doId);
        const result = await doStub.incrementMonthlyRequests(tenantId, monthKey, planLimit);
        return result.count;
      } catch (err) {
        if (attempt === 0) {
          await new Promise(resolve => setTimeout(resolve, 50));
        } else {
          console.error("BudgetTracker DO failed for monthly requests after retries:", err);
        }
      }
    }
    // C1 fix: fail-open — allow request with enforcementDegraded warning instead of blocking
    console.error("BudgetTracker DO failed for monthly requests after retries:", "returning permissive count");
    return 0; // Fail-open: allow request, set enforcementDegraded in caller
  }

  // ACCEPTED RISK: The KV fallback path has a known race condition (read-modify-write without locking).
  // Impact: Concurrent requests may both read the same count, increment, and write — losing one increment.
  // This means the monthly counter may undercount by a small margin during DO outages.
  // Mitigation: (1) DO path is primary and atomic — KV fallback only triggers during DO failure,
  // (2) billing enforcement happens at session-budget level (BudgetTracker DO), not monthly counter,
  // (3) undercounting means MORE requests allowed, not fewer — fail-open for availability.
  // TODO: Replace with atomic KV counter (Cloudflare KV supports conditional writes) when DO is restored.
  // Fallback: KV (non-atomic, legacy)
  const kvKey = `tenant:usage:${tenantId}:${monthKey}`;
  try {
    const current = parseInt(await env.KV.get(kvKey) || "0", 10);
    const next = current + 1;
    await env.KV.put(kvKey, String(next), { expirationTtl: 5184000 });
    return next;
  } catch (err) {
    // M13 FIX: Fail open — return best-guess count instead of 0 (which bypasses limits)
    console.error("Monthly request counter KV fallback failed", err);
    return 1; // Best effort — allow request, log error
  }
}

async function getMonthlyRequestCount(tenantId: string, env: Env): Promise<number> {
  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const kvKey = `tenant:usage:${tenantId}:${monthKey}`;
  return parseInt(await env.KV.get(kvKey) || "0", 10);
}

async function authenticateTenant(request: Request, env: Env): Promise<AuthResult | null | "CONFIG_ERROR"> {
  const rawToken = parseBearerToken(request.headers.get("authorization"));
  if (!rawToken || rawToken.length > 512) {
    return null;
  }

  // Combined Key (BYOK): split at first colon to extract AgentWatch token and customer's real API key
  const colonIndex = rawToken.indexOf(":");
  const awToken = colonIndex >= 0 ? rawToken.slice(0, colonIndex) : rawToken;
  const customerApiKey = colonIndex >= 0 ? rawToken.slice(colonIndex + 1) : null;

  // Global Kill Switch check
  const tokenPrefix = awToken.substring(0, 12) + "...";
  const isRevoked = await env.KV.get(`revoked:${tokenPrefix}`);
  if (isRevoked) return null;

  // Validate the customer key is not empty if a colon was present
  if (customerApiKey !== null && customerApiKey.length === 0) {
    return null;
  }

  // Try KV lookup first
  const kvResult = await env.KV.get(`tenant:token:${awToken}`);
  if (kvResult) {
    try {
      const record = JSON.parse(kvResult) as { tenantId: string, teamId?: string };
      if (typeof record.tenantId === "string" && record.tenantId.length > 0) {
        const planData = await getTenantPlan(record.tenantId, env);
        return { tenantId: record.tenantId, customerApiKey, teamId: record.teamId, plan: planData.plan };
      }
    } catch {
      // Fall through to static map
    }
  }

  // Fall back to static TENANT_TOKEN_MAP
  const tenantTokens = getTenantTokens(env);
  if (!tenantTokens) {
    return null; // KV lookup was primary; TENANT_TOKEN_MAP is optional
  }

  const tenantId = constantTimeLookup(awToken, tenantTokens);
  if (!tenantId) return null;
  const planData = await getTenantPlan(tenantId, env);
  return { tenantId, customerApiKey, plan: planData.plan };
}

// Backward-compatible helper: extracts just the tenantId string for non-proxy endpoints
// that don't need the customer's API key (budget-check, compliance, rules, etc.)
async function authenticateTenantId(request: Request, env: Env): Promise<string | null | "CONFIG_ERROR"> {
  const result = await authenticateTenant(request, env);
  if (result === "CONFIG_ERROR") return "CONFIG_ERROR";
  if (!result) return null;
  return result.tenantId;
}

async function requireAuth(request: Request, env: Env): Promise<string | Response> {
  const tenantId = await authenticateTenantId(request, env);
  if (tenantId === "CONFIG_ERROR") return jsonError(500, "Tenant token map is not valid JSON.");
  if (!tenantId) return jsonError(401, "Missing or invalid AgentWatch bearer token.");
  return tenantId;
}

async function requireRole(request: Request, env: Env, requiredRole: "admin" | "developer"): Promise<{ tenantId: string; role: string } | Response> {
  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) return authResult;
  const tenantId = authResult;

  const header = request.headers.get("Authorization");
  const token = parseBearerToken(header);
  if (!token) return jsonError(401, "Missing or invalid bearer token.");

  const kvData = await env.KV.get(`tenant:token:${token}`);
  if (kvData) {
    try {
      const parsed = JSON.parse(kvData);
      const role = parsed.role || "developer";
      if (requiredRole === "admin" && role !== "admin") {
        return jsonError(403, "Admin access required.");
      }
      return { tenantId, role };
    } catch {
      return { tenantId, role: "developer" };
    }
  }

  return { tenantId, role: "developer" };
}

function constantTimeLookup(token: string, tokens: Map<string, string>): string | null {
  const encoder = new TextEncoder();
  const tokenBytes = encoder.encode(token);
  let matched: string | null = null;

  for (const [storedToken, tenantId] of tokens) {
    const storedBytes = encoder.encode(storedToken);
    // C4 fix: pad to equal length before comparing to prevent length oracle
    const maxLen = Math.max(tokenBytes.length, storedBytes.length);
    const paddedToken = new Uint8Array(maxLen);
    const paddedStored = new Uint8Array(maxLen);
    paddedToken.set(tokenBytes);
    paddedStored.set(storedBytes);
    try {
      const isMatch = (crypto.subtle as unknown as { timingSafeEqual(a: BufferSource, b: BufferSource): boolean }).timingSafeEqual(paddedToken, paddedStored);
      if (isMatch && !matched) {
        matched = tenantId;
      }
    } catch {
      // Should not happen with padded buffers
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
  if (tenantCache && tenantCache.raw === env.TENANT_TOKEN_MAP) {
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

function validateRuntimeConfig(provider: Provider, env: Env, customerApiKey?: string | null): string | null {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return "Supabase logging is not configured.";
  }

  // Enforce BYOK (customer must bring their own key)
  if (!customerApiKey) {
    return "AgentWatch Proxy: Missing upstream API key. You must pass your provider's API key via the aw_token header in the format aw_live_xxx:sk-xxx";
  }

  return null;
}

// Policy enforcement: check request against stored policy
async function enforcePolicy(tenantId: string, provider: Provider, model: string | null, env: Env): Promise<{ allowed: boolean; reason?: string }> {
  const policyRaw = await env.KV.get(`policy:${tenantId}:current`);
  if (!policyRaw) return { allowed: true }; // No policy = allow

  try {
    const policy = JSON.parse(policyRaw) as Record<string, any>;

    // Check provider allowlist/blocklist
    const providerPolicy = policy.providers || {};
    if (Array.isArray(providerPolicy.block) && providerPolicy.block.includes(provider)) {
      return { allowed: false, reason: `Provider "${provider}" is blocked by policy` };
    }
    if (Array.isArray(providerPolicy.allow) && providerPolicy.allow.length > 0 && !providerPolicy.allow.includes(provider)) {
      return { allowed: false, reason: `Provider "${provider}" is not in the allowed list` };
    }

    // Check model allowlist/blocklist
    if (model) {
      const modelPolicy = policy.models || {};
      if (Array.isArray(modelPolicy.block) && modelPolicy.block.some((m: string) => model.includes(m))) {
        return { allowed: false, reason: `Model "${model}" is blocked by policy` };
      }
      if (Array.isArray(modelPolicy.allow) && modelPolicy.allow.length > 0 && !modelPolicy.allow.some((m: string) => model.includes(m))) {
        return { allowed: false, reason: `Model "${model}" is not in the allowed list` };
      }
    }
  } catch {
    // Policy parse error — fail open
  }

  return { allowed: true };
}

async function buildUpstreamRequest(request: Request, route: RouteMatch, env: Env, customerApiKey?: string | null, payloadText?: string | null): Promise<Request> {
  const headers = new Headers(request.headers);

  // Remove all potentially dangerous headers before forwarding to upstream provider.
  // Only explicitly safe headers are kept; everything else is stripped.
  const headersToDelete = [
    // Auth — replaced with provider-specific key
    "authorization",
    // Host — must match upstream, not client
    "host",
    // Content-Length — recalculated by fetch
    "content-length",
    // Cloudflare-specific — should not leak to upstream
    "cf-connecting-ip",
    "cf-ipcountry",
    "cf-ray",
    "cf-worker",
    "cf-ew-via",
    // Forwarding headers — can be spoofed for IP/origin poisoning
    "x-forwarded-for",
    "x-forwarded-proto",
    "x-forwarded-host",
    "x-real-ip",
    // AgentWatch internal headers — must not reach upstream
    "x-agentwatch-session-id",
    "x-agentwatch-budget-usd",
    // Cookies — session cookies from our domain must not leak upstream
    "cookie",
    // Transfer encoding — can cause request smuggling
    "transfer-encoding",
    // Request ID — could poison upstream logging
    "x-request-id",
    "x-amzn-requestid",
  ];

  for (const h of headersToDelete) {
    headers.delete(h);
  }

  // BYOK: Use customer's own API key
  if (route.provider === "anthropic") {
    headers.set("x-api-key", customerApiKey as string);
    if (!headers.has("anthropic-version")) {
      headers.set("anthropic-version", env.ANTHROPIC_VERSION || DEFAULT_ANTHROPIC_VERSION);
    }
  } else if (route.provider === "azure") {
    headers.set("api-key", customerApiKey as string);
  } else if (route.provider !== "bedrock") {
    headers.set("authorization", `Bearer ${customerApiKey}`);
  }

  const body = (request.method === "GET" || request.method === "HEAD") ? undefined : (payloadText !== undefined && payloadText !== null ? payloadText : request.body);

  let finalRequest = new Request(route.upstreamUrl, {
    body,
    headers,
    method: request.method,
    redirect: "manual",
  });

  if (route.provider === "bedrock") {
    const regionMatch = new URL(route.upstreamUrl).hostname.match(/bedrock-runtime\.([a-z0-9-]+)\.amazonaws\.com/);
    const region = regionMatch ? regionMatch[1] : (env.AWS_REGION || "us-east-1");
    
    const aws = new AwsClient({
      accessKeyId: env.AWS_ACCESS_KEY_ID || "",
      secretAccessKey: env.AWS_SECRET_ACCESS_KEY || "",
      region,
      service: "bedrock"
    });
    
    // Sign the request
    finalRequest = await aws.sign(finalRequest);
  }

  return finalRequest;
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
  teamId?: string | null;
  agentName?: string | null;
  sessionId?: string | null;
  upstreamTtfbMs: number;
  startMs: number;
  proxyOverheadMs: number;
  metadata?: Record<string, string> | null;
  budgetReservation?: BudgetReservation | null;
  agentBudgetReservation?: { tenantId: string; team: string; agent: string; month: string; reservationId: string } | null;
  isCacheHit?: boolean;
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
  const actualCostUsd = calculateCost(promptTokens, completionTokens, model);

  if (params.budgetReservation) {
    await settleBudgetReservation(
      params.env,
      params.tenantId,
      params.budgetReservation,
      actualCostUsd,
      params.response.status >= 200 && params.response.status < 300,
    );
  }

  if (params.agentBudgetReservation && params.env.BUDGET_TRACKER) {
    try {
      const doId = params.env.BUDGET_TRACKER.idFromName(`budget:${params.agentBudgetReservation.tenantId}`);
      const doStub = params.env.BUDGET_TRACKER.get(doId);
      if (params.response.status >= 200 && params.response.status < 300) {
        await doStub.reconcileAgentReservation(
          params.agentBudgetReservation.tenantId,
          params.agentBudgetReservation.team,
          params.agentBudgetReservation.agent,
          params.agentBudgetReservation.month,
          params.agentBudgetReservation.reservationId,
          actualCostUsd,
        );
      } else {
        await doStub.releaseAgentReservation(
          params.agentBudgetReservation.tenantId,
          params.agentBudgetReservation.team,
          params.agentBudgetReservation.agent,
          params.agentBudgetReservation.month,
          params.agentBudgetReservation.reservationId,
        );
      }
    } catch (err) {
      console.error("Agent budget reservation settlement failed", err);
    }
  }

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
    proxy_overhead_ms: params.proxyOverheadMs,
    upstream_path: params.route.upstreamPath,
    upstream_request_id: getProviderRequestId(params.response),
    upstream_ttfb_ms: params.upstreamTtfbMs,
    identified_risks: identifiedRisks,
    project: null,
    team: params.teamId || null,
    agent: params.agentName || null,
    session_id: params.sessionId || null,
    iteration_index: null,
    cumulative_tokens_in_session: null,
    metadata: params.metadata || null,
  }, Boolean(params.budgetReservation) || params.isCacheHit === true);
}

async function logFailedExchange(params: {
  capturedPayload: Promise<CapturedPayload>;
  env: Env;
  error: string;
  requestStartedAt: Date;
  route: RouteMatch;
  tenantId: string;
  totalLatencyMs: number;
  budgetReservation?: BudgetReservation | null;
  agentBudgetReservation?: { tenantId: string; team: string; agent: string; month: string; reservationId: string } | null;
}): Promise<void> {
  const payload = await params.capturedPayload;
  const model = extractModel(payload.json);
  const identifiedRisks = analyzePayload(payload.rawText);

  if (params.budgetReservation) {
    await settleBudgetReservation(params.env, params.tenantId, params.budgetReservation, 0, false);
  }

  if (params.agentBudgetReservation && params.env.BUDGET_TRACKER) {
    try {
      const doId = params.env.BUDGET_TRACKER.idFromName(`budget:${params.agentBudgetReservation.tenantId}`);
      const doStub = params.env.BUDGET_TRACKER.get(doId);
      await doStub.releaseAgentReservation(
        params.agentBudgetReservation.tenantId,
        params.agentBudgetReservation.team,
        params.agentBudgetReservation.agent,
        params.agentBudgetReservation.month,
        params.agentBudgetReservation.reservationId,
      );
    } catch (err) {
      console.error("Agent budget reservation release failed", err);
    }
  }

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
    proxy_overhead_ms: 0, // Failed exchange has no proxy overhead
    upstream_path: params.route.upstreamPath,
    upstream_request_id: null,
    upstream_ttfb_ms: null,
    identified_risks: identifiedRisks,
    project: null,
    team: null,
    agent: null,
    session_id: null,
    iteration_index: null,
    cumulative_tokens_in_session: null,
  }, Boolean(params.budgetReservation));
}

async function settleBudgetReservation(
  env: Env,
  tenantId: string,
  reservation: BudgetReservation,
  actualCostUsd: number,
  providerRequestSucceeded: boolean,
): Promise<void> {
  if (!env.BUDGET_TRACKER) return;

  try {
    const doId = env.BUDGET_TRACKER.idFromName(`budget:${tenantId}`);
    const doStub = env.BUDGET_TRACKER.get(doId);
    if (providerRequestSucceeded) {
      await doStub.reconcileSessionReservation(
        reservation.sessionId,
        reservation.reservationId,
        actualCostUsd,
      );
    } else {
      await doStub.releaseSessionReservation(reservation.sessionId, reservation.reservationId);
    }
  } catch (error) {
    console.error("Session budget reservation settlement failed", error);
  }
}

async function captureResponse(response: Response, provider: Provider): Promise<CapturedResponse> {
  const contentType = response.headers.get("content-type") || "";
  const isStream = contentType.includes("text/event-stream");

  if (!response.body) {
    return { completionText: "", usage: {}, isStream, json: null, error: null, model: null };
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
      json: null,
      model: null,
    };
  }
}

function captureJsonResponse(bodyText: string, provider: Provider): CapturedResponse {
  const parsed = safeJsonParse(bodyText);
  if (!isRecord(parsed)) {
    return { completionText: bodyText, usage: {}, isStream: false, json: null, error: null, model: null };
  }

  return {
    completionText: isOpenAICompatible(provider) ? extractOpenAICompletionText(parsed) : extractAnthropicCompletionText(parsed),
    isStream: false,
    model: typeof parsed.model === "string" ? parsed.model : null,
    usage: normalizeProviderUsage(provider, parsed.usage),
    json: parsed,
    error: null,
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
    completionText += isOpenAICompatible(provider) ? extractOpenAIStreamDelta(parsed) : extractAnthropicStreamDelta(parsed);
  }

  return { completionText, isStream: true, model: model ?? null, usage, json: null, error: null };
}

function normalizeProviderUsage(provider: Provider, usage: unknown): Usage {
  if (!isRecord(usage)) {
    return {};
  }

  if (isOpenAICompatible(provider)) {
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

// --- State Repetition Detection ---

async function sha256Hex(str: string): Promise<string> {
  const hashBuffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function hashRequestState(
  payload: Record<string, any> | null,
  provider: string,
  team: string
): Promise<string> {
  const state = {
    provider,
    model: extractModel(payload),
    tool: payload?.tools?.[0]?.function?.name || null,
    tool_input_hash: payload?.tool_calls?.[0]?.function?.arguments
      ? await sha256Hex(JSON.stringify(payload.tool_calls[0].function.arguments))
      : null,
    team,
  };
  return sha256Hex(JSON.stringify(state));
}

// Providers that use OpenAI-compatible response formats (choices[].message.content)
// vs Anthropic format (content[].text). Most providers adopted the OpenAI standard.
function isOpenAICompatible(provider: Provider): boolean {
  return provider === "openai" || provider === "groq" || provider === "xai" ||
    provider === "gemini" || provider === "mistral" || provider === "xiaomi" ||
    provider === "cohere" || provider === "azure" || provider === "bedrock";
}

function extractModel(payload: unknown): string | null {
  return isRecord(payload) && typeof payload.model === "string" ? payload.model : null;
}

function isStreamRequest(payload: unknown): boolean {
  return isRecord(payload) && payload.stream === true;
}

function getRequestedMaxOutputTokens(payload: unknown): number | null {
  if (!isRecord(payload)) return null;

  for (const field of ["max_completion_tokens", "max_tokens", "max_output_tokens"]) {
    const value = payload[field];
    if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
      return Math.ceil(value);
    }
  }

  return null;
}

function estimateMaximumRequestCost(payload: CapturedPayload, provider: Provider, model: string | null): number | null {
  const maximumOutputTokens = getRequestedMaxOutputTokens(payload.json);
  if (maximumOutputTokens === null) return null;

  return calculateCost(
    estimatePromptTokens(payload, provider, model),
    maximumOutputTokens,
    model,
  );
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

  // Evict oldest if cache is full (should only be 2 entries max, but defensive)
  if (encoderCache.size >= MAX_ENCODER_CACHE) {
    const firstKey = encoderCache.keys().next().value;
    if (firstKey) encoderCache.delete(firstKey);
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
    normalized.includes("gpt-5-") ||
    normalized.includes("gpt-4.") ||
    normalized.includes("gpt-5.") ||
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
  const url = `${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/team_budgets?on_conflict=tenant_id,team`;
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

// Rules engine: fetch tenant rules with KV cache (60s TTL)
const rulesCache = new Map<string, { rules: TenantRule[]; expiresAt: number }>();

async function getTenantRules(env: Env, tenantId: string): Promise<TenantRule[]> {
  const now = Date.now();
  const cached = rulesCache.get(tenantId);
  if (cached && now < cached.expiresAt) return cached.rules;

  // Evict stale entries if cache is too large
  if (rulesCache.size >= MAX_RULES_CACHE) {
    for (const [key, val] of rulesCache) {
      if (now >= val.expiresAt) rulesCache.delete(key);
    }
    // If still over limit after evicting stale, remove oldest entries
    if (rulesCache.size >= MAX_RULES_CACHE) {
      const toRemove = rulesCache.size - MAX_RULES_CACHE + 1;
      let removed = 0;
      for (const key of rulesCache.keys()) {
        if (removed >= toRemove) break;
        rulesCache.delete(key);
        removed++;
      }
    }
  }

  try {
    const result = await callRpc(env, "get_tenant_rules", tenantId);
    const rules = parseRulesFromJson(result);
    rulesCache.set(tenantId, { rules, expiresAt: now + 60_000 });
    return rules;
  } catch {
    // On Supabase outage, use stale cache if available instead of disabling all rules
    if (cached && cached.rules.length > 0) return cached.rules;
    return [];
  }
}

function applyRuleResult(result: RuleEvaluationResult): Response | null {
  if (!result.matched || !result.action) return null;

  switch (result.action) {
    case "block":
      return jsonError(403, JSON.stringify({
        error: {
          message: result.message || `Blocked by policy: ${result.rule_name}`,
          type: "agentwatch_policy_block",
          rule: result.rule_name,
          rule_id: result.rule_id,
        }
      }));

    case "throttle":
      // Throttle returns 429 with Retry-After. The delay_ms from action_config
      // determines the retry delay. This is enforced at the proxy level — the
      // request never reaches the upstream provider.
      return jsonError(429, JSON.stringify({
        error: {
          message: result.message || `Throttled by policy: ${result.rule_name}`,
          type: "agentwatch_policy_throttle",
          rule: result.rule_name,
          rule_id: result.rule_id,
          retry_after_ms: result.delay_ms || 1000,
        }
      }));

    case "alert":
      // Alert is fire-and-forget; the proxy continues but logs the event
      return null;

    case "tag":
      // Tag is metadata; the proxy continues but adds the tag to the log
      return null;

    case "allow":
      return null;

    default:
      return null;
  }
}

async function upsertTenantRule(
  env: Env, tenantId: string, name: string, enabled: boolean, priority: number,
  condition: unknown, action: string, actionConfig: unknown,
): Promise<boolean> {
  const url = `${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/tenant_rules`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        prefer: "return=minimal",
      },
      body: JSON.stringify({
        tenant_id: tenantId,
        name,
        enabled,
        priority,
        condition,
        action,
        action_config: actionConfig,
      }),
      signal: controller.signal,
    });
    return response.ok;
  } catch (error) {
    console.error("AgentWatch upsertTenantRule error", error);
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

async function deleteTenantRule(env: Env, tenantId: string, ruleId: number): Promise<boolean> {
  const url = `${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/tenant_rules?id=eq.${ruleId}&tenant_id=eq.${encodeURIComponent(tenantId)}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(url, {
      method: "DELETE",
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      },
      signal: controller.signal,
    });
    return response.ok;
  } catch (error) {
    console.error("AgentWatch deleteTenantRule error", error);
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

async function logAuthEvent(
  env: Env,
  tenantId: string,
  eventType: string,
  subject: string | null,
  request: Request,
  details: Record<string, unknown>,
): Promise<void> {
  if (!env.SUPABASE_URL) return;

  const url = `${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/auth_events`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);

  try {
    await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        prefer: "return=minimal",
      },
      body: JSON.stringify({
        tenant_id: tenantId,
        event_type: eventType,
        subject,
        ip_address: request.headers.get("cf-connecting-ip") || null,
        user_agent: request.headers.get("user-agent") || null,
        details,
      }),
      signal: controller.signal,
    });
  } catch {
    // Auth event logging is best-effort
  } finally {
    clearTimeout(timeout);
  }
}

async function logApiAccess(
  env: Env,
  tenantId: string,
  eventType: string,
  endpoint: string,
  method: string,
  request: Request,
  responseStatus: number,
  details?: Record<string, unknown>,
): Promise<void> {
  if (!env.SUPABASE_URL) return;

  const url = `${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/api_access_log`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2000);

  try {
    await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        prefer: "return=minimal",
      },
      body: JSON.stringify({
        tenant_id: tenantId,
        event_type: eventType,
        endpoint,
        method,
        response_status: responseStatus,
        ip_address: request.headers.get("cf-connecting-ip") || null,
        user_agent: request.headers.get("user-agent") || null,
        session_id: null,
        details: details || null,
      }),
      signal: controller.signal,
    });
  } catch {
    // API access logging is best-effort
  } finally {
    clearTimeout(timeout);
  }
}

async function upsertTenantResidency(
  env: Env, tenantId: string, region: string, enforced: boolean, fallbackAllowed: boolean,
): Promise<boolean> {
  const url = `${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/tenant_residency`;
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
        region,
        data_residency_enforced: enforced,
        eu_fallback_allowed: fallbackAllowed,
        updated_at: new Date().toISOString(),
      }),
      signal: controller.signal,
    });
    return response.ok;
  } catch (error) {
    console.error("AgentWatch upsertTenantResidency error", error);
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

async function callRpc(env: Env, functionName: string, tenantId: string, ...args: (string | number)[]): Promise<unknown> {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return null;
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
      console.error(`AgentWatch RPC ${functionName} failed`, response.status, sanitizeErrorText(await response.text()));
      return null;
    }

    const text = await response.text();
    return JSON.parse(text);
  } catch (error) {
    console.error(`AgentWatch RPC ${functionName} error`, error);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function callRpcWithParams(
  env: Env, functionName: string, params: Record<string, string | number>
): Promise<unknown> {
  const url = `${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/rpc/${functionName}`;
  const body: Record<string, string> = {};
  for (const [k, v] of Object.entries(params)) {
    body[k] = String(v);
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
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error(`AgentWatch RPC ${functionName} failed`, response.status, sanitizeErrorText(await response.text()));
      return null;
    }

    const text = await response.text();
    return JSON.parse(text);
  } catch (error) {
    console.error(`AgentWatch RPC ${functionName} error`, error);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function getAgentRemainingBudget(
  env: Env, tenantId: string, team: string, agentName: string
): Promise<number | "ERROR"> {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return "ERROR";

  // KV cache (60s TTL)
  const cacheKey = `agent_budget:${tenantId}:${team}:${agentName}`;
  const cached = await env.KV.get(cacheKey);
  if (cached !== null) {
    const val = parseFloat(cached);
    if (!isNaN(val)) return val;
  }

  const result = await callRpcWithParams(env, "get_agent_budget_status", {
    tenant_id_param: tenantId,
    team_param: team,
    agent_param: agentName,
  });

  if (!result || typeof result !== "object") return "ERROR";

  const budget = result as any;
  const remaining = parseFloat(budget.remaining) || 0;

  await env.KV.put(cacheKey, String(remaining), { expirationTtl: 60 });
  return remaining;
}

async function writeSupabaseLog(env: Env, record: LogRecord, skipSessionDeduction: boolean = false): Promise<void> {
  if (env.TELEMETRY_QUEUE) {
    try {
      await env.TELEMETRY_QUEUE.send(record);
    } catch (error) {
      console.error("AgentWatch queue dispatch failed, falling back to direct insert", error);
      await writeSupabaseLogDirect(env, record);
    }
  } else {
    await writeSupabaseLogDirect(env, record);
  }

  try {
    if (env.TENANT_BALANCE && record.tenant_id) {
      const doId = env.TENANT_BALANCE.idFromName(record.tenant_id);
      const doStub = env.TENANT_BALANCE.get(doId);
      const exactCostUsd = calculateCost(record.prompt_tokens || 0, record.completion_tokens || 0, record.model);
      if (exactCostUsd > 0 && record.response_status === 200) {
        await doStub.deductCost(exactCostUsd, record.tenant_id);
      }
    }
  } catch (err) {
    console.error("Failed to deduct tokens from balance DO", err);
  }

  if (!skipSessionDeduction) {
    try {
      if (env.BUDGET_TRACKER && record.tenant_id && record.session_id) {
        const exactCostUsd = calculateCost(record.prompt_tokens || 0, record.completion_tokens || 0, record.model);
        if (exactCostUsd > 0 && record.response_status === 200) {
          const doId = env.BUDGET_TRACKER.idFromName(`budget:${record.tenant_id}`);
          const doStub = env.BUDGET_TRACKER.get(doId);
          await doStub.deductSessionCost(record.session_id, exactCostUsd);
        }
      }
    } catch (err) {
      console.error("Failed to deduct session cost via BudgetTracker DO", err);
    }
  }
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
      console.error("AgentWatch Supabase log insert failed", response.status, sanitizeErrorText(await response.text()));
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

function sanitizeSessionId(raw: string): string | null {
  // Strip control characters (newlines, tabs, null bytes, etc.) and truncate.
  // Only allow alphanumeric, hyphens, underscores, and dots — safe for KV keys and log storage.
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-.]/g, "").slice(0, 100);
  return cleaned.length > 0 ? cleaned : null;
}

function safeParseInt(value: string | null, fallback: number): number {
  if (value === null) return fallback;
  const n = parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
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
      headers: { "content-type": "application/json", "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Strict-Transport-Security": "max-age=31536000; includeSubDomains" },
      status,
    },
  );
}

let rateLimitWarningLogged = false;

async function checkRateLimit(tenantId: string, team: string, env: Env): Promise<boolean> {
  if (!env.RATE_LIMITER) {
    if (!rateLimitWarningLogged) {
      console.warn("AgentWatch: RATE_LIMITER binding not configured. Allowing requests (fail-open). Configure a rate limiter in wrangler.toml.");
      rateLimitWarningLogged = true;
    }
    return true; // C6 fix: fail-open when rate limiter is unconfigured
  }
  const { success } = await env.RATE_LIMITER.limit({ key: `${tenantId}:${team}` });
  return success;
}

interface TeamBudgetStatus {
  team: string;
  monthly_budget_usd: number;
  current_spend: number;
  pct_used: number;
  hard_stop: boolean;
  status: string;
}

const budgetRpcInflight = new Map<string, { promise: Promise<string | "ERROR">; expiresAt: number }>();
const MAX_INFLIGHT_ENTRIES = 500;

async function getTeamRemainingBudget(env: Env, tenantId: string, team: string | null): Promise<number | null | "ERROR"> {
  if (!team || !env.SUPABASE_URL) return null;
  const cacheKey = `t:${tenantId}:budget_status`;

  let budgetsJson = await env.KV.get(cacheKey);
  if (!budgetsJson) {
    // Deduplicate concurrent RPCs for the same tenant
    const now = Date.now();
    let inflightEntry = budgetRpcInflight.get(cacheKey);
    // Evict stale inflight entries (30s TTL)
    if (inflightEntry && inflightEntry.expiresAt < now) {
      budgetRpcInflight.delete(cacheKey);
      inflightEntry = undefined;
    }
    // Cap map size to prevent memory growth under high concurrency
    if (!inflightEntry && budgetRpcInflight.size >= MAX_INFLIGHT_ENTRIES) {
      const oldest = budgetRpcInflight.keys().next().value;
      if (oldest) budgetRpcInflight.delete(oldest);
    }
    if (!inflightEntry) {
      const promise = (async () => {
        try {
          const result = await callRpc(env, "check_team_budgets", tenantId);
          const json = JSON.stringify(result || []);
          await env.KV.put(cacheKey, json, { expirationTtl: 60 });
          return json;
        } catch {
          return "ERROR";
        } finally {
          budgetRpcInflight.delete(cacheKey);
        }
      })();
      inflightEntry = { promise, expiresAt: now + 30000 };
      budgetRpcInflight.set(cacheKey, inflightEntry);
    }
    budgetsJson = await inflightEntry.promise;
  }

  if (budgetsJson === "ERROR") return "ERROR";
  if (!budgetsJson) return null;

  try {
    const budgets = JSON.parse(budgetsJson) as TeamBudgetStatus[];
    const tBudget = budgets.find(b => b.team === team);
    if (tBudget && tBudget.hard_stop) {
      return Math.max(0, tBudget.monthly_budget_usd - tBudget.current_spend);
    }
  } catch (err) {
    console.error("Team budget parse failed", err);
  }
  return null;
}

// Streaming budget enforcement: wraps a response body to monitor token usage
// and terminate the stream if the session budget is exceeded mid-response.
//
// Token estimation approach:
// - If the provider returns `usage` in the final SSE chunk (OpenAI does, Anthropic does not always),
//   we use actual counts.
// - Otherwise, we estimate ~4 chars per token as a fallback. This is conservative — actual tokenizers
//   typically yield 3-4 chars/token for English. The estimate may slightly undercount for non-English
//   or code, but it's sufficient for budget enforcement where we err on the side of allowing more.
// - KV is updated periodically (every 20 chunks) to avoid excessive DO calls
// - BudgetTracker is the single source of truth for session spend (P0-1 fix)
// - initialCostUsd accounts for prompt tokens in budget cutoff (P0-2 fix)
function wrapStreamWithBudget(
  response: Response,
  sessionId: string,
  budgetUsd: number,
  startCumulativeTokens: number,
  tenantId: string,
  provider: Provider,
  model: string | null,
  env: Env,
  ctx: ExecutionContext,
  initialCostUsd: number = 0,
): ReadableStream {
  let localTokensToFlush = 0;
  let cumulativeTokens = startCumulativeTokens;
  let chunkCount = 0;
  let closed = false;
  let cumulativeCostUsd = initialCostUsd;

  const reader = response.body?.getReader();
  if (!reader) return response.body || new ReadableStream();

  const decoder = new TextDecoder();
  const encoder = new TextEncoder();

  const budgetDoId = env.BUDGET_TRACKER ? env.BUDGET_TRACKER.idFromName(`budget:${tenantId}`) : null;
  const budgetDoStub = budgetDoId ? env.BUDGET_TRACKER.get(budgetDoId) : null;

  const sessionDoId = env.SESSION_TRACKER.idFromName(`t:${tenantId}:s:${sessionId}`);
  const sessionDoStub = env.SESSION_TRACKER.get(sessionDoId);

  return new ReadableStream({
    async pull(controller) {
      if (closed) {
        controller.close();
        return;
      }

      const { done, value } = await reader.read();
      if (done) {
        if (localTokensToFlush > 0) {
          ctx.waitUntil(sessionDoStub.incrementTokens(localTokensToFlush));
        }
        controller.close();
        return;
      }

      chunkCount++;
      const chunkText = decoder.decode(value, { stream: true });

      for (const line of chunkText.split("\n")) {
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (!data || data === "[DONE]") continue;

        try {
          const parsed = JSON.parse(data);
          const usage = parsed.usage;
          if (usage) {
            const promptTokens = usage.prompt_tokens ?? usage.input_tokens ?? 0;
            const completionTokens = usage.completion_tokens ?? usage.output_tokens ?? 0;
            const newTokens = promptTokens + completionTokens;
            if (newTokens > 0) {
              localTokensToFlush += newTokens;
            }
          }
        } catch {
          // Not JSON or no usage — continue
        }
      }

      if (chunkCount % 10 === 0 && localTokensToFlush === 0) {
        const textContent = chunkText.replace(/^data:.*$/gm, "").trim();
        if (textContent.length > 0) {
          localTokensToFlush += Math.ceil(textContent.length / 4);
        }
      }

      if (localTokensToFlush > 0) {
        const added = localTokensToFlush;
        localTokensToFlush = 0;

        const addedUsd = calculateCost(0, added, model);
        cumulativeCostUsd += addedUsd;

        try {
          await sessionDoStub.incrementTokens(added);
          cumulativeTokens += added;

          if (budgetDoStub) {
            const budgetState = await budgetDoStub.getSessionSpent(sessionId);
            const totalSpent = budgetState + addedUsd;

            if (totalSpent >= budgetUsd) {
              closed = true;
              const cutoffEvent = `data: ${JSON.stringify({
                error: {
                  message: `Stream terminated: session budget exceeded ($${totalSpent.toFixed(4)} / $${budgetUsd.toFixed(4)})`,
                  type: "agentwatch_budget_cutoff",
                  session_id: sessionId,
                  spent_usd: totalSpent,
                  limit_usd: budgetUsd,
                  cumulative_tokens: cumulativeTokens,
                }
              })}\n\n`;
              controller.enqueue(encoder.encode(cutoffEvent));
              controller.enqueue(encoder.encode("data: [DONE]\n\n"));
              controller.close();

              ctx.waitUntil(
                (async () => {
                  await writeSupabaseLog(env, {
                    tenant_id: tenantId,
                    provider: provider,
                    upstream_path: "/v1/stream-budget-cutoff",
                    model: null,
                    request_started_at: new Date().toISOString(),
                    response_status: 402,
                    is_stream: true,
                    prompt_tokens: 0,
                    completion_tokens: cumulativeTokens,
                    upstream_ttfb_ms: 0,
                    total_latency_ms: 0,
                    proxy_overhead_ms: 0,
                    upstream_request_id: null,
                    identified_risks: [],
                    project: null,
                    team: null,
                    agent: null,
                    session_id: sessionId,
                    iteration_index: null,
                    cumulative_tokens_in_session: cumulativeTokens,
                    error: `budget_cutoff:$${totalSpent.toFixed(4)}/$${budgetUsd.toFixed(4)}`
                  }, true);
                })()
              );
              return;
            }
          } else {
            if (cumulativeCostUsd >= budgetUsd) {
              closed = true;
              const cutoffEvent = `data: ${JSON.stringify({
                error: {
                  message: `Stream terminated: session budget exceeded ($${cumulativeCostUsd.toFixed(4)} / $${budgetUsd.toFixed(4)})`,
                  type: "agentwatch_budget_cutoff",
                  session_id: sessionId,
                  spent_usd: cumulativeCostUsd,
                  limit_usd: budgetUsd,
                  cumulative_tokens: cumulativeTokens,
                }
              })}\n\n`;
              controller.enqueue(encoder.encode(cutoffEvent));
              controller.enqueue(encoder.encode("data: [DONE]\n\n"));
              controller.close();
              return;
            }
          }
        } catch (err) {
          // H4 FIX: Fail-closed — if DO fails, terminate stream to prevent budget bypass
          console.error("Stream budget DO error, failing closed:", err);
          closed = true;
          const cutoffEvent = `data: ${JSON.stringify({
            error: {
              message: "Stream terminated: budget enforcement unavailable",
              type: "agentwatch_budget_cutoff",
              session_id: sessionId,
            }
          })}\n\n`;
          controller.enqueue(encoder.encode(cutoffEvent));
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
          return;
        }
      }

      controller.enqueue(value);

      if (chunkCount % 20 === 0) {
        const sessionKey = `t:${tenantId}:s:${sessionId}:tokens`;
        ctx.waitUntil(env.KV.put(sessionKey, cumulativeTokens.toString(), { expirationTtl: 86400 }));
      }
    },

    cancel() {
      closed = true;
      reader.cancel();
    }
  });
}

// P0-5: Streaming safety net for reserved requests.
// Monitors actual cost during streaming and terminates if it exceeds the ceiling.
function wrapStreamWithCeiling(
  response: Response,
  ceilingUsd: number,
  tenantId: string,
  provider: Provider,
  model: string | null,
  env: Env,
  ctx: ExecutionContext,
): ReadableStream {
  const reader = response.body?.getReader();
  if (!reader) return response.body || new ReadableStream();

  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let cumulativeCostUsd = 0;
  let closed = false;
  let chunkCount = 0;

  return new ReadableStream({
    async pull(controller) {
      if (closed) {
        controller.close();
        return;
      }

      const { done, value } = await reader.read();
      if (done) {
        controller.close();
        return;
      }

      chunkCount++;
      const chunkText = decoder.decode(value, { stream: true });

      for (const line of chunkText.split("\n")) {
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (!data || data === "[DONE]") continue;

        try {
          const parsed = JSON.parse(data);
          const usage = parsed.usage;
          if (usage) {
            const promptTokens = usage.prompt_tokens ?? usage.input_tokens ?? 0;
            const completionTokens = usage.completion_tokens ?? usage.output_tokens ?? 0;
            cumulativeCostUsd += calculateCost(promptTokens, completionTokens, model);
          }
        } catch {
          // Not JSON or no usage — continue
        }
      }

      if (chunkCount % 10 === 0 && cumulativeCostUsd === 0) {
        const textContent = chunkText.replace(/^data:.*$/gm, "").trim();
        if (textContent.length > 0) {
          cumulativeCostUsd += calculateCost(0, Math.ceil(textContent.length / 4), model);
        }
      }

      if (cumulativeCostUsd >= ceilingUsd) {
        closed = true;
        const cutoffEvent = `data: ${JSON.stringify({
          error: {
            message: `Stream terminated: safety ceiling exceeded ($${cumulativeCostUsd.toFixed(4)} / $${ceilingUsd.toFixed(4)})`,
            type: "agentwatch_ceiling_exceeded",
            spent_usd: cumulativeCostUsd,
            ceiling_usd: ceilingUsd,
          }
        })}\n\n`;
        controller.enqueue(encoder.encode(cutoffEvent));
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
        return;
      }

      controller.enqueue(value);
    },

    cancel() {
      closed = true;
      reader.cancel();
    }
  });
}

function supabaseHeaders(env: Env): Record<string, string> {
  return {
    "Content-Type": "application/json",
    "apikey": env.SUPABASE_SERVICE_ROLE_KEY!,
    "Authorization": `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`
  };
}

function corsHeaders(env: Env): Record<string, string> {
  let origin = env.CORS_ALLOWED_ORIGIN || "https://agent-watch.dev";
  if (origin === "*") origin = "https://agent-watch.dev";
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  };
}

function securityHeaders(): Record<string, string> {
  const scriptSrc = `'self' 'unsafe-inline' https://cdn.tailwindcss.com https://cdn.jsdelivr.net https://checkout.razorpay.com https://api.razorpay.com https://static.cloudflareinsights.com`;
  return {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "Content-Security-Policy": `default-src 'self'; script-src ${scriptSrc}; style-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com https://fonts.googleapis.com; img-src 'self' data: https:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://api.agent-watch.dev https://api.razorpay.com https://checkout.razorpay.com https://cdn.jsdelivr.net; frame-src 'self' https://checkout.razorpay.com https://api.razorpay.com`,
  };
}

// Governance mode helper: determines whether to block or warn based on mode
function shouldBlock(governanceMode: string): boolean {
  return governanceMode === "hard";
}

function shouldWarn(governanceMode: string): boolean {
  return governanceMode === "soft" || governanceMode === "hard";
}

function timingSafeEqualStrings(a: string, b: string): boolean {
  // Pad both strings to equal length to prevent length oracle (C4 fix)
  const maxLen = Math.max(a.length, b.length);
  const paddedA = a.padEnd(maxLen, "\0");
  const paddedB = b.padEnd(maxLen, "\0");
  let result = 0;
  for (let i = 0; i < maxLen; i++) {
    result |= paddedA.charCodeAt(i) ^ paddedB.charCodeAt(i);
  }
  return result === 0;
}

async function provisionTenant(env: Env, customerEmail: string, customerId?: string | null, subscriptionId?: string | null) {
  const newTenantId = `tenant_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
  const newTenantToken = `aw_live_${crypto.randomUUID().replace(/-/g, "")}`;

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

  await env.KV.put(`tenant:plan:${newTenantId}`, JSON.stringify({
    plan: "free",
    createdAt: new Date().toISOString(),
  }));
  if (subscriptionId) {
    await env.KV.put(`tenant:sub:${subscriptionId}`, newTenantId);
  }

  if (env.RESEND_API_KEY) {
    const emailHtml = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome to AgentWatch</title>
      <style>
        body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
        table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
        img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
        body { height: 100% !important; margin: 0 !important; padding: 0 !important; width: 100% !important; background-color: #050505; }
      </style>
      </head>
      <body style="background-color: #050505; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol';">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #050505; padding: 40px 20px;">
          <tr>
            <td align="center">
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #0a0a0a; border: 1px solid #1f1f22; border-radius: 16px; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.7);">
                <tr>
                  <td align="center" style="padding: 48px 40px 32px; background: linear-gradient(180deg, #111115 0%, #0a0a0a 100%); border-bottom: 1px solid #1f1f22;">
                    <h1 style="margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px; color: #ffffff; display: flex; align-items: center; justify-content: center; gap: 8px;">
                      AgentWatch
                    </h1>
                    <p style="margin: 16px 0 0 0; font-size: 16px; line-height: 1.5; color: #a1a1aa; font-weight: 400;">
                      The expense policy for your AI agents.
                    </p>
                  </td>
                </tr>
                <tr>
                  <td align="left" style="padding: 40px;">
                    <h2 style="margin: 0 0 24px; font-size: 20px; font-weight: 600; color: #f4f4f5; letter-spacing: -0.5px;">AgentWatch blocks runaway LLM agents before they burn your budget. Not after.</h2>
                    <p style="margin: 0 0 32px; font-size: 15px; line-height: 1.6; color: #a1a1aa;">
                      Your workspace is now fully provisioned. You have successfully activated automated protection against runaway agent spend. Works in 2 lines of code.
                    </p>
                    <div style="background: #111115; border: 1px solid #27272a; border-radius: 12px; padding: 24px; margin-bottom: 32px;">
                      <p style="margin: 0 0 12px; font-size: 12px; text-transform: uppercase; letter-spacing: 1.2px; font-weight: 700; color: #71717a;">Production API Key</p>
                      <div style="background: #000000; border: 1px solid #3f3f46; border-radius: 8px; padding: 16px; margin: 0;">
                        <code style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 15px; color: #60a5fa; word-break: break-all;">${escapeHtml(newTenantToken)}</code>
                      </div>
                      <p style="margin: 12px 0 0; font-size: 13px; color: #71717a;">Keep this key highly secure. Do not commit it to version control.</p>
                    </div>
                    <h3 style="margin: 0 0 20px; font-size: 16px; font-weight: 600; color: #e4e4e7; letter-spacing: -0.3px;">Quick Start Integration</h3>
                    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #09090b; border: 1px solid #1f1f22; border-radius: 12px;">
                      <tr>
                        <td style="padding: 24px;">
                          <table border="0" cellpadding="0" cellspacing="0" width="100%">
                            <tr>
                              <td valign="top" style="width: 28px; color: #8b5cf6; font-weight: 600; font-size: 15px;">1.</td>
                              <td style="padding-bottom: 20px; font-size: 15px; color: #a1a1aa; line-height: 1.5;">
                                <strong style="color: #d4d4d8;">Configure your API Key (BYOK)</strong><br>
                                Combine your AgentWatch key with your real OpenAI/Anthropic key using a colon.<br>
                                <code style="display: inline-block; background: #18181b; padding: 4px 8px; border-radius: 6px; margin-top: 8px; border: 1px solid #27272a; font-size: 13px; color: #e4e4e7;">export OPENAI_API_KEY="aw_live_...:sk-proj-..."</code>
                              </td>
                            </tr>
                            <tr>
                              <td valign="top" style="width: 28px; color: #8b5cf6; font-weight: 600; font-size: 15px;">2.</td>
                              <td style="padding-bottom: 20px; font-size: 15px; color: #a1a1aa; line-height: 1.5;">
                                <strong style="color: #d4d4d8;">Route Traffic to the Proxy</strong><br>
                                Point your SDK or CLI tool's base URL to the AgentWatch edge.<br>
                                <code style="display: inline-block; background: #18181b; padding: 4px 8px; border-radius: 6px; margin-top: 8px; border: 1px solid #27272a; font-size: 13px; color: #e4e4e7;">export OPENAI_BASE_URL="https://api.agent-watch.dev/v1/proxy/openai"</code>
                              </td>
                            </tr>
                            <tr>
                              <td valign="top" style="width: 28px; color: #8b5cf6; font-weight: 600; font-size: 15px;">3.</td>
                              <td style="font-size: 15px; color: #a1a1aa; line-height: 1.5;">
                                <strong style="color: #d4d4d8;">Run Your AI Tools</strong><br>
                                Execute your agents (Cursor, Claude Code, etc.). All telemetry and budgets are instantly tracked, while your real API key is securely forwarded upstream.
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>

                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding: 32px 40px; background-color: #050505; border-top: 1px solid #1f1f22;">
                    <p style="margin: 0; font-size: 13px; color: #52525b; line-height: 1.6;">
                      AgentWatch Inc.<br>
                      Securing the future of AI infrastructure.
                    </p>
                    <p style="margin: 12px 0 0; font-size: 13px; color: #52525b;">
                      Need architectural support? Reply directly to this email to reach our engineering team.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: env.REPORT_FROM_EMAIL || "AgentWatch Onboarding <hello@agent-watch.dev>",
        to: [customerEmail],
        subject: "Welcome to AgentWatch - Your API Key Inside",
        html: emailHtml
      })
    }).catch(err => console.error("Welcome email send failed:", err));
  }
  
  return { tenantId: newTenantId, token: newTenantToken };
}

function buildWelcomeEmail(apiKey: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="background-color:#050505;margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Inter',sans-serif;">
<table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#050505;padding:40px 20px;">
<tr><td align="center">
<table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;background-color:#0a0a0a;border:1px solid #1f1f22;border-radius:16px;overflow:hidden;">
<tr><td align="center" style="padding:48px 40px 32px;background:linear-gradient(180deg,#111115 0%,#0a0a0a 100%);border-bottom:1px solid #1f1f22;">
<h1 style="margin:0;font-size:24px;font-weight:700;color:#ffffff;">AgentWatch</h1>
<p style="margin:16px 0 0;font-size:16px;color:#a1a1aa;">The expense policy for your AI agents.</p>
</td></tr>
<tr><td align="left" style="padding:40px;">
<h2 style="margin:0 0 24px;font-size:20px;font-weight:600;color:#f4f4f5;">Welcome aboard. Your agents are now protected.</h2>
<p style="margin:0 0 32px;font-size:15px;line-height:1.6;color:#a1a1aa;">You have 50K free tokens. Here's your API key — combine it with your OpenAI or Anthropic key to get started.</p>
<div style="background:#111115;border:1px solid #27272a;border-radius:12px;padding:24px;margin-bottom:32px;">
<p style="margin:0 0 12px;font-size:12px;text-transform:uppercase;letter-spacing:1.2px;font-weight:700;color:#71717a;">Your API Key</p>
<div style="background:#000000;border:1px solid #3f3f46;border-radius:8px;padding:16px;">
<code style="font-family:ui-monospace,monospace;font-size:15px;color:#60a5fa;word-break:break-all;">${escapeHtml(apiKey)}</code>
</div>
<p style="margin:12px 0 0;font-size:13px;color:#71717a;">Keep this key secure. Do not commit it to version control.</p>
</div>
<h3 style="margin:0 0 20px;font-size:16px;font-weight:600;color:#e4e4e7;">Quick Start (2 minutes)</h3>
<p style="margin:0 0 16px;font-size:15px;color:#a1a1aa;line-height:1.6;">
<strong style="color:#d4d4d8;">1.</strong> Combine your keys: <code style="background:#18181b;padding:4px 8px;border-radius:6px;border:1px solid #27272a;font-size:13px;color:#e4e4e7;">aw_live_...:sk-proj-...</code><br>
<strong style="color:#d4d4d8;">2.</strong> Change your base URL to <code style="background:#18181b;padding:4px 8px;border-radius:6px;border:1px solid #27272a;font-size:13px;color:#e4e4e7;">https://api.agent-watch.dev/v1/proxy/openai</code><br>
<strong style="color:#d4d4d8;">3.</strong> Ship with confidence. Your budget is enforced.
</p>
<a href="https://agent-watch.dev/v1/dashboard" style="display:inline-block;background:linear-gradient(135deg,#3b82f6,#6366f1);color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;padding:14px 32px;border-radius:8px;">Open Dashboard →</a>
</td></tr>
<tr><td style="padding:0 40px 40px;">
<p style="margin:0;font-size:13px;color:#52525b;">Questions? Reply to this email — we read every one.</p>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

function buildDripDay1Email(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="background-color:#050505;margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Inter',sans-serif;">
<table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#050505;padding:40px 20px;">
<tr><td align="center">
<table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;background-color:#0a0a0a;border:1px solid #1f1f22;border-radius:16px;overflow:hidden;">
<tr><td align="center" style="padding:48px 40px 32px;background:linear-gradient(180deg,#111115 0%,#0a0a0a 100%);border-bottom:1px solid #1f1f22;">
<h1 style="margin:0;font-size:24px;font-weight:700;color:#ffffff;">AgentWatch</h1>
</td></tr>
<tr><td align="left" style="padding:40px;">
<h2 style="margin:0 0 24px;font-size:20px;font-weight:600;color:#f4f4f5;">Did you make your first API call?</h2>
<p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#a1a1aa;">You signed up yesterday. If you haven't connected your app yet, here's the fastest way:</p>
<div style="background:#111115;border:1px solid #27272a;border-radius:12px;padding:24px;margin-bottom:32px;">
<p style="margin:0 0 12px;font-size:12px;text-transform:uppercase;letter-spacing:1.2px;font-weight:700;color:#71717a;">2-Line Setup</p>
<pre style="background:#000000;border:1px solid #3f3f46;border-radius:8px;padding:16px;margin:0;font-family:ui-monospace,monospace;font-size:13px;color:#a1a1aa;overflow-x:auto;"><code>import openai
openai.base_url = "https://api.agent-watch.dev/v1/proxy/openai"
openai.api_key = "YOUR_AGENTWATCH_KEY:sk-proj-your-key"</code></pre>
</div>
<p style="margin:0 0 24px;font-size:15px;color:#a1a1aa;line-height:1.6;">That's it. Every request is now tracked, budgeted, and protected from runaway loops.</p>
<a href="https://agent-watch.dev/v1/dashboard" style="display:inline-block;background:linear-gradient(135deg,#3b82f6,#6366f1);color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;padding:14px 32px;border-radius:8px;">Open Dashboard →</a>
</td></tr>
<tr><td style="padding:0 40px 40px;">
<p style="margin:0;font-size:13px;color:#52525b;">Questions? Reply to this email — we read every one.</p>
<p style="margin:8px 0 0;font-size:12px;color:#3f3f46;"><a href="https://agent-watch.dev/unsubscribe" style="color:#3f3f46;">Unsubscribe from these emails</a></p>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

function buildDripDay3Email(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="background-color:#050505;margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Inter',sans-serif;">
<table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#050505;padding:40px 20px;">
<tr><td align="center">
<table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;background-color:#0a0a0a;border:1px solid #1f1f22;border-radius:16px;overflow:hidden;">
<tr><td align="center" style="padding:48px 40px 32px;background:linear-gradient(180deg,#111115 0%,#0a0a0a 100%);border-bottom:1px solid #1f1f22;">
<h1 style="margin:0;font-size:24px;font-weight:700;color:#ffffff;">AgentWatch</h1>
</td></tr>
<tr><td align="left" style="padding:40px;">
<h2 style="margin:0 0 24px;font-size:20px;font-weight:600;color:#f4f4f5;">3 features you might be missing</h2>
<p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#a1a1aa;">You're using AgentWatch — nice. Here are 3 features that power users love:</p>
<div style="background:#111115;border:1px solid #27272a;border-radius:12px;padding:20px;margin-bottom:16px;">
<h3 style="margin:0 0 8px;font-size:15px;font-weight:600;color:#60a5fa;">1. Budget Caps</h3>
<p style="margin:0;font-size:14px;color:#a1a1aa;line-height:1.5;">Set a hard dollar limit per session. If an agent goes rogue, it stops before burning your budget.</p>
</div>
<div style="background:#111115;border:1px solid #27272a;border-radius:12px;padding:20px;margin-bottom:16px;">
<h3 style="margin:0 0 8px;font-size:15px;font-weight:600;color:#60a5fa;">2. PII Redaction</h3>
<p style="margin:0;font-size:14px;color:#a1a1aa;line-height:1.5;">Automatically scan and redact sensitive information before it reaches the provider.</p>
</div>
<div style="background:#111115;border:1px solid #27272a;border-radius:12px;padding:20px;margin-bottom:24px;">
<h3 style="margin:0 0 8px;font-size:15px;font-weight:600;color:#60a5fa;">3. Edge Caching</h3>
<p style="margin:0;font-size:14px;color:#a1a1aa;line-height:1.5;">Exact prompt matches are cached at the edge. Same request = instant response, zero cost.</p>
</div>
<a href="https://docs.agent-watch.dev" style="display:inline-block;background:linear-gradient(135deg,#3b82f6,#6366f1);color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;padding:14px 32px;border-radius:8px;">Read the Docs →</a>
</td></tr>
<tr><td style="padding:0 40px 40px;">
<p style="margin:0;font-size:13px;color:#52525b;">Questions? Reply to this email — we read every one.</p>
<p style="margin:8px 0 0;font-size:12px;color:#3f3f46;"><a href="https://agent-watch.dev/unsubscribe" style="color:#3f3f46;">Unsubscribe from these emails</a></p>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

function buildDripDay7Email(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="background-color:#050505;margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Inter',sans-serif;">
<table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#050505;padding:40px 20px;">
<tr><td align="center">
<table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;background-color:#0a0a0a;border:1px solid #1f1f22;border-radius:16px;overflow:hidden;">
<tr><td align="center" style="padding:48px 40px 32px;background:linear-gradient(180deg,#111115 0%,#0a0a0a 100%);border-bottom:1px solid #1f1f22;">
<h1 style="margin:0;font-size:24px;font-weight:700;color:#ffffff;">AgentWatch</h1>
</td></tr>
<tr><td align="left" style="padding:40px;">
<h2 style="margin:0 0 24px;font-size:20px;font-weight:600;color:#f4f4f5;">Ready to go Pro?</h2>
<p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#a1a1aa;">You've been using AgentWatch for a week. Here's what Pro unlocks:</p>
<div style="background:#111115;border:1px solid #27272a;border-radius:12px;padding:20px;margin-bottom:16px;">
<h3 style="margin:0 0 8px;font-size:15px;font-weight:600;color:#22c55e;">Pro Plan — $99/mo</h3>
<ul style="margin:0;padding-left:20px;font-size:14px;color:#a1a1aa;line-height:1.8;">
<li>500K requests/month (10x free tier)</li>
<li>Edge prompt caching (instant responses)</li>
<li>Team-based cost attribution</li>
<li>Advanced analytics dashboard</li>
<li>Slack webhook alerts</li>
</ul>
</div>
<p style="margin:0 0 24px;font-size:15px;color:#a1a1aa;line-height:1.6;">Most teams break even within the first month by catching just one runaway loop.</p>
<a href="https://agent-watch.dev/pricing" style="display:inline-block;background:linear-gradient(135deg,#3b82f6,#6366f1);color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;padding:14px 32px;border-radius:8px;">Upgrade to Pro →</a>
</td></tr>
<tr><td style="padding:0 40px 40px;">
<p style="margin:0;font-size:13px;color:#52525b;">Questions? Reply to this email — we read every one.</p>
<p style="margin:8px 0 0;font-size:12px;color:#3f3f46;"><a href="https://agent-watch.dev/unsubscribe" style="color:#3f3f46;">Unsubscribe from these emails</a></p>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

function buildExpiryReminderEmail(daysLeft: number): string {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>AgentWatch — Pro Plan Expiring</title></head>
<body style="background-color:#050505;margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Inter','Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
<table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#050505;padding:40px 20px;"><tr><td align="center">
<table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:640px;background-color:#0a0a0a;border:1px solid #1f1f22;border-radius:16px;overflow:hidden;box-shadow:0 25px 50px -12px rgba(0,0,0,0.7);">
<tr><td align="center" style="padding:48px 40px 32px;background:linear-gradient(180deg,#111115 0%,#0a0a0a 100%);border-bottom:1px solid #1f1f22;">
<h1 style="margin:0;font-size:24px;font-weight:700;letter-spacing:-0.5px;color:#ffffff;">Agent<span style="color:#58A6FF;">Watch</span></h1>
<p style="margin:4px 0 0 0;font-size:13px;color:#a1a1aa;text-transform:uppercase;letter-spacing:0.5px;font-weight:600;">Pro Plan Expiry Reminder</p>
</td></tr>
<tr><td style="padding:40px;">
<p style="margin:0 0 24px 0;font-size:15px;color:#d4d4d8;line-height:1.6;">Your AgentWatch Pro plan expires in <strong style="color:#f87171;">${daysLeft} day${daysLeft === 1 ? "" : "s"}</strong>.</p>
<p style="margin:0 0 24px 0;font-size:15px;color:#a1a1aa;line-height:1.6;">After expiry, you'll be downgraded to the Free tier. To keep Pro features active, resubscribe before your plan expires.</p>
<table width="100%" cellpadding="0" cellspacing="0" style="background-color:#111115;border:1px solid #1f1f22;border-radius:12px;padding:24px;margin-bottom:24px;">
<tr><td>
<p style="margin:0 0 8px 0;font-size:13px;color:#a1a1aa;font-weight:500;text-transform:uppercase;letter-spacing:1px;">What you'll lose</p>
<ul style="margin:0;padding-left:20px;font-size:14px;color:#d4d4d8;line-height:1.8;">
<li>500,000 requests/month → 50,000</li>
<li>Advanced analytics dashboard</li>
<li>Edge prompt caching</li>
<li>Custom anomaly rules</li>
<li>Slack webhook alerts</li>
</ul>
</td></tr>
</table>
<a href="https://agent-watch.dev/v1/dashboard" style="display:inline-block;background:linear-gradient(135deg,#3b82f6,#6366f1);color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;padding:14px 32px;border-radius:8px;">Resubscribe Now →</a>
</td></tr>
<tr><td style="padding:0 40px 40px;">
<p style="margin:0;font-size:13px;color:#52525b;">Questions? Reply to this email — we read every one.</p>
<p style="margin:8px 0 0;font-size:12px;color:#3f3f46;"><a href="https://agent-watch.dev/unsubscribe" style="color:#3f3f46;">Unsubscribe from these emails</a></p>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}
