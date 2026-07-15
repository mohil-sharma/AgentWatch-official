const fs = require('fs');
let demoCode = fs.readFileSync('src/demo.ts', 'utf8');

demoCode = demoCode.replace(
    `<div class="px-2 mb-2 text-[11px] font-semibold tracking-wider uppercase" style="color:var(--text-muted);">Observe</div>
                <div class="space-y-0.5">
                    <div class="sidebar-link active" onclick="showTab('sessions',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>Sessions</div>`,
    `<div class="px-2 mb-2 text-[11px] font-semibold tracking-wider uppercase" style="color:var(--text-muted);">Observe</div>
                <div class="space-y-0.5">
                    <div class="sidebar-link active" onclick="showTab('overview',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>Overview</div>
                    <div class="sidebar-link" onclick="showTab('sessions',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>Sessions</div>`
);

demoCode = demoCode.replace(
    `<span id="currentSectionTitle">SESSIONS</span>`,
    `<span id="currentSectionTitle">OVERVIEW</span>`
);

demoCode = demoCode.replace(
    `let currentTab = 'sessions';`,
    `let currentTab = 'overview';`
);

demoCode = demoCode.replace(
    `            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">Model Usage Distribution</h3>`,
    `        <!-- Overview Tab -->
        <div id="tab-overview" class="fade-in">
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">Model Usage Distribution</h3>`
);

demoCode = demoCode.replace(
    `            </div>
<!-- Sessions Tab -->
        <div id="tab-sessions" class="fade-in">`,
    `            </div>
        </div>
<!-- Sessions Tab -->
        <div id="tab-sessions" class="hidden fade-in">`
);

fs.writeFileSync('src/demo.ts', demoCode);
console.log("Successfully fixed demo.ts tabs.");
