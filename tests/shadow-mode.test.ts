import { describe, it, expect, beforeEach, vi } from "vitest";
import worker from "../src/index";
import { makeEnv, makeRequest, makeCtx, seedKV } from "./helpers";
import { Env } from "../src/types";

describe("Shadow Mode Enforcement", () => {
  let env: Env;

  beforeEach(() => {
    vi.resetModules();
    env = makeEnv();
    vi.spyOn(globalThis, "fetch").mockImplementation(async (url: string | URL | Request) => {
      return new Response(JSON.stringify({
        id: "chatcmpl-123",
        object: "chat.completion",
        choices: [{ message: { role: "assistant", content: "Hello!" } }],
        usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 }
      }), { status: 200, headers: { "content-type": "application/json" } });
    });
  });

  it("bypasses budget blocks and injects header when shadow_mode is enabled", async () => {
    // Enable shadow_mode
    await seedKV(env, { "tenant:settings:tenant_a": JSON.stringify({ shadow_mode: true }) });
    
    // Set balance to OK (bypasses basic 402)
    await env.KV.put("tenant:balance_ok:tenant_a", "true");

    // We simulate a session budget of $1 via header, and a massive request that would exceed it
    const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
      body: {
        model: "gpt-4",
        messages: [{ role: "user", content: "hello ".repeat(500000) }], // Massive token payload
        max_tokens: 100
      },
      token: "aw_test_token_1:sk-proj-test",
      headers: {
        "x-agentwatch-session-id": "session-123",
        "x-agentwatch-budget-usd": "0.00001", // Tiny budget to guarantee a failure
      }
    });

    const ctx = makeCtx();
    const response = await worker.fetch(req, env, ctx);

    // It should NOT be blocked by 402 because shadow_mode is true
    // It should be 200 (since the mock fetch returns 200)
    expect(response.status).toBe(200);

    // It should have the shadow blocked header
    expect(response.headers.get("x-agentwatch-shadow-blocked")).toBe("true");
  });
  
  it("blocks when shadow_mode is not enabled and budget is exceeded", async () => {
    // Default tenant settings (no shadow_mode)
    await seedKV(env, { "tenant:settings:tenant_a": JSON.stringify({ shadow_mode: false }) });
    
    // Set balance to OK (bypasses basic 402)
    await env.KV.put("tenant:balance_ok:tenant_a", "true");

    const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
      body: {
        model: "gpt-4",
        messages: [{ role: "user", content: "hello ".repeat(500000) }], // Massive token payload
        max_tokens: 100
      },
      token: "aw_test_token_1:sk-proj-test",
      headers: {
        "x-agentwatch-session-id": "session-456",
        "x-agentwatch-budget-usd": "0.00001", 
      }
    });

    const ctx = makeCtx();
    const response = await worker.fetch(req, env, ctx);

    // It SHOULD be blocked by 402
    expect(response.status).toBe(402);
    expect(response.headers.get("x-agentwatch-shadow-blocked")).toBeNull();
  });
});
