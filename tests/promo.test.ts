import { describe, it, expect, beforeEach, vi } from "vitest";
import { makeEnv, makeRequest, makeCtx } from "./helpers";

let worker: any;
let env: any;
let ctx: any;

beforeEach(async () => {
  vi.resetModules();
  const mod = await import("../src/index");
  worker = mod.default;
  env = makeEnv({
    PROMO_ENABLED: "true",
    PROMO_CODE: "PH50",
    PROMO_DISCOUNT: "50",
    PROMO_MAX_REDEMPTIONS: "3",
    PROMO_EXPIRY: "2099-12-31",
    PROMO_PRO_PRICE: "99",
    RAZORPAY_KEY_ID: "rzp_test_key",
    RAZORPAY_KEY_SECRET: "rzp_test_secret",
  });
  ctx = makeCtx();
  // Set tenant_a to free plan for promo tests (overrides the pro plan from helpers)
  await env.KV.put("tenant:plan:tenant_a", JSON.stringify({ plan: "free" }));
  // Clear promo counter
  await env.KV.delete("promo:PH50:count");
});

describe("Promo Code System", () => {
  describe("POST /v1/promos/validate", () => {
    it("should validate a valid promo code", async () => {
      const req = makeRequest("POST", "/v1/promos/validate", {
        token: "aw_test_token_1",
        body: { code: "PH50" },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.valid).toBe(true);
      expect(body.discount).toBe(50);
      expect(body.discountedPrice).toBe(49.50);
      expect(body.remaining).toBe(3);
    });

    it("should handle case insensitivity", async () => {
      const req = makeRequest("POST", "/v1/promos/validate", {
        token: "aw_test_token_1",
        body: { code: "ph50" },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.valid).toBe(true);
    });

    it("should handle whitespace in promo code", async () => {
      const req = makeRequest("POST", "/v1/promos/validate", {
        token: "aw_test_token_1",
        body: { code: "  PH50  " },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.valid).toBe(true);
    });

    it("should reject invalid promo code", async () => {
      const req = makeRequest("POST", "/v1/promos/validate", {
        token: "aw_test_token_1",
        body: { code: "INVALID" },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(400);
      const body = await res.json();
      expect(body.error.message).toContain("Invalid promo code");
    });

    it("should reject expired promo", async () => {
      const expiredEnv = makeEnv({
        PROMO_ENABLED: "true",
        PROMO_CODE: "PH50",
        PROMO_EXPIRY: "2020-01-01",
      });
      const req = makeRequest("POST", "/v1/promos/validate", {
        token: "aw_test_token_1",
        body: { code: "PH50" },
      });
      const res = await worker.fetch(req, expiredEnv, ctx);
      expect(res.status).toBe(400);
      const body = await res.json();
      expect(body.error.message).toContain("Promo expired");
    });

    it("should reject when promo is disabled", async () => {
      const disabledEnv = makeEnv({ PROMO_ENABLED: "false" });
      const req = makeRequest("POST", "/v1/promos/validate", {
        token: "aw_test_token_1",
        body: { code: "PH50" },
      });
      const res = await worker.fetch(req, disabledEnv, ctx);
      expect(res.status).toBe(404);
    });

    it("should work without authentication (basic validation)", async () => {
      const req = makeRequest("POST", "/v1/promos/validate", {
        body: { code: "PH50" },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.valid).toBe(true);
    });
  });

  describe("POST /v1/promos/redeem", () => {
    it("should record a redemption", async () => {
      const req = makeRequest("POST", "/v1/promos/redeem", {
        token: "aw_test_token_1",
        body: { promo_code: "PH50", discount_amount: 49.50 },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.success).toBe(true);
    });

    it("should call increment_promo_count RPC", async () => {
      const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async (url: string | URL | Request, init?: RequestInit) => {
        const urlStr = typeof url === 'string' ? url : (url as Request).url || url.toString();
        if (urlStr.includes("increment_promo_count")) {
          return new Response(JSON.stringify(1), { status: 200, headers: { "content-type": "application/json" } });
        }
        return new Response("ok", { status: 200 });
      });

      const req = makeRequest("POST", "/v1/promos/redeem", {
        token: "aw_test_token_1",
        body: { promo_code: "PH50", discount_amount: 49.50 },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);

      // Verify increment_promo_count was called
      const calls = spy.mock.calls;
      const promoCall = calls.find((c: any) => {
        const url = typeof c[0] === 'string' ? c[0] : '';
        return url.includes("increment_promo_count");
      });
      expect(promoCall).toBeTruthy();

      vi.restoreAllMocks();
    });

    it("should require promo_code", async () => {
      const req = makeRequest("POST", "/v1/promos/redeem", {
        token: "aw_test_token_1",
        body: { discount_amount: 49.50 },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(400);
    });

    it("should require authentication", async () => {
      const req = makeRequest("POST", "/v1/promos/redeem", {
        body: { promo_code: "PH50", discount_amount: 49.50 },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(401);
    });
  });

  describe("Promo + Payment Integration", () => {
    it("should apply discount in create-order", async () => {
      vi.stubGlobal("fetch", vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
        const urlStr = typeof url === "string" ? url : url.toString();
        if (urlStr.includes("supabase.co")) {
          return new Response(JSON.stringify({ data: [] }), { status: 200, headers: { "content-type": "application/json" } });
        }
        if (urlStr.includes("razorpay.com")) {
          return new Response(JSON.stringify({ id: "order_test", amount: 4950, currency: "USD" }), { status: 200 });
        }
        return new Response("ok", { status: 200 });
      }));

      const req = makeRequest("POST", "/v1/payments/create-order", {
        token: "aw_test_token_1",
        body: { amount: 9900, currency: "USD", promo_code: "PH50" },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.promo_applied).toBe("PH50");
      expect(body.amount).toBe(4950); // 50% of 9900
    });
  });
});
