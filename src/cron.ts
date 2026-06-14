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
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #000000; padding: 40px; border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,0.4); border: 1px solid #333; color: #ffffff;">
          <div style="text-align: center; margin-bottom: 32px;">
            <h1 style="margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -1px; color: #ffffff;">AgentWatch</h1>
            <p style="color: #a1a1aa; margin-top: 4px; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Weekly Compliance Report</p>
          </div>
          
          <p style="color: #a1a1aa; font-size: 15px; line-height: 1.6; margin-bottom: 24px;">Here is your automated telemetry and risk report for the period of <strong>${String(report.period_start || "").slice(0, 10)}</strong> to <strong>${String(report.period_end || "").slice(0, 10)}</strong>.</p>
          
          <div style="background-color: #111111; border-radius: 8px; padding: 24px; border: 1px solid #222;">
            <table style="border-collapse: collapse; width: 100%; font-size: 15px;">
              <tr><td style="padding: 12px 0; border-bottom: 1px solid #222; color: #71717a; font-weight: 500; width: 140px;">Total Requests</td><td style="padding: 12px 0; border-bottom: 1px solid #222; color: #e4e4e7; font-weight: 600; text-align: right;">${summary?.total_requests ?? 0}</td></tr>
              <tr><td style="padding: 12px 0; border-bottom: 1px solid #222; color: #71717a; font-weight: 500;">Total Sessions</td><td style="padding: 12px 0; border-bottom: 1px solid #222; color: #e4e4e7; font-weight: 600; text-align: right;">${summary?.total_sessions ?? 0}</td></tr>
              <tr><td style="padding: 12px 0; border-bottom: 1px solid #222; color: #71717a; font-weight: 500;">Tokens Processed</td><td style="padding: 12px 0; border-bottom: 1px solid #222; color: #58a6ff; font-weight: 600; text-align: right;">${Number(summary?.total_tokens ?? 0).toLocaleString()}</td></tr>
              <tr><td style="padding: 12px 0; border-bottom: 1px solid #222; color: #71717a; font-weight: 500;">Error Rate</td><td style="padding: 12px 0; border-bottom: 1px solid #222; color: ${Number(summary?.error_rate ?? 0) > 5 ? '#ef4444' : '#10b981'}; font-weight: 600; text-align: right;">${summary?.error_rate ?? 0}%</td></tr>
              <tr><td style="padding: 12px 0; color: #71717a; font-weight: 500;">Flagged Events</td><td style="padding: 12px 0; color: ${Number(summary?.flagged_count ?? 0) > 0 ? '#fbbf24' : '#e4e4e7'}; font-weight: 600; text-align: right;">${summary?.flagged_count ?? 0}</td></tr>
            </table>
          </div>

          <div style="text-align: center; margin-top: 32px;">
            <a href="https://agent-watch.dev/v1/compliance/report?tenant_id=${tenantId}&format=html" style="display: inline-block; background: #ffffff; color: #000000; font-weight: 600; font-size: 14px; text-decoration: none; padding: 12px 24px; border-radius: 6px; transition: opacity 0.2s;">View Full Dashboard</a>
          </div>

          <hr style="border: 0; border-top: 1px solid #333; margin: 40px 0 24px 0;">
          <p style="color: #71717a; font-size: 12px; text-align: center; margin: 0;">Automated strictly by the AgentWatch telemetry queue.</p>
        </div>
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
