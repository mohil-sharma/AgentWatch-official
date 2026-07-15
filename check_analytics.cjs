const fs = require('fs');
let demoCode = fs.readFileSync('src/demo.ts', 'utf8');
const demoMatch = demoCode.match(/export const demoHtml = "(.*?)".replace/s);
let demoHtmlStr = JSON.parse('"' + demoMatch[1] + '"');

console.log(demoHtmlStr.substring(demoHtmlStr.indexOf('function loadAdvancedAnalytics'), demoHtmlStr.indexOf('function loadAnalyticsForDays') + 30));
