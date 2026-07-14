import { describe, it, expect, beforeEach, vi } from "vitest";
import { makeEnv, makeRequest, makeCtx, seedKV } from "./helpers";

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

describe("Agent Behavior Replay API", () => {
  describe("GET /v1/replay/session", () => {
    it("should require session_id parameter", async () => {
      const req = makeRequest("GET", "/v1/replay/session", { token: "aw_test_token_1" });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(400);
      const body = await res.json() as any;
      expect(body.error.message).toContain("session_id");
    });

    it("should return replay data for valid session", async () => {
      const req = makeRequest("GET", "/v1/replay/session?session_id=test-session-123", {
        token: "aw_test_token_1",
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      const body = await res.json() as any;
      expect(body.session_id).toBe("test-session-123");
      expect(body.requests).toBeDefined();
      expect(body.total_cost_usd).toBeDefined();
      expect(body.total_requests).toBeDefined();
    });

    it("should require authentication", async () => {
      const req = makeRequest("GET", "/v1/replay/session?session_id=test");
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(401);
    });
  });

  describe("GET /v1/replay/agent", () => {
    it("should require agent_id parameter", async () => {
      const req = makeRequest("GET", "/v1/replay/agent", { token: "aw_test_token_1" });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(400);
      const body = await res.json() as any;
      expect(body.error.message).toContain("agent_id");
    });

    it("should return agent data with default 7 days", async () => {
      const req = makeRequest("GET", "/v1/replay/agent?agent_id=test-agent", {
        token: "aw_test_token_1",
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      const body = await res.json() as any;
      expect(body.agent_id).toBe("test-agent");
      expect(body.total_requests).toBeDefined();
    });

    it("should accept custom days parameter", async () => {
      const req = makeRequest("GET", "/v1/replay/agent?agent_id=test-agent&days=30", {
        token: "aw_test_token_1",
      });
      const res = await worker.fetch(req, env, ctx);
      // Should return 200 (Supabase not configured in test, returns default)
      expect(res.status).toBe(200);
    });
  });

  describe("GET /v1/replay/cross-provider", () => {
    it("should require agent_id parameter", async () => {
      const req = makeRequest("GET", "/v1/replay/cross-provider", { token: "aw_test_token_1" });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(400);
    });

    it("should return cross-provider data", async () => {
      const req = makeRequest("GET", "/v1/replay/cross-provider?agent_id=test-agent", {
        token: "aw_test_token_1",
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      const body = await res.json() as any;
      expect(body.providers).toBeDefined();
    });
  });

  describe("POST /v1/replay/what-if", () => {
    it("should require session_id and budget_usd", async () => {
      const req = makeRequest("POST", "/v1/replay/what-if", {
        token: "aw_test_token_1",
        body: {},
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(400);
    });

    it("should accept valid what-if request", async () => {
      const req = makeRequest("POST", "/v1/replay/what-if", {
        token: "aw_test_token_1",
        body: { session_id: "test-session", budget_usd: 2.00 },
      });
      const res = await worker.fetch(req, env, ctx);
      // Should return 200 (Supabase not configured in test, returns default)
      expect(res.status).toBe(200);
    });
  });

  describe("GET /v1/replay/fingerprint", () => {
    it("should require agent_id parameter", async () => {
      const req = makeRequest("GET", "/v1/replay/fingerprint", { token: "aw_test_token_1" });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(400);
    });

    it("should return fingerprint data", async () => {
      const req = makeRequest("GET", "/v1/replay/fingerprint?agent_id=test-agent", {
        token: "aw_test_token_1",
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      const body = await res.json() as any;
      expect(body.agent_id).toBe("test-agent");
      expect(body.total_sessions).toBeDefined();
    });
  });
});
