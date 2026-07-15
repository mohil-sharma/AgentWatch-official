import { describe, it, expect, beforeEach, vi } from "vitest";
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
  env.RATE_LIMITER = { limit: vi.fn(async () => ({ success: true })) };
  // Seed free plan (50K limit) for grace window tests
  env.KV.put("tenant:plan:tenant_a", JSON.stringify({ plan: "free" }));
});

function mockUpstream() {
  return vi.fn(async (input: any) => {
    const urlStr = typeof input === "string" ? input : String(input);
    if (urlStr.includes("rpc/")) return new Response(JSON.stringify([]), { status: 200, headers: { "content-type": "application/json" } });
    if (urlStr.includes("openai.com")) {
      return new Response(JSON.stringify({
        choices: [{ message: { content: "ok" } }],
        usage: { prompt_tokens: 10, completion_tokens: 5 },
      }), { status: 200, headers: { "content-type": "application/json" } });
    }
    return new Response("ok", { status: 200 });
  });
}

function makeProxyRequest() {
  return makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
    token: "aw_test_token_1:sk-test",
    headers: { "Content-Type": "application/json" },
    body: { model: "gpt-4", messages: [{ role: "user", content: "Hi" }], max_tokens: 10 },
  });
}

function mockMonthlyCount(targetCount: number) {
  // Create a mock stub that returns the desired count
  const mockStub = {
    incrementMonthlyRequests: vi.fn(async () => {
      console.log(`[MOCK] incrementMonthlyRequests returning count=${targetCount + 1}`);
      return { count: targetCount + 1 };
    }),
    isSessionKilled: vi.fn(async () => false),
    incrementTokensAndUsd: vi.fn(async () => ({ tokens: 0, runaway_detected: false })),
    incrementTokens: vi.fn(async () => {}),
    isSessionKilled2: vi.fn(async () => false),
  };
  // Override get to return our mock stub for any ID
  vi.spyOn(env.BUDGET_TRACKER, "get").mockReturnValue(mockStub as any);
}

describe("Grace Window — Plan Limit Behavior", () => {
  const FREE_LIMIT = 50000;

  describe("1. Normal usage (<80%)", () => {
    it("should pass through with no plan-usage header", async () => {
      vi.stubGlobal("fetch", mockUpstream());
      await env.KV.put("tenant:balance_ok:tenant_a", "true");
      mockMonthlyCount(25000);

      const res = await worker.fetch(makeProxyRequest(), env, ctx);
      expect(res.status).toBe(200);
      expect(res.headers.get("x-agentwatch-plan-usage")).toBeNull();
    });
  });

  describe("2. Warning zone (80-100%)", () => {
    it("should return warning header at 80% usage", async () => {
      vi.stubGlobal("fetch", mockUpstream());
      await env.KV.put("tenant:balance_ok:tenant_a", "true");
      mockMonthlyCount(40000);

      const res = await worker.fetch(makeProxyRequest(), env, ctx);
      expect(res.status).toBe(200);
      expect(res.headers.get("x-agentwatch-plan-usage")).toBe("warning");
      expect(res.headers.get("x-agentwatch-plan-limit")).toBe(String(FREE_LIMIT));
    });

    it("should return warning header at 99% usage", async () => {
      vi.stubGlobal("fetch", mockUpstream());
      await env.KV.put("tenant:balance_ok:tenant_a", "true");
      mockMonthlyCount(49500);

      const res = await worker.fetch(makeProxyRequest(), env, ctx);
      expect(res.status).toBe(200);
      expect(res.headers.get("x-agentwatch-plan-usage")).toBe("warning");
    });
  });

  describe("3. Degraded zone (100-110%)", () => {
    it("should pass through with degraded header at 100% usage", async () => {
      vi.stubGlobal("fetch", mockUpstream());
      await env.KV.put("tenant:balance_ok:tenant_a", "true");
      mockMonthlyCount(50000);

      const res = await worker.fetch(makeProxyRequest(), env, ctx);
      expect(res.status).toBe(200);
      expect(res.headers.get("x-agentwatch-plan-usage")).toBe("degraded");
    });

    it("should pass through with degraded header at 105% usage", async () => {
      vi.stubGlobal("fetch", mockUpstream());
      await env.KV.put("tenant:balance_ok:tenant_a", "true");
      mockMonthlyCount(52500);

      const res = await worker.fetch(makeProxyRequest(), env, ctx);
      expect(res.status).toBe(200);
      expect(res.headers.get("x-agentwatch-plan-usage")).toBe("degraded");
    });

    it("should disable caching when degraded", async () => {
      vi.stubGlobal("fetch", mockUpstream());
      await env.KV.put("tenant:balance_ok:tenant_a", "true");
      await env.KV.put("tenant:settings:tenant_a", JSON.stringify({ cache_enabled: true }));
      mockMonthlyCount(50000);

      const res = await worker.fetch(
        makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
          token: "aw_test_token_1:sk-test",
          headers: { "Content-Type": "application/json", "x-agentwatch-cache": "true" },
          body: { model: "gpt-4", messages: [{ role: "user", content: "Hi" }], max_tokens: 10 },
        }),
        env, ctx
      );
      expect(res.status).toBe(200);
      expect(res.headers.get("x-agentwatch-cache-status")).toBeNull();
      expect(res.headers.get("x-agentwatch-plan-usage")).toBe("degraded");
    });
  });

  describe("4. Hard block (>110%)", () => {
    it("should return 429 at 110% usage", async () => {
      vi.stubGlobal("fetch", mockUpstream());
      await env.KV.put("tenant:balance_ok:tenant_a", "true");
      mockMonthlyCount(55000);

      const res = await worker.fetch(makeProxyRequest(), env, ctx);
      expect(res.status).toBe(429);
      const body = await res.json();
      expect(body.error.message).toContain("Monthly request limit exceeded");
      expect(body.error.message).toContain("Upgrade at /dashboard");
    });

    it("should return 429 at 200% usage", async () => {
      vi.stubGlobal("fetch", mockUpstream());
      await env.KV.put("tenant:balance_ok:tenant_a", "true");
      mockMonthlyCount(100000);

      const res = await worker.fetch(makeProxyRequest(), env, ctx);
      expect(res.status).toBe(429);
    });
  });

  describe("5. Enterprise tier (unlimited)", () => {
    it("should never block enterprise users", async () => {
      vi.stubGlobal("fetch", mockUpstream());
      await env.KV.put("tenant:balance_ok:tenant_a", "true");
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "enterprise" }) });
      mockMonthlyCount(9999999);

      const res = await worker.fetch(makeProxyRequest(), env, ctx);
      expect(res.status).toBe(200);
      expect(res.headers.get("x-agentwatch-plan-usage")).toBeNull();
    });
  });

  describe("6. Header accuracy", () => {
    it("should include correct plan-limit header in warning zone", async () => {
      vi.stubGlobal("fetch", mockUpstream());
      await env.KV.put("tenant:balance_ok:tenant_a", "true");
      mockMonthlyCount(42000);

      const res = await worker.fetch(makeProxyRequest(), env, ctx);
      expect(res.headers.get("x-agentwatch-plan-limit")).toBe(String(FREE_LIMIT));
    });
  });
});
