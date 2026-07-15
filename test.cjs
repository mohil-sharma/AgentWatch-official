const fs = require('fs');
const code = fs.readFileSync('src/dashboard.ts', 'utf8');
const scriptMatch = code.match(/<script>([\s\S]*?)<\/script>/);
if (scriptMatch) {
    const script = scriptMatch[1];
    try {
        const vm = require('vm');
        new vm.Script(script);
        console.log("No syntax error found by vm.Script.");
    } catch (e) {
        console.error("Syntax Error found!");
        console.error(e);
    }
} else {
    console.log("No script tag found.");
}
