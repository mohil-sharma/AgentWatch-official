const fs = require('fs');
let demoCode = fs.readFileSync('src/demo.ts', 'utf8');
const demoMatch = demoCode.match(/export const demoHtml = "(.*?)".replace/s);
let demoHtmlStr = JSON.parse('"' + demoMatch[1] + '"');
demoHtmlStr = demoHtmlStr.replace('${modelOptions}', '<option>Fake</option>');
fs.writeFileSync('demo_output.html', demoHtmlStr);
console.log("Wrote demo_output.html. Total lines:", demoHtmlStr.split('\n').length);
