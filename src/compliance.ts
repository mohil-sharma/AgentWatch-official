// AgentWatch EU AI Act Compliance Report Generator
// Generates compliance reports from llm_request_logs data.

export interface ComplianceReportSummary {
  total_requests: number;
  total_sessions: number;
  total_teams: number;
  total_providers: number;
  total_models: number;
  total_tokens: number;
  error_count: number;
  error_rate: number;
  stream_count: number;
  flagged_count: number;
  first_request: string | null;
  last_request: string | null;
}

export interface ComplianceReport {
  tenant_id: string;
  report_type: string;
  period_start: string;
  period_end: string;
  generated_at: string;
  summary: ComplianceReportSummary;
  risk_events: Record<string, number>;
  provider_breakdown: Array<{
    provider: string;
    model: string;
    requests: number;
    tokens: number;
    avg_latency_ms: number;
    errors: number;
  }>;
  daily_volume: Array<{
    day: string;
    requests: number;
    tokens: number;
  }>;
  high_volume_sessions: Array<{
    session_id: string;
    team: string | null;
    model: string;
    max_iteration: number;
    request_count: number;
  }>;
  compliance_status: {
    monitoring_active: boolean;
    data_retention_days: number;
    risk_detection_enabled: boolean;
    budget_enforcement_enabled: boolean;
    pii_screening_enabled: boolean;
  };
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function generateReportHtml(report: ComplianceReport): string {
  const s = report.summary;
  const riskEntries = Object.entries(report.risk_events);
  const riskRows = riskEntries.length > 0
    ? riskEntries.map(([tag, count]) => `<tr><td>${escapeHtml(tag)}</td><td>${count}</td></tr>`).join("")
    : '<tr><td colspan="2" style="color:#888;">No risk events detected</td></tr>';

  const providerRows = report.provider_breakdown.map(p =>
    `<tr><td>${escapeHtml(p.provider)}</td><td>${escapeHtml(p.model)}</td><td>${p.requests}</td><td>${p.tokens.toLocaleString()}</td><td>${p.avg_latency_ms}ms</td><td>${p.errors}</td></tr>`
  ).join("");

  const sessionRows = report.high_volume_sessions.map(s =>
    `<tr><td>${escapeHtml(s.session_id.slice(0, 16))}</td><td>${escapeHtml(s.team || "-")}</td><td>${escapeHtml(s.model)}</td><td>${s.max_iteration}</td><td>${s.request_count}</td></tr>`
  ).join("");

  const statusBadge = (val: boolean) =>
    val ? '<span style="color:#3FB950;">&#10003; Active</span>' : '<span style="color:#F85149;">&#10007; Inactive</span>';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>EU AI Act Compliance Report — ${escapeHtml(report.tenant_id)}</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0D1117; color: #E6EDF3; padding: 40px; line-height: 1.6; }
  h1 { font-size: 24px; margin-bottom: 8px; }
  h2 { font-size: 18px; margin: 32px 0 12px; color: #58A6FF; border-bottom: 1px solid #21262D; padding-bottom: 8px; }
  .subtitle { color: #7D8590; font-size: 14px; margin-bottom: 24px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 24px; }
  .card { background: #161B22; border: 1px solid #21262D; border-radius: 8px; padding: 16px; }
  .card .label { font-size: 11px; text-transform: uppercase; color: #7D8590; letter-spacing: 0.05em; }
  .card .value { font-size: 24px; font-weight: 700; margin-top: 4px; }
  .card .value.green { color: #3FB950; }
  .card .value.blue { color: #58A6FF; }
  .card .value.purple { color: #BC8CFF; }
  .card .value.amber { color: #D29922; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; padding: 8px 12px; border-bottom: 1px solid #21262D; color: #7D8590; font-weight: 500; font-size: 11px; text-transform: uppercase; }
  td { padding: 8px 12px; border-bottom: 1px solid #161B22; }
  .status-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 12px; }
  .status-item { display: flex; justify-content: space-between; padding: 8px 12px; background: #161B22; border-radius: 6px; }
  .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #21262D; color: #484F58; font-size: 12px; }
</style>
</head>
<body>
<h1>EU AI Act Compliance Report</h1>
<div class="subtitle">Tenant: ${escapeHtml(report.tenant_id)} &middot; Period: ${report.period_start.slice(0, 10)} to ${report.period_end.slice(0, 10)} &middot; Generated: ${report.generated_at.slice(0, 19).replace("T", " ")} UTC</div>

<h2>Summary</h2>
<div class="grid">
  <div class="card"><div class="label">Total Requests</div><div class="value blue">${s.total_requests.toLocaleString()}</div></div>
  <div class="card"><div class="label">Total Sessions</div><div class="value purple">${s.total_sessions.toLocaleString()}</div></div>
  <div class="card"><div class="label">Total Tokens</div><div class="value">${s.total_tokens.toLocaleString()}</div></div>
  <div class="card"><div class="label">Error Rate</div><div class="value ${s.error_rate > 5 ? "amber" : "green"}">${s.error_rate}%</div></div>
  <div class="card"><div class="label">Flagged Events</div><div class="value ${s.flagged_count > 0 ? "amber" : "green"}">${s.flagged_count}</div></div>
  <div class="card"><div class="label">Providers Used</div><div class="value">${s.total_providers}</div></div>
</div>

<h2>Compliance Status</h2>
<div class="status-grid">
  <div class="status-item"><span>Monitoring</span>${statusBadge(report.compliance_status.monitoring_active)}</div>
  <div class="status-item"><span>Risk Detection</span>${statusBadge(report.compliance_status.risk_detection_enabled)}</div>
  <div class="status-item"><span>Budget Enforcement</span>${statusBadge(report.compliance_status.budget_enforcement_enabled)}</div>
  <div class="status-item"><span>PII Screening</span>${statusBadge(report.compliance_status.pii_screening_enabled)}</div>
  <div class="status-item"><span>Data Retention</span><span>${report.compliance_status.data_retention_days} days</span></div>
</div>

<h2>Risk Events</h2>
<table>
<thead><tr><th>Risk Tag</th><th>Occurrences</th></tr></thead>
<tbody>${riskRows}</tbody>
</table>

<h2>Provider Breakdown</h2>
<table>
<thead><tr><th>Provider</th><th>Model</th><th>Requests</th><th>Tokens</th><th>Avg Latency</th><th>Errors</th></tr></thead>
<tbody>${providerRows}</tbody>
</table>

<h2>High-Volume Sessions (Potential Anomalies)</h2>
<table>
<thead><tr><th>Session</th><th>Team</th><th>Model</th><th>Max Iteration</th><th>Requests</th></tr></thead>
<tbody>${sessionRows.length > 0 ? sessionRows : '<tr><td colspan="5" style="color:#888;">No high-volume sessions detected</td></tr>'}</tbody>
</table>

<div class="footer">
  <p>AgentWatch EU AI Act Compliance Report &middot; Data sourced from llm_request_logs &middot; Retention: 90 days</p>
  <p>This report is generated automatically. For questions, contact mohil.sharma@agent-watch.dev</p>
</div>
</body>
</html>`;
}
