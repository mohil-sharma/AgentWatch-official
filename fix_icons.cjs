const fs = require('fs');

const overviewOldSvg = '<path d="M3 3h18v18H3z"></path>';
const overviewNewSvg = '<rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect>';

const sessionsOldSvg = '<rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>';
const sessionsNewSvg = '<path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>';

// Fix in dashboard.ts
let dashCode = fs.readFileSync('src/dashboard.ts', 'utf8');
dashCode = dashCode.replace('<svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3h18v18H3z"></path></svg>Overview', '<svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>Overview');
fs.writeFileSync('src/dashboard.ts', dashCode);

// Fix in demo.ts
let demoCode = fs.readFileSync('src/demo.ts', 'utf8');
demoCode = demoCode.replace('<svg class=\\"w-4 h-4 mr-2\\" viewBox=\\"0 0 24 24\\" fill=\\"none\\" stroke=\\"currentColor\\" stroke-width=\\"2\\"><path d=\\"M3 3h18v18H3z\\"></path></svg>Overview', '<svg class=\\"w-4 h-4 mr-2\\" viewBox=\\"0 0 24 24\\" fill=\\"none\\" stroke=\\"currentColor\\" stroke-width=\\"2\\"><rect x=\\"3\\" y=\\"3\\" width=\\"7\\" height=\\"7\\"></rect><rect x=\\"14\\" y=\\"3\\" width=\\"7\\" height=\\"7\\"></rect><rect x=\\"14\\" y=\\"14\\" width=\\"7\\" height=\\"7\\"></rect><rect x=\\"3\\" y=\\"14\\" width=\\"7\\" height=\\"7\\"></rect></svg>Overview');
fs.writeFileSync('src/demo.ts', demoCode);

console.log("Icons replaced!");
