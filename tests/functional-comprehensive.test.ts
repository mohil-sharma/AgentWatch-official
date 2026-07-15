import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { makeEnv, makeRequest, makeCtx, seedKV } from "./helpers";

let worker: any;
let env: any;
let ctx: any;

beforeEach(async () => {
  vi.resetModules();
  const mod = await import("../src/index");
  worker = mod.default;
  env = makeEnv();
  ctx = makeCtx();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Health Check", () => {
  it("GET /healthz should return ok with KV check", async () => {
    const noSupabaseEnv = makeEnv({ SUPABASE_URL: undefined });
    const req = makeRequest("GET", "/healthz");
    const res = await worker.fetch(req, noSupabaseEnv, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe("ok");
    expect(body.checks).toHaveProperty("kv", "ok");
    expect(body).toHaveProperty("timestamp");
  });

  it("GET /healthz/ with trailing slash should return ok", async () => {
    const noSupabaseEnv = makeEnv({ SUPABASE_URL: undefined });
    const req = makeRequest("GET", "/healthz/");
    const res = await worker.fetch(req, noSupabaseEnv, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe("ok");
  });
});

describe("Static Endpoints", () => {
  it("GET /robots.txt should return text/plain", async () => {
    const req = makeRequest("GET", "/robots.txt");
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/plain");
  });

  it("GET /sitemap.xml should return application/xml", async () => {
    const req = makeRequest("GET", "/sitemap.xml");
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/xml");
  });

  it("GET /logo_social.svg should return image/svg+xml", async () => {
    const req = makeRequest("GET", "/logo_social.svg");
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("image/svg+xml");
  });
});

describe("Models Endpoint", () => {
  it("GET /models should return model list", async () => {
    const req = makeRequest("GET", "/models");
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.object).toBe("list");
    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.data[0]).toHaveProperty("id");
    expect(body.data[0]).toHaveProperty("object", "model");
    expect(body.data[0]).toHaveProperty("owned_by", "agentwatch");
  });

  it("GET /v1/proxy/openai/models should also return model list", async () => {
    const req = makeRequest("GET", "/v1/proxy/openai/models");
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.object).toBe("list");
    expect(Array.isArray(body.data)).toBe(true);
  });

  it("GET /models/gpt-4o should return specific model info", async () => {
    const req = makeRequest("GET", "/models/gpt-4o");
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.id).toBe("gpt-4o");
    expect(body.object).toBe("model");
    expect(body).toHaveProperty("owned_by", "agentwatch");
  });

  it("GET /models/nonexistent-model should still return a model object", async () => {
    const req = makeRequest("GET", "/models/nonexistent-model");
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.id).toBe("nonexistent-model");
    expect(body.object).toBe("model");
  });
});

describe("Onboarding Flow", () => {
  it("GET /onboarding should return HTML with API key input", async () => {
    const req = makeRequest("GET", "/onboarding");
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
    const html = await res.text();
    expect(html).toContain("AgentWatch");
    expect(html).toContain("apiKey");
    expect(html).toContain("Get Started");
  });

  it("GET /onboarding should include test request functionality", async () => {
    const req = makeRequest("GET", "/onboarding");
    const res = await worker.fetch(req, env, ctx);
    const html = await res.text();
    expect(html).toContain("testRequest");
    expect(html).toContain("Run Test Request");
    expect(html).toContain("providerKey");
  });

  it("GET /onboarding should include step navigation", async () => {
    const req = makeRequest("GET", "/onboarding");
    const res = await worker.fetch(req, env, ctx);
    const html = await res.text();
    expect(html).toContain("id=\"s1\"");
    expect(html).toContain("id=\"s2\"");
    expect(html).toContain("id=\"s3\"");
    expect(html).toContain("id=\"s4\"");
  });
});

describe("Newsletter Subscribe", () => {
  it("POST /v1/newsletter/subscribe with valid email should return success", async () => {
    const req = makeRequest("POST", "/v1/newsletter/subscribe", {
      body: { email: "test@example.com" },
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
  });

  it("POST /v1/newsletter/subscribe with invalid email should return 400", async () => {
    const req = makeRequest("POST", "/v1/newsletter/subscribe", {
      body: { email: "not-an-email" },
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(400);
  });

  it("POST /v1/newsletter/subscribe with empty email should return 400", async () => {
    const req = makeRequest("POST", "/v1/newsletter/subscribe", {
      body: { email: "" },
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(400);
  });

  it("POST /v1/newsletter/subscribe with missing email should return 400", async () => {
    const req = makeRequest("POST", "/v1/newsletter/subscribe", {
      body: {},
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(400);
  });

  it("POST /v1/newsletter/subscribe with invalid JSON should return 400", async () => {
    const req = makeRequest("POST", "/v1/newsletter/subscribe", {
      body: "not json",
      headers: { "Content-Type": "application/json" },
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(400);
  });
});

describe("Contact Form", () => {
  it("POST /v1/contact with name+email should return success", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ id: "email_123" }), { status: 200 })
    );
    const req = makeRequest("POST", "/v1/contact", {
      body: { name: "John Doe", email: "john@example.com" },
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
  });

  it("POST /v1/contact with missing name should return 400", async () => {
    const req = makeRequest("POST", "/v1/contact", {
      body: { email: "john@example.com" },
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(400);
  });

  it("POST /v1/contact with missing email should return 400", async () => {
    const req = makeRequest("POST", "/v1/contact", {
      body: { name: "John Doe" },
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(400);
  });

  it("POST /v1/contact with empty body should return 400", async () => {
    const req = makeRequest("POST", "/v1/contact", {
      body: {},
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(400);
  });

  it("POST /v1/contact without RESEND_API_KEY should return 500", async () => {
    const noResendEnv = makeEnv({ RESEND_API_KEY: undefined });
    const req = makeRequest("POST", "/v1/contact", {
      body: { name: "John Doe", email: "john@example.com" },
    });
    const res = await worker.fetch(req, noResendEnv, ctx);
    expect(res.status).toBe(500);
  });
});

describe("Cost Estimation", () => {
  it("POST /v1/cost/estimate with steps array should return estimated costs", async () => {
    const req = makeRequest("POST", "/v1/cost/estimate", {
      token: "aw_test_token_1",
      body: {
        steps: [
          { model: "gpt-4o", prompt_tokens: 1000, completion_tokens: 500 },
          { model: "gpt-4o-mini", prompt_tokens: 2000, completion_tokens: 1000 },
        ],
      },
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty("total_estimated_cost_usd");
    expect(body).toHaveProperty("step_count", 2);
    expect(Array.isArray(body.steps)).toBe(true);
    expect(body.steps.length).toBe(2);
    expect(body.steps[0]).toHaveProperty("model", "gpt-4o");
    expect(body.steps[0]).toHaveProperty("estimated_cost_usd");
    expect(body.total_estimated_cost_usd).toBeGreaterThanOrEqual(0);
  });

  it("POST /v1/cost/estimate with empty steps should return 400", async () => {
    const req = makeRequest("POST", "/v1/cost/estimate", {
      token: "aw_test_token_1",
      body: { steps: [] },
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(400);
  });

  it("POST /v1/cost/estimate without steps field should return 400", async () => {
    const req = makeRequest("POST", "/v1/cost/estimate", {
      token: "aw_test_token_1",
      body: {},
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(400);
  });

  it("POST /v1/cost/estimate without auth should return 401", async () => {
    const req = makeRequest("POST", "/v1/cost/estimate", {
      body: { steps: [{ model: "gpt-4o", prompt_tokens: 100 }] },
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(401);
  });

  it("POST /v1/cost/estimate should default missing token counts", async () => {
    const req = makeRequest("POST", "/v1/cost/estimate", {
      token: "aw_test_token_1",
      body: { steps: [{ model: "gpt-4o" }] },
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.steps[0].prompt_tokens).toBe(1000);
    expect(body.steps[0].completion_tokens).toBe(500);
  });
});

describe("Budget Check", () => {
  it("GET /v1/budget-check with session_id and limit_usd should return exceeded/spent_usd", async () => {
    const req = makeRequest("GET", "/v1/budget-check?session_id=s1&limit_usd=5", {
      token: "aw_test_token_1",
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty("exceeded");
    expect(body).toHaveProperty("spent_usd");
    expect(body).toHaveProperty("limit_usd", 5);
    expect(body).toHaveProperty("cumulative_tokens");
    expect(typeof body.exceeded).toBe("boolean");
    expect(typeof body.spent_usd).toBe("number");
  });

  it("GET /v1/budget-check without session_id should return 400", async () => {
    const req = makeRequest("GET", "/v1/budget-check?limit_usd=5", {
      token: "aw_test_token_1",
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(400);
  });

  it("GET /v1/budget-check without auth should return 401", async () => {
    const req = makeRequest("GET", "/v1/budget-check?session_id=s1&limit_usd=5");
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(401);
  });

  it("GET /v1/budget-check with zero limit should not be exceeded when spent is 0", async () => {
    const req = makeRequest("GET", "/v1/budget-check?session_id=s1&limit_usd=0", {
      token: "aw_test_token_1",
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.exceeded).toBe(false);
  });
});

describe("CORS", () => {
  it("OPTIONS request should return 204 with CORS headers", async () => {
    const req = makeRequest("OPTIONS", "/v1/budget-check");
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(204);
    expect(res.headers.get("Access-Control-Allow-Origin")).toBeTruthy();
  });

  it("OPTIONS on /models should return 204", async () => {
    const req = makeRequest("OPTIONS", "/models");
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(204);
  });

  it("CORS headers should be present on GET /v1/promos/status", async () => {
    const req = makeRequest("GET", "/v1/promos/status");
    const res = await worker.fetch(req, env, ctx);
    expect(res.headers.get("Access-Control-Allow-Origin")).toBeTruthy();
  });

  it("CORS headers should be present on GET /v1/payments/public-key", async () => {
    const req = makeRequest("GET", "/v1/payments/public-key");
    const res = await worker.fetch(req, env, ctx);
    expect(res.headers.get("Access-Control-Allow-Origin")).toBeTruthy();
  });
});

describe("Promo Status", () => {
  it("GET /v1/promos/status should return enabled=false when PROMO_ENABLED is not true", async () => {
    const noPromoEnv = makeEnv({ PROMO_ENABLED: "false" });
    const req = makeRequest("GET", "/v1/promos/status");
    const res = await worker.fetch(req, noPromoEnv, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.enabled).toBe(false);
  });

  it("GET /v1/promos/status should return enabled=true when PROMO_ENABLED=true and PROMO_CODE set", async () => {
    const promoEnv = makeEnv({ PROMO_ENABLED: "true", PROMO_CODE: "LAUNCH20" });
    const req = makeRequest("GET", "/v1/promos/status");
    const res = await worker.fetch(req, promoEnv, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.enabled).toBe(true);
  });

  it("GET /v1/promos/status should return enabled=false when PROMO_ENABLED=true but no PROMO_CODE", async () => {
    const promoEnv = makeEnv({ PROMO_ENABLED: "true", PROMO_CODE: undefined });
    const req = makeRequest("GET", "/v1/promos/status");
    const res = await worker.fetch(req, promoEnv, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.enabled).toBe(false);
  });
});

describe("Redirect", () => {
  it("GET /docs should redirect to docs.agent-watch.dev", async () => {
    const req = makeRequest("GET", "/docs");
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toContain("docs.agent-watch.dev");
  });
});

describe("Deprecated Webhook", () => {
  it("POST /v1/webhook should return 410 Gone", async () => {
    const req = makeRequest("POST", "/v1/webhook", {
      body: { type: "test" },
      headers: { "Content-Type": "application/json" },
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(410);
    const body = await res.text();
    expect(body).toContain("Razorpay");
  });

  it("GET /v1/webhook should return 410 Gone", async () => {
    const req = makeRequest("GET", "/v1/webhook");
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(410);
  });
});

describe("Payment Public Key", () => {
  it("GET /v1/payments/public-key should return the Razorpay key_id", async () => {
    const rzpEnv = makeEnv({ RAZORPAY_KEY_ID: "rzp_test_abc123" });
    const req = makeRequest("GET", "/v1/payments/public-key");
    const res = await worker.fetch(req, rzpEnv, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.key_id).toBe("rzp_test_abc123");
  });

  it("GET /v1/payments/public-key should return empty string when not configured", async () => {
    const noRzpEnv = makeEnv({ RAZORPAY_KEY_ID: undefined });
    const req = makeRequest("GET", "/v1/payments/public-key");
    const res = await worker.fetch(req, noRzpEnv, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.key_id).toBe("");
  });
});

describe("Dashboard HTML", () => {
  it("GET /v1/dashboard should return HTML content", async () => {
    const req = makeRequest("GET", "/v1/dashboard");
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
  });

  it("GET /v1/dashboard should contain AgentWatch branding", async () => {
    const req = makeRequest("GET", "/v1/dashboard");
    const res = await worker.fetch(req, env, ctx);
    const html = await res.text();
    expect(html).toContain("AgentWatch");
  });
});

describe("Shadow Mode", () => {
  it("POST /v1/shadow/toggle should require admin auth", async () => {
    const req = makeRequest("POST", "/v1/shadow/toggle", {
      body: { enabled: true },
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(401);
  });

  it("POST /v1/shadow/toggle with admin auth should toggle shadow mode", async () => {
    vi.spyOn(env.KV, "get").mockImplementation(async (key: string) => {
      if (key === "tenant:token:aw_test_token_1") {
        return JSON.stringify({ tenantId: "tenant_a", role: "admin" });
      }
      if (key === "tenant:settings:tenant_a") {
        return JSON.stringify({});
      }
      return null;
    });
    const req = makeRequest("POST", "/v1/shadow/toggle", {
      token: "aw_test_token_1",
      body: { enabled: true },
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.shadow_mode).toBe(true);
  });

  it("GET /v1/shadow/status should require auth", async () => {
    const req = makeRequest("GET", "/v1/shadow/status");
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(401);
  });

  it("GET /v1/shadow/status should return current state", async () => {
    vi.spyOn(env.KV, "get").mockImplementation(async (key: string) => {
      if (key === "tenant:token:aw_test_token_1") {
        return JSON.stringify({ tenantId: "tenant_a" });
      }
      if (key === "tenant:settings:tenant_a") {
        return JSON.stringify({ shadow_mode: true });
      }
      return null;
    });
    const req = makeRequest("GET", "/v1/shadow/status", {
      token: "aw_test_token_1",
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.shadow_mode).toBe(true);
  });

  it("GET /v1/shadow/status should default to false when no settings", async () => {
    vi.spyOn(env.KV, "get").mockImplementation(async (key: string) => {
      if (key === "tenant:token:aw_test_token_1") {
        return JSON.stringify({ tenantId: "tenant_a" });
      }
      return null;
    });
    const req = makeRequest("GET", "/v1/shadow/status", {
      token: "aw_test_token_1",
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.shadow_mode).toBe(false);
  });

  it("POST /v1/shadow/toggle then GET /v1/shadow/status should reflect toggle", async () => {
    vi.spyOn(env.KV, "get").mockImplementation(async (key: string) => {
      if (key === "tenant:token:aw_test_token_1") {
        return JSON.stringify({ tenantId: "tenant_a", role: "admin" });
      }
      if (key === "tenant:settings:tenant_a") {
        return null;
      }
      return null;
    });

    const toggleReq = makeRequest("POST", "/v1/shadow/toggle", {
      token: "aw_test_token_1",
      body: { enabled: true },
    });
    await worker.fetch(toggleReq, env, ctx);

    vi.spyOn(env.KV, "get").mockImplementation(async (key: string) => {
      if (key === "tenant:token:aw_test_token_1") {
        return JSON.stringify({ tenantId: "tenant_a" });
      }
      if (key === "tenant:settings:tenant_a") {
        return JSON.stringify({ shadow_mode: true });
      }
      return null;
    });

    const statusReq = makeRequest("GET", "/v1/shadow/status", {
      token: "aw_test_token_1",
    });
    const statusRes = await worker.fetch(statusReq, env, ctx);
    expect(statusRes.status).toBe(200);
    const body = await statusRes.json();
    expect(body.shadow_mode).toBe(true);
  });
});
