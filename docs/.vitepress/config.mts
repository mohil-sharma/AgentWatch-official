import { defineConfig } from 'vitepress'

export default defineConfig({
  title: "AgentWatch",
  description: "Enterprise AI Gateway & zero-trust budgeting.",
  themeConfig: {
    logo: '/logo/dark.svg',
    nav: [
      { text: 'Get API Key', link: 'https://agent-watch.dev/onboard' }
    ],
    sidebar: [
      {
        text: 'Get Started',
        items: [
          { text: 'Introduction', link: '/introduction' },
          { text: 'Quickstart', link: '/quickstart' }
        ]
      },
      {
        text: 'Features',
        items: [
          { text: 'Team Budgets', link: '/budgets' }
        ]
      }
    ],
    socialLinks: [
      { icon: 'github', link: 'https://github.com/agentwatch' }
    ]
  },
  appearance: 'dark', // Force dark mode by default
})
