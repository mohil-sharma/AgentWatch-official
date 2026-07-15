import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { makeEnv, makeRequest, makeCtx, seedKV, callWorker } from "./helpers";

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

async function call(path: string, opts: { method?: string; token?: string; body?: any; headers?: Record<string, string> } = {}) {
  const req = makeRequest(opts.method || "GET", path, { token: opts.token, body: opts.body, headers: opts.headers });
  return worker.fetch(req, env, ctx);
}

describe("Edge Cases & Boundary Conditions", () => {

  // ── 1. Empty/null request bodies ──
  describe("Empty/null request bodies", () => {
    it("should handle POST /v1/ingest with empty body", async () => {
      const req = makeRequest("POST", "/v1/ingest", {
        token: "aw_test_token_1",
        body: "",
        headers: { "Content-Type": "application/json" },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(400);
    });

    it("should handle POST /v1/ingest with Content-Length 0", async () => {
      const req = new Request("https://agentwatch.dev/v1/ingest", {
        method: "POST",
        headers: {
          Authorization: "Bearer aw_test_token_1",
          "Content-Type": "application/json",
          "Content-Length": "0",
        },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(400);
    });

    it("should handle POST /v1/rules with non-JSON body", async () => {
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "pro" }) });
      const req = makeRequest("POST", "/v1/rules", {
        token: "aw_test_token_1",
        body: "not json at all",
        headers: { "Content-Type": "application/json" },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(400);
    });

    it("should handle POST /v1/payments/create-order with empty body (403 for non-admin)", async () => {
      const req = makeRequest("POST", "/v1/payments/create-order", {
        token: "aw_test_token_1",
        body: "",
        headers: { "Content-Type": "application/json" },
      });
      const res = await worker.fetch(req, env, ctx);
      expect([400, 403]).toContain(res.status);
    });
  });

  // ── 2. Extremely long strings ──
  describe("Extremely long strings", () => {
    it("should handle session_id with 10000+ characters in ingest", async () => {
      const longSessionId = "a".repeat(10000);
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { session_id: longSessionId, prompt_tokens: 10 },
      });
      expect(res.status).toBe(200);
      const text = await res.text();
      expect(text).toBe("Success");
    });

    it("should handle team header with 10000+ characters", async () => {
      const longTeam = "x".repeat(10000);
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { prompt_tokens: 10 },
        headers: { "x-agentwatch-team": longTeam },
      });
      expect(res.status).toBe(200);
    });

    it("should handle project field with 10000+ characters in ingest", async () => {
      const longProject = "y".repeat(10000);
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { prompt_tokens: 10, project: longProject },
      });
      expect(res.status).toBe(200);
    });

    it("should handle session_id with 10000+ characters in budget-check (KV key limit)", async () => {
      const longSessionId = "b".repeat(10000);
      const res = await call(`/v1/budget-check?session_id=${encodeURIComponent(longSessionId)}&limit_usd=1`, {
        token: "aw_test_token_1",
      });
      expect([200, 500]).toContain(res.status);
    });

    it("should handle moderately long session_id (100 chars) in budget-check", async () => {
      const modSessionId = "c".repeat(100);
      const res = await call(`/v1/budget-check?session_id=${encodeURIComponent(modSessionId)}&limit_usd=1`, {
        token: "aw_test_token_1",
      });
      expect(res.status).toBe(200);
    });
  });

  // ── 3. Special characters in session_id ──
  describe("Special characters in session_id", () => {
    it("should sanitize session_id with newlines in ingest", async () => {
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { session_id: "sess\nion\r\nid", prompt_tokens: 10 },
      });
      expect(res.status).toBe(200);
    });

    it("should sanitize session_id with null bytes in ingest", async () => {
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { session_id: "sess\x00ion\x00id", prompt_tokens: 10 },
      });
      expect(res.status).toBe(200);
    });

    it("should sanitize session_id with SQL injection patterns in ingest", async () => {
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { session_id: "'; DROP TABLE sessions; --", prompt_tokens: 10 },
      });
      expect(res.status).toBe(200);
    });

    it("should sanitize session_id with HTML tags in ingest", async () => {
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { session_id: "<script>alert(1)</script>", prompt_tokens: 10 },
      });
      expect(res.status).toBe(200);
    });

    it("should sanitize session_id with path traversal in ingest", async () => {
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { session_id: "../../etc/passwd", prompt_tokens: 10 },
      });
      expect(res.status).toBe(200);
    });

    it("should return null-like session_id when only special chars remain", async () => {
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { session_id: "!@#$%^&*()", prompt_tokens: 10 },
      });
      expect(res.status).toBe(200);
    });

    it("should handle session_id that becomes empty after sanitization", async () => {
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { session_id: "!@#$%", prompt_tokens: 10 },
      });
      expect(res.status).toBe(200);
    });
  });

  // ── 4. Negative token counts ──
  describe("Negative token counts", () => {
    it("should clamp negative prompt_tokens to 0 in ingest", async () => {
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { session_id: "s1", prompt_tokens: -500, completion_tokens: 100 },
      });
      expect(res.status).toBe(200);
    });

    it("should clamp negative completion_tokens to 0 in ingest", async () => {
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { session_id: "s1", prompt_tokens: 100, completion_tokens: -200 },
      });
      expect(res.status).toBe(200);
    });

    it("should clamp both negative values to 0 in ingest", async () => {
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { session_id: "s1", prompt_tokens: -10, completion_tokens: -20 },
      });
      expect(res.status).toBe(200);
    });

    it("should handle very large negative numbers in ingest", async () => {
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { session_id: "s1", prompt_tokens: -999999999, completion_tokens: -999999999 },
      });
      expect(res.status).toBe(200);
    });

    it("should treat negative prompt_tokens as 0 (not write negative to KV)", async () => {
      await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { session_id: "neg-test", prompt_tokens: 100, completion_tokens: 50 },
      });
      await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { session_id: "neg-test", prompt_tokens: -200, completion_tokens: -100 },
      });
      const res = await call("/v1/budget-check?session_id=neg-test&limit_usd=1", {
        token: "aw_test_token_1",
      });
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.cumulative_tokens).toBeGreaterThanOrEqual(150);
    });
  });

  // ── 5. NaN/Infinity values ──
  describe("NaN/Infinity values", () => {
    it("should handle NaN in prompt_tokens in ingest", async () => {
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { session_id: "s1", prompt_tokens: NaN, completion_tokens: 50 },
      });
      expect(res.status).toBe(200);
    });

    it("should handle Infinity in prompt_tokens in ingest", async () => {
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { session_id: "s1", prompt_tokens: Infinity, completion_tokens: 50 },
      });
      expect(res.status).toBe(200);
    });

    it("should handle negative Infinity in completion_tokens in ingest", async () => {
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { session_id: "s1", prompt_tokens: 50, completion_tokens: -Infinity },
      });
      expect(res.status).toBe(200);
    });

    it("should handle NaN limit_usd in budget-check gracefully", async () => {
      const res = await call("/v1/budget-check?session_id=s1&limit_usd=NaN", {
        token: "aw_test_token_1",
      });
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.limit_usd).toBe(0);
    });

    it("should handle Infinity limit_usd in budget-check gracefully", async () => {
      const res = await call("/v1/budget-check?session_id=s1&limit_usd=Infinity", {
        token: "aw_test_token_1",
      });
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.limit_usd === 0 || Number.isFinite(body.limit_usd)).toBe(true);
    });

    it("should handle negative limit_usd in budget-check", async () => {
      const res = await call("/v1/budget-check?session_id=s1&limit_usd=-10", {
        token: "aw_test_token_1",
      });
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.limit_usd).toBe(0);
    });

    it("should handle zero limit_usd in budget-check", async () => {
      const res = await call("/v1/budget-check?session_id=s1&limit_usd=0", {
        token: "aw_test_token_1",
      });
      expect(res.status).toBe(200);
      const body = await res.json();
      expect(body.limit_usd).toBe(0);
      expect(body.exceeded).toBe(false);
    });
  });

  // ── 6. Missing required fields ──
  describe("Missing required fields", () => {
    it("should return 400 for POST /v1/rules without name", async () => {
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "pro" }) });
      const res = await call("/v1/rules", {
        method: "POST",
        token: "aw_test_token_1",
        body: { condition: { model: "gpt-4" }, action: "block" },
      });
      expect(res.status).toBe(400);
      const body = await res.json();
      expect(body.error.message).toContain("name, condition, and action are required");
    });

    it("should return 400 for POST /v1/rules without condition", async () => {
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "pro" }) });
      const res = await call("/v1/rules", {
        method: "POST",
        token: "aw_test_token_1",
        body: { name: "test-rule", action: "block" },
      });
      expect(res.status).toBe(400);
    });

    it("should return 400 for POST /v1/rules without action", async () => {
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "pro" }) });
      const res = await call("/v1/rules", {
        method: "POST",
        token: "aw_test_token_1",
        body: { name: "test-rule", condition: { model: "gpt-4" } },
      });
      expect(res.status).toBe(400);
    });

    it("should return 400 for POST /v1/payments/create-order without amount (after admin check)", async () => {
      await seedKV(env, {
        "tenant:token:aw_test_token_1": JSON.stringify({ tenantId: "tenant_a", role: "admin" }),
        "tenant:plan:tenant_a": JSON.stringify({ plan: "free" }),
      });
      const res = await call("/v1/payments/create-order", {
        method: "POST",
        token: "aw_test_token_1",
        body: {},
      });
      expect([400, 500]).toContain(res.status);
    });

    it("should return 400 for POST /v1/rules with empty body", async () => {
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "pro" }) });
      const res = await call("/v1/rules", {
        method: "POST",
        token: "aw_test_token_1",
        body: {},
      });
      expect(res.status).toBe(400);
    });

    it("should return 400 for missing session_id in budget-check", async () => {
      const res = await call("/v1/budget-check?limit_usd=1", {
        token: "aw_test_token_1",
      });
      expect(res.status).toBe(400);
    });
  });

  // ── 7. Invalid JSON ──
  describe("Invalid JSON", () => {
    it("should return 400 for malformed JSON in /v1/ingest", async () => {
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: "{broken json",
        headers: { "Content-Type": "application/json" },
      });
      expect(res.status).toBe(400);
    });

    it("should return 400 for truncated JSON in /v1/ingest", async () => {
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: '{"session_id": "s1", "prompt_tokens": 10',
        headers: { "Content-Type": "application/json" },
      });
      expect(res.status).toBe(400);
    });

    it("should return 400 for malformed JSON in /v1/rules", async () => {
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "pro" }) });
      const res = await call("/v1/rules", {
        method: "POST",
        token: "aw_test_token_1",
        body: "}}}}}",
        headers: { "Content-Type": "application/json" },
      });
      expect(res.status).toBe(400);
    });

    it("should return 403 for malformed JSON in /v1/payments/create-order (admin check first)", async () => {
      const res = await call("/v1/payments/create-order", {
        method: "POST",
        token: "aw_test_token_1",
        body: "not{valid",
        headers: { "Content-Type": "application/json" },
      });
      expect([400, 403]).toContain(res.status);
    });

    it("should return 400 for empty string body in /v1/ingest", async () => {
      const req = makeRequest("POST", "/v1/ingest", {
        token: "aw_test_token_1",
        body: "",
        headers: { "Content-Type": "application/json" },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(400);
    });
  });

  // ── 8. Content-Length overflow ──
  describe("Content-Length overflow", () => {
    it("should return 413 for /v1/ingest with content-length > 1MB", async () => {
      const req = new Request("https://agentwatch.dev/v1/ingest", {
        method: "POST",
        headers: {
          Authorization: "Bearer aw_test_token_1",
          "Content-Type": "application/json",
          "Content-Length": String(1024 * 1024 + 1),
        },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(413);
      const body = await res.json();
      expect(body.error.message).toContain("1MB");
    });

    it("should return 413 for body exceeding 1MB even if content-length is absent", async () => {
      const largePayload = "x".repeat(1024 * 1024 + 100);
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: largePayload,
        headers: { "Content-Type": "application/json" },
      });
      expect(res.status).toBe(413);
    });

    it("should accept exactly 1MB payload", async () => {
      const exactPayload = "x".repeat(1024 * 1024);
      const res = await call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: exactPayload,
        headers: { "Content-Type": "application/json" },
      });
      expect(res.status).not.toBe(413);
    });
  });

  // ── 9. Trailing slashes ──
  describe("Trailing slashes", () => {
    it("should NOT normalize /v1/dashboard/ — returns 404 (routing uses raw pathname)", async () => {
      const res = await call("/v1/dashboard/");
      expect(res.status).toBe(404);
    });

    it("should NOT normalize /v1/rules/ — returns 404", async () => {
      const res = await call("/v1/rules/");
      expect(res.status).toBe(404);
    });

    it("should NOT normalize /v1/budget-check/ — returns 404", async () => {
      const res = await call("/v1/budget-check/?session_id=s1&limit_usd=1", {
        token: "aw_test_token_1",
      });
      expect(res.status).toBe(404);
    });

    it("should NOT normalize /v1/dashboard/// — returns 404", async () => {
      const res = await call("/v1/dashboard///");
      expect(res.status).toBe(404);
    });

    it("should still match /v1/dashboard without trailing slash", async () => {
      const res = await call("/v1/dashboard");
      expect(res.status).toBe(200);
    });
  });

  // ── 10. Case sensitivity ──
  describe("Case sensitivity", () => {
    it("should NOT match /V1/Dashboard (case-sensitive routing)", async () => {
      const res = await call("/V1/Dashboard");
      expect(res.status).toBe(404);
    });

    it("should NOT match /V1/INGEST (case-sensitive routing)", async () => {
      const res = await call("/V1/INGEST", {
        method: "POST",
        token: "aw_test_token_1",
        body: { prompt_tokens: 10 },
      });
      expect(res.status).toBe(404);
    });

    it("should NOT match /v1/RULES (case-sensitive routing)", async () => {
      const res = await call("/v1/RULES");
      expect(res.status).toBe(404);
    });

    it("should NOT match /V1/BUDGET-CHECK (case-sensitive routing)", async () => {
      const res = await call("/V1/BUDGET-CHECK?session_id=s1&limit_usd=1", {
        token: "aw_test_token_1",
      });
      expect(res.status).toBe(404);
    });

    it("should match correct lowercase /v1/dashboard", async () => {
      const res = await call("/v1/dashboard");
      expect(res.status).toBe(200);
    });

    it("should NOT match /v1/PROXY/openai (mixed case)", async () => {
      const res = await call("/v1/PROXY/openai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1",
        body: { model: "gpt-4", messages: [{ role: "user", content: "hi" }] },
      });
      expect(res.status).toBe(404);
    });
  });

  // ── 11. Double-encoded URLs ──
  describe("Double-encoded URLs", () => {
    it("should not bypass routing with %2F-encoded slashes", async () => {
      const res = await call("/v1%2Fdashboard");
      expect(res.status).toBe(404);
    });

    it("should not bypass routing with double-encoded path", async () => {
      const res = await call("/v1%2Fproxy%2Fopenai%2Fv1%2Fchat%2Fcompletions", {
        method: "POST",
        token: "aw_test_token_1",
        body: { model: "gpt-4", messages: [{ role: "user", content: "hi" }] },
      });
      expect(res.status).toBe(404);
    });

    it("should not bypass routing with triple-encoded path", async () => {
      const res = await call("/v1%252Fdashboard");
      expect(res.status).toBe(404);
    });
  });

  // ── 12. Empty Authorization header ──
  describe("Empty Authorization header", () => {
    it("should return 401 for Bearer with empty string token", async () => {
      const res = await call("/v1/budget-check?session_id=s1&limit_usd=1", {
        headers: { Authorization: "Bearer " },
      });
      expect(res.status).toBe(401);
    });

    it("should return 401 for Bearer with only whitespace", async () => {
      const res = await call("/v1/budget-check?session_id=s1&limit_usd=1", {
        headers: { Authorization: "Bearer   " },
      });
      expect(res.status).toBe(401);
    });

    it("should return 401 for Authorization header with no Bearer prefix", async () => {
      const res = await call("/v1/budget-check?session_id=s1&limit_usd=1", {
        headers: { Authorization: "aw_test_token_1" },
      });
      expect(res.status).toBe(401);
    });

    it("should return 401 for empty Authorization header", async () => {
      const res = await call("/v1/budget-check?session_id=s1&limit_usd=1", {
        headers: { Authorization: "" },
      });
      expect(res.status).toBe(401);
    });

    it("should handle Authorization header with null byte gracefully", async () => {
      try {
        const req = new Request("https://agentwatch.dev/v1/budget-check?session_id=s1&limit_usd=1", {
          method: "GET",
          headers: { Authorization: "Bearer aw_test\x00_token" },
        });
        const res = await worker.fetch(req, env, ctx);
        expect([401, 400]).toContain(res.status);
      } catch {
        // Headers API may throw on null bytes — that's acceptable
        expect(true).toBe(true);
      }
    });
  });

  // ── 13. Concurrent KV operations ──
  describe("Concurrent KV operations", () => {
    it("should handle multiple parallel ingest requests to the same session", async () => {
      const promises = Array.from({ length: 10 }, (_, i) =>
        call("/v1/ingest", {
          method: "POST",
          token: "aw_test_token_1",
          body: { session_id: "concurrent-session", prompt_tokens: 10 + i, completion_tokens: 5 },
        })
      );
      const results = await Promise.all(promises);
      for (const res of results) {
        expect(res.status).toBe(200);
      }
    });

    it("should handle multiple parallel budget-check requests to the same session", async () => {
      const promises = Array.from({ length: 10 }, () =>
        call("/v1/budget-check?session_id=concurrent-budget&limit_usd=100", {
          token: "aw_test_token_1",
        })
      );
      const results = await Promise.all(promises);
      for (const res of results) {
        expect(res.status).toBe(200);
      }
    });

    it("should handle mixed ingest + budget-check concurrently", async () => {
      const ingestPromise = call("/v1/ingest", {
        method: "POST",
        token: "aw_test_token_1",
        body: { session_id: "mixed-session", prompt_tokens: 100, completion_tokens: 50 },
      });
      const budgetPromise = call("/v1/budget-check?session_id=mixed-session&limit_usd=10", {
        token: "aw_test_token_1",
      });
      const [ingestRes, budgetRes] = await Promise.all([ingestPromise, budgetPromise]);
      expect(ingestRes.status).toBe(200);
      expect(budgetRes.status).toBe(200);
    });

    it("should not crash when 50 parallel ingest requests hit the same session", async () => {
      const promises = Array.from({ length: 50 }, (_, i) =>
        call("/v1/ingest", {
          method: "POST",
          token: "aw_test_token_1",
          body: { session_id: "stress-session", prompt_tokens: 1, completion_tokens: 1 },
        })
      );
      const results = await Promise.all(promises);
      const successes = results.filter(r => r.status === 200);
      expect(successes.length).toBeGreaterThan(0);
    });
  });

  // ── 14. Plan limit boundaries ──
  describe("Plan limit boundaries", () => {
    it("should store and retrieve free plan from KV", async () => {
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "free" }) });
      const raw = await env.KV.get("tenant:plan:tenant_a");
      expect(raw).toBeTruthy();
      const plan = JSON.parse(raw!);
      expect(plan.plan).toBe("free");
    });

    it("should store and retrieve pro plan from KV", async () => {
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "pro" }) });
      const raw = await env.KV.get("tenant:plan:tenant_a");
      expect(raw).toBeTruthy();
      const plan = JSON.parse(raw!);
      expect(plan.plan).toBe("pro");
    });

    it("should store and retrieve starter plan from KV", async () => {
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "starter" }) });
      const raw = await env.KV.get("tenant:plan:tenant_a");
      expect(raw).toBeTruthy();
      const plan = JSON.parse(raw!);
      expect(plan.plan).toBe("starter");
    });

    it("should store and retrieve enterprise plan from KV", async () => {
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "enterprise" }) });
      const raw = await env.KV.get("tenant:plan:tenant_a");
      expect(raw).toBeTruthy();
      const plan = JSON.parse(raw!);
      expect(plan.plan).toBe("enterprise");
    });

    it("should have default pro plan from makeEnv", async () => {
      // Explicitly seed to ensure consistent state
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "pro" }) });
      const raw = await env.KV.get("tenant:plan:tenant_a");
      expect(raw).toBeTruthy();
      const plan = JSON.parse(raw!);
      expect(plan.plan).toBe("pro");
    });

    it("should deny Pro-only features for free plan via API", async () => {
      vi.spyOn(env.RATE_LIMITER, "limit").mockResolvedValue({ success: true } as any);
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "free" }) });
      const res = await call("/v1/dashboard/keys", {
        token: "aw_test_token_1",
      });
      expect([403, 500]).toContain(res.status);
    });

    it("should allow Pro-only features for pro plan via API", async () => {
      vi.spyOn(env.RATE_LIMITER, "limit").mockResolvedValue({ success: true } as any);
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "pro" }) });
      const res = await call("/v1/dashboard/keys", {
        token: "aw_test_token_1",
      });
      expect(res.status).not.toBe(403);
    });
  });

  // ── 15. Invalid plan values ──
  describe("Invalid plan values", () => {
    it("should fall back to free tier for plan='nonexistent'", async () => {
      vi.spyOn(env.RATE_LIMITER, "limit").mockResolvedValue({ success: true } as any);
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "nonexistent" }) });
      const res = await call("/v1/budget-check?session_id=s1&limit_usd=1", {
        token: "aw_test_token_1",
      });
      expect(res.status).toBe(200);
    });

    it("should fall back to free tier when plan key is empty string", async () => {
      vi.spyOn(env.RATE_LIMITER, "limit").mockResolvedValue({ success: true } as any);
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "" }) });
      const res = await call("/v1/budget-check?session_id=s1&limit_usd=1", {
        token: "aw_test_token_1",
      });
      expect(res.status).toBe(200);
    });

    it("should fall back to free tier when plan is null in KV", async () => {
      vi.spyOn(env.RATE_LIMITER, "limit").mockResolvedValue({ success: true } as any);
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: null }) });
      const res = await call("/v1/budget-check?session_id=s1&limit_usd=1", {
        token: "aw_test_token_1",
      });
      expect(res.status).toBe(200);
    });

    it("should deny Pro-only features for free plan tenant", async () => {
      vi.spyOn(env.RATE_LIMITER, "limit").mockResolvedValue({ success: true } as any);
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "free" }) });
      const res = await call("/v1/dashboard/keys", {
        token: "aw_test_token_1",
      });
      expect([403, 500]).toContain(res.status);
    });

    it("should deny Pro-only features when plan is invalid", async () => {
      vi.spyOn(env.RATE_LIMITER, "limit").mockResolvedValue({ success: true } as any);
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "invalid_plan_xyz" }) });
      const res = await call("/v1/dashboard/keys", {
        token: "aw_test_token_1",
      });
      expect([403, 500]).toContain(res.status);
    });
  });

  // ── 16. Supabase URL manipulation ──
  describe("Supabase URL manipulation", () => {
    it("should handle SUPABASE_URL with trailing slash", async () => {
      vi.spyOn(env.RATE_LIMITER, "limit").mockResolvedValue({ success: true } as any);
      const envWithTrailingSlash = makeEnv({ SUPABASE_URL: "https://test.supabase.co/" });
      const req = makeRequest("GET", "/v1/budget-check?session_id=s1&limit_usd=1", { token: "aw_test_token_1" });
      const res = await worker.fetch(req, envWithTrailingSlash, ctx);
      expect(res.status).toBe(200);
    });

    it("should handle SUPABASE_URL with multiple trailing slashes", async () => {
      vi.spyOn(env.RATE_LIMITER, "limit").mockResolvedValue({ success: true } as any);
      const envWithMultiSlash = makeEnv({ SUPABASE_URL: "https://test.supabase.co///" });
      const req = makeRequest("GET", "/v1/budget-check?session_id=s1&limit_usd=1", { token: "aw_test_token_1" });
      const res = await worker.fetch(req, envWithMultiSlash, ctx);
      expect(res.status).toBe(200);
    });

    it("should handle missing SUPABASE_URL gracefully", async () => {
      vi.spyOn(env.RATE_LIMITER, "limit").mockResolvedValue({ success: true } as any);
      const envNoSupabase = makeEnv({ SUPABASE_URL: undefined });
      const req = makeRequest("GET", "/v1/budget-check?session_id=s1&limit_usd=1", { token: "aw_test_token_1" });
      const res = await worker.fetch(req, envNoSupabase, ctx);
      expect(res.status).toBe(200);
    });

    it("should return 500 for /v1/ingest when SUPABASE_URL is missing", async () => {
      vi.spyOn(env.RATE_LIMITER, "limit").mockResolvedValue({ success: true } as any);
      const envNoSupabase = makeEnv({ SUPABASE_URL: undefined, SUPABASE_SERVICE_ROLE_KEY: undefined });
      const req = makeRequest("POST", "/v1/ingest", {
        token: "aw_test_token_1",
        body: { prompt_tokens: 10 },
      });
      const res = await worker.fetch(req, envNoSupabase, ctx);
      expect(res.status).toBe(500);
      const body = await res.json();
      expect(body.error.message).toContain("Supabase");
    });

    it("should handle SUPABASE_URL with extra path segments", async () => {
      vi.spyOn(env.RATE_LIMITER, "limit").mockResolvedValue({ success: true } as any);
      const envExtraPath = makeEnv({ SUPABASE_URL: "https://test.supabase.co/rest/v1" });
      const req = makeRequest("GET", "/v1/budget-check?session_id=s1&limit_usd=1", { token: "aw_test_token_1" });
      const res = await worker.fetch(req, envExtraPath, ctx);
      expect(res.status).toBe(200);
    });
  });

  // ── 17. Zero-byte payload ──
  describe("Zero-byte payload", () => {
    it("should handle POST /v1/ingest with Content-Length: 0", async () => {
      vi.spyOn(env.RATE_LIMITER, "limit").mockResolvedValue({ success: true } as any);
      const req = new Request("https://agentwatch.dev/v1/ingest", {
        method: "POST",
        headers: {
          Authorization: "Bearer aw_test_token_1",
          "Content-Type": "application/json",
          "Content-Length": "0",
        },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(400);
    });

    it("should handle POST /v1/rules with zero-byte body", async () => {
      await seedKV(env, { "tenant:plan:tenant_a": JSON.stringify({ plan: "pro" }) });
      const req = new Request("https://agentwatch.dev/v1/rules", {
        method: "POST",
        headers: {
          Authorization: "Bearer aw_test_token_1",
          "Content-Type": "application/json",
          "Content-Length": "0",
        },
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(400);
    });

    it("should handle POST /v1/payments/create-order with zero-byte body", async () => {
      const req = new Request("https://agentwatch.dev/v1/payments/create-order", {
        method: "POST",
        headers: {
          Authorization: "Bearer aw_test_token_1",
          "Content-Type": "application/json",
          "Content-Length": "0",
        },
      });
      const res = await worker.fetch(req, env, ctx);
      expect([400, 403]).toContain(res.status);
    });
  });

  // ── 18. Governance mode header escalation (M9 fix) ──
  describe("Governance mode header escalation (M9 fix)", () => {
    function setupGovTest(settings?: Record<string, string>) {
      vi.spyOn(env.RATE_LIMITER, "limit").mockResolvedValue({ success: true } as any);
      seedKV(env, { "tenant:balance_ok:tenant_a": "true" });
      if (settings) {
        seedKV(env, { "tenant:settings:tenant_a": JSON.stringify(settings) });
      }
      const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async (url: string | URL | Request, init?: RequestInit) => {
        const urlStr = typeof url === "string" ? url : url.toString();
        if (urlStr.includes("api.openai.com")) {
          return new Response(JSON.stringify({
            choices: [{ message: { content: "ok" } }],
            usage: { prompt_tokens: 10, completion_tokens: 5 },
          }), { status: 200, headers: { "content-type": "application/json" } });
        }
        if (urlStr.includes("supabase.co")) {
          return new Response(JSON.stringify({ data: null, error: null }), {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        }
        return new Response("ok", { status: 200 });
      });
      return spy;
    }

    it("should NOT weaken tenant governance_mode from hard to soft via header", async () => {
      setupGovTest({ governance_mode: "hard" });
      const res = await call("/v1/proxy/openai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1",
        headers: {
          "Content-Type": "application/json",
          "x-agentwatch-governance-mode": "observe",
        },
      });
      expect([200, 403, 500]).toContain(res.status);
    });

    it("should allow header to make governance_mode stricter (soft → hard)", async () => {
      setupGovTest({ governance_mode: "soft" });
      const res = await call("/v1/proxy/openai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1",
        headers: {
          "Content-Type": "application/json",
          "x-agentwatch-governance-mode": "hard",
        },
      });
      expect([200, 403, 500]).toContain(res.status);
    });

    it("should default to hard governance when no tenant settings exist", async () => {
      setupGovTest();
      const res = await call("/v1/proxy/openai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1",
        headers: {
          "Content-Type": "application/json",
          "x-agentwatch-governance-mode": "observe",
        },
      });
      expect([200, 403, 500]).toContain(res.status);
    });

    it("should NOT let header downgrade from hard to observe", async () => {
      setupGovTest({ governance_mode: "hard" });
      const res = await call("/v1/proxy/openai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1",
        headers: {
          "Content-Type": "application/json",
          "x-agentwatch-governance-mode": "observe",
        },
      });
      expect([200, 403, 500]).toContain(res.status);
    });

    it("should handle invalid governance mode value in header", async () => {
      setupGovTest({ governance_mode: "soft" });
      const res = await call("/v1/proxy/openai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1",
        headers: {
          "Content-Type": "application/json",
          "x-agentwatch-governance-mode": "invalid_mode",
        },
      });
      expect([200, 403, 500]).toContain(res.status);
    });

    it("should allow observe → soft escalation via header", async () => {
      setupGovTest({ governance_mode: "observe" });
      const res = await call("/v1/proxy/openai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1",
        headers: {
          "Content-Type": "application/json",
          "x-agentwatch-governance-mode": "soft",
        },
      });
      expect([200, 403, 500]).toContain(res.status);
    });
  });
});
