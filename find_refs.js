const fs = require('fs');
const code = fs.readFileSync('tmp_advanced.js', 'utf8');

const regex = /([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/g;
let match;
let calls = new Set();
while ((match = regex.exec(code)) !== null) {
    calls.add(match[1]);
}
console.log("Functions called:", Array.from(calls).sort());
