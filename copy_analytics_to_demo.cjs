const fs = require('fs');

const dashboardCode = fs.readFileSync('src/dashboard.ts', 'utf8');
let demoCode = fs.readFileSync('src/demo.ts', 'utf8');

// We need to parse demoHtml out of demoCode (because we saved it as a raw string)
const demoMatch = demoCode.match(/export const demoHtml = "(.*?)".replace/s);
if (!demoMatch) throw new Error("Could not find demoHtml");
let demoHtmlStr = JSON.parse('"' + demoMatch[1] + '"');

// Find loadAdvancedAnalytics in dashboard.ts
const dashboardFunctionRegex = /    function loadAdvancedAnalytics.*?\}\n        \}\);\n    \}/s;
const dashboardAnalyticsMatch = dashboardCode.match(dashboardFunctionRegex);
if (!dashboardAnalyticsMatch) throw new Error("Could not find loadAdvancedAnalytics in dashboard.ts");
let dashboardAnalyticsCode = dashboardAnalyticsMatch[0];

// In dashboardAnalyticsCode, we replace tryApi(...) with our mock Promise
const tryApiLine = "        tryApi('/dashboard/analytics/advanced?days=' + days).then(data => {";
const mockDataSetup = `
        var mockData = {
            traffic: [],
            costByModel: [
                { model: 'gpt-4o', cost: 82.40 },
                { model: 'claude-sonnet-4', cost: 45.20 },
                { model: 'gemini-2.5-flash', cost: 20.10 },
                { model: 'gpt-4o-mini', cost: 12.80 },
                { model: 'llama-3.3-70b', cost: 5.30 }
            ],
            latencyByProvider: [
                { provider: 'openai', latency: 450 },
                { provider: 'anthropic', latency: 380 },
                { provider: 'gemini', latency: 310 },
                { provider: 'groq', latency: 180 }
            ],
            tokens: { prompt: 6500000, completion: 4200000 },
            governanceActions: { allowed: 138420, warned: 2847, blocked: 783 },
            costByTeam: [
                { team: 'Frontend', cost: 120.40 },
                { team: 'Data Science', cost: 85.10 },
                { team: 'Backend', cost: 28.90 },
                { team: 'Marketing', cost: 11.11 }
            ],
            dependencyMap: [
                { team: 'Frontend', provider: 'openai', model: 'gpt-4o', request_count: 42100, cost: 42.10 },
                { team: 'Data Science', provider: 'anthropic', model: 'claude-sonnet-4', request_count: 15400, cost: 85.10 },
                { team: 'Backend', provider: 'openai', model: 'gpt-4o-mini', request_count: 85400, cost: 28.90 }
            ]
        };
        for (var i = days; i >= 1; i--) {
            var d = new Date(Date.now() - i * 86400000);
            mockData.traffic.push({
                date: (d.getMonth() + 1) + '/' + d.getDate(),
                requests: Math.floor(Math.random() * 8000) + 4000,
                sessions: Math.floor(Math.random() * 80) + 40
            });
        }
        
        Promise.resolve(mockData).then(data => {
`;

dashboardAnalyticsCode = dashboardAnalyticsCode.replace(tryApiLine, mockDataSetup);

// Replace loadAdvancedAnalytics in demoHtmlStr
const demoFunctionRegex = /    function loadAdvancedAnalytics.*?\}\n        \}\);\n    \}/s;
demoHtmlStr = demoHtmlStr.replace(demoFunctionRegex, dashboardAnalyticsCode);

// Write back to demo.ts
const finalDemoTs = 'import { EXACT_MATCH_PRICING } from "./pricing";\n\n' +
'const allModels = Object.keys(EXACT_MATCH_PRICING).filter(k => k !== "default").sort();\n' +
'const modelOptions = allModels.map(m => `<option value="${m}">${m}</option>`).join(\'\\n                            \');\n\n' +
'export const demoHtml = ' + JSON.stringify(demoHtmlStr) + '.replace(\'${modelOptions}\', modelOptions);\n';

fs.writeFileSync('src/demo.ts', finalDemoTs);
console.log("Successfully ported loadAdvancedAnalytics!");
