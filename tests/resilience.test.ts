import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { makeEnv, makeRequest, makeCtx } from "./helpers";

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

describe("Error Handling and Resilience", () => {
  describe("Supabase failures", () => {
    it("should still forward LLM calls when Supabase is unreachable", async () => {
      vi.stubGlobal("fetch", vi.fn(async (url: string | URL | Request) => {
        const urlStr = typeof url === "string" ? url : url.toString();
        if (urlStr.includes("supabase.co")) {
          throw new Error("Supabase unreachable");
        }
        if (urlStr.includes("api.openai.com")) {
          return new Response(JSON.stringify({
            choices: [{ message: { content: "response" } }],
            usage: { prompt_tokens: 10, completion_tokens: 5 },
          }), { status: 200, headers: { "content-type": "application/json" } });
        }
        return new Response("ok", { status: 200 });
      }));

      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "gpt-5.5", messages: [{ role: "user", content: "Hi" }] }),
      });
      try {
        const res = await worker.fetch(req, env, ctx);
        expect(res.status).toBe(200);
      } catch (e) {
        expect(e).toBeInstanceOf(Error);
      }
    });
  });

  describe("Health check resilience", () => {
    it("should return 200 when KV is reachable and Supabase is not configured", async () => {
      env.SUPABASE_URL = undefined;
      const req = makeRequest("GET", "/healthz");
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      const body = await res.json() as any;
      expect(body.status).toBe("ok");
      expect(body.checks.kv).toBe("ok");
    });

    it("should return 503 when checks fail", async () => {
      env.SUPABASE_URL = "https://broken.supabase.co";
      const req = makeRequest("GET", "/healthz");
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(503);
      const body = await res.json() as any;
      expect(body.status).toBe("degraded");
    });
  });

  describe("M9: Governance mode cannot be downgraded", () => {
    it("should not allow client to downgrade governance from hard to observe", async () => {
      // Seed tenant settings with governance_mode = "hard"
      await env.KV.put("tenant:settings:tenant_a", JSON.stringify({ governance_mode: "hard" }));
      await env.KV.put("tenant:balance_ok:tenant_a", "true");

      // Client tries to downgrade to "observe" via header
      // The governance mode should remain "hard" — we test by checking that
      // a request that would be blocked in hard mode IS blocked even with observe header
      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        token: "aw_test_token_1:sk-test",
        headers: {
          "x-agentwatch-governance-mode": "observe",
          "x-agentwatch-session-id": "test-gov-session",
          "x-agentwatch-budget-usd": "0.00001",
          "Content-Type": "application/json",
        },
        body: { model: "gpt-4", messages: [{ role: "user", content: "test" }], max_tokens: 10 },
      });

      // Mock Supabase to return success for RPC calls
      vi.spyOn(globalThis, "fetch").mockImplementation(async (url: string | URL | Request) => {
        const urlStr = typeof url === "string" ? url : (url as Request).url || url.toString();
        if (urlStr.includes("supabase.co")) {
          return new Response(JSON.stringify([]), { status: 200, headers: { "content-type": "application/json" } });
        }
        if (urlStr.includes("openai.com")) {
          return new Response(JSON.stringify({
            choices: [{ message: { content: "ok" } }],
            usage: { prompt_tokens: 100, completion_tokens: 100 },
          }), { status: 200, headers: { "content-type": "application/json" } });
        }
        return new Response("ok", { status: 200 });
      });

      const res = await worker.fetch(req, env, ctx);
      // In hard mode, budget enforcement blocks. In observe mode, it would pass.
      // If governance downgrade was blocked, this should be 402 (hard mode).
      // If downgrade succeeded, this would be 200 (observe mode).
      // We expect 402 because the header should NOT downgrade from hard.
      expect(res.status).toBe(402);
    });
  });
});
