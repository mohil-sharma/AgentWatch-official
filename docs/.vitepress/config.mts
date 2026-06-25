import { defineConfig } from 'vitepress'

export default defineConfig({
  title: "AgentWatch",
  description: "Enterprise AI Gateway & zero-trust budgeting.",
  head: [['link', { rel: 'icon', href: 'https://agent-watch.dev/favicon.svg', type: 'image/svg+xml' }]],
  themeConfig: {
    nav: [
      { text: 'Get API Key', link: 'https://agent-watch.dev' }
    ],
    sidebar: [
      {
        text: 'Get Started',
        items: [
          { text: 'Introduction', link: '/' },
          { text: 'Quickstart', link: '/quickstart' },
          { text: 'Architecture', link: '/architecture' }
        ]
      },
      {
        text: 'Core Concepts',
        items: [
          { text: 'Session Budgets', link: '/budgets' },
          { text: 'Anomaly Detection', link: '/anomaly-detection' },
          { text: 'Fail-Open Resilience', link: '/fail-open' }
        ]
      },
      {
        text: 'Integrations',
        items: [
          { text: 'Local & No-Code Agents', link: '/local-agents' }
        ]
      },
      {
        text: 'Operations',
        items: [
          { text: 'Security & Compliance', link: '/security' },
          { text: 'Troubleshooting', link: '/troubleshooting' }
        ]
      },
      {
        text: 'Blog',
        items: [
          { text: 'How a Stuck Agent Cost $2,000', link: '/blog/runaway-agent-cost' },
          { text: 'LLM Cost Control Guide', link: '/blog/llm-cost-control-guide' },
          { text: 'OpenAI Budget Limits', link: '/blog/openai-budget-limits' },
          { text: 'AI Agent Loop Costs', link: '/blog/ai-agent-loop-costs' }
        ]
      }
    ],
    socialLinks: [],
    search: {
      provider: 'local'
    }
  },
  appearance: 'dark',
})
