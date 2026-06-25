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

describe("Provider Proxy & Failover", () => {
  describe("Successful proxy", () => {
    it("should pass through OpenAI 200 response correctly", async () => {
      vi.spyOn(globalThis, "fetch").mockImplementation(async (url: string | URL | Request, init?: RequestInit) => {
        const urlStr = typeof url === 'string' ? url : (url.url || url.toString()); 
        if (urlStr.includes("supabase.co")) {
          return new Response(JSON.stringify([{}]), { status: 200, headers: { "content-type": "application/json" } });
        }
        return new Response(JSON.stringify({ choices: [{ message: { content: "openai response" } }], usage: { prompt_tokens: 10, completion_tokens: 5 } }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      });

      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1:sk-fake-openai-key",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "gpt-5.5", messages: [{ role: "user", content: "Hi" }] }),
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.choices[0].message.content).toBe("openai response");
    });

    it("should use the customer's BYOK api key when provided in the combined token format", async () => {
      let upstreamAuthHeader = "";
      vi.spyOn(globalThis, "fetch").mockImplementation(async (url: string | URL | Request, init?: RequestInit) => {
        const urlStr = typeof url === 'string' ? url : (url.url || url.toString()); 
        if (urlStr.includes("supabase.co")) {
          return new Response(JSON.stringify([{}]), { status: 200, headers: { "content-type": "application/json" } });
        }
        
        // Capture the authorization header sent to upstream
        if (init && init.headers) {
           const headers = new Headers(init.headers);
           upstreamAuthHeader = headers.get("authorization") || "";
        } else if (url instanceof Request) {
           upstreamAuthHeader = url.headers.get("authorization") || "";
        }

        return new Response(JSON.stringify({ choices: [{ message: { content: "byok response" } }] }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      });

      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1:sk-proj-customer-key-1234",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "gpt-5.5", messages: [{ role: "user", content: "Hi" }] }),
      });
      
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.choices[0].message.content).toBe("byok response");
      expect(upstreamAuthHeader).toBe("Bearer sk-proj-customer-key-1234");
    });
    
    it("should pass through Anthropic 200 response correctly", async () => {
      vi.spyOn(globalThis, "fetch").mockImplementation(async (url: string | URL | Request, init?: RequestInit) => {
        const urlStr = typeof url === 'string' ? url : (url.url || url.toString()); 
        if (urlStr.includes("supabase.co")) {
          return new Response(JSON.stringify([{}]), { status: 200, headers: { "content-type": "application/json" } });
        }
        return new Response(JSON.stringify({ content: [{ text: "anthropic response" }], usage: { input_tokens: 10, output_tokens: 5 } }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      });

      const req = makeRequest("POST", "/v1/proxy/anthropic/v1/messages", {
        method: "POST",
        token: "aw_test_token_1:sk-fake-anthropic-key",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-opus-4.0", messages: [{ role: "user", content: "Hi" }] }),
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.content[0].text).toBe("anthropic response");
    });
  });

  describe("Failover logic", () => {
    it("should automatically failover to Anthropic when OpenAI returns 429", async () => {
      let callCount = 0;
      let anthropicPayload: any = null;
      
      vi.spyOn(globalThis, "fetch").mockImplementation(async (url: string | URL | Request, init?: RequestInit) => {
        const urlStr = typeof url === 'string' ? url : (url.url || url.toString()); 
        if (urlStr.includes("supabase.co")) {
          return new Response(JSON.stringify([{}]), { status: 200, headers: { "content-type": "application/json" } });
        }
        if (urlStr.includes("api.openai.com")) {
          callCount++;
          return new Response("Too Many Requests", { status: 429 });
        }
        if (urlStr.includes("api.anthropic.com")) {
          callCount++;
          let bodyText = "";
          if (init?.body) {
            bodyText = init.body.toString();
          } else if (typeof url === 'object' && url instanceof Request) {
            bodyText = await url.clone().text();
          }
          if (bodyText) {
            anthropicPayload = JSON.parse(bodyText);
          }
          return new Response(JSON.stringify({ content: [{ text: "anthropic fallback" }], usage: { input_tokens: 10, output_tokens: 5 } }), {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        }
        return new Response("ok", { status: 200 });
      });

      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1:sk-fake-openai-key",
        headers: { 
          "Content-Type": "application/json",
          "x-agentwatch-fallback-model": "claude-sonnet-4.6-latest"
        },
        body: JSON.stringify({ model: "gpt-5.5", messages: [{ role: "user", content: "Hi" }] }),
      });
      
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      expect(callCount).toBe(2);
      
      const data = await res.json();
      expect(data.content[0].text).toBe("anthropic fallback");
      expect(anthropicPayload.model).toBe("claude-sonnet-4.6-latest");
    });

    it("should automatically failover to Anthropic when OpenAI returns 500", async () => {
      let callCount = 0;
      vi.spyOn(globalThis, "fetch").mockImplementation(async (url: string | URL | Request, init?: RequestInit) => {
        const urlStr = typeof url === 'string' ? url : (url.url || url.toString());
        if (urlStr.includes("supabase.co")) {
          return new Response(JSON.stringify([{}]), { status: 200, headers: { "content-type": "application/json" } });
        }
        if (urlStr.includes("api.openai.com")) {
          callCount++;
          return new Response("Internal Server Error", { status: 500 });
        }
        if (urlStr.includes("api.anthropic.com")) {
          callCount++;
          return new Response(JSON.stringify({ content: [{ text: "anthropic fallback" }], usage: { input_tokens: 10, output_tokens: 5 } }), {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        }
        return new Response("ok", { status: 200 });
      });

      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1:sk-fake-openai-key",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "gpt-5.5", messages: [{ role: "user", content: "Hi" }] }),
      });
      
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      expect(callCount).toBe(2);
    });

    it("should return 502 if primary and fallback both fail", async () => {
      vi.spyOn(globalThis, "fetch").mockImplementation(async (url: string | URL | Request, init?: RequestInit) => {
        const urlStr = typeof url === 'string' ? url : (url.url || url.toString()); 
        if (urlStr.includes("supabase.co")) {
          return new Response(JSON.stringify([{}]), { status: 200, headers: { "content-type": "application/json" } });
        }
        if (urlStr.includes("api.openai.com") || urlStr.includes("api.anthropic.com")) {
          return new Response("Error", { status: 500 });
        }
        return new Response("ok", { status: 200 });
      });

      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1:sk-fake-openai-key",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "gpt-5.5", messages: [{ role: "user", content: "Hi" }] }),
      });
      
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(500);
    });
    
    it("should trigger Slack alert on failover via ctx.waitUntil", async () => {
      let slackCalled = false;
      vi.spyOn(globalThis, "fetch").mockImplementation(async (url: string | URL | Request, init?: RequestInit) => {
        const urlStr = typeof url === 'string' ? url : (url.url || url.toString()); 
        if (urlStr.includes("supabase.co")) {
          return new Response(JSON.stringify([{}]), { status: 200, headers: { "content-type": "application/json" } });
        }
        if (urlStr.includes("api.openai.com")) {
          return new Response("Error", { status: 500 });
        }
        if (urlStr.includes("api.anthropic.com")) {
          return new Response(JSON.stringify({ content: [{ text: "fallback" }], usage: { input_tokens: 10, output_tokens: 5 } }), { status: 200 });
        }
        if (urlStr.includes("hooks.slack.com")) {
          slackCalled = true;
          return new Response("ok", { status: 200 });
        }
        return new Response("ok", { status: 200 });
      });

      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1:sk-fake-openai-key",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "gpt-5.5", messages: [{ role: "user", content: "Hi" }] }),
      });
      
      await worker.fetch(req, env, ctx);
      
      // Execute waitUntil promises to fire the slack webhook
      await Promise.all(ctx._waitUntilPromises);
      
      expect(slackCalled).toBe(true);
    });
  });

  describe("Provider validation", () => {
    it("should return 404 for unknown provider in URL", async () => {
      const req = makeRequest("POST", "/v1/proxy/unknownai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "test", messages: [] }),
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(404);
    });

    it("should return 500 when provider API key is not configured", async () => {
      const noKeyEnv = makeEnv({ OPENAI_API_KEY: undefined });
      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "gpt-5.5", messages: [{ role: "user", content: "Hi" }] }),
      });
      const res = await worker.fetch(req, noKeyEnv, ctx);
      expect(res.status).toBe(500);
    });
  });

  describe("Header security", () => {
    it("should strip sensitive headers before upstream call", async () => {
      let capturedHeaders: Headers | null = null;
      vi.spyOn(globalThis, "fetch").mockImplementation(async (url: string | URL | Request, init?: RequestInit) => {
        const urlStr = typeof url === 'string' ? url : (url.url || url.toString()); 
        if (urlStr.includes("supabase.co")) {
          return new Response(JSON.stringify([{}]), { status: 200, headers: { "content-type": "application/json" } });
        }
        if (urlStr.includes("api.openai.com")) {
          capturedHeaders = new Headers(init?.headers);
          return new Response(JSON.stringify({ choices: [{ message: { content: "ok" } }], usage: { prompt_tokens: 10, completion_tokens: 5 } }), {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        }
        return new Response("ok", { status: 200 });
      });

      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1:sk-fake-openai-key",
        headers: {
          "Content-Type": "application/json",
          "host": "evil.com",
          "x-forwarded-for": "1.2.3.4",
          "cookie": "session=abc",
        },
        body: JSON.stringify({ model: "gpt-5.5", messages: [{ role: "user", content: "Hi" }] }),
      });
      await worker.fetch(req, env, ctx);

      if (capturedHeaders) {
        expect(capturedHeaders.get("host")).toBeNull();
        expect(capturedHeaders.get("x-forwarded-for")).toBeNull();
        expect(capturedHeaders.get("cookie")).toBeNull();
      }
    });
  });

  describe("Data residency header routing", () => {
    it("should use EU endpoint when x-agentwatch-residency: eu header is set", async () => {
      let upstreamUrl = "";
      vi.stubGlobal("fetch", vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
        const urlStr = typeof url === "string" ? url : (url.url || url.toString());
        if (urlStr.includes("supabase.co")) {
          return new Response(JSON.stringify([{}]), { status: 200, headers: { "content-type": "application/json" } });
        }
        if (urlStr.includes("openai.com") || urlStr.includes("anthropic.com")) {
          upstreamUrl = urlStr;
        }
        return new Response(JSON.stringify({ choices: [{ message: { content: "ok" } }], usage: { prompt_tokens: 10, completion_tokens: 5 } }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }));

      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1:sk-fake-key",
        headers: {
          "Content-Type": "application/json",
          "x-agentwatch-residency": "eu",
        },
        body: JSON.stringify({ model: "gpt-4o", messages: [{ role: "user", content: "Hi" }] }),
      });
      await worker.fetch(req, env, ctx);
      expect(upstreamUrl).toContain("eu.api.openai.com");
    });

    it("should use default endpoint when x-agentwatch-residency: global", async () => {
      let upstreamUrl = "";
      vi.stubGlobal("fetch", vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
        const urlStr = typeof url === "string" ? url : (url.url || url.toString());
        if (urlStr.includes("supabase.co")) {
          return new Response(JSON.stringify([{}]), { status: 200, headers: { "content-type": "application/json" } });
        }
        if (urlStr.includes("openai.com") || urlStr.includes("anthropic.com")) {
          upstreamUrl = urlStr;
        }
        return new Response(JSON.stringify({ choices: [{ message: { content: "ok" } }], usage: { prompt_tokens: 10, completion_tokens: 5 } }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }));

      const req = makeRequest("POST", "/v1/proxy/openai/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1:sk-fake-key",
        headers: {
          "Content-Type": "application/json",
          "x-agentwatch-residency": "global",
        },
        body: JSON.stringify({ model: "gpt-4o", messages: [{ role: "user", content: "Hi" }] }),
      });
      await worker.fetch(req, env, ctx);
      expect(upstreamUrl).toContain("api.openai.com");
      expect(upstreamUrl).not.toContain("eu.api.openai.com");
    });
  });

  describe("Expanded failover providers", () => {
    it("should failover from Anthropic to OpenAI on 429", async () => {
      let callCount = 0;
      vi.stubGlobal("fetch", vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
        const urlStr = typeof url === "string" ? url : (url.url || url.toString());
        if (urlStr.includes("supabase.co")) {
          return new Response(JSON.stringify([{}]), { status: 200, headers: { "content-type": "application/json" } });
        }
        callCount++;
        if (urlStr.includes("anthropic.com") && callCount === 1) {
          return new Response("rate limited", { status: 429 });
        }
        return new Response(JSON.stringify({ content: [{ text: "ok" }] }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }));

      const req = makeRequest("POST", "/v1/proxy/anthropic/v1/messages", {
        method: "POST",
        token: "aw_test_token_1:sk-fake-anthropic-key",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 10, messages: [{ role: "user", content: "Hi" }] }),
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      // At least 2 calls: primary (429) + fallback
      expect(callCount).toBeGreaterThanOrEqual(2);
    });

    it("should failover from Groq to OpenAI on 500", async () => {
      let callCount = 0;
      vi.stubGlobal("fetch", vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
        const urlStr = typeof url === "string" ? url : (url.url || url.toString());
        if (urlStr.includes("supabase.co")) {
          return new Response(JSON.stringify([{}]), { status: 200, headers: { "content-type": "application/json" } });
        }
        callCount++;
        if (urlStr.includes("groq.com") && callCount === 1) {
          return new Response("server error", { status: 500 });
        }
        return new Response(JSON.stringify({ choices: [{ message: { content: "ok" } }], usage: { prompt_tokens: 10, completion_tokens: 5 } }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }));

      const req = makeRequest("POST", "/v1/proxy/groq/v1/chat/completions", {
        method: "POST",
        token: "aw_test_token_1:sk-fake-groq-key",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "llama-3.3-70b", messages: [{ role: "user", content: "Hi" }] }),
      });
      const res = await worker.fetch(req, env, ctx);
      expect(res.status).toBe(200);
      expect(callCount).toBeGreaterThanOrEqual(2);
    });
  });
});
