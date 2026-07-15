const fs = require('fs');
const code = fs.readFileSync('src/dashboard.ts', 'utf8');
const pricing = fs.readFileSync('src/pricing.ts', 'utf8');

// just extract EXACT_MATCH_PRICING
let match = pricing.match(/export const EXACT_MATCH_PRICING[^\{]*\{([\s\S]*)\};/);
if (!match) match = pricing.match(/export const EXACT_MATCH_PRICING[\s\S]*?\};/);
// Actually, let's just use ts-node or npx tsx
