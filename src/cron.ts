import type { Env } from "./types";

export async function handleScheduled(
  event: ScheduledController,
  env: Env,
  ctx: ExecutionContext
): Promise<void> {
  // Weekly compliance report dispatch (Mondays at 8am UTC via wrangler.toml cron)
  //
  // This cron job:
  // 1. Reads the REPORT_RECIPIENT_MAP to find tenant → email mappings
  // 2. Generates a compliance report for each tenant via the Supabase RPC
  // 3. Sends the report via Resend email
  //
  // If REPORT_RECIPIENT_MAP is not configured or RESEND_API_KEY is missing,
  // this is a no-op — the cron fires but does nothing harmful.

  if (!env.RESEND_API_KEY || !env.SUPABASE_URL) {
    return;
  }

  let recipientMap: Record<string, string>;
  try {
    recipientMap = JSON.parse(env.REPORT_RECIPIENT_MAP || "{}");
  } catch {
    return;
  }

  const tenantIds = Object.keys(recipientMap);
  if (tenantIds.length === 0) return;

  for (const tenantId of tenantIds) {
    const email = recipientMap[tenantId];
    if (!email) continue;

    try {
      // Generate compliance report via Supabase RPC
      const rpcUrl = `${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/rpc/generate_compliance_report`;
      const resp = await fetch(rpcUrl, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          apikey: env.SUPABASE_SERVICE_ROLE_KEY,
          authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        },
        body: JSON.stringify({ tenant_id_param: tenantId, days_back: 7 }),
      });

      if (!resp.ok) continue;

      const report = await resp.json() as Record<string, unknown>;
      const summary = report.summary as Record<string, unknown> | undefined;

      // Build email HTML
      const html = `
        <h2>AgentWatch Weekly Compliance Report</h2>
        <p>Tenant: <strong>${tenantId}</strong></p>
        <p>Period: ${String(report.period_start || "").slice(0, 10)} to ${String(report.period_end || "").slice(0, 10)}</p>
        <table style="border-collapse:collapse;font-family:sans-serif;font-size:14px;">
          <tr><td style="padding:4px 12px 4px 0;font-weight:bold;color:#555;">Total Requests</td><td>${summary?.total_requests ?? 0}</td></tr>
          <tr><td style="padding:4px 12px 4px 0;font-weight:bold;color:#555;">Total Sessions</td><td>${summary?.total_sessions ?? 0}</td></tr>
          <tr><td style="padding:4px 12px 4px 0;font-weight:bold;color:#555;">Total Tokens</td><td>${summary?.total_tokens ?? 0}</td></tr>
          <tr><td style="padding:4px 12px 4px 0;font-weight:bold;color:#555;">Error Rate</td><td>${summary?.error_rate ?? 0}%</td></tr>
          <tr><td style="padding:4px 12px 4px 0;font-weight:bold;color:#555;">Flagged Events</td><td>${summary?.flagged_count ?? 0}</td></tr>
        </table>
        <p style="margin-top:16px;"><a href="https://agent-watch.dev/v1/compliance/report?tenant_id=${tenantId}&format=html">View Full Report</a></p>
      `;

      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: env.REPORT_FROM_EMAIL || "AgentWatch <mohil.sharma@agent-watch.dev>",
          to: [email],
          subject: `AgentWatch Weekly Compliance Report — ${tenantId}`,
          html,
        }),
      }).catch(() => {});
    } catch {
      // Best-effort: continue to next tenant
    }
  }
}
