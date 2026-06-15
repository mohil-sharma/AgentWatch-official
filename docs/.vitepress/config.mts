import { defineConfig } from 'vitepress'

export default defineConfig({
  title: "AgentWatch",
  description: "Enterprise AI Gateway & zero-trust budgeting.",
  themeConfig: {
    logo: '/logo/dark.svg',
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
        text: 'SDK Reference',
        items: [
          { text: 'Python SDK', link: '/sdk-python' },
          { text: 'TypeScript SDK', link: '/sdk-typescript' }
        ]
      },
      {
        text: 'Operations',
        items: [
          { text: 'Self-Hosting', link: '/self-hosting' },
          { text: 'Security & Compliance', link: '/security' },
          { text: 'Troubleshooting', link: '/troubleshooting' }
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
