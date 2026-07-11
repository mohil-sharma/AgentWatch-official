import { describe, it, expect, beforeEach, vi } from "vitest";
import { makeEnv, makeRequest, makeCtx } from "./helpers";

let worker: any;
let env: ReturnType<typeof makeEnv>;
let ctx: ReturnType<typeof makeCtx>;

beforeEach(async () => {
  vi.resetModules();
  const mod = await import("../src/index");
  worker = mod.default;
  env = makeEnv();
  ctx = makeCtx();
});

describe("Webhook Endpoint", () => {
  it("should return 410 for POST requests (Stripe removed)", async () => {
    const req = makeRequest("POST", "/v1/webhook", {
      body: JSON.stringify({ type: "test" }),
      headers: { "Content-Type": "application/json" },
    });
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(410);
    const body = await res.text();
    expect(body).toContain("Razorpay");
  });

  it("should return 410 for GET requests (Stripe removed)", async () => {
    const req = makeRequest("GET", "/v1/webhook");
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(410);
  });

  it("should return 410 for DELETE requests (Stripe removed)", async () => {
    const req = makeRequest("DELETE", "/v1/webhook");
    const res = await worker.fetch(req, env, ctx);
    expect(res.status).toBe(410);
  });
});

describe("Razorpay Subscriptions", () => {
  describe("POST /v1/payments/create-subscription", () => {
    it("should require auth", async () => {
      const req = makeRequest("POST", "/v1/payments/create-subscription", {
        body: { plan_id: "plan_123" },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(401);
    });

    it("should return 400 for missing plan_id", async () => {
      const rzpEnv = makeEnv({ RAZORPAY_KEY_ID: "rzp_test", RAZORPAY_KEY_SECRET: "secret" });
      const req = makeRequest("POST", "/v1/payments/create-subscription", {
        token: "aw_test_token_1",
        body: {},
      });
      const res = await worker.fetch(req, rzpEnv, ctx);
      expect(res.status).toBe(400);
    });

    it("should return 500 when Razorpay not configured", async () => {
      const noRzpEnv = makeEnv({ RAZORPAY_KEY_ID: undefined, RAZORPAY_KEY_SECRET: undefined });
      const req = makeRequest("POST", "/v1/payments/create-subscription", {
        token: "aw_test_token_1",
        body: { plan_id: "plan_123" },
      });
      const res = await worker.fetch(req, noRzpEnv, ctx);
      expect(res.status).toBe(500);
    });
  });

  describe("POST /v1/payments/cancel-subscription", () => {
    it("should require auth", async () => {
      const req = makeRequest("POST", "/v1/payments/cancel-subscription", {
        body: { subscription_id: "sub_123" },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(401);
    });

    it("should return 400 for missing subscription_id", async () => {
      const rzpEnv = makeEnv({ RAZORPAY_KEY_ID: "rzp_test", RAZORPAY_KEY_SECRET: "secret" });
      const req = makeRequest("POST", "/v1/payments/cancel-subscription", {
        token: "aw_test_token_1",
        body: {},
      });
      const res = await worker.fetch(req, rzpEnv, ctx);
      expect(res.status).toBe(400);
    });
  });

  describe("POST /v1/payments/webhook", () => {
    it("should return 400 for missing signature", async () => {
      const rzpEnv = makeEnv({ RAZORPAY_KEY_SECRET: "secret" });
      const req = makeRequest("POST", "/v1/payments/webhook", {
        body: JSON.stringify({ event: "test" }),
        headers: { "Content-Type": "application/json" },
      });
      const res = await worker.fetch(req, rzpEnv, ctx);
      expect(res.status).toBe(400);
    });

    it("should return 500 when Razorpay not configured", async () => {
      const noRzpEnv = makeEnv({ RAZORPAY_KEY_SECRET: undefined });
      const req = makeRequest("POST", "/v1/payments/webhook", {
        body: JSON.stringify({ event: "test" }),
        headers: { "Content-Type": "application/json", "x-razorpay-signature": "sig" },
      });
      const res = await worker.fetch(req, noRzpEnv, ctx);
      expect(res.status).toBe(500);
    });
  });
});
