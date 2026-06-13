import type { Env } from "./types";

export async function handleScheduled(
  event: ScheduledController,
  env: Env,
  ctx: ExecutionContext
): Promise<void> {
  // Weekly compliance reports are available with AgentWatch Cloud.
  // Learn more: https://agentwatch.dev
}
