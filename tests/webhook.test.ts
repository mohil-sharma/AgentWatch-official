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
