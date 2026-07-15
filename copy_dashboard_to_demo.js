const fs = require('fs');

const dashboardCode = fs.readFileSync('src/dashboard.ts', 'utf8');
const demoCode = fs.readFileSync('src/demo.ts', 'utf8');

// The HTML from dashboard.ts is everything between `export const dashboardHtml = \`` and `\`;`
const dashboardHtmlMatch = dashboardCode.match(/export const dashboardHtml = `([\s\S]*?)`;/);
const dashboardHtml = dashboardHtmlMatch[1];

// Extract the JS block from the bottom of dashboardHtml
const dashboardJsMatch = dashboardHtml.match(/<script>\s*let currentTheme([\s\S]*?)<\/script>\s*<\/body>/);
const dashboardJs = dashboardJsMatch ? dashboardJsMatch[1] : '';

// The demo.ts has mock JS data, we want to KEEP the JS block from demo.ts but replace the HTML/CSS structure
const demoJsMatch = demoCode.match(/<script>\s*let currentTheme([\s\S]*?)<\/script>\s*<\/body>/);
const demoJs = demoJsMatch ? demoJsMatch[1] : '';

if (!dashboardHtmlMatch || !demoJsMatch) {
    console.log("Failed to match boundaries");
    process.exit(1);
}

// We want to replace the HTML structure in demo.ts with the HTML structure from dashboard.ts.
// But we want to keep the `<script>` block from demo.ts.

let newDemoHtml = dashboardHtml.replace(/<script>\s*let currentTheme[\s\S]*?<\/script>\s*<\/body>/, `<script>\n    let currentTheme${demoJs}</script>\n</body>`);

// We also need to add the CTA at the bottom of the sidebar. Let's find where the sidebar ends in dashboardHtml
const ctaHtml = `
            <div class="mt-auto p-4 border-t border-[var(--border)]">
                <a href="/login?mode=signup" class="block w-full py-2.5 px-4 bg-gradient-to-r from-[var(--accent)] to-[var(--purple)] text-[#05070a] text-center font-bold text-sm rounded-lg hover:shadow-[0_0_20px_rgba(88,166,255,0.4)] transition-all transform hover:-translate-y-0.5">
                    Start Free &mdash; No Credit Card
                </a>
            </div>
        </div>
    </aside>
`;
newDemoHtml = newDemoHtml.replace(/<\/div>\n    <\/aside>/, ctaHtml);

// Save to demo.ts
const finalDemoTs = `import { EXACT_MATCH_PRICING } from "./pricing";

const allModels = Object.keys(EXACT_MATCH_PRICING).filter(k => k !== "default").sort();
const modelOptions = allModels.map(m => \`<option value="\${m}">\${m}</option>\`).join('\\n                            ');

export const demoHtml = \`${newDemoHtml}\`;
`;

fs.writeFileSync('src/demo.ts', finalDemoTs);
console.log("Successfully ported dashboard HTML to demo.ts!");

