const fs = require('fs');
let demoCode = fs.readFileSync('src/demo.ts', 'utf8');

const animateFunctionCode = `
    function animateCounter(el, target, prefix, suffix, decimals) {
        prefix = prefix || '';
        suffix = suffix || '';
        decimals = decimals || 0;
        var start = 0;
        var duration = 800;
        var startTime = null;
        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            var progress = Math.min((timestamp - startTime) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            var current = start + (target - start) * eased;
            el.textContent = prefix + current.toFixed(decimals) + suffix;
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }
`;

if (!demoCode.includes('function animateCounter(')) {
    const parts = demoCode.match(/export const demoHtml = (.*?)\.replace/s);
    let demoHtmlStr = JSON.parse(parts[1]);
    
    if (!demoHtmlStr.includes('function animateCounter(')) {
        demoHtmlStr = demoHtmlStr.replace('let chartsInstance = {};', animateFunctionCode + '\n    let chartsInstance = {};');
        
        const finalDemoTs = 'import { EXACT_MATCH_PRICING } from "./pricing";\n\n' +
        'const allModels = Object.keys(EXACT_MATCH_PRICING).filter(k => k !== "default").sort();\n' +
        'const modelOptions = allModels.map(m => `<option value="${m}">${m}</option>`).join(\'\\n                            \');\n\n' +
        'export const demoHtml = ' + JSON.stringify(demoHtmlStr) + '.replace(\'${modelOptions}\', modelOptions);\n';
        
        fs.writeFileSync('src/demo.ts', finalDemoTs);
        console.log("Successfully injected animateCounter!");
    } else {
        console.log("Already has animateCounter in html!");
    }
} else {
    console.log("Already has animateCounter!");
}
