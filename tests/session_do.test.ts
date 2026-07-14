/**
 * SessionTracker Durable Object tests.
 *
 * Tests atomic token/USD increment, runaway detection, and reset.
 */

import { describe, it, expect, beforeEach } from "vitest";
import { env } from "cloudflare:test";

describe("SessionTracker Durable Object", () => {
  function getSessionTracker(sessionId: string) {
    const id = env.SESSION_TRACKER.idFromName(sessionId);
    return env.SESSION_TRACKER.get(id);
  }

  describe("incrementTokensAndUsd", () => {
    it("should return initial counts on first call", async () => {
      const tracker = getSessionTracker("session_1");
      const result = await tracker.incrementTokensAndUsd(100, 0.05);
      expect(result.tokens).toBe(100);
      expect(result.usd).toBeCloseTo(0.05);
      expect(result.request_count).toBe(1);
      expect(result.runaway_detected).toBe(false);
    });

    it("should accumulate tokens and USD across calls", async () => {
      const tracker = getSessionTracker("session_2");
      await tracker.incrementTokensAndUsd(100, 0.05);
      await tracker.incrementTokensAndUsd(200, 0.10);
      const result = await tracker.incrementTokensAndUsd(50, 0.025);
      expect(result.tokens).toBe(350);
      expect(result.usd).toBeCloseTo(0.175);
      expect(result.request_count).toBe(3);
    });

    it("should auto-kill session after runaway detection", async () => {
      const tracker = getSessionTracker("session_autokill_test");
      // Trigger runaway via exact-match repetition trap (4 identical prompts: 1st sets hash, next 3 match)
      const hash = "test_prompt_hash";
      await tracker.incrementTokensAndUsd(10, 0.001, hash); // Sets lastPromptHash
      await tracker.incrementTokensAndUsd(10, 0.001, hash); // identicalPromptCount = 1
      await tracker.incrementTokensAndUsd(10, 0.001, hash); // identicalPromptCount = 2
      const result = await tracker.incrementTokensAndUsd(10, 0.001, hash); // identicalPromptCount = 3 → runaway!
      
      expect(result.runaway_detected).toBe(true);
      
      // Verify isSessionKilled returns true
      const isKilled = await tracker.isSessionKilled();
      expect(isKilled).toBe(true);
      
      // Next request should be blocked by auto-kill
      const blocked = await tracker.incrementTokensAndUsd(10, 0.001);
      expect(blocked.session_killed).toBe(true);
      expect(blocked.runaway_detected).toBe(false);
    });

    it("should allow clearKill to unblock session", async () => {
      const tracker = getSessionTracker("session_clearkill_test");
      // Trigger runaway (4 identical prompts)
      const hash = "test_prompt_hash_2";
      await tracker.incrementTokensAndUsd(10, 0.001, hash);
      await tracker.incrementTokensAndUsd(10, 0.001, hash);
      await tracker.incrementTokensAndUsd(10, 0.001, hash);
      await tracker.incrementTokensAndUsd(10, 0.001, hash);
      
      // Verify killed
      const blocked = await tracker.incrementTokensAndUsd(10, 0.001);
      expect(blocked.session_killed).toBe(true);
      
      // Clear the kill
      await tracker.clearKill();
      
      // Should now be unblocked
      const unblocked = await tracker.incrementTokensAndUsd(10, 0.001);
      expect(unblocked.session_killed).toBe(false);
      expect(unblocked.tokens).toBe(50);
    });

    it("should reset kill flag on resetTokens", async () => {
      const tracker = getSessionTracker("session_resetkill_test");
      // Trigger runaway (4 identical prompts)
      const hash = "test_prompt_hash_3";
      await tracker.incrementTokensAndUsd(10, 0.001, hash);
      await tracker.incrementTokensAndUsd(10, 0.001, hash);
      await tracker.incrementTokensAndUsd(10, 0.001, hash);
      await tracker.incrementTokensAndUsd(10, 0.001, hash);
      
      // Verify killed
      const blocked = await tracker.incrementTokensAndUsd(10, 0.001);
      expect(blocked.session_killed).toBe(true);
      
      // Reset tokens (should also clear kill flag)
      await tracker.resetTokens();
      
      // Should be unblocked
      const unblocked = await tracker.incrementTokensAndUsd(10, 0.001);
      expect(unblocked.session_killed).toBe(false);
      expect(unblocked.tokens).toBe(10);
    });

    it("should throw on negative tokens", async () => {
      const tracker = getSessionTracker("session_4");
      try {
        await tracker.incrementTokensAndUsd(-1, 0.05);
        expect.fail("Should have thrown");
      } catch (e: any) {
        expect(e.message).toContain("Invalid token/usd values");
      }
    });

    it("should throw on negative USD", async () => {
      const tracker = getSessionTracker("session_5");
      try {
        await tracker.incrementTokensAndUsd(100, -0.05);
        expect.fail("Should have thrown");
      } catch (e: any) {
        expect(e.message).toContain("Invalid token/usd values");
      }
    });

    it("should handle zero values", async () => {
      const tracker = getSessionTracker("session_6");
      const result = await tracker.incrementTokensAndUsd(0, 0);
      expect(result.tokens).toBe(0);
      expect(result.usd).toBe(0);
      expect(result.request_count).toBe(1);
    });
  });

  describe("incrementTokens", () => {
    it("should increment token count", async () => {
      const tracker = getSessionTracker("session_7");
      const count = await tracker.incrementTokens(50);
      expect(count).toBe(50);
    });

    it("should accumulate across calls", async () => {
      const tracker = getSessionTracker("session_8");
      await tracker.incrementTokens(50);
      await tracker.incrementTokens(30);
      const count = await tracker.incrementTokens(20);
      expect(count).toBe(100);
    });

    it("should throw on negative amount", async () => {
      const tracker = getSessionTracker("session_9");
      try {
        await tracker.incrementTokens(-10);
        expect.fail("Should have thrown");
      } catch (e: any) {
        expect(e.message).toContain("Invalid amount");
      }
    });
  });

  describe("resetTokens", () => {
    it("should clear all session state", async () => {
      const tracker = getSessionTracker("session_10");
      await tracker.incrementTokensAndUsd(500, 0.50);
      await tracker.resetTokens();
      // After reset, next increment starts from 0
      const result = await tracker.incrementTokensAndUsd(10, 0.01);
      expect(result.tokens).toBe(10);
      expect(result.usd).toBeCloseTo(0.01);
      expect(result.request_count).toBe(1);
    });
  });

  describe("Concurrency", () => {
    it("should handle concurrent increments atomically", async () => {
      const tracker = getSessionTracker("session_11");
      // Fire 100 concurrent increments
      const promises = Array.from({ length: 100 }, () =>
        tracker.incrementTokensAndUsd(1, 0.001)
      );
      const results = await Promise.all(promises);
      // With auto-kill: first 5 requests trigger velocity trap, then session is killed
      // Remaining requests see session_killed=true and are blocked
      const firstResult = results[0];
      expect(firstResult.tokens).toBe(1);
      expect(firstResult.session_killed).toBe(false);
      
      // After kill, subsequent requests should be blocked
      const lastResult = results[results.length - 1];
      expect(lastResult.session_killed).toBe(true);
    });
  });
});
