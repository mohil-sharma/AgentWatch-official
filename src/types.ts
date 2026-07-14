export type Provider = "openai" | "anthropic" | "groq" | "xai" | "gemini" | "azure" | "bedrock" | "xiaomi" | "mistral" | "cohere";

export interface Env {
  SESSION_TRACKER: DurableObjectNamespace<import("./session_do").SessionTracker>;
  TENANT_BALANCE: DurableObjectNamespace<import("./balance_do").TenantBalance>;
  BUDGET_TRACKER: DurableObjectNamespace<import("./budget_do").BudgetTracker>;
  RATE_LIMITER: any; // Cloudflare Native RateLimiter binding type
  KV: KVNamespace;
  ASSETS: { fetch(url: URL | string, init?: RequestInit): Promise<Response> };
  OPENAI_BASE_URL?: string;
  ANTHROPIC_BASE_URL?: string;
  ANTHROPIC_VERSION?: string;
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
  TELEMETRY_QUEUE?: Queue<any>;
  AUDIT_QUEUE?: Queue<any>;

  SSO_ENABLED?: string;
  ADMIN_SECRET?: string;
  RAZORPAY_KEY_ID?: string;
  RAZORPAY_KEY_SECRET?: string;
  PROMO_ENABLED?: string;
  PROMO_CODE?: string;
  PROMO_DISCOUNT?: string;
  PROMO_MAX_REDEMPTIONS?: string;
  PROMO_EXPIRY?: string;
  PROMO_PRO_PRICE?: string;
  PRO_PRICE_USD?: string;
  PRO_REQUEST_LIMIT?: string;
  FREE_REQUEST_LIMIT?: string;
  STARTER_PRICE_USD?: string;
  STARTER_REQUEST_LIMIT?: string;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  STARTER_PLAN_ID?: string;
  PRO_PLAN_ID?: string;
  POLICY_WEBHOOK_SECRET?: string;
  GITHUB_TOKEN?: string;
}
