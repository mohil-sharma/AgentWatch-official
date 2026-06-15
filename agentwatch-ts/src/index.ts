export { WatchedOpenAI, watch } from "./client.js";
export { analyzeText } from "./classifier.js";
export { AgentBudgetExceeded, AgentBudgetCheckUnavailable } from "./errors.js";
export const INGEST_URL = "https://agent-watch.dev/v1/ingest";
export const VERSION = "1.0.1";