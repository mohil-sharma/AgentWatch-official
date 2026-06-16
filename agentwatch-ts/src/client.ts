import OpenAI from "openai";
import type { ChatCompletion, ChatCompletionChunk } from "openai/resources/chat/completions";
import { AsyncLogger, type LogPayload, type WatchedOpenAIOptions } from "./logger.js";
import { analyzeText, type RiskTag } from "./classifier.js";
import { AgentBudgetExceeded, AgentBudgetCheckUnavailable } from "./errors.js";
import { INGEST_URL } from "./index.js";

function estimateTokens(text: string): number {
  if (!text) return 0;
  return Math.ceil(text.length / 3.5);
}

export class WatchedOpenAI extends OpenAI {
  private logger: AsyncLogger;
  private _awProject: string | null;
  private _awTeam: string | null;
  private _awSessionId: string;
  private _awSessionBudgetUsd: number | null;
  private _awMonthlyBudgetUsd: number | null;
  private _awEnforcementMode: boolean;
  private _awEnforcementFailOpen: boolean;
  private iterationIndex = 0;
  private iterationMutex: Promise<void> = Promise.resolve();

  constructor(options: WatchedOpenAIOptions & ConstructorParameters<typeof OpenAI>[0] = {} as WatchedOpenAIOptions & ConstructorParameters<typeof OpenAI>[0]) {
    const { apiKey, project, team, sessionId, sessionBudgetUsd, monthlyBudgetUsd,
      enforcementMode, enforcementFailOpen, ingestUrl, timeoutSeconds, ...openaiOpts } = options;

    if (sessionId) {
      openaiOpts.defaultHeaders = {
        ...openaiOpts.defaultHeaders,
        "x-agentwatch-session-id": sessionId,
      };
    }

    super(openaiOpts);

    this.logger = new AsyncLogger(
      apiKey || "",
      ingestUrl || INGEST_URL,
      timeoutSeconds ?? 2,
    );
    this._awProject = project ?? null;
    this._awTeam = team ?? null;
    this._awSessionId = sessionId || crypto.randomUUID();
    this._awSessionBudgetUsd = sessionBudgetUsd ?? null;
    this._awMonthlyBudgetUsd = monthlyBudgetUsd ?? null;
    this._awEnforcementMode = enforcementMode ?? false;
    this._awEnforcementFailOpen = enforcementFailOpen ?? true;

    const origCreate = this.chat.completions.create.bind(this.chat.completions);
    this.chat.completions.create = this.watchedCreate(origCreate) as typeof this.chat.completions.create;
  }

  private async nextIteration(): Promise<number> {
    await this.iterationMutex;
    let resolve!: () => void;
    this.iterationMutex = new Promise<void>((r) => { resolve = r; });
    this.iterationIndex++;
    resolve();
    return this.iterationIndex;
  }

  private async checkBudget(): Promise<void> {
    if (!this._awEnforcementMode || !this._awSessionId || this._awSessionBudgetUsd === null) return;

    const baseUrl = this.logger["ingestUrl"].replace(/\/v1\/ingest$/, "");
    const budgetUrl = `${baseUrl}/v1/budget-check?session_id=${encodeURIComponent(this._awSessionId)}&limit_usd=${this._awSessionBudgetUsd}`;

    try {
      const resp = await fetch(budgetUrl, {
        headers: { Authorization: `Bearer ${this.logger["apiKey"]}` },
        signal: AbortSignal.timeout(this.logger["timeout"] * 1000),
      });
      resp.ok || (() => { throw new Error(`HTTP ${resp.status}`); })();
      const status = await resp.json() as { exceeded: boolean; spent_usd: number; limit_usd: number };
      if (status.exceeded) {
        throw new AgentBudgetExceeded(this._awSessionId, status.spent_usd, status.limit_usd);
      }
    } catch (e) {
      if (e instanceof AgentBudgetExceeded) throw e;
      if (!this._awEnforcementFailOpen) {
        throw new AgentBudgetCheckUnavailable(this._awSessionId, String(e));
      }
    }
  }

  private buildPayload(model: string, latencyMs: number, promptTokens: number, completionTokens: number, risks: string[]): LogPayload {
    const payload: LogPayload = {
      model,
      latency_ms: latencyMs,
      prompt_tokens: promptTokens,
      completion_tokens: completionTokens,
      identified_risks: risks,
    };
    if (this._awProject) payload.project = this._awProject;
    if (this._awTeam) payload.team = this._awTeam;
    if (this._awSessionId) {
      payload.session_id = this._awSessionId;
      payload.iteration_index = this.iterationIndex;
    }
    return payload;
  }

  private extractMessagesText(messages: unknown): string {
    if (!Array.isArray(messages)) return "";
    const chunks: string[] = [];
    for (const msg of messages) {
      if (!msg || typeof msg !== "object") continue;
      const m = msg as Record<string, unknown>;
      if (typeof m.role === "string") chunks.push(m.role);
      if (typeof m.content === "string") chunks.push(m.content);
      if (Array.isArray(m.content)) {
        for (const part of m.content) {
          if (part && typeof part === "object") {
            const p = part as Record<string, unknown>;
            for (const key of ["text", "input", "content"]) {
              if (typeof p[key] === "string") chunks.push(p[key] as string);
            }
          }
        }
      }
    }
    return chunks.join("\n");
  }

  private extractCompletionText(response: ChatCompletion): string {
    const chunks: string[] = [];
    for (const choice of response.choices) {
      const content = choice.message?.content;
      if (typeof content === "string") chunks.push(content);
    }
    return chunks.join("\n");
  }

  private watchedCreate(origCreate: typeof this.chat.completions.create) {
    return async (...args: Parameters<typeof origCreate>): Promise<any> => {
      const params = args[0] as Record<string, unknown>;
      const isStream = params?.stream === false ? false : !!params?.stream;

      if (!isStream || this._awEnforcementMode) await this.checkBudget();

      const model = params?.model || "unknown";
      const promptText = this.extractMessagesText(params?.messages);
      const promptRisks = new Set(analyzeText(promptText));

      const t0 = Date.now();
      let response: any;
      try {
        response = await origCreate(...args);
      } catch (error) {
        if (this._awEnforcementFailOpen && error instanceof Error) {
          // Log the failure but don't crash — fail-open behavior
          this.logger.submit(this.buildPayload(model, Date.now() - t0, 0, 0, ["PROXY_FAILURE"]));
        }
        throw error;
      }
      const latency = Date.now() - t0;

      if (isStream) {
        return this.wrapStream(response, model, latency, promptRisks, promptText);
      }

      await this.nextIteration();
      const completionText = this.extractCompletionText(response as ChatCompletion);
      const completionRisks = new Set(analyzeText(completionText));
      const combinedRisks: string[] = Array.from(new Set([...promptRisks, ...completionRisks]));

      const usage = (response as ChatCompletion).usage;
      const promptTokens = usage?.prompt_tokens ?? 0;
      const completionTokens = usage?.completion_tokens ?? 0;

      this.logger.submit(this.buildPayload(model, latency, promptTokens, completionTokens, combinedRisks));
      return response;
    };
  }

  private wrapStream(stream: any, model: string, startLatency: number, promptRisks: Set<string>, promptText: string): any {
    const self = this;
    const collectedText: string[] = [];
    let promptTokensEst = 0;
    let completionTokensEst = 0;

    return (async function* () {
      const t0 = Date.now();
      try {
        for await (const chunk of stream) {
          const delta = chunk.choices?.[0]?.delta;
          if (delta?.content) collectedText.push(delta.content);
          if (chunk.usage) {
            promptTokensEst = chunk.usage.prompt_tokens ?? 0;
            completionTokensEst = chunk.usage.completion_tokens ?? 0;
          }
          yield chunk;
        }
      } finally {
        const latency = Date.now() - t0 + startLatency;
        await self.nextIteration();
        const completionText = collectedText.join("");
        const completionRisks = new Set(analyzeText(completionText));
        const combinedRisks: string[] = Array.from(new Set([...promptRisks, ...completionRisks]));
        if (!promptTokensEst) promptTokensEst = estimateTokens(promptText);
        if (!completionTokensEst) completionTokensEst = estimateTokens(completionText);
        self.logger.submit(self.buildPayload(model, latency, promptTokensEst, completionTokensEst, combinedRisks));
      }
    })();
  }
}

export function watch(client: OpenAI, options: WatchedOpenAIOptions): OpenAI {
  const watched = new WatchedOpenAI({ ...options, apiKey: options.apiKey || "" });
  return watched;
}