import { DurableObject } from "cloudflare:workers";

export class SessionTracker extends DurableObject {
  /**
   * Atomically increments the token count for this session and returns the new total.
   * Uses blockConcurrencyWhile to ensure the read-modify-write is atomic —
   * no two concurrent calls can interleave and lose an increment.
   */
  async incrementTokensAndUsd(tokens: number, usd: number): Promise<{ tokens: number, usd: number }> {
    return this.ctx.blockConcurrencyWhile(async () => {
      let currentTokens: number = (await this.ctx.storage.get("tokens")) || 0;
      let currentUsd: number = (await this.ctx.storage.get("usd")) || 0;
      currentTokens += tokens;
      currentUsd += usd;
      
      // Batch writes
      await this.ctx.storage.put({
        "tokens": currentTokens,
        "usd": currentUsd
      });
      
      return { tokens: currentTokens, usd: currentUsd };
    });
  }

  async incrementTokens(amount: number): Promise<number> {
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
      await this.ctx.storage.delete(["tokens", "usd"]);
    });
  }
}
