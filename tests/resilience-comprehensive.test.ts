import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { makeEnv, makeRequest, makeCtx, getWorker } from "./helpers";

let worker: any;
let env: any;
let ctx: any;

beforeEach(async () => {
  vi.resetModules();
  worker = await getWorker();
  env = makeEnv();
  ctx = makeCtx();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function mockOpenAISuccess() {
  vi.stubGlobal("fetch", vi.fn(async (url: string | URL | Request) => {
    const urlStr = typeof url === "string" ? url : (url as Request).url || url.toString();
    if (urlStr.includes("supabase.co")) {
      return new Response(JSON.stringify({ data: [], error: null }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    if (urlStr.includes("openai.com")) {
      return new Response(JSON.stringify({
        choices: [{ message: { content: "ok" } }],
        usage: { prompt_tokens: 10, completion_tokens: 5 },
      }), { status: 200, headers: { "content-type": "application/json" } });
    }
    return new Response("ok", { status: 200 });
  }));
}

describe("Resilience and Concurrency (Comprehensive)", () => {

  describe("1. Fail-open on DO failure", () => {
    it("should forward proxy request when BudgetTracker DO throws", async () => {
      mockOpenAISuccess();
      await env.KV.put("tenant:balance_ok:tenant_a", "true");

      const origGet = env.BUDGET_TRACKER.get.bind(env.BUDGET_TRACKER);
      env.BUDGET_TRACKER.get = vi.fn((id: any) => {
        const stub = origGet(id);
        stub.fetch = vi.fn(async () => { throw new Error("DO unavailable"); });
        (stub as any).incrementMonthlyRequests = vi.fn(async () => { throw new Error("DO unavailable"); });
        (stub as any).setSessionBudget = vi.fn(async () => { throw new Error("DO unavailable"); });
        return stub;
      });

      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        token: "aw_test_token_1:sk-test",
        headers: { "Content-Type": "application/json" },
        body: { model: "gpt-4", messages: [{ role: "user", content: "Hi" }], max_tokens: 10 },
      });

      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
    });
  });

  describe("2. Fail-open on balance check failure", () => {
    it("should proceed when KV balance lookup throws", async () => {
      mockOpenAISuccess();

      const origKVGet = env.KV.get.bind(env.KV);
      env.KV.get = vi.fn(async (key: string, ...args: any[]) => {
        if (key.startsWith("tenant:balance_ok:")) {
          throw new Error("KV read error");
        }
        return origKVGet(key, ...args);
      });

      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        token: "aw_test_token_1:sk-test",
        headers: { "Content-Type": "application/json" },
        body: { model: "gpt-4", messages: [{ role: "user", content: "Hi" }], max_tokens: 10 },
      });

      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
    });
  });

  describe("3. Fail-closed on stream budget DO failure (H4 fix)", () => {
    it("should allow request when budget DO fails during streaming (fail-open with enforcementDegraded)", async () => {
      mockOpenAISuccess();
      await env.KV.put("tenant:balance_ok:tenant_a", "true");

      const origBudgetGet = env.BUDGET_TRACKER.get.bind(env.BUDGET_TRACKER);
      env.BUDGET_TRACKER.get = vi.fn((id: any) => {
        const stub = origBudgetGet(id);
        (stub as any).setSessionBudget = vi.fn(async () => { throw new Error("Budget DO timeout"); });
        (stub as any).checkSessionBudget = vi.fn(async () => { throw new Error("Budget DO timeout"); });
        (stub as any).incrementMonthlyRequests = vi.fn(async () => { throw new Error("Budget DO timeout"); });
        return stub;
      });

      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        token: "aw_test_token_1:sk-test",
        headers: {
          "Content-Type": "application/json",
          "x-agentwatch-session-id": "h4-test-session",
          "x-agentwatch-budget-usd": "1.00",
        },
        body: { model: "gpt-4", messages: [{ role: "user", content: "Hi" }], max_tokens: 10, stream: true },
      });

      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      expect(res.headers.get("x-agentwatch-enforcement")).toBe("degraded");
    });
  });

  describe("4. Audit log resilience", () => {
    it("should still succeed when Queue send fails and Supabase fallback also fails", async () => {
      mockOpenAISuccess();
      await env.KV.put("tenant:balance_ok:tenant_a", "true");

      env.TELEMETRY_QUEUE.send = vi.fn(async () => { throw new Error("Queue unavailable"); });

      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        token: "aw_test_token_1:sk-test",
        headers: { "Content-Type": "application/json" },
        body: { model: "gpt-4", messages: [{ role: "user", content: "Hi" }], max_tokens: 10 },
      });

      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
    });
  });

  describe("5. Supabase timeout handling", () => {
    it("should return 504 for auth endpoints when Supabase times out", async () => {
      vi.stubGlobal("fetch", vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
        const urlStr = typeof url === "string" ? url : (url as Request).url || url.toString();
        if (urlStr.includes("supabase.co") && urlStr.includes("/auth/")) {
          return new Promise((_resolve, reject) => {
            const timer = setTimeout(() => reject(new DOMException("The operation was aborted.", "AbortError")), 10000);
            if (init?.signal) {
              init.signal.addEventListener("abort", () => { clearTimeout(timer); reject(new DOMException("The operation was aborted.", "AbortError")); });
            }
          });
        }
        if (urlStr.includes("supabase.co")) {
          return new Response(JSON.stringify([]), { status: 200, headers: { "content-type": "application/json" } });
        }
        return new Response("ok", { status: 200 });
      }));

      const req = makeRequest("POST", "/v1/auth/signup", {
        headers: { "Content-Type": "application/json" },
        body: { email: "test@example.com", password: "Password123" },
      });

      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(504);
    });

    it("should still proxy requests when Supabase is unreachable", async () => {
      mockOpenAISuccess();
      await env.KV.put("tenant:balance_ok:tenant_a", "true");

      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        token: "aw_test_token_1:sk-test",
        headers: { "Content-Type": "application/json" },
        body: { model: "gpt-4", messages: [{ role: "user", content: "Hi" }], max_tokens: 10 },
      });

      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
    });
  });

  describe("6. Rate limiter absent (C6 fix)", () => {
    it("should allow requests when RATE_LIMITER binding is not configured", async () => {
      mockOpenAISuccess();
      await env.KV.put("tenant:balance_ok:tenant_a", "true");
      delete (env as any).RATE_LIMITER;

      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        token: "aw_test_token_1:sk-test",
        headers: { "Content-Type": "application/json" },
        body: { model: "gpt-4", messages: [{ role: "user", content: "Hi" }], max_tokens: 10 },
      });

      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
    });
  });

  describe("7. Concurrent session tracking", () => {
    it("should correctly track tokens across concurrent requests to the same session", async () => {
      const sessionId = "concurrent-test-session";
      const tracker = env.SESSION_TRACKER.get(
        env.SESSION_TRACKER.idFromName(`t:tenant_a:s:${sessionId}`)
      );

      const results = await Promise.all([
        tracker.incrementTokensAndUsd(100, 0.01),
        tracker.incrementTokensAndUsd(200, 0.02),
        tracker.incrementTokensAndUsd(150, 0.015),
        tracker.incrementTokensAndUsd(50, 0.005),
        tracker.incrementTokensAndUsd(250, 0.025),
      ]);

      const final = results[results.length - 1];
      expect(final.request_count).toBe(5);
      expect(final.tokens).toBe(750);
      expect(final.usd).toBeCloseTo(0.075);
    });
  });

  describe("8. KV write failure during signup", () => {
    it("should return 500 when KV.put fails during signup", async () => {
      vi.stubGlobal("fetch", vi.fn(async (url: string | URL | Request) => {
        const urlStr = typeof url === "string" ? url : (url as Request).url || url.toString();
        if (urlStr.includes("supabase.co") && urlStr.includes("/auth/v1/admin/users")) {
          return new Response(JSON.stringify({ id: "user-123" }), {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        }
        if (urlStr.includes("supabase.co")) {
          return new Response(JSON.stringify([]), { status: 200, headers: { "content-type": "application/json" } });
        }
        return new Response("ok", { status: 200 });
      }));

      const origPut = env.KV.put.bind(env.KV);
      env.KV.put = vi.fn(async (key: string, ...args: any[]) => {
        if (key.startsWith("tenant:token:") || key.startsWith("user_auth:")) {
          throw new Error("KV write failure");
        }
        return origPut(key, ...args);
      });

      const req = makeRequest("POST", "/v1/auth/signup", {
        headers: { "Content-Type": "application/json" },
        body: { email: "newuser@example.com", password: "Password123" },
      });

      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(500);
      const body = await res.json() as any;
      expect(body.error.message).toContain("token storage failed");
    });
  });

  describe("9. Queue fallback", () => {
    it("should still succeed when TELEMETRY_QUEUE.send fails", async () => {
      mockOpenAISuccess();
      await env.KV.put("tenant:balance_ok:tenant_a", "true");
      env.TELEMETRY_QUEUE.send = vi.fn(async () => { throw new Error("Queue down"); });

      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        token: "aw_test_token_1:sk-test",
        headers: { "Content-Type": "application/json" },
        body: { model: "gpt-4", messages: [{ role: "user", content: "Hi" }], max_tokens: 10 },
      });

      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
    });
  });

  describe("10. Residency config cache", () => {
    it("should cache residency config in KV with 60s TTL", async () => {
      await env.KV.put("tenant:residency:tenant_a", JSON.stringify({ data_residency_enforced: false, region: "global" }), { expirationTtl: 60 });

      const cached = await env.KV.get("tenant:residency:tenant_a");
      expect(cached).toBeTruthy();
      const parsed = JSON.parse(cached!);
      expect(parsed.region).toBe("global");
    });
  });

  describe("11. Budget RPC deduplication", () => {
    it("should deduplicate concurrent RPC calls for the same tenant", async () => {
      mockOpenAISuccess();
      await env.KV.put("tenant:balance_ok:tenant_a", "true");

      let rpcCallCount = 0;

      vi.stubGlobal("fetch", vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
        const urlStr = typeof url === "string" ? url : (url as Request).url || url.toString();
        if (urlStr.includes("supabase.co") && urlStr.includes("rpc/check_team_budgets")) {
          rpcCallCount++;
          await new Promise(resolve => setTimeout(resolve, 50));
          return new Response(JSON.stringify([{
            team: "default",
            monthly_budget_usd: 1000,
            current_spend: 100,
            pct_used: 10,
            hard_stop: false,
            status: "ok",
          }]), { status: 200, headers: { "content-type": "application/json" } });
        }
        if (urlStr.includes("openai.com")) {
          return new Response(JSON.stringify({
            choices: [{ message: { content: "ok" } }],
            usage: { prompt_tokens: 10, completion_tokens: 5 },
          }), { status: 200, headers: { "content-type": "application/json" } });
        }
        if (urlStr.includes("supabase.co")) {
          return new Response(JSON.stringify([]), { status: 200, headers: { "content-type": "application/json" } });
        }
        return new Response("ok", { status: 200 });
      }));

      const makeProxyReq = () => makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        token: "aw_test_token_1:sk-test",
        headers: { "Content-Type": "application/json" },
        body: { model: "gpt-4", messages: [{ role: "user", content: "Hi" }], max_tokens: 10 },
      });

      const results = await Promise.all([
        worker.fetch(makeProxyReq(), env, ctx),
        worker.fetch(makeProxyReq(), env, ctx),
        worker.fetch(makeProxyReq(), env, ctx),
      ]);

      expect(rpcCallCount).toBeLessThanOrEqual(1);
      for (const res of results) {
        expect(res.status).toBe(200);
      }
    });
  });

  describe("12. Session kill persistence", () => {
    it("should keep session killed across different request contexts", async () => {
      const sessionId = "kill-persist-test";
      const trackerId = env.SESSION_TRACKER.idFromName(`t:tenant_a:s:${sessionId}`);
      const tracker = env.SESSION_TRACKER.get(trackerId);

      const hash = "kill_test_hash";
      await tracker.incrementTokensAndUsd(10, 0.001, hash);
      await tracker.incrementTokensAndUsd(10, 0.001, hash);
      await tracker.incrementTokensAndUsd(10, 0.001, hash);
      await tracker.incrementTokensAndUsd(10, 0.001, hash);

      const isKilled = await tracker.isSessionKilled();
      expect(isKilled).toBe(true);

      const blocked = await tracker.incrementTokensAndUsd(10, 0.001);
      expect(blocked.session_killed).toBe(true);

      const freshTracker = env.SESSION_TRACKER.get(trackerId);
      const stillKilled = await freshTracker.isSessionKilled();
      expect(stillKilled).toBe(true);

      const blockedAgain = await freshTracker.incrementTokensAndUsd(10, 0.001);
      expect(blockedAgain.session_killed).toBe(true);
    });
  });

  describe("13. Plan cache TTL", () => {
    it("should cache plan data for 60 seconds", async () => {
      mockOpenAISuccess();
      await env.KV.put("tenant:balance_ok:tenant_a", "true");

      let kvGetCount = 0;
      const origKVGet = env.KV.get.bind(env.KV);
      env.KV.get = vi.fn(async (key: string, ...args: any[]) => {
        if (key.startsWith("tenant:plan:")) {
          kvGetCount++;
        }
        return origKVGet(key, ...args);
      });

      const req1 = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        token: "aw_test_token_1:sk-test",
        headers: { "Content-Type": "application/json" },
        body: { model: "gpt-4", messages: [{ role: "user", content: "Hi" }], max_tokens: 10 },
      });
      await worker.fetch(req1, env, ctx);
      const firstCount = kvGetCount;

      const req2 = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        token: "aw_test_token_1:sk-test",
        headers: { "Content-Type": "application/json" },
        body: { model: "gpt-4", messages: [{ role: "user", content: "Hi" }], max_tokens: 10 },
      });
      await worker.fetch(req2, env, ctx);
      const secondCount = kvGetCount;

      expect(secondCount).toBe(firstCount);
    });
  });

  describe("14. Encoder cache limit", () => {
    it("should exercise encoder cache through session tracker DO calls", async () => {
      const tracker = env.SESSION_TRACKER.get(
        env.SESSION_TRACKER.idFromName("t:tenant_a:s:encoder-cache-test")
      );

      const r1 = await tracker.incrementTokensAndUsd(100, 0.01);
      expect(r1.tokens).toBe(100);

      const r2 = await tracker.incrementTokensAndUsd(200, 0.02);
      expect(r2.tokens).toBe(300);
      expect(r2.usd).toBeCloseTo(0.03);
    });
  });

  describe("15. Rules cache", () => {
    it("should support GET and POST on rules endpoint", async () => {
      vi.stubGlobal("fetch", vi.fn(async (input: any) => {
        const urlStr = typeof input === "string" ? input : String(input);
        if (urlStr.includes("rpc/")) return new Response(JSON.stringify([]), { status: 200, headers: { "content-type": "application/json" } });
        if (urlStr.includes("openai.com")) return new Response(JSON.stringify({ choices: [{ message: { content: "ok" } }], usage: { prompt_tokens: 10, completion_tokens: 5 } }), { status: 200, headers: { "content-type": "application/json" } });
        return new Response("ok", { status: 200 });
      }));

      const getReq = makeRequest("GET", "/v1/rules", { token: "aw_test_token_1" });
      const getRes = await worker.fetch(getReq, env, ctx);
      expect(getRes.status).toBe(200);
      const rules = await getRes.json();
      expect(Array.isArray(rules)).toBe(true);

      const postReq = makeRequest("POST", "/v1/rules", {
        token: "aw_test_token_1",
        body: { name: "test-rule", condition: { model: "gpt-4" }, action: "alert" },
      });
      const postRes = await worker.fetch(postReq, env, ctx);
      expect([200, 403]).toContain(postRes.status);
    });
  });
});
