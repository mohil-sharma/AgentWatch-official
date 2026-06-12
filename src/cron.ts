// Replace the entire contents of src/cron.ts with this stub:

export async function handleScheduled(
  event: ScheduledEvent,
  env: Env,
  ctx: ExecutionContext
): Promise<void> {
  // Weekly compliance reports are available with AgentWatch Cloud.
  // Learn more: https://agentwatch.dev
  console.log("Scheduled event received. Cloud reporting not available in self-hosted mode.");
}
