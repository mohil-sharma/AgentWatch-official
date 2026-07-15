const fs = require('fs');

let demoCode = fs.readFileSync('src/demo.ts', 'utf8');

const htmlToInsert = `            </div>
            <!-- Cost by Agent -->
            <div class="grid grid-cols-1 gap-4 mt-4" id="chartCostByAgentContainer">
                <div class="chart-container">
                    <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">Cost by Agent (USD)</h3>
                    <div style="height:220px;"><canvas id="chartCostByAgent"></canvas></div>
                </div>
            </div>
            <!-- Provider Dependency Map -->
            <div class="grid grid-cols-1 gap-4 mt-4">
                <div class="chart-container">
                    <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">Provider Dependency Map</h3>
                    <div class="overflow-x-auto">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>Team</th>
                                    <th>Provider</th>
                                    <th>Model</th>
                                    <th style="text-align:right">Requests</th>
                                    <th style="text-align:right">Total Cost</th>
                                </tr>
                            </thead>
                            <tbody id="dependencyMapTableBody">
                                <tr><td colspan="5" class="text-center py-8 text-sm text-[var(--text-dim)]">No dependency data available for this period.</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>`;

demoCode = demoCode.replace(
    `                <div class="chart-container">
                    <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">Cost by Team (USD)</h3>
                    <div style="height:220px;"><canvas id="chartCostByTeam"></canvas></div>
                </div>
            </div>
        </div>`,
    `                <div class="chart-container">
                    <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">Cost by Team (USD)</h3>
                    <div style="height:220px;"><canvas id="chartCostByTeam"></canvas></div>
                </div>
` + htmlToInsert
);

fs.writeFileSync('src/demo.ts', demoCode);
console.log("HTML inserted successfully in demo.ts.");
