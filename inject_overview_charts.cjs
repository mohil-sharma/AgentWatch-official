const fs = require('fs');

let overviewCode = fs.readFileSync('tmp_overview_charts.js', 'utf8');
let demoCode = fs.readFileSync('src/demo.ts', 'utf8');

if (!demoCode.includes('function renderOverviewCharts()')) {
    const parts = demoCode.match(/export const demoHtml = (.*?)\.replace/s);
    let demoHtmlStr = JSON.parse(parts[1]);
    
    // Inject the function definition right before loadAdvancedAnalytics
    demoHtmlStr = demoHtmlStr.replace('function loadAdvancedAnalytics(days) {', overviewCode + '\n\n    function loadAdvancedAnalytics(days) {');
    
    // Inject the function call inside refreshAll()
    // It has: renderSummary(); \n renderShadowAI();
    demoHtmlStr = demoHtmlStr.replace('renderSummary();\n            renderShadowAI();', 'renderSummary();\n            renderShadowAI();\n            renderOverviewCharts();');
    
    const finalDemoTs = 'import { EXACT_MATCH_PRICING } from "./pricing";\n\n' +
    'const allModels = Object.keys(EXACT_MATCH_PRICING).filter(k => k !== "default").sort();\n' +
    'const modelOptions = allModels.map(m => `<option value="${m}">${m}</option>`).join(\'\\n                            \');\n\n' +
    'export const demoHtml = ' + JSON.stringify(demoHtmlStr) + '.replace(\'${modelOptions}\', modelOptions);\n';
    
    fs.writeFileSync('src/demo.ts', finalDemoTs);
    console.log("Successfully injected renderOverviewCharts!");
} else {
    console.log("Already has renderOverviewCharts!");
}
