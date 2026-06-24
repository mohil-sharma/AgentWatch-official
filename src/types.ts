export type Provider = "openai" | "anthropic" | "groq" | "xai" | "gemini" | "azure" | "bedrock" | "xiaomi";

export interface Env {
  SESSION_TRACKER: DurableObjectNamespace<import("./session_do").SessionTracker>;
  TENANT_BALANCE: DurableObjectNamespace<import("./balance_do").TenantBalance>;
  RATE_LIMITER: any; // Cloudflare Native RateLimiter binding type
  KV: KVNamespace;
  ASSETS: { fetch(url: URL | string, init?: RequestInit): Promise<Response> };
  OPENAI_API_KEY?: string;
  OPENAI_BASE_URL?: string;
  ANTHROPIC_API_KEY?: string;
  ANTHROPIC_BASE_URL?: string;
  ANTHROPIC_VERSION?: string;
  GROQ_API_KEY?: string;
  XAI_API_KEY?: string;
  GEMINI_API_KEY?: string;
  XIAOMI_API_KEY?: string;
  AZURE_OPENAI_API_KEY?: string;
  AWS_ACCESS_KEY_ID?: string;
  AWS_SECRET_ACCESS_KEY?: string;
  AWS_REGION?: string;
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  TENANT_TOKEN_MAP: string;
  LOG_WRITE_TIMEOUT_MS?: string;
  RESEND_API_KEY?: string;
  REPORT_FROM_EMAIL?: string;
  REPORT_RECIPIENT_MAP?: string;
  REPORT_DEFAULT_RECIPIENT?: string;
  CORS_ALLOWED_ORIGIN?: string;
  SLACK_WEBHOOK_URL?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  TELEMETRY_QUEUE?: Queue<any>;
  FALLBACK_OPENAI_API_KEY?: string;
  FALLBACK_XIAOMI_API_KEY?: string;
  FALLBACK_ANTHROPIC_API_KEY?: string;
  FALLBACK_GROQ_API_KEY?: string;
  FALLBACK_XAI_API_KEY?: string;
  FALLBACK_GEMINI_API_KEY?: string;
  SSO_ENABLED?: string;
  ADMIN_SECRET?: string;
  RAZORPAY_KEY_ID?: string;
  RAZORPAY_KEY_SECRET?: string;
}
