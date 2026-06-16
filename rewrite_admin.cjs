const fs = require('fs');

const file = fs.readFileSync('src/index.ts', 'utf8');

const helperFunction = `async function provisionTenant(env: Env, customerEmail: string, customerId?: string | null, subscriptionId?: string | null) {
  const newTenantId = \`tenant_\${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}\`;
  const newTenantToken = \`aw_live_\${crypto.randomUUID().replace(/-/g, "")}\`;

  await env.KV.put(
    \`tenant:token:\${newTenantToken}\`,
    JSON.stringify({
      tenantId: newTenantId,
      email: customerEmail,
      customerId: customerId || null,
      subscriptionId: subscriptionId || null,
      createdAt: new Date().toISOString(),
    }),
  );

  if (env.RESEND_API_KEY) {
    const emailHtml = \`
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #000000; padding: 40px; border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,0.4); border: 1px solid #333; color: #ffffff;">
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -1px; color: #ffffff;">AgentWatch</h1>
        </div>
        
        <h2 style="margin-top: 0; font-size: 20px; font-weight: 600;">Welcome aboard!</h2>
        <p style="color: #a1a1aa; font-size: 16px; line-height: 1.6;">Your subscription is now active. You are officially protected against runaway AI spend and provider outages.</p>
        
        <div style="background-color: #111111; border: 1px solid #222; border-radius: 8px; padding: 24px; margin: 32px 0;">
          <p style="margin-top: 0; color: #71717a; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Your API Key</p>
          <code style="display: block; background: #000; padding: 16px; border-radius: 6px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 15px; color: #58a6ff; word-break: break-all; border: 1px solid #333;">\${newTenantToken}</code>
        </div>

        <h3 style="font-size: 16px; font-weight: 600; margin-top: 32px; color: #e4e4e7;">Integration Guide</h3>
        <div style="background-color: #111111; border: 1px solid #222; border-radius: 8px; padding: 20px; margin-top: 16px;">
          <ol style="margin: 0; padding-left: 20px; color: #a1a1aa; line-height: 1.8; font-size: 15px;">
            <li style="margin-bottom: 12px;">Install the SDK via pip: <code style="background: #222; padding: 2px 6px; border-radius: 4px; color: #e4e4e7;">pip install aw-sdk</code></li>
            <li style="margin-bottom: 12px;">Initialize your client: <code style="background: #222; padding: 2px 6px; border-radius: 4px; color: #e4e4e7;">WatchedOpenAI(agentwatch_api_key="aw_live_...")</code></li>
            <li>Run your agent. Your zero-trust budget enforcement and dashboard will immediately activate.</li>
          </ol>
        </div>

        <hr style="border: 0; border-top: 1px solid #333; margin: 40px 0 24px 0;">
        <p style="color: #71717a; font-size: 14px; text-align: center; margin: 0;">If you need assistance, simply reply directly to this email.</p>
      </div>
    \`;

    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": \`Bearer \${env.RESEND_API_KEY}\`,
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
  return { tenantId: newTenantId, token: newTenantToken };
}

`;

// Find where verifyStripeWebhook is, and place our helper above it.
const stripeWebhookIndex = file.indexOf("async function verifyStripeWebhook");
const modified1 = file.slice(0, stripeWebhookIndex) + helperFunction + file.slice(stripeWebhookIndex);

// Replace the stripe webhook logic
const oldStripeBlockStart = `const newTenantId = \`tenant_\${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}\`;`;
const oldStripeBlockEnd = `        }
      }

      ctx.waitUntil(logApiAccess(env, "__system", "webhook_stripe", "/v1/webhook", "POST", request, 200, { event_type: event?.type }));`;

const blockStartIndex = modified1.indexOf(oldStripeBlockStart);
const blockEndIndex = modified1.indexOf(oldStripeBlockEnd, blockStartIndex) + oldStripeBlockEnd.length;

const newStripeBlock = `ctx.waitUntil(provisionTenant(env, customerEmail, customerId, subscriptionId));
        }
      }

      ctx.waitUntil(logApiAccess(env, "__system", "webhook_stripe", "/v1/webhook", "POST", request, 200, { event_type: event?.type }));`;

const modified2 = modified1.slice(0, blockStartIndex) + newStripeBlock + modified1.slice(blockEndIndex);

// Now add the /v1/admin/provision route
const newRoute = `
    if (request.method === "POST" && new URL(request.url).pathname === "/v1/admin/provision") {
      if (!env.ADMIN_SECRET) {
        return jsonError(500, "ADMIN_SECRET is not configured on the server.");
      }
      
      const secret = request.headers.get("x-admin-secret");
      if (secret !== env.ADMIN_SECRET) {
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
          headers: { "Content-Type": "application/json" }
        });
      } catch (err) {
        return jsonError(500, "Failed to provision tenant: " + String(err));
      }
    }
`;

// Find where /v1/webhook is handled and put the admin route right before it
const webhookRouteIndex = modified2.indexOf('if (request.method === "POST" && new URL(request.url).pathname === "/v1/webhook") {');
const modified3 = modified2.slice(0, webhookRouteIndex) + newRoute + modified2.slice(webhookRouteIndex);

fs.writeFileSync('src/index.ts', modified3);
console.log('Successfully refactored src/index.ts');
