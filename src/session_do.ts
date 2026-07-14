import { DurableObject } from "cloudflare:workers";

export class SessionTracker extends DurableObject {
  /**
   * Atomically increments the token count for this session and returns the new total.
   * Uses blockConcurrencyWhile to ensure the read-modify-write is atomic —
   * no two concurrent calls can interleave and lose an increment.
   */
  async incrementTokensAndUsd(tokens: number, usd: number, promptHash: string | null = null): Promise<{ tokens: number, usd: number, runaway_detected: boolean, runaway_reason: string, request_count: number, session_killed: boolean }> {
    // Validate inputs — reject negative values
    if (tokens < 0 || usd < 0) {
      throw new Error("Invalid token/usd values: must be non-negative");
    }

    return this.ctx.blockConcurrencyWhile(async () => {
      let currentTokens: number = (await this.ctx.storage.get("tokens")) || 0;
      let currentUsd: number = (await this.ctx.storage.get("usd")) || 0;
      let requestCount: number = (await this.ctx.storage.get("requestCount")) || 0;
      
      let lastRequestTimestamp: number = (await this.ctx.storage.get("lastRequestTimestamp")) || 0;
      let velocityViolationCount: number = (await this.ctx.storage.get("velocityViolationCount")) || 0;
      
      let lastPromptHash: string | null = (await this.ctx.storage.get("lastPromptHash")) || null;
      let identicalPromptCount: number = (await this.ctx.storage.get("identicalPromptCount")) || 0;
      
      // Auto-kill: if session was already killed, block immediately
      const sessionKilled: boolean = (await this.ctx.storage.get("session_killed")) || false;
      if (sessionKilled) {
        return { tokens: currentTokens, usd: currentUsd, runaway_detected: false, runaway_reason: "", request_count: requestCount, session_killed: true };
      }

      const now = Date.now();
      
      currentTokens += tokens;
      currentUsd += usd;
      requestCount += 1;

      let runaway_detected = false;
      let runaway_reason = "";

      // 1. Iteration Limit (Circuit Breaker)
      if (requestCount > 50) {
        runaway_detected = true;
        runaway_reason = "Agent exceeded 50 requests in a single session (Circuit Breaker).";
      }

      // 2. Velocity Trap (Micro-rate limiting)
      else if (lastRequestTimestamp > 0 && (now - lastRequestTimestamp) < 1000) {
        velocityViolationCount += 1;
        if (velocityViolationCount >= 5) {
          runaway_detected = true;
          runaway_reason = "Velocity Trap: Agent made 5 rapid requests (under 1000ms apart). Loop detected.";
        }
      } else {
        // Decrease violations gradually if they slow down
        velocityViolationCount = Math.max(0, velocityViolationCount - 1);
      }

      // 3. Exact-Match Prompt Hashing
      if (promptHash && promptHash === lastPromptHash) {
        identicalPromptCount += 1;
        if (identicalPromptCount >= 3 && !runaway_detected) {
          runaway_detected = true;
          runaway_reason = "Repetition Trap: Agent submitted the exact same prompt 3 times in a row.";
        }
      } else {
        identicalPromptCount = 0;
      }
      
      // Auto-kill: mark session as killed when runaway is detected
      if (runaway_detected) {
        await this.ctx.storage.put("session_killed", true);
      }
      
      // Batch writes
      await this.ctx.storage.put({
        "tokens": currentTokens,
        "usd": currentUsd,
        "requestCount": requestCount,
        "lastRequestTimestamp": now,
        "velocityViolationCount": velocityViolationCount,
        "lastPromptHash": promptHash || "",
        "identicalPromptCount": identicalPromptCount
      });
      
      return { tokens: currentTokens, usd: currentUsd, runaway_detected, runaway_reason, request_count: requestCount, session_killed: false };
    });
  }

  async incrementTokens(amount: number): Promise<number> {
    if (amount < 0) {
      throw new Error("Invalid amount: must be non-negative");
    }

    return this.ctx.blockConcurrencyWhile(async () => {
      let current: number = (await this.ctx.storage.get("tokens")) || 0;
      current += amount;
      await this.ctx.storage.put("tokens", current);
      return current;
    });
  }

  /**
   * Resets the token count for this session to zero.
   */
  async resetTokens(): Promise<void> {
    await this.ctx.blockConcurrencyWhile(async () => {
      await this.ctx.storage.delete(["tokens", "usd", "requestCount", "lastRequestTimestamp", "velocityViolationCount", "lastPromptHash", "identicalPromptCount", "session_killed"]);
    });
  }

  /**
   * Check if this session has been auto-killed.
   */
  async isSessionKilled(): Promise<boolean> {
    return (await this.ctx.storage.get("session_killed")) || false;
  }

  /**
   * Clear the kill flag (admin action to unkill a session).
   */
  async clearKill(): Promise<void> {
    await this.ctx.storage.delete("session_killed");
  }
}
