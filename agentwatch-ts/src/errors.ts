export class AgentBudgetExceeded extends Error {
  readonly sessionId: string;
  readonly spent: number;
  readonly limit: number;

  constructor(sessionId: string, spent: number, limit: number) {
    super(`Agent budget exceeded for session '${sessionId}': spent $${spent.toFixed(4)}, limit $${limit.toFixed(4)}`);
    this.name = "AgentBudgetExceeded";
    this.sessionId = sessionId;
    this.spent = spent;
    this.limit = limit;
  }
}

export class AgentBudgetCheckUnavailable extends Error {
  readonly sessionId: string;
  readonly reason: string;

  constructor(sessionId: string, reason: string) {
    super(`AgentWatch budget check unavailable for session '${sessionId}': ${reason}`);
    this.name = "AgentBudgetCheckUnavailable";
    this.sessionId = sessionId;
    this.reason = reason;
  }
}