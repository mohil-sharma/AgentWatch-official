import { DurableObject } from "cloudflare:workers";
import type { Env } from "./types";

export class BudgetTracker extends DurableObject<Env> {
  /**
   * Atomic check-then-deduct for session budgets.
   * Returns whether the request is allowed and current spent amount.
   */
  async checkSessionBudget(sessionId: string, budgetUsd: number, estimatedCostUsd: number): Promise<{ allowed: boolean; spentUsd: number; budgetUsd: number }> {
    return this.ctx.blockConcurrencyWhile(async () => {
      const key = `session:${sessionId}:usd`;
      const spentUsd: number = (await this.ctx.storage.get(key)) || 0;

      if (spentUsd + estimatedCostUsd > budgetUsd) {
        return { allowed: false, spentUsd, budgetUsd };
      }

      return { allowed: true, spentUsd, budgetUsd };
    });
  }

  /**
   * Deduct cost after a successful request completes.
   */
  async deductSessionCost(sessionId: string, costUsd: number): Promise<number> {
    return this.ctx.blockConcurrencyWhile(async () => {
      const key = `session:${sessionId}:usd`;
      const current: number = (await this.ctx.storage.get(key)) || 0;
      const updated = current + costUsd;
      await this.ctx.storage.put(key, updated);
      return updated;
    });
  }

  /**
   * Set session budget (first request sets it, subsequent requests read it).
   * Returns the effective budget.
   */
  async setSessionBudget(sessionId: string, budgetUsd: number): Promise<number> {
    return this.ctx.blockConcurrencyWhile(async () => {
      const key = `session:${sessionId}:budget`;
      const existing: number | undefined = await this.ctx.storage.get(key);
      if (existing === undefined) {
        await this.ctx.storage.put(key, budgetUsd);
        return budgetUsd;
      }
      return existing;
    });
  }

  /**
   * Get current session spent amount.
   */
  async getSessionSpent(sessionId: string): Promise<number> {
    const key = `session:${sessionId}:usd`;
    return (await this.ctx.storage.get(key)) || 0;
  }

  /**
   * Atomic monthly request counter increment.
   * Returns { count, allowed } where allowed = count <= limit.
   */
  async incrementMonthlyRequests(tenantId: string, month: string, limit: number): Promise<{ count: number; allowed: boolean }> {
    return this.ctx.blockConcurrencyWhile(async () => {
      const key = `monthly:${month}:count`;
      const current: number = (await this.ctx.storage.get(key)) || 0;
      const next = current + 1;
      await this.ctx.storage.put(key, next);
      return { count: next, allowed: next <= limit };
    });
  }

  /**
   * Get current monthly request count (read-only).
   */
  async getMonthlyRequestCount(month: string): Promise<number> {
    const key = `monthly:${month}:count`;
    return (await this.ctx.storage.get(key)) || 0;
  }

  /**
   * Atomic promo redemption: check count < max, then increment.
   * Returns { success, remaining }.
   */
  async redeemPromo(promoCode: string, maxRedemptions: number): Promise<{ success: boolean; remaining: number; count: number }> {
    return this.ctx.blockConcurrencyWhile(async () => {
      const key = `promo:${promoCode}:count`;
      const current: number = (await this.ctx.storage.get(key)) || 0;

      if (current >= maxRedemptions) {
        return { success: false, remaining: 0, count: current };
      }

      const next = current + 1;
      await this.ctx.storage.put(key, next);
      return { success: true, remaining: maxRedemptions - next, count: next };
    });
  }

  /**
   * Get current promo redemption count (read-only).
   */
  async getPromoCount(promoCode: string): Promise<number> {
    const key = `promo:${promoCode}:count`;
    return (await this.ctx.storage.get(key)) || 0;
  }

  // --- State Repetition Detection ---

  /**
   * Track a state hash for a session and check if it's a repeat.
   * Uses a ring buffer of the last maxStates hashes.
   */
  async trackSessionState(
    sessionId: string,
    stateHash: string,
    maxRepeats: number
  ): Promise<{ isRepeat: boolean; repeatCount: number; previousIndex: number }> {
    return this.ctx.blockConcurrencyWhile(async () => {
      const key = `session:${sessionId}:states`;
      const states: string[] = (await this.ctx.storage.get(key)) || [];

      // Check if this hash already exists in the window
      const existingIndex = states.indexOf(stateHash);
      if (existingIndex >= 0) {
        // Count how many times this hash appears
        let repeatCount = 0;
        for (const s of states) {
          if (s === stateHash) repeatCount++;
        }
        // Add the new occurrence
        states.push(stateHash);
        // Keep only the last maxRepeats + buffer
        if (states.length > maxRepeats + 5) {
          states.splice(0, states.length - (maxRepeats + 5));
        }
        await this.ctx.storage.put(key, states);
        return { isRepeat: true, repeatCount: repeatCount + 1, previousIndex: existingIndex };
      }

      // New state — add to ring buffer
      states.push(stateHash);
      // Keep only the last maxRepeats + buffer entries
      if (states.length > maxRepeats + 5) {
        states.splice(0, states.length - (maxRepeats + 5));
      }
      await this.ctx.storage.put(key, states);
      return { isRepeat: false, repeatCount: 1, previousIndex: -1 };
    });
  }

  /**
   * Get the last N state hashes for a session (read-only).
   */
  async getSessionStates(sessionId: string): Promise<string[]> {
    const key = `session:${sessionId}:states`;
    return (await this.ctx.storage.get(key)) || [];
  }

  /**
   * Reset session states (e.g., when session is explicitly cleared).
   */
  async resetSessionStates(sessionId: string): Promise<void> {
    await this.ctx.storage.delete(`session:${sessionId}:states`);
  }

  // --- Per-Tool-Call Budget ---

  /**
   * Check if a tool call exceeds its per-call budget.
   * Keyed by session + tool name.
   */
  async checkToolBudget(sessionId: string, toolName: string, budgetUsd: number): Promise<{ allowed: boolean; spentUsd: number; count: number }> {
    return this.ctx.blockConcurrencyWhile(async () => {
      const spendKey = `tool:${sessionId}:${toolName}:usd`;
      const countKey = `tool:${sessionId}:${toolName}:count`;
      const spentUsd: number = (await this.ctx.storage.get(spendKey)) || 0;
      const count: number = (await this.ctx.storage.get(countKey)) || 0;

      if (spentUsd >= budgetUsd) {
        return { allowed: false, spentUsd, count };
      }
      return { allowed: true, spentUsd, count };
    });
  }

  /**
   * Deduct cost after a tool call completes.
   */
  async deductToolCost(sessionId: string, toolName: string, costUsd: number): Promise<{ spentUsd: number; count: number }> {
    return this.ctx.blockConcurrencyWhile(async () => {
      const spendKey = `tool:${sessionId}:${toolName}:usd`;
      const countKey = `tool:${sessionId}:${toolName}:count`;
      const currentUsd: number = (await this.ctx.storage.get(spendKey)) || 0;
      const currentCount: number = (await this.ctx.storage.get(countKey)) || 0;
      const updatedUsd = currentUsd + costUsd;
      const updatedCount = currentCount + 1;
      await this.ctx.storage.put(spendKey, updatedUsd);
      await this.ctx.storage.put(countKey, updatedCount);
      return { spentUsd: updatedUsd, count: updatedCount };
    });
  }

  // --- Per-Workflow Budget ---

  /**
   * Check if a workflow run exceeds its budget.
   * Keyed by session + workflow ID.
   */
  async checkWorkflowBudget(sessionId: string, workflowId: string, budgetUsd: number): Promise<{ allowed: boolean; spentUsd: number }> {
    return this.ctx.blockConcurrencyWhile(async () => {
      const key = `workflow:${sessionId}:${workflowId}:usd`;
      const spentUsd: number = (await this.ctx.storage.get(key)) || 0;

      if (spentUsd >= budgetUsd) {
        return { allowed: false, spentUsd };
      }
      return { allowed: true, spentUsd };
    });
  }

  /**
   * Deduct cost after a workflow step completes.
   */
  async deductWorkflowCost(sessionId: string, workflowId: string, costUsd: number): Promise<number> {
    return this.ctx.blockConcurrencyWhile(async () => {
      const key = `workflow:${sessionId}:${workflowId}:usd`;
      const current: number = (await this.ctx.storage.get(key)) || 0;
      const updated = current + costUsd;
      await this.ctx.storage.put(key, updated);
      return updated;
    });
  }
}
