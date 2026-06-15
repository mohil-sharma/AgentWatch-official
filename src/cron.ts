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

  let recipientMap: Record<string, string> = {};

  // 1. Load static map from wrangler.toml
  try {
    const staticMap = JSON.parse(env.REPORT_RECIPIENT_MAP || "{}");
    Object.assign(recipientMap, staticMap);
  } catch {
    // Ignore static map parsing errors
  }

  // 2. Load dynamic tenants from KV
  try {
    let cursor: string | undefined;
    do {
      const result = await env.KV.list({ prefix: "tenant:token:", cursor });
      for (const key of result.keys) {
        const val = await env.KV.get(key.name);
        if (val) {
          try {
            const data = JSON.parse(val);
            if (data.tenantId && data.email) {
              recipientMap[data.tenantId] = data.email;
            }
          } catch {
            // Ignore corrupted JSON in KV
          }
        }
      }
      cursor = result.list_complete ? undefined : result.cursor;
    } while (cursor);
  } catch (err) {
    // If KV is unavailable, we just proceed with the static map
    console.error("Failed to list KV tenants", err);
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

            const errRate = Number(summary?.error_rate ?? 0);
      const flagged = Number(summary?.flagged_count ?? 0);
      const cost = Number(summary?.cost_estimate ?? 0).toFixed(2);
      const totalTokens = Number(summary?.total_tokens ?? 0).toLocaleString();
      const isClean = errRate < 5 && flagged === 0;

      const topModels = (report.top_models || []) as { model: string; usage_count: number }[];
      const securityBreakdown = (report.security_breakdown || []) as { risk_type: string; occurrences: number }[];

      const modelsHtml = topModels.length > 0 
        ? topModels.map(m => `
          <tr>
            <td style="padding: 12px 16px; border-bottom: 1px solid #27272a; color: #f4f4f5; font-size: 14px;">${m.model}</td>
            <td style="padding: 12px 16px; border-bottom: 1px solid #27272a; color: #a1a1aa; font-size: 14px; text-align: right;">${Number(m.usage_count).toLocaleString()}</td>
          </tr>
        `).join('')
        : '<tr><td colspan="2" style="padding: 12px 16px; color: #71717a; font-size: 14px; font-style: italic;">No model usage detected</td></tr>';

      const risksHtml = securityBreakdown.length > 0
        ? securityBreakdown.map(r => `
          <tr>
            <td style="padding: 12px 16px; border-bottom: 1px solid #27272a; color: #f87171; font-size: 14px; font-weight: 500;">${r.risk_type}</td>
            <td style="padding: 12px 16px; border-bottom: 1px solid #27272a; color: #a1a1aa; font-size: 14px; text-align: right;">${Number(r.occurrences).toLocaleString()}</td>
          </tr>
        `).join('')
        : '<tr><td colspan="2" style="padding: 12px 16px; color: #71717a; font-size: 14px; font-style: italic;">No security risks detected. Excellent.</td></tr>';

      // Build premium dark mode email HTML
      const html = `
        <div style="background-color: #09090b; padding: 40px 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; min-height: 100vh; color: #fafafa;">
          <table align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width: 640px; background-color: #18181b; border-radius: 16px; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); border: 1px solid #27272a; margin: 0 auto;">
            <!-- Top Accent Line -->
            <tr>
              <td style="height: 4px; background: linear-gradient(90deg, #3b82f6, #8b5cf6, #ec4899);"></td>
            </tr>
            <!-- Header -->
            <tr>
              <td style="padding: 48px 48px 24px 48px;">
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="text-align: left;">
                      <h1 style="margin: 0; font-size: 24px; font-weight: 800; color: #ffffff; letter-spacing: -0.5px;">AgentWatch</h1>
                      <p style="margin: 4px 0 0 0; font-size: 13px; color: #a1a1aa; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600;">Enterprise Telemetry Report</p>
                    </td>
                    <td style="text-align: right; vertical-align: top;">
                      <span style="display: inline-block; padding: 6px 12px; border-radius: 9999px; font-size: 12px; font-weight: 600; background-color: ${isClean ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'}; color: ${isClean ? '#34d399' : '#f87171'}; border: 1px solid ${isClean ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'};">
                        ${isClean ? 'Systems Nominal' : 'Review Suggested'}
                      </span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <!-- Body text -->
            <tr>
              <td style="padding: 0 48px 32px 48px;">
                <p style="margin: 0; font-size: 15px; color: #d4d4d8; line-height: 1.6;">
                  Analysis period: <strong style="color: #ffffff;">${String(report.period_start || "").slice(0, 10)}</strong> to <strong style="color: #ffffff;">${String(report.period_end || "").slice(0, 10)}</strong>.
                </p>
              </td>
            </tr>
            <!-- Grid -->
            <tr>
              <td style="padding: 0 48px 32px 48px;">
                <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: separate;">
                  <tr>
                    <!-- Card 1 -->
                    <td width="48%" style="background-color: #27272a; border: 1px solid #3f3f46; border-radius: 12px; padding: 24px;">
                      <p style="margin: 0; font-size: 13px; color: #a1a1aa; font-weight: 500;">Total Invocations</p>
                      <p style="margin: 8px 0 0 0; font-size: 28px; font-weight: 700; color: #ffffff;">${summary?.total_requests ?? 0}</p>
                    </td>
                    <td width="4%"></td>
                    <!-- Card 2 -->
                    <td width="48%" style="background-color: #27272a; border: 1px solid #3f3f46; border-radius: 12px; padding: 24px;">
                      <p style="margin: 0; font-size: 13px; color: #a1a1aa; font-weight: 500;">Estimated Cost</p>
                      <p style="margin: 8px 0 0 0; font-size: 28px; font-weight: 700; color: #60a5fa;">$${cost}</p>
                    </td>
                  </tr>
                  <tr><td height="16" colspan="3"></td></tr>
                  <tr>
                    <!-- Card 3 -->
                    <td width="48%" style="background-color: #27272a; border: 1px solid #3f3f46; border-radius: 12px; padding: 24px;">
                      <p style="margin: 0; font-size: 13px; color: #a1a1aa; font-weight: 500;">Error Rate</p>
                      <p style="margin: 8px 0 0 0; font-size: 28px; font-weight: 700; color: ${errRate > 5 ? '#f87171' : '#34d399'};">${errRate}%</p>
                    </td>
                    <td width="4%"></td>
                    <!-- Card 4 -->
                    <td width="48%" style="background-color: ${flagged > 0 ? '#422006' : '#27272a'}; border: 1px solid ${flagged > 0 ? '#713f12' : '#3f3f46'}; border-radius: 12px; padding: 24px;">
                      <p style="margin: 0; font-size: 13px; color: ${flagged > 0 ? '#facc15' : '#a1a1aa'}; font-weight: 500;">Security Flags</p>
                      <p style="margin: 8px 0 0 0; font-size: 28px; font-weight: 700; color: ${flagged > 0 ? '#fef08a' : '#ffffff'};">${flagged}</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Advanced Analytics Section -->
            <tr>
              <td style="padding: 0 48px 32px 48px;">
                <h2 style="margin: 0 0 16px 0; font-size: 18px; font-weight: 600; color: #ffffff;">Deep Dive Analytics</h2>
                
                <!-- Models Table -->
                <div style="background-color: #09090b; border: 1px solid #27272a; border-radius: 8px; overflow: hidden; margin-bottom: 24px;">
                  <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse;">
                    <tr>
                      <th style="padding: 12px 16px; background-color: #18181b; border-bottom: 1px solid #3f3f46; color: #a1a1aa; font-size: 12px; font-weight: 600; text-transform: uppercase; text-align: left;">Top Models</th>
                      <th style="padding: 12px 16px; background-color: #18181b; border-bottom: 1px solid #3f3f46; color: #a1a1aa; font-size: 12px; font-weight: 600; text-transform: uppercase; text-align: right;">Usage</th>
                    </tr>
                    ${modelsHtml}
                  </table>
                </div>

                <!-- Security Table -->
                <div style="background-color: #09090b; border: 1px solid #27272a; border-radius: 8px; overflow: hidden;">
                  <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse;">
                    <tr>
                      <th style="padding: 12px 16px; background-color: #18181b; border-bottom: 1px solid #3f3f46; color: #a1a1aa; font-size: 12px; font-weight: 600; text-transform: uppercase; text-align: left;">Risk Classification</th>
                      <th style="padding: 12px 16px; background-color: #18181b; border-bottom: 1px solid #3f3f46; color: #a1a1aa; font-size: 12px; font-weight: 600; text-transform: uppercase; text-align: right;">Occurrences</th>
                    </tr>
                    ${risksHtml}
                  </table>
                </div>

              </td>
            </tr>

            <!-- CTA -->
            <tr>
              <td align="center" style="padding: 0 48px 48px 48px;">
                <a href="https://agent-watch.dev/dashboard" style="display: inline-block; background-color: #ffffff; color: #09090b; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 15px; letter-spacing: 0.3px; box-shadow: 0 4px 14px rgba(255,255,255,0.1); transition: opacity 0.2s;">Open Dashboard &rarr;</a>
              </td>
            </tr>
            <!-- Footer -->
            <tr>
              <td style="background-color: #09090b; padding: 32px 48px; border-top: 1px solid #27272a; text-align: center;">
                <p style="margin: 0; color: #71717a; font-size: 12px; line-height: 1.6;">
                  This is an automated intelligence report generated by the AgentWatch telemetry engine.<br>
                  Tenant ID: ${tenantId}<br><br>
                  Confidential & Proprietary. Do not distribute without authorization.
                </p>
              </td>
            </tr>
          </table>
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
