export interface LogPayload {
  model: string;
  latency_ms: number;
  prompt_tokens: number;
  completion_tokens: number;
  identified_risks: string[];
  project?: string;
  team?: string;
  session_id?: string;
  iteration_index?: number;
}

export interface WatchedOpenAIOptions {
  apiKey?: string;
  project?: string;
  team?: string;
  sessionId?: string;
  sessionBudgetUsd?: number;
  monthlyBudgetUsd?: number;
  enforcementMode?: boolean;
  enforcementFailOpen?: boolean;
  ingestUrl?: string;
  timeoutSeconds?: number;
}

const MAX_PENDING_LOGS = 1024;

export class AsyncLogger {
  private apiKey: string;
  private ingestUrl: string;
  private timeout: number;
  private queue: LogPayload[] = [];
  private started = false;
  private processing = false;

  constructor(apiKey: string, ingestUrl: string, timeout: number) {
    this.apiKey = apiKey;
    this.ingestUrl = ingestUrl;
    this.timeout = timeout;
  }

  submit(payload: LogPayload): void {
    if (this.queue.length >= MAX_PENDING_LOGS) {
      this.queue.shift();
    }
    this.queue.push(payload);
    this.ensureProcessing();
  }

  private ensureProcessing(): void {
    if (this.processing) return;
    this.processing = true;
    this.processQueue().finally(() => { this.processing = false; });
  }

  private async processQueue(): Promise<void> {
    while (this.queue.length > 0) {
      const payload = this.queue.shift()!;
      await this.send(payload).catch(() => {});
    }
  }

  private async send(payload: LogPayload): Promise<void> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout * 1000);

    try {
      await fetch(this.ingestUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } catch {
      // Silent fail — telemetry is non-blocking
    } finally {
      clearTimeout(timeoutId);
    }
  }
}