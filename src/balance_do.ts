import { DurableObject } from "cloudflare:workers";
import type { Env } from "./types";

export class TenantBalance extends DurableObject<Env> {
  async addCredits(amountUsd: number, tenantId: string): Promise<number> {
    return this.ctx.blockConcurrencyWhile(async () => {
      let current: number = (await this.ctx.storage.get("balance_usd")) || 0;
      current += amountUsd;
      await this.ctx.storage.put("balance_usd", current);
      
      // M1 FIX: Best-effort KV sync with retry
      if (current > 0) {
        try {
          await this.env.KV.put(`tenant:balance_ok:${tenantId}`, "true", { expirationTtl: 300 });
        } catch (err) {
          console.error("Balance KV sync failed (retrying)", err);
          try {
            await this.env.KV.put(`tenant:balance_ok:${tenantId}`, "true", { expirationTtl: 300 });
          } catch (retryErr) {
            console.error("Balance KV sync failed permanently", retryErr);
          }
        }
      }
      return current;
    });
  }

  async deductCost(costUsd: number, tenantId: string): Promise<number> {
    return this.ctx.blockConcurrencyWhile(async () => {
      let current: number = (await this.ctx.storage.get("balance_usd")) || 0;

      if (current < costUsd) {
        try {
          await this.env.KV.put(`tenant:balance_ok:${tenantId}`, "false", { expirationTtl: 300 });
        } catch (err) {
          console.error("Balance KV sync failed (retrying)", err);
          try {
            await this.env.KV.put(`tenant:balance_ok:${tenantId}`, "false", { expirationTtl: 300 });
          } catch (retryErr) {
            console.error("Balance KV sync failed permanently", retryErr);
          }
        }
        return current;
      }

      current -= costUsd;
      
      await this.ctx.storage.put("balance_usd", current);

      if (current <= 0) {
        try {
          await this.env.KV.put(`tenant:balance_ok:${tenantId}`, "false", { expirationTtl: 300 });
        } catch (err) {
          console.error("Balance KV sync failed (retrying)", err);
          try {
            await this.env.KV.put(`tenant:balance_ok:${tenantId}`, "false", { expirationTtl: 300 });
          } catch (retryErr) {
            console.error("Balance KV sync failed permanently", retryErr);
          }
        }
      }
      return current;
    });
  }

  async getBalance(): Promise<number> {
    return (await this.ctx.storage.get("balance_usd")) || 0;
  }
}
