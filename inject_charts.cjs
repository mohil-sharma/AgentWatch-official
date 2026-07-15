const fs = require('fs');

let demoCode = fs.readFileSync('src/demo.ts', 'utf8');

const demoMatch = demoCode.match(/export const demoHtml = `([\s\S]*?)`;/);
if (!demoMatch) {
    let demoHtmlStr = JSON.parse(demoCode.match(/export const demoHtml\s*=\s*(.*?)\.replace/s)[1]);
    
    const missingChartsCode = `
    let chartsInstance = {};
    Chart.defaults.color = '#7D8590';
    Chart.defaults.font.family = 'Inter';

    function initOrUpdateChart(id, type, data, options) {
        if (chartsInstance[id]) chartsInstance[id].destroy();
        const ctx = document.getElementById(id).getContext('2d');
        chartsInstance[id] = new Chart(ctx, { type, data, options });
    }
    
    function loadAdvancedAnalytics(days) {`;
    
    if (!demoHtmlStr.includes('function initOrUpdateChart')) {
        demoHtmlStr = demoHtmlStr.replace('function loadAdvancedAnalytics(days) {', missingChartsCode);
        
        const finalDemoTs = 'import { EXACT_MATCH_PRICING } from "./pricing";\n\n' +
        'const allModels = Object.keys(EXACT_MATCH_PRICING).filter(k => k !== "default").sort();\n' +
        'const modelOptions = allModels.map(m => `<option value="${m}">${m}</option>`).join(\'\\n                            \');\n\n' +
        'export const demoHtml = ' + JSON.stringify(demoHtmlStr) + '.replace(\'${modelOptions}\', modelOptions);\n';
        
        fs.writeFileSync('src/demo.ts', finalDemoTs);
        console.log("Successfully injected initOrUpdateChart!");
    } else {
        console.log("Already has initOrUpdateChart!");
    }
}
