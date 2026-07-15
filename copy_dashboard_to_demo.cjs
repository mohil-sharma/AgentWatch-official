const fs = require('fs');

const dashboardCode = fs.readFileSync('src/dashboard.ts', 'utf8');
const demoCode = fs.readFileSync('src/demo.ts', 'utf8');

const dashboardMatch = dashboardCode.match(/export const dashboardHtml\s*=\s*`([\s\S]*?)`;/);
if (!dashboardMatch) throw new Error("Dashboard match failed");
const dashboardHtml = dashboardMatch[1];

let demoHtml = "";
if (demoCode.includes('export const demoHtml = `')) {
    demoHtml = demoCode.match(/export const demoHtml\s*=\s*`([\s\S]*?)`;/)[1];
} else if (demoCode.includes('export const demoHtml = "')) {
    demoHtml = demoCode.match(/export const demoHtml\s*=\s*"(.*?)".replace/s)[1];
    // Need to parse json string back to normal
    demoHtml = JSON.parse('"' + demoHtml + '"');
} else {
    // try to match without replace
    demoHtml = JSON.parse(demoCode.match(/export const demoHtml\s*=\s*(.*?);/s)[1]);
}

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

// Remove them if they already exist from previous runs (to avoid duplication)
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

const finalDemoTs = 'import { EXACT_MATCH_PRICING } from "./pricing";\n\n' +
'const allModels = Object.keys(EXACT_MATCH_PRICING).filter(k => k !== "default").sort();\n' +
'const modelOptions = allModels.map(m => `<option value="${m}">${m}</option>`).join(\'\\n                            \');\n\n' +
'export const demoHtml = ' + JSON.stringify(newDemoHtml) + '.replace(\'${modelOptions}\', modelOptions);\n';


fs.writeFileSync('src/demo.ts', finalDemoTs);
console.log("Successfully ported dashboard HTML to demo.ts!");
