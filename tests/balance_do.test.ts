/**
 * TenantBalance Durable Object tests.
 *
 * Tests credit add/deduct, balance tracking, and KV sync behavior.
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import { env } from "cloudflare:test";

describe("TenantBalance Durable Object", () => {
  function getTenantBalance(tenantId: string) {
    const id = env.TENANT_BALANCE.idFromName(tenantId);
    return env.TENANT_BALANCE.get(id);
  }

  describe("addCredits", () => {
    it("should add credits to balance", async () => {
      const balance = getTenantBalance("tenant_1");
      const result = await balance.addCredits(1.00, "tenant_1");
      expect(result).toBe(1.00);
    });

    it("should accumulate credits across calls", async () => {
      const balance = getTenantBalance("tenant_2");
      await balance.addCredits(0.50, "tenant_2");
      await balance.addCredits(0.30, "tenant_2");
      const result = await balance.addCredits(0.20, "tenant_2");
      expect(result).toBeCloseTo(1.00);
    });

    it("should sync to KV when balance > 0", async () => {
      const balance = getTenantBalance("tenant_3");
      await balance.addCredits(1.00, "tenant_3");
      // KV should have "true" for tenant:balance_ok
      const kvValue = await env.KV.get("tenant:balance_ok:tenant_3");
      expect(kvValue).toBe("true");
    });

    it("should handle zero credits", async () => {
      const balance = getTenantBalance("tenant_4");
      const result = await balance.addCredits(0, "tenant_4");
      expect(result).toBe(0);
    });
  });

  describe("deductCost", () => {
    it("should deduct from balance", async () => {
      const balance = getTenantBalance("tenant_5");
      await balance.addCredits(1.00, "tenant_5");
      const result = await balance.deductCost(0.30, "tenant_5");
      expect(result).toBeCloseTo(0.70);
    });

    it("should not deduct when insufficient balance", async () => {
      const balance = getTenantBalance("tenant_6");
      await balance.addCredits(0.50, "tenant_6");
      const result = await balance.deductCost(1.00, "tenant_6");
      // Balance should remain unchanged
      expect(result).toBeCloseTo(0.50);
    });

    it("should sync KV to false when balance insufficient", async () => {
      const balance = getTenantBalance("tenant_7");
      await balance.addCredits(0.50, "tenant_7");
      await balance.deductCost(1.00, "tenant_7");
      const kvValue = await env.KV.get("tenant:balance_ok:tenant_7");
      expect(kvValue).toBe("false");
    });

    it("should sync KV to false when balance reaches zero", async () => {
      const balance = getTenantBalance("tenant_8");
      await balance.addCredits(0.50, "tenant_8");
      await balance.deductCost(0.50, "tenant_8");
      const kvValue = await env.KV.get("tenant:balance_ok:tenant_8");
      expect(kvValue).toBe("false");
    });

    it("should sync KV to false when balance goes below zero after deduction", async () => {
      const balance = getTenantBalance("tenant_9");
      await balance.addCredits(0.50, "tenant_9");
      await balance.deductCost(0.60, "tenant_9");
      const kvValue = await env.KV.get("tenant:balance_ok:tenant_9");
      expect(kvValue).toBe("false");
    });

    it("should handle zero cost deduction", async () => {
      const balance = getTenantBalance("tenant_10");
      await balance.addCredits(1.00, "tenant_10");
      const result = await balance.deductCost(0, "tenant_10");
      expect(result).toBeCloseTo(1.00);
    });
  });

  describe("getBalance", () => {
    it("should return zero for new tenant", async () => {
      const balance = getTenantBalance("tenant_11");
      const result = await balance.getBalance();
      expect(result).toBe(0);
    });

    it("should return current balance after operations", async () => {
      const balance = getTenantBalance("tenant_12");
      await balance.addCredits(5.00, "tenant_12");
      await balance.deductCost(2.00, "tenant_12");
      const result = await balance.getBalance();
      expect(result).toBeCloseTo(3.00);
    });
  });

  describe("Atomicity", () => {
    it("should handle concurrent deductions atomically", async () => {
      const balance = getTenantBalance("tenant_13");
      await balance.addCredits(10.00, "tenant_13");
      // Fire 10 concurrent deductions of $1 each
      const promises = Array.from({ length: 10 }, () =>
        balance.deductCost(1.00, "tenant_13")
      );
      await Promise.all(promises);
      const final = await balance.getBalance();
      expect(final).toBeCloseTo(0.00);
    });
  });
});
