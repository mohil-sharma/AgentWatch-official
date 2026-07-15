const fs = require('fs');
let demoCode = fs.readFileSync('src/demo.ts', 'utf8');

// Replace mt-auto p-4 with mt-auto p-4 pb-20 (to add 5rem bottom padding)
demoCode = demoCode.replace('mt-auto p-4', 'mt-auto p-4 pb-20');

fs.writeFileSync('src/demo.ts', demoCode);
console.log("Successfully added padding to sidebar CTA!");
