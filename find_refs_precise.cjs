const fs = require('fs');
const code = fs.readFileSync('tmp_advanced.js', 'utf8');

const regex = /([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/g;
let match;
let calls = new Set();
while ((match = regex.exec(code)) !== null) {
    calls.add(match[1]);
}
// Filter out standard JS functions/methods
const ignore = new Set(['Math', 'document', 'console', 'window', 'Promise', 'setTimeout', 'setInterval', 'Object', 'Date', 'String', 'Number', 'JSON', 'Array', 'require', 'push', 'floor', 'random', 'getElementById', 'querySelectorAll', 'indexOf', 'substring', 'match', 'replace', 'parse', 'stringify', 'map', 'filter', 'sort', 'join', 'reduce', 'forEach', 'then', 'catch', 'createLinearGradient', 'addColorStop', 'min', 'max', 'pow', 'toFixed', 'requestAnimationFrame', 'getContext', 'destroy', 'keys', 'setAttribute', 'getAttribute', 'contains', 'classList', 'add', 'remove', 'querySelector', 'function', 'if', 'for', 'while']);

console.log("Custom functions called:");
for (let c of calls) {
    if (!ignore.has(c)) {
        console.log("  " + c);
    }
}
