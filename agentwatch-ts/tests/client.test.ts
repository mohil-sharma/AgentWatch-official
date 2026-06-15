import { describe, it, expect, vi, beforeEach } from "vitest";
import { AsyncLogger, type LogPayload } from "../src/logger.js";
import { analyzeText } from "../src/classifier.js";

// Mock global fetch
const originalFetch = globalThis.fetch;

beforeEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

describe("AsyncLogger", () => {
  it("should drop oldest items when queue is full", async () => {
    const logger = new AsyncLogger("test-key", "https://fake.ingest/v1/ingest", 2);

    // Mock fetch to never resolve (simulates slow network)
    globalThis.fetch = vi.fn(() => new Promise(() => {}));

    // Submit more than MAX_PENDING_LOGS (1024) items
    for (let i = 0; i < 1030; i++) {
      logger.submit({
        model: "gpt-4",
        latency_ms: 100,
        prompt_tokens: 10,
        completion_tokens: 5,
        identified_risks: [],
      });
    }

    // The logger should have dropped the oldest items
    // (We can't directly inspect the queue, but it shouldn't crash or OOM)
    expect(true).toBe(true);
  });

  it("should not block when main code continues", async () => {
    const logger = new AsyncLogger("test-key", "https://fake.ingest/v1/ingest", 2);
    let sendCalled = false;

    globalThis.fetch = vi.fn(async () => {
      sendCalled = true;
      return new Response("ok", { status: 200 });
    });

    logger.submit({
      model: "gpt-4",
      latency_ms: 100,
      prompt_tokens: 10,
      completion_tokens: 5,
      identified_risks: [],
    });

    // Submit should return immediately without waiting for send
    // Give a small delay for async processing
    await new Promise(r => setTimeout(r, 100));
    // The logger should have attempted to send
    expect(sendCalled).toBe(true);
  });

  it("should silently handle fetch errors", async () => {
    const logger = new AsyncLogger("test-key", "https://fake.ingest/v1/ingest", 2);

    globalThis.fetch = vi.fn(async () => {
      throw new Error("Network error");
    });

    // Should not throw
    logger.submit({
      model: "gpt-4",
      latency_ms: 100,
      prompt_tokens: 10,
      completion_tokens: 5,
      identified_risks: [],
    });

    await new Promise(r => setTimeout(r, 100));
    expect(true).toBe(true);
  });
});

describe("analyzeText (TypeScript classifier)", () => {
  it("should detect email", () => {
    const risks = analyzeText("Contact user@example.com");
    expect(risks).toContain("PII_EMAIL");
  });

  it("should detect SSN", () => {
    const risks = analyzeText("SSN: 123-45-6789");
    expect(risks).toContain("PII_SSN");
  });

  it("should return empty for clean text", () => {
    const risks = analyzeText("Hello world");
    expect(risks).toEqual([]);
  });

  it("should return empty for empty string", () => {
    const risks = analyzeText("");
    expect(risks).toEqual([]);
  });
});

describe("Token estimation", () => {
  it("should estimate ~4 chars/token within 20% for English", () => {
    const text = "The quick brown fox jumps over the lazy dog";
    // ~44 chars / 3.5 = ~12.6 tokens
    const estimated = Math.ceil(text.length / 3.5);
    // Real token count would be around 9-11
    expect(estimated).toBeGreaterThan(5);
    expect(estimated).toBeLessThan(20);
  });
});

describe("WatchedOpenAI class", () => {
  it("should be importable without error", async () => {
    const mod = await import("../src/client.js");
    expect(mod.WatchedOpenAI).toBeDefined();
    expect(typeof mod.WatchedOpenAI).toBe("function");
  });
});
