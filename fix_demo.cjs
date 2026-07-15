const fs = require('fs');

// PART 1: Structure and Shadow AI
const dashboardCode = fs.readFileSync('src/dashboard.ts', 'utf8');
const demoCode = fs.readFileSync('src/demo.ts', 'utf8');

const dashboardMatch = dashboardCode.match(/export const dashboardHtml\s*=\s*`([\s\S]*?)`;/);
const dashboardHtml = dashboardMatch[1];

const demoMatch = demoCode.match(/export const demoHtml\s*=\s*`([\s\S]*?)`;/);
const demoHtml = demoMatch[1];

const dashboardBodyStart = dashboardHtml.indexOf('<body');
const dashboardScriptStart = dashboardHtml.indexOf('<script>', dashboardBodyStart);
const newHtmlAndCss = dashboardHtml.substring(0, dashboardScriptStart);

const demoBodyStart = demoHtml.indexOf('<body');
const demoScriptStart = demoHtml.indexOf('<script>', demoBodyStart);
let oldDemoScript = demoHtml.substring(demoScriptStart);

const extraJS = `
    function renderSummary() {
        if(document.getElementById('statCost')) document.getElementById('statCost').textContent = '$1,245.50';
        if(document.getElementById('statRequests')) document.getElementById('statRequests').textContent = '4.2M';
        if(document.getElementById('statSessions')) document.getElementById('statSessions').textContent = '12.4K';
        if(document.getElementById('statErrors')) document.getElementById('statErrors').textContent = '0.01%';
        if(document.getElementById('trendCost')) document.getElementById('trendCost').innerHTML = '<span style="color:var(--green)">+12%</span> <span class="text-[10px] text-[var(--text-muted)] ml-1">vs last week</span>';
        if(document.getElementById('trendRequests')) document.getElementById('trendRequests').innerHTML = '<span style="color:var(--green)">+5%</span> <span class="text-[10px] text-[var(--text-muted)] ml-1">vs last week</span>';
        if(document.getElementById('trendSessions')) document.getElementById('trendSessions').innerHTML = '<span style="color:var(--green)">+8%</span> <span class="text-[10px] text-[var(--text-muted)] ml-1">vs last week</span>';
        if(document.getElementById('trendErrors')) document.getElementById('trendErrors').innerHTML = '<span style="color:var(--green)">-2%</span> <span class="text-[10px] text-[var(--text-muted)] ml-1">vs last week</span>';
    }
    
    function renderShadowAI() {
        const tbody = document.getElementById('shadowAIBody');
        if(tbody) {
            tbody.innerHTML = '<tr><td>Marketing</td><td>ChatGPT Plus</td><td><span class="badge badge-warning">Medium Risk</span></td><td>14</td><td>$280.00</td></tr><tr><td>Engineering</td><td>GitHub Copilot</td><td><span class="badge badge-safe">Approved</span></td><td>42</td><td>$420.00</td></tr><tr><td>Sales</td><td>Jasper AI</td><td><span class="badge badge-blocked">Blocked</span></td><td>0</td><td>$0.00</td></tr>';
        }
    }

    document.body.className = 'min-h-screen flex flex-col md:flex-row text-[13px] bg-[var(--bg)] pro-theme';
`;

oldDemoScript = oldDemoScript.replace(/function renderSummary\(\) \{[\s\S]*?\}[\s]*function renderShadowAI\(\) \{[\s\S]*?\}[\s]*document\.body\.className[^;]+;/g, '');
oldDemoScript = oldDemoScript.replace('renderSummary();\n            renderShadowAI();\n            renderSessions();', 'renderSessions();');

oldDemoScript = oldDemoScript.replace('function refreshAll() {', extraJS + '\n    function refreshAll() {');
oldDemoScript = oldDemoScript.replace('renderSessions();', 'renderSummary();\n            renderShadowAI();\n            renderSessions();');

let newDemoHtml = newHtmlAndCss + oldDemoScript;

const ctaHtml = `
            <div class="mt-auto p-4 border-t border-[var(--border)]">
                <a href="/login?mode=signup" class="block w-full py-2.5 px-4 bg-gradient-to-r from-[var(--accent)] to-[var(--purple)] text-[#05070a] text-center font-bold text-sm rounded-lg hover:shadow-[0_0_20px_rgba(88,166,255,0.4)] transition-all transform hover:-translate-y-0.5" style="text-decoration:none;">
                    Start Free &mdash; No Credit Card
                </a>
            </div>
        </div>
    </aside>
`;
newDemoHtml = newDemoHtml.replace(/<\/div>\s*<\/aside>/, ctaHtml);

// PART 2: Advanced Analytics
// Extract from dashboardCode
const dashboardAnalyticsMatch = dashboardCode.match(/    function loadAdvancedAnalytics.*?(?=    function loadShadowAI)/s);
let dashboardAnalyticsCode = dashboardAnalyticsMatch[0];

const tryApiLine = "tryApi('/dashboard/analytics/advanced?days=' + days).then(data => {";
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

// Inject into newDemoHtml, using a replacer function to avoid $ replacement issues!!!
const demoFunctionRegex = /    function loadAdvancedAnalytics.*?\}\n\n    function loadAnalyticsForDays/s;
newDemoHtml = newDemoHtml.replace(demoFunctionRegex, () => dashboardAnalyticsCode + '    function loadAnalyticsForDays');

const finalDemoTs = 'import { EXACT_MATCH_PRICING } from "./pricing";\n\n' +
'const allModels = Object.keys(EXACT_MATCH_PRICING).filter(k => k !== "default").sort();\n' +
'const modelOptions = allModels.map(m => `<option value="${m}">${m}</option>`).join(\'\\n                            \');\n\n' +
'export const demoHtml = ' + JSON.stringify(newDemoHtml) + '.replace(\'${modelOptions}\', modelOptions);\n';

fs.writeFileSync('src/demo.ts', finalDemoTs);
console.log("Successfully fixed demo HTML syntax error!");
