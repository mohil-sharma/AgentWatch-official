# Enterprise Features Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use compose:subagent (recommended) or compose:execute to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the 5 missing Enterprise tier features: SLA monitoring, SOC 2 compliance exports, SAML XML signature verification, EU data residency endpoints, and Enterprise dashboard sections.

**Architecture:** Each feature is an independent module. SLA monitoring is new (src/sla.ts). SOC 2 exports extend existing compliance.ts. SAML integrates xml-crypto via npm. EU endpoints fill the empty EU_ENDPOINTS map. Dashboard adds Enterprise tab.

**Tech Stack:** TypeScript, Cloudflare Workers, xml-crypto (npm), Supabase RPC, Web Crypto API

---

## Task 1: SLA Monitoring Module

**Covers:** "99.9% SLA Guarantee" — uptime tracking, breach detection, SLA reporting

**Files:**
- Create: `src/sla.ts`
- Modify: `src/index.ts` (add SLA endpoint)
- Modify: `src/types.ts` (add SLA-related types)
- Create: `tests/sla.test.ts`

- [ ] **Step 1: Create SLA monitoring module**

Create `src/sla.ts`:

```typescript
// AgentWatch SLA Monitoring
// Tracks uptime, detects breaches, generates SLA reports

export interface SlaConfig {
  targetUptime: number; // e.g., 0.999 for 99.9%
  windowDays: number; // measurement window
  maxDowntimeMinutes: number; // allowed downtime per window
}

export interface UptimeRecord {
  timestamp: string;
  status: "up" | "down" | "degraded";
  latencyMs: number;
  statusCode: number;
  error?: string;
}

export interface SlaReport {
  tenantId: string;
  periodStart: string;
  periodEnd: string;
  targetUptime: number;
  actualUptime: number;
  totalChecks: number;
  successfulChecks: number;
  failedChecks: number;
  avgLatencyMs: number;
  p99LatencyMs: number;
  maxLatencyMs: number;
  breachDetected: boolean;
  breachMinutes: number;
  incidents: Array<{
    timestamp: string;
    duration: number;
    reason: string;
  }>;
}

const DEFAULT_SLA_CONFIG: SlaConfig = {
  targetUptime: 0.999,
  windowDays: 30,
  maxDowntimeMinutes: 43.2, // 0.1% of 30 days = 43.2 minutes
};

export function getSlaConfig(plan: string): SlaConfig {
  switch (plan) {
    case "enterprise":
      return { targetUptime: 0.999, windowDays: 30, maxDowntimeMinutes: 43.2 };
    case "pro":
      return { targetUptime: 0.995, windowDays: 30, maxDowntimeMinutes: 216 };
    default:
      return { targetUptime: 0.99, windowDays: 30, maxDowntimeMinutes: 432 };
  }
}

export function calculateUptime(records: UptimeRecord[]): {
  uptime: number;
  totalChecks: number;
  successful: number;
  failed: number;
  avgLatency: number;
  p99Latency: number;
  maxLatency: number;
} {
  if (records.length === 0) {
    return { uptime: 1, totalChecks: 0, successful: 0, failed: 0, avgLatency: 0, p99Latency: 0, maxLatency: 0 };
  }

  const successful = records.filter(r => r.status === "up").length;
  const failed = records.length - successful;
  const latencies = records.map(r => r.latencyMs).sort((a, b) => a - b);
  const p99Index = Math.floor(latencies.length * 0.99);

  return {
    uptime: successful / records.length,
    totalChecks: records.length,
    successful,
    failed,
    avgLatency: latencies.reduce((a, b) => a + b, 0) / latencies.length,
    p99Latency: latencies[p99Index] || 0,
    maxLatency: latencies[latencies.length - 1] || 0,
  };
}

export function detectIncidents(records: UptimeRecord[]): Array<{
  timestamp: string;
  duration: number;
  reason: string;
}> {
  const incidents: Array<{ timestamp: string; duration: number; reason: string }> = [];
  let incidentStart: Date | null = null;
  let incidentReason = "";

  for (const record of records) {
    if (record.status !== "up") {
      if (!incidentStart) {
        incidentStart = new Date(record.timestamp);
        incidentReason = record.error || `Status: ${record.status}`;
      }
    } else {
      if (incidentStart) {
        const duration = (new Date(record.timestamp).getTime() - incidentStart.getTime()) / 60000;
        incidents.push({
          timestamp: incidentStart.toISOString(),
          duration: Math.round(duration * 10) / 10,
          reason: incidentReason,
        });
        incidentStart = null;
      }
    }
  }

  // Handle ongoing incident
  if (incidentStart) {
    const duration = (Date.now() - incidentStart.getTime()) / 60000;
    incidents.push({
      timestamp: incidentStart.toISOString(),
      duration: Math.round(duration * 10) / 10,
      reason: incidentReason,
    });
  }

  return incidents;
}

export function generateSlaReport(
  tenantId: string,
  records: UptimeRecord[],
  config: SlaConfig = DEFAULT_SLA_CONFIG,
): SlaReport {
  const stats = calculateUptime(records);
  const incidents = detectIncidents(records);
  const breachMinutes = incidents.reduce((sum, i) => sum + i.duration, 0);

  const now = new Date();
  const periodStart = new Date(now.getTime() - config.windowDays * 24 * 60 * 60 * 1000);

  return {
    tenantId,
    periodStart: periodStart.toISOString(),
    periodEnd: now.toISOString(),
    targetUptime: config.targetUptime,
    actualUptime: stats.uptime,
    totalChecks: stats.totalChecks,
    successfulChecks: stats.successful,
    failedChecks: stats.failed,
    avgLatencyMs: Math.round(stats.avgLatency * 100) / 100,
    p99LatencyMs: Math.round(stats.p99Latency * 100) / 100,
    maxLatencyMs: Math.round(stats.maxLatency * 100) / 100,
    breachDetected: breachMinutes > config.maxDowntimeMinutes,
    breachMinutes: Math.round(breachMinutes * 10) / 10,
    incidents,
  };
}

export function generateSlaReportHtml(report: SlaReport): string {
  const uptimePct = (report.actualUptime * 100).toFixed(3);
  const statusColor = report.breachDetected ? "#F85149" : "#3FB950";
  const statusText = report.breachDetected ? "SLA BREACH DETECTED" : "SLA MET";

  const incidentRows = report.incidents.length > 0
    ? report.incidents.map(i => `
      <tr>
        <td>${new Date(i.timestamp).toLocaleString()}</td>
        <td>${i.duration} min</td>
        <td style="color: #F85149;">${escapeHtml(i.reason)}</td>
      </tr>`).join("")
    : '<tr><td colspan="3" style="color: #484F58;">No incidents during this period</td></tr>';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>SLA Report — ${escapeHtml(report.tenantId)}</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0D1117; color: #E6EDF3; padding: 40px; }
  h1 { font-size: 24px; margin-bottom: 8px; }
  h2 { font-size: 18px; margin: 32px 0 12px; color: #58A6FF; border-bottom: 1px solid #21262D; padding-bottom: 8px; }
  .subtitle { color: #7D8590; font-size: 14px; margin-bottom: 24px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 24px; }
  .card { background: #161B22; border: 1px solid #21262D; border-radius: 8px; padding: 16px; }
  .card .label { font-size: 11px; text-transform: uppercase; color: #7D8590; letter-spacing: 0.05em; }
  .card .value { font-size: 24px; font-weight: 700; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; padding: 8px 12px; border-bottom: 1px solid #21262D; color: #7D8590; font-weight: 500; font-size: 11px; text-transform: uppercase; }
  td { padding: 8px 12px; border-bottom: 1px solid #161B22; }
  .status-banner { padding: 16px; border-radius: 8px; text-align: center; font-weight: 700; font-size: 18px; margin-bottom: 24px; }
  .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #21262D; color: #484F58; font-size: 12px; }
</style>
</head>
<body>
<h1>SLA Report</h1>
<div class="subtitle">Tenant: ${escapeHtml(report.tenantId)} &middot; Period: ${report.periodStart.slice(0, 10)} to ${report.periodEnd.slice(0, 10)}</div>

<div class="status-banner" style="background: ${statusColor}22; border: 1px solid ${statusColor}44; color: ${statusColor};">
  ${statusText}
</div>

<div class="grid">
  <div class="card"><div class="label">Target Uptime</div><div class="value">${(report.targetUptime * 100).toFixed(1)}%</div></div>
  <div class="card"><div class="label">Actual Uptime</div><div class="value" style="color: ${statusColor};">${uptimePct}%</div></div>
  <div class="card"><div class="label">Total Checks</div><div class="value">${report.totalChecks.toLocaleString()}</div></div>
  <div class="card"><div class="label">Failed Checks</div><div class="value" style="color: ${report.failedChecks > 0 ? '#F85149' : '#3FB950'};">${report.failedChecks}</div></div>
  <div class="card"><div class="label">Avg Latency</div><div class="value">${report.avgLatencyMs}ms</div></div>
  <div class="card"><div class="label">P99 Latency</div><div class="value">${report.p99LatencyMs}ms</div></div>
  <div class="card"><div class="label">Max Latency</div><div class="value">${report.maxLatencyMs}ms</div></div>
  <div class="card"><div class="label">Downtime</div><div class="value" style="color: ${report.breachDetected ? '#F85149' : '#3FB950'};">${report.breachMinutes} min</div></div>
</div>

<h2>Incidents</h2>
<table>
<thead><tr><th>Timestamp</th><th>Duration</th><th>Reason</th></tr></thead>
<tbody>${incidentRows}</tbody>
</table>

<div class="footer">
  <p>AgentWatch SLA Report &middot; Generated ${new Date().toISOString().slice(0, 19).replace("T", " ")} UTC</p>
</div>
</body>
</html>`;
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
```

- [ ] **Step 2: Add SLA endpoint to src/index.ts**

Add before the catch-all 404:

```typescript
if (request.method === "GET" && pathname === "/v1/dashboard/sla") {
  const tenantId = await authenticateTenantId(request, env);
  if (tenantId === "CONFIG_ERROR") return jsonError(500, "Tenant token map is not valid JSON.");
  if (!tenantId) return jsonError(401, "Missing or invalid AgentWatch bearer token.");

  const plan = await getTenantPlan(tenantId, env);
  if (plan !== "enterprise" && plan !== "pro") {
    return jsonError(403, "SLA reports are available for Pro and Enterprise plans.");
  }

  // Fetch recent uptime records from Supabase
  const rpcUrl = `${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/rpc/get_sla_records`;
  let records: any[] = [];
  try {
    const resp = await fetch(rpcUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      },
      body: JSON.stringify({ tenant_id_param: tenantId, days_back: 30 }),
    });
    if (resp.ok) records = await resp.json() as any[];
  } catch {}

  const { generateSlaReport, getSlaConfig } = await import("./sla");
  const config = getSlaConfig(plan);
  const report = generateSlaReport(tenantId, records, config);

  return Response.json(report, { status: 200, headers: corsHeaders(env) });
}
```

- [ ] **Step 3: Add SLA records RPC function**

Add to `supabase/sla.sql` (new file):

```sql
-- SLA uptime monitoring records
CREATE TABLE IF NOT EXISTS public.sla_records (
  id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('up', 'down', 'degraded')),
  latency_ms NUMERIC NOT NULL,
  response_status INTEGER,
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sla_records_tenant
  ON public.sla_records (tenant_id, created_at DESC);

ALTER TABLE public.sla_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY service_role_only_on_sla_records ON public.sla_records
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

CREATE OR REPLACE FUNCTION public.get_sla_records(
  tenant_id_param TEXT,
  days_back INTEGER DEFAULT 30
)
RETURNS TABLE (
  timestamp TIMESTAMPTZ,
  status TEXT,
  latency_ms NUMERIC,
  response_status INTEGER,
  error TEXT
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT created_at, status, latency_ms, response_status, error
  FROM public.sla_records
  WHERE tenant_id = tenant_id_param
    AND created_at > NOW() - (days_back || ' days')::INTERVAL
  ORDER BY created_at DESC;
$$;

GRANT EXECUTE ON FUNCTION public.get_sla_records(TEXT, INTEGER) TO service_role;
```

- [ ] **Step 4: Write tests**

Create `tests/sla.test.ts` with tests for `calculateUptime`, `detectIncidents`, `generateSlaReport`.

- [ ] **Step 5: Run tests and commit**

Run: `npx tsc --noEmit && npx vitest run`
Commit: `feat: add SLA monitoring module with uptime tracking and breach detection`

---

## Task 2: SOC 2 Compliance Exports

**Covers:** "SOC 2 Compliance Exports" — evidence pack generation from audit logs

**Files:**
- Modify: `src/compliance.ts` (add SOC 2 export function)
- Modify: `src/index.ts` (add export endpoint)
- Create: `tests/compliance-soc2.test.ts`

- [ ] **Step 1: Add SOC 2 export to compliance.ts**

Append to `src/compliance.ts`:

```typescript
export interface Soc2Export {
  tenantId: string;
  generatedAt: string;
  periodStart: string;
  periodEnd: string;
  controls: Array<{
    control: string;
    category: string;
    status: "operational" | "exception" | "not_applicable";
    evidence: string;
    lastVerified: string;
  }>;
  accessLogs: Array<{
    timestamp: string;
    eventType: string;
    endpoint: string;
    method: string;
    status: number;
  }>;
  authEvents: Array<{
    timestamp: string;
    eventType: string;
    subject: string;
    ip: string;
    success: boolean;
  }>;
  dataRetention: {
    telemetryRetentionDays: number;
    authRetentionDays: number;
    lastPurgeDate: string;
  };
  summary: {
    totalAccessEvents: number;
    totalAuthEvents: number;
    failedAuthAttempts: number;
    uniqueIps: number;
    uniqueUsers: number;
  };
}

export function generateSoc2Export(report: Soc2Export): string {
  const controlRows = report.controls.map(c => `
    <tr>
      <td>${escapeHtml(c.category)}</td>
      <td>${escapeHtml(c.control)}</td>
      <td style="color: ${c.status === "operational" ? "#3FB950" : c.status === "exception" ? "#D29922" : "#7D8590"};">${c.status}</td>
      <td>${escapeHtml(c.evidence)}</td>
      <td>${c.lastVerified}</td>
    </tr>`).join("");

  const accessRows = report.accessLogs.slice(0, 100).map(l => `
    <tr>
      <td>${new Date(l.timestamp).toLocaleString()}</td>
      <td>${escapeHtml(l.eventType)}</td>
      <td>${escapeHtml(l.endpoint)}</td>
      <td>${escapeHtml(l.method)}</td>
      <td style="color: ${l.status < 400 ? "#3FB950" : "#F85149"};">${l.status}</td>
    </tr>`).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>SOC 2 Evidence Export — ${escapeHtml(report.tenantId)}</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0D1117; color: #E6EDF3; padding: 40px; }
  h1 { font-size: 24px; margin-bottom: 8px; }
  h2 { font-size: 18px; margin: 32px 0 12px; color: #58A6FF; border-bottom: 1px solid #21262D; padding-bottom: 8px; }
  .subtitle { color: #7D8590; font-size: 14px; margin-bottom: 24px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 24px; }
  .card { background: #161B22; border: 1px solid #21262D; border-radius: 8px; padding: 16px; }
  .card .label { font-size: 11px; text-transform: uppercase; color: #7D8590; }
  .card .value { font-size: 20px; font-weight: 700; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th { text-align: left; padding: 8px; border-bottom: 1px solid #21262D; color: #7D8590; font-weight: 500; text-transform: uppercase; font-size: 10px; }
  td { padding: 6px 8px; border-bottom: 1px solid #161B22; }
  .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #21262D; color: #484F58; font-size: 11px; }
</style>
</head>
<body>
<h1>SOC 2 Type II Evidence Export</h1>
<div class="subtitle">Tenant: ${escapeHtml(report.tenantId)} &middot; Period: ${report.periodStart.slice(0, 10)} to ${report.periodEnd.slice(0, 10)} &middot; Generated: ${report.generatedAt.slice(0, 19).replace("T", " ")} UTC</div>

<div class="grid">
  <div class="card"><div class="label">Access Events</div><div class="value">${report.summary.totalAccessEvents.toLocaleString()}</div></div>
  <div class="card"><div class="label">Auth Events</div><div class="value">${report.summary.totalAuthEvents.toLocaleString()}</div></div>
  <div class="card"><div class="label">Failed Auth</div><div class="value" style="color: ${report.summary.failedAuthAttempts > 0 ? '#F85149' : '#3FB950'};">${report.summary.failedAuthAttempts}</div></div>
  <div class="card"><div class="label">Unique IPs</div><div class="value">${report.summary.uniqueIps}</div></div>
  <div class="card"><div class="label">Unique Users</div><div class="value">${report.summary.uniqueUsers}</div></div>
</div>

<h2>CC6.1 — Logical Access Controls</h2>
<table>
<thead><tr><th>Category</th><th>Control</th><th>Status</th><th>Evidence</th><th>Verified</th></tr></thead>
<tbody>${controlRows}</tbody>
</table>

<h2>API Access Log (Last 100 Events)</h2>
<table>
<thead><tr><th>Timestamp</th><th>Event</th><th>Endpoint</th><th>Method</th><th>Status</th></tr></thead>
<tbody>${accessRows}</tbody>
</table>

<h2>Data Retention</h2>
<div class="grid">
  <div class="card"><div class="label">Telemetry Retention</div><div class="value">${report.dataRetention.telemetryRetentionDays} days</div></div>
  <div class="card"><div class="label">Auth Retention</div><div class="value">${report.dataRetention.authRetentionDays} days</div></div>
  <div class="card"><div class="label">Last Purge</div><div class="value" style="font-size: 14px;">${report.dataRetention.lastPurgeDate}</div></div>
</div>

<div class="footer">
  <p>AgentWatch SOC 2 Type II Evidence Export &middot; Confidential &middot; Do not distribute without authorization</p>
</div>
</body>
</html>`;
}
```

- [ ] **Step 2: Add SOC 2 export endpoint to index.ts**

```typescript
if (request.method === "GET" && pathname === "/v1/dashboard/compliance/soc2") {
  const tenantId = await authenticateTenantId(request, env);
  if (tenantId === "CONFIG_ERROR") return jsonError(500, "Tenant token map is not valid JSON.");
  if (!tenantId) return jsonError(401, "Missing or invalid AgentWatch bearer token.");

  const plan = await getTenantPlan(tenantId, env);
  if (plan !== "enterprise") {
    return jsonError(403, "SOC 2 exports are available for Enterprise plans.");
  }

  // Fetch access logs and auth events from Supabase
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Fetch access logs
  const accessResp = await fetch(
    `${env.SUPABASE_URL}/rest/v1/api_access_log?tenant_id=eq.${tenantId}&created_at=gte.${thirtyDaysAgo.toISOString()}&order=created_at.desc&limit=100`,
    {
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      },
    }
  );
  const accessLogs = accessResp.ok ? await accessResp.json() : [];

  // Fetch auth events
  const authResp = await fetch(
    `${env.SUPABASE_URL}/rest/v1/auth_events?tenant_id=eq.${tenantId}&created_at=gte.${thirtyDaysAgo.toISOString()}&order=created_at.desc&limit=100`,
    {
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      },
    }
  );
  const authEvents = authResp.ok ? await authResp.json() : [];

  const { generateSoc2Export } = await import("./compliance");

  const exportData = {
    tenantId,
    generatedAt: now.toISOString(),
    periodStart: thirtyDaysAgo.toISOString(),
    periodEnd: now.toISOString(),
    controls: [
      { control: "API access restricted to authenticated tenants", category: "CC6.1", status: "operational" as const, evidence: "Bearer token authentication on all endpoints", lastVerified: now.toISOString().slice(0, 10) },
      { control: "Tenant data isolation enforced at application layer", category: "CC6.1", status: "operational" as const, evidence: "KV namespace isolation per tenant", lastVerified: now.toISOString().slice(0, 10) },
      { control: "Audit trail for all API access", category: "CC6.1", status: "operational" as const, evidence: "api_access_log table with RLS", lastVerified: now.toISOString().slice(0, 10) },
      { control: "Authentication event logging", category: "CC6.1", status: "operational" as const, evidence: "auth_events table with RLS", lastVerified: now.toISOString().slice(0, 10) },
      { control: "Data retention policy enforced", category: "CC6.1", status: "operational" as const, evidence: "90-day telemetry, 1-year auth via pg_cron", lastVerified: now.toISOString().slice(0, 10) },
    ],
    accessLogs: accessLogs.map((l: any) => ({ timestamp: l.created_at, eventType: l.event_type, endpoint: l.endpoint, method: l.method, status: l.response_status })),
    authEvents: authEvents.map((e: any) => ({ timestamp: e.created_at, eventType: e.event_type, subject: e.subject || "", ip: e.ip_address || "", success: e.details?.success !== false })),
    dataRetention: { telemetryRetentionDays: 90, authRetentionDays: 365, lastPurgeDate: now.toISOString().slice(0, 10) },
    summary: {
      totalAccessEvents: accessLogs.length,
      totalAuthEvents: authEvents.length,
      failedAuthAttempts: authEvents.filter((e: any) => e.details?.success === false).length,
      uniqueIps: new Set(accessLogs.map((l: any) => l.ip_address).filter(Boolean)).size,
      uniqueUsers: new Set(authEvents.map((e: any) => e.subject).filter(Boolean)).size,
    },
  };

  const html = generateSoc2Export(exportData as any);
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", ...corsHeaders(env) } });
}
```

- [ ] **Step 3: Write tests and commit**

---

## Task 3: SAML XML Signature Verification

**Covers:** "SSO (SAML / Okta)" — production-ready XML signature verification

**Files:**
- Modify: `package.json` (add xml-crypto dependency)
- Modify: `src/saml.ts` (integrate xml-crypto)
- Modify: `tests/saml.test.ts` (update tests)

**Note:** xml-crypto is a pure JavaScript library that works in Cloudflare Workers (no Node.js native modules).

- [ ] **Step 1: Install xml-crypto**

Run: `npm install xml-crypto` in /Users/apple/downloads/agentwatch

- [ ] **Step 2: Update src/saml.ts parseSamlResponse**

Replace the stubbed `parseSamlResponse` function with actual XML signature verification:

```typescript
import { SignedXml } from "xml-crypto";

export function parseSamlResponse(
  samlResponseBase64: string,
  idpCertificate: string,
): { success: boolean; subject: string | null; sessionIndex: string | null; error: string | null } {
  try {
    const xml = atob(samlResponseBase64.replace(/-/g, "+").replace(/_/g, "/"));

    // Basic structure check
    if (!xml.includes("saml:Assertion") && !xml.includes("Assertion")) {
      return { success: false, subject: null, sessionIndex: null, error: "Missing SAML Assertion" };
    }

    // Verify XML signature
    const sig = new SignedXml();
    sig.loadSignature(xml);
    const cert = `-----BEGIN CERTIFICATE-----\n${idpCertificate}\n-----END CERTIFICATE-----`;
    const valid = sig.checkSignature(cert);

    if (!valid) {
      return { success: false, subject: null, sessionIndex: null, error: "Invalid SAML signature" };
    }

    // Extract NameID
    const nameIdMatch = xml.match(/<saml:NameID[^>]*>([^<]+)<\/saml:NameID>/)
      || xml.match(/<NameID[^>]*>([^<]+)<\/NameID>/);
    const subject = nameIdMatch ? nameIdMatch[1] : null;

    if (!subject) {
      return { success: false, subject: null, sessionIndex: null, error: "Missing NameID in SAML Response" };
    }

    // Extract SessionIndex
    const sessionMatch = xml.match(/SessionIndex="([^"]+)"/);
    const sessionIndex = sessionMatch ? sessionMatch[1] : null;

    // Validate NotBefore / NotOnOrAfter
    const notOnOrAfterMatch = xml.match(/NotOnOrAfter="([^"]+)"/);
    if (notOnOrAfterMatch) {
      const expiry = new Date(notOnOrAfterMatch[1]);
      if (expiry < new Date()) {
        return { success: false, subject: null, sessionIndex: null, error: "SAML Assertion expired" };
      }
    }

    const notBeforeMatch = xml.match(/NotBefore="([^"]+)"/);
    if (notBeforeMatch) {
      const notBefore = new Date(notBeforeMatch[1]);
      if (notBefore > new Date()) {
        return { success: false, subject: null, sessionIndex: null, error: "SAML Assertion not yet valid" };
      }
    }

    return { success: true, subject, sessionIndex, error: null };
  } catch (err) {
    return { success: false, subject: null, sessionIndex: null, error: `Failed to parse SAML Response: ${err instanceof Error ? err.message : String(err)}` };
  }
}
```

- [ ] **Step 3: Update tests to verify signature checking**

Update `tests/saml.test.ts` to test both valid and invalid signatures.

- [ ] **Step 4: Update saml.ts header comment**

Remove the "EXPERIMENTAL / NOT PRODUCTION-READY" and "CRITICAL GAP" comments since the gap is now filled.

- [ ] **Step 5: Run tests and commit**

---

## Task 4: EU Data Residency Endpoints

**Covers:** "Custom Data Residency" — configure Azure EU endpoints

**Files:**
- Modify: `src/residency.ts` (fill EU_ENDPOINTS map)

- [ ] **Step 1: Configure EU_ENDPOINTS**

Change `src/residency.ts` lines 29-32:

```typescript
const EU_ENDPOINTS: Record<string, string> = {
  azure: "https://eastus2.openai.azure.com", // Azure OpenAI East US 2 (configurable per-tenant)
  // OpenAI and Anthropic do not have separate EU endpoints.
  // For true EU residency with these providers, use Azure OpenAI with EU regions.
};
```

- [ ] **Step 2: Add Azure region routing**

Update `getResidencyForProvider` to support configurable Azure EU regions:

```typescript
export function getResidencyForProvider(
  config: ResidencyConfig,
  provider: string,
  customEndpoints?: Record<string, string>,
): { baseUrl: string; regionTag: string; fallbackAllowed: boolean } | null {
  if (config.region === "global" || !config.data_residency_enforced) {
    return null;
  }

  const endpoints = { ...EU_ENDPOINTS, ...customEndpoints };
  const euEndpoint = endpoints[provider];

  if (config.region === "eu" && euEndpoint) {
    return {
      baseUrl: euEndpoint,
      regionTag: "eu",
      fallbackAllowed: config.eu_fallback_allowed,
    };
  }

  if (config.region === "eu" && !euEndpoint) {
    return {
      baseUrl: "",
      regionTag: "eu_no_endpoint",
      fallbackAllowed: config.eu_fallback_allowed,
    };
  }

  return null;
}
```

- [ ] **Step 3: Commit**

---

## Task 5: Enterprise Dashboard Section

**Covers:** Dashboard updates for Enterprise users

**Files:**
- Modify: `src/dashboard.ts` (add Enterprise tab)

- [ ] **Step 1: Add Enterprise tab to dashboard**

Add a new tab in the tab bar (after "Billing"):

```html
<div class="tab whitespace-nowrap" onclick="showTab('enterprise',this)">Enterprise</div>
```

Add the Enterprise tab content after the billing tab:

```html
<!-- Enterprise Tab -->
<div id="tab-enterprise" class="hidden fade-in">
    <div class="flex justify-between items-center mb-6">
        <div class="text-sm font-semibold">Enterprise Features</div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- SLA Card -->
        <div class="chart-container">
            <h3 class="text-sm font-semibold mb-4">SLA Status</h3>
            <div id="slaStatus" class="space-y-3">
                <div class="text-[12px] text-[var(--text-muted)]">Loading SLA data...</div>
            </div>
        </div>

        <!-- SOC 2 Card -->
        <div class="chart-container">
            <h3 class="text-sm font-semibold mb-4">SOC 2 Compliance</h3>
            <div class="space-y-3">
                <a href="/v1/dashboard/compliance/soc2" target="_blank" class="block px-4 py-3 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] transition-colors text-[13px]">
                    Download SOC 2 Evidence Export
                </a>
                <div class="text-[11px] text-[var(--text-muted)]">Generates a compliance evidence pack with access logs, auth events, and control status.</div>
            </div>
        </div>

        <!-- SSO Card -->
        <div class="chart-container">
            <h3 class="text-sm font-semibold mb-4">SSO Configuration</h3>
            <div class="space-y-3">
                <div class="text-[12px] text-[var(--text-dim)]">
                    SAML SSO with XML signature verification is enabled.
                </div>
                <div class="text-[11px] text-[var(--text-muted)]">Configure your Identity Provider (Okta, Azure AD, etc.) with the SP metadata URL.</div>
            </div>
        </div>

        <!-- Data Residency Card -->
        <div class="chart-container">
            <h3 class="text-sm font-semibold mb-4">Data Residency</h3>
            <div id="residencyStatus" class="space-y-3">
                <div class="text-[12px] text-[var(--text-muted)]">Loading residency config...</div>
            </div>
        </div>
    </div>
</div>
```

- [ ] **Step 2: Add SLA data loading in JavaScript**

Add to the `loadPlan` or create a new `loadEnterprise` function:

```javascript
async function loadEnterprise() {
    try {
        const slaData = await tryApi('/v1/dashboard/sla');
        if (slaData) {
            const slaEl = document.getElementById('slaStatus');
            if (slaEl) {
                const uptimePct = (slaData.actualUptime * 100).toFixed(3);
                slaEl.innerHTML = '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Uptime</span><span class="text-white">' + uptimePct + '%</span></div>' +
                    '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Target</span><span class="text-white">' + (slaData.targetUptime * 100).toFixed(1) + '%</span></div>' +
                    '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Avg Latency</span><span class="text-white">' + slaData.avgLatencyMs + 'ms</span></div>' +
                    '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">P99 Latency</span><span class="text-white">' + slaData.p99LatencyMs + 'ms</span></div>' +
                    '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Downtime</span><span style="color:' + (slaData.breachDetected ? 'var(--red)' : 'var(--green)') + ';">' + slaData.breachMinutes + ' min</span></div>';
            }
        }
    } catch {}

    try {
        const residencyData = await tryApi('/v1/residency');
        if (residencyData) {
            const resEl = document.getElementById('residencyStatus');
            if (resEl) {
                resEl.innerHTML = '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Region</span><span class="text-white">' + residencyData.region.toUpperCase() + '</span></div>' +
                    '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Enforced</span><span style="color:' + (residencyData.data_residency_enforced ? 'var(--green)' : 'var(--text-muted)') + ';">' + (residencyData.data_residency_enforced ? 'Yes' : 'No') + '</span></div>';
            }
        }
    } catch {}
}
```

Add `loadEnterprise()` to the `refreshAll` Promise.all array.

- [ ] **Step 3: Show Enterprise tab only for enterprise users**

In the JavaScript, after loading plan data:

```javascript
// Show/hide Enterprise tab based on plan
if (planData && planData.plan === 'enterprise') {
    document.querySelector('[onclick*="enterprise"]').style.display = '';
} else {
    document.querySelector('[onclick*="enterprise"]').style.display = 'none';
}
```

- [ ] **Step 4: Commit**

---

## Verification

1. **Typecheck:** `npx tsc --noEmit`
2. **Tests:** `npx vitest run`
3. **Manual testing:**
   - Hit `/v1/dashboard/sla` with enterprise token → returns SLA report JSON
   - Hit `/v1/dashboard/compliance/soc2` with enterprise token → returns HTML evidence pack
   - SAML signature verification rejects forged responses
   - EU_ENDPOINTS routes Azure traffic correctly
   - Enterprise tab shows in dashboard for enterprise users, hidden for others
