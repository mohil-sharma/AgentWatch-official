import { defineConfig } from "vitest/config";
import { cloudflareTest } from "@cloudflare/vitest-pool-workers";

export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: "./wrangler.toml" },
      miniflare: {
        bindings: {
          SUPABASE_URL: "https://test.supabase.co",
          SUPABASE_SERVICE_ROLE_KEY: "test-service-role-key",
          OPENAI_API_KEY: "sk-test-openai",
          ANTHROPIC_API_KEY: "sk-ant-test",
          GROQ_API_KEY: "gsk_test",
          XAI_API_KEY: "xai_test",
          GEMINI_API_KEY: "gemini_test",
          STRIPE_WEBHOOK_SECRET: "whsec_test_secret",
          SLACK_WEBHOOK_URL: "https://hooks.slack.com/test",
          RESEND_API_KEY: "re_test_key",
          REPORT_FROM_EMAIL: "AgentWatch <test@agentwatch.dev>",
          CORS_ALLOWED_ORIGIN: "https://agentwatch.dev",
          SSO_ENABLED: "false",
        }
      }
    })
  ],
  test: {
    name: "proxy",
    include: ["tests/**/*.test.ts"],
    pool: "@cloudflare/vitest-pool-workers",
    globals: true,
    testTimeout: 10000,
    hookTimeout: 10000,
    coverage: {
      provider: 'istanbul',
      reporter: ['text', 'html'],
    },
  },
});
