import { DurableObject } from "cloudflare:workers";

export class SessionTracker extends DurableObject {
  /**
   * Atomically increments the token count for this session and returns the new total.
   * Uses blockConcurrencyWhile to ensure the read-modify-write is atomic —
   * no two concurrent calls can interleave and lose an increment.
   */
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
      await this.ctx.storage.delete("tokens");
    });
  }
}
