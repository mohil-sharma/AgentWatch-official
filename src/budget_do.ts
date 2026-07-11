import { DurableObject } from "cloudflare:workers";
import type { Env } from "./types";

const SESSION_RESERVATION_TTL_MS = 30 * 60 * 1000;

interface SessionReservation {
  amountUsd: number;
  expiresAt: number;
}

interface SessionBudgetState {
  spentUsd: number;
  reservedUsd: number;
  reservations: Record<string, SessionReservation>;
}

interface SessionBudgetResult {
  allowed: boolean;
  spentUsd: number;
  reservedUsd: number;
  budgetUsd: number;
}

export class BudgetTracker extends DurableObject<Env> {
  private sessionBudgetStateKey(sessionId: string): string {
    return `session:${sessionId}:budget-state`;
  }

  private async getSessionBudgetState(sessionId: string): Promise<SessionBudgetState> {
    const stored = await this.ctx.storage.get<SessionBudgetState>(this.sessionBudgetStateKey(sessionId));
    if (stored) {
      return {
        spentUsd: stored.spentUsd || 0,
        reservedUsd: stored.reservedUsd || 0,
        reservations: stored.reservations || {},
      };
    }

    const legacySpent = (await this.ctx.storage.get<number>(`session:${sessionId}:usd`)) || 0;
    return { spentUsd: legacySpent, reservedUsd: 0, reservations: {} };
  }

  private clearExpiredReservations(state: SessionBudgetState, now = Date.now()): boolean {
    let changed = false;
    for (const [reservationId, reservation] of Object.entries(state.reservations)) {
      if (reservation.expiresAt <= now) {
        state.reservedUsd -= reservation.amountUsd;
        delete state.reservations[reservationId];
        changed = true;
      }
    }
    if (state.reservedUsd < 0) state.reservedUsd = 0;
    return changed;
  }

  private async saveSessionBudgetState(sessionId: string, state: SessionBudgetState): Promise<void> {
    await this.ctx.storage.put({
      [this.sessionBudgetStateKey(sessionId)]: state,
      [`session:${sessionId}:usd`]: state.spentUsd,
    });
  }

  /**
   * Read the session budget status without reserving spend.
   * New proxy traffic should use reserveSessionCost before calling upstream.
   * Returns whether the request is allowed and current spent amount.
   */
  async checkSessionBudget(sessionId: string, budgetUsd: number, estimatedCostUsd: number): Promise<SessionBudgetResult> {
    return this.ctx.blockConcurrencyWhile(async () => {
      const state = await this.getSessionBudgetState(sessionId);
      const clearedExpiredReservations = this.clearExpiredReservations(state);
      if (clearedExpiredReservations) await this.saveSessionBudgetState(sessionId, state);

      if (state.spentUsd + state.reservedUsd + estimatedCostUsd > budgetUsd) {
        return { allowed: false, spentUsd: state.spentUsd, reservedUsd: state.reservedUsd, budgetUsd };
      }

      return { allowed: true, spentUsd: state.spentUsd, reservedUsd: state.reservedUsd, budgetUsd };
    });
  }

  /**
   * Atomically reserve the worst-case cost of a request before it reaches a provider.
   * Reservations prevent concurrent requests from spending the same session budget.
   */
  async reserveSessionCost(
    sessionId: string,
    budgetUsd: number,
    reservationId: string,
    reservationUsd: number,
  ): Promise<SessionBudgetResult & { reservationUsd: number }> {
    if (!Number.isFinite(reservationUsd) || reservationUsd < 0) {
      throw new Error("reservationUsd must be a non-negative finite number");
    }
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(reservationId)) {
      throw new Error("reservationId is invalid");
    }

    return this.ctx.blockConcurrencyWhile(async () => {
      const state = await this.getSessionBudgetState(sessionId);
      this.clearExpiredReservations(state);
      const existing = state.reservations[reservationId];
      if (existing) {
        return {
          allowed: true,
          spentUsd: state.spentUsd,
          reservedUsd: state.reservedUsd,
          budgetUsd,
          reservationUsd: existing.amountUsd,
        };
      }

      if (state.spentUsd + state.reservedUsd + reservationUsd > budgetUsd) {
        await this.saveSessionBudgetState(sessionId, state);
        return {
          allowed: false,
          spentUsd: state.spentUsd,
          reservedUsd: state.reservedUsd,
          budgetUsd,
          reservationUsd,
        };
      }

      state.reservations[reservationId] = {
        amountUsd: reservationUsd,
        expiresAt: Date.now() + SESSION_RESERVATION_TTL_MS,
      };
      state.reservedUsd += reservationUsd;
      await this.saveSessionBudgetState(sessionId, state);
      return {
        allowed: true,
        spentUsd: state.spentUsd,
        reservedUsd: state.reservedUsd,
        budgetUsd,
        reservationUsd,
      };
    });
  }

  /**
   * Settle a reservation when a provider response has been observed.
   * The unused part of the worst-case reservation is released automatically.
   */
  async reconcileSessionReservation(
    sessionId: string,
    reservationId: string,
    actualCostUsd: number,
  ): Promise<{ settled: boolean; spentUsd: number; reservedUsd: number }> {
    if (!Number.isFinite(actualCostUsd) || actualCostUsd < 0) {
      throw new Error("actualCostUsd must be a non-negative finite number");
    }

    return this.ctx.blockConcurrencyWhile(async () => {
      const state = await this.getSessionBudgetState(sessionId);
      this.clearExpiredReservations(state);
      const reservation = state.reservations[reservationId];
      if (!reservation) {
        await this.saveSessionBudgetState(sessionId, state);
        return { settled: false, spentUsd: state.spentUsd, reservedUsd: state.reservedUsd };
      }

      delete state.reservations[reservationId];
      state.reservedUsd = Math.max(0, state.reservedUsd - reservation.amountUsd);
      state.spentUsd += actualCostUsd;
      await this.saveSessionBudgetState(sessionId, state);
      return { settled: true, spentUsd: state.spentUsd, reservedUsd: state.reservedUsd };
    });
  }

  /** Release a reservation when no billable provider response was received. */
  async releaseSessionReservation(
    sessionId: string,
    reservationId: string,
  ): Promise<{ released: boolean; spentUsd: number; reservedUsd: number }> {
    return this.ctx.blockConcurrencyWhile(async () => {
      const state = await this.getSessionBudgetState(sessionId);
      this.clearExpiredReservations(state);
      const reservation = state.reservations[reservationId];
      if (!reservation) {
        await this.saveSessionBudgetState(sessionId, state);
        return { released: false, spentUsd: state.spentUsd, reservedUsd: state.reservedUsd };
      }

      delete state.reservations[reservationId];
      state.reservedUsd = Math.max(0, state.reservedUsd - reservation.amountUsd);
      await this.saveSessionBudgetState(sessionId, state);
      return { released: true, spentUsd: state.spentUsd, reservedUsd: state.reservedUsd };
    });
  }

  /**
   * Deduct cost after a successful request completes.
   */
  async deductSessionCost(sessionId: string, costUsd: number): Promise<number> {
    return this.ctx.blockConcurrencyWhile(async () => {
      const state = await this.getSessionBudgetState(sessionId);
      this.clearExpiredReservations(state);
      state.spentUsd += costUsd;
      await this.saveSessionBudgetState(sessionId, state);
      return state.spentUsd;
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
    const state = await this.getSessionBudgetState(sessionId);
    return state.spentUsd;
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

  // --- Per-Agent Monthly Budget (P0-3: atomic reserve/reconcile) ---

  private agentBudgetKey(tenantId: string, team: string, agent: string, month: string): string {
    return `agent:${tenantId}:${team}:${agent}:${month}:state`;
  }

  async reserveAgentCost(
    tenantId: string,
    team: string,
    agent: string,
    month: string,
    budgetUsd: number,
    reservationId: string,
    reservationUsd: number,
  ): Promise<{ allowed: boolean; spentUsd: number; reservedUsd: number; budgetUsd: number }> {
    if (!Number.isFinite(reservationUsd) || reservationUsd < 0) {
      throw new Error("reservationUsd must be a non-negative finite number");
    }

    return this.ctx.blockConcurrencyWhile(async () => {
      const key = this.agentBudgetKey(tenantId, team, agent, month);
      const stored = await this.ctx.storage.get<{ spentUsd: number; reservedUsd: number; reservations: Record<string, { amountUsd: number; expiresAt: number }> }>(key);
      const state = stored || { spentUsd: 0, reservedUsd: 0, reservations: {} };

      const now = Date.now();
      for (const [id, r] of Object.entries(state.reservations)) {
        if (r.expiresAt <= now) {
          state.reservedUsd -= r.amountUsd;
          delete state.reservations[id];
        }
      }
      if (state.reservedUsd < 0) state.reservedUsd = 0;

      const existing = state.reservations[reservationId];
      if (existing) {
        await this.ctx.storage.put(key, state);
        return { allowed: true, spentUsd: state.spentUsd, reservedUsd: state.reservedUsd, budgetUsd };
      }

      if (state.spentUsd + state.reservedUsd + reservationUsd > budgetUsd) {
        await this.ctx.storage.put(key, state);
        return { allowed: false, spentUsd: state.spentUsd, reservedUsd: state.reservedUsd, budgetUsd };
      }

      state.reservations[reservationId] = {
        amountUsd: reservationUsd,
        expiresAt: now + 30 * 60 * 1000,
      };
      state.reservedUsd += reservationUsd;
      await this.ctx.storage.put(key, state);
      return { allowed: true, spentUsd: state.spentUsd, reservedUsd: state.reservedUsd, budgetUsd };
    });
  }

  async reconcileAgentReservation(
    tenantId: string, team: string, agent: string, month: string,
    reservationId: string, actualCostUsd: number,
  ): Promise<void> {
    if (!Number.isFinite(actualCostUsd) || actualCostUsd < 0) {
      throw new Error("actualCostUsd must be a non-negative finite number");
    }

    return this.ctx.blockConcurrencyWhile(async () => {
      const key = this.agentBudgetKey(tenantId, team, agent, month);
      const stored = await this.ctx.storage.get<{ spentUsd: number; reservedUsd: number; reservations: Record<string, { amountUsd: number; expiresAt: number }> }>(key);
      const state = stored || { spentUsd: 0, reservedUsd: 0, reservations: {} };

      const reservation = state.reservations[reservationId];
      if (reservation) {
        delete state.reservations[reservationId];
        state.reservedUsd = Math.max(0, state.reservedUsd - reservation.amountUsd);
      }
      state.spentUsd += actualCostUsd;
      await this.ctx.storage.put(key, state);
    });
  }

  async releaseAgentReservation(
    tenantId: string, team: string, agent: string, month: string,
    reservationId: string,
  ): Promise<void> {
    return this.ctx.blockConcurrencyWhile(async () => {
      const key = this.agentBudgetKey(tenantId, team, agent, month);
      const stored = await this.ctx.storage.get<{ spentUsd: number; reservedUsd: number; reservations: Record<string, { amountUsd: number; expiresAt: number }> }>(key);
      const state = stored || { spentUsd: 0, reservedUsd: 0, reservations: {} };

      const reservation = state.reservations[reservationId];
      if (reservation) {
        delete state.reservations[reservationId];
        state.reservedUsd = Math.max(0, state.reservedUsd - reservation.amountUsd);
      }
      await this.ctx.storage.put(key, state);
    });
  }
}
