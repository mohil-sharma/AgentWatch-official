const fs = require('fs');

let code = fs.readFileSync('src/dashboard.ts', 'utf8');

// Replace the HTML for the summary grid
const newHtml = `            <div id="summaryGrid" class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Total Spend</div>
                    <div class="text-2xl font-bold" style="color:var(--text);" id="statCost">--</div>
                    <div class="text-[10px] font-mono mt-1" id="trendCost"></div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Requests</div>
                    <div class="text-2xl font-bold" style="color:var(--text);" id="statRequests">--</div>
                    <div class="text-[10px] font-mono mt-1" id="trendRequests"></div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Sessions</div>
                    <div class="text-2xl font-bold" style="color:var(--text);" id="statSessions">--</div>
                    <div class="text-[10px] font-mono mt-1" id="trendSessions"></div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Error Rate</div>
                    <div class="text-2xl font-bold" style="color:var(--text);" id="statErrors">--</div>
                    <div class="text-[10px] font-mono mt-1" id="trendErrors"></div>
                </div>
            </div>`;

// Replace from '<div id="summaryGrid"' to '</div> <!-- End Summary Stats -->'
const htmlStart = '<div id="summaryGrid" class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">';
const htmlEndStr = `            <!-- Overview Tab -->`;

const htmlRegex = /<div id="summaryGrid"[\s\S]*?<\/div>[\s\n]*<\/div>[\s\n]*<!-- Overview Tab -->/m;

code = code.replace(htmlRegex, newHtml + `\n\n            <!-- Overview Tab -->`);

// Now modify the Javascript in loadSummary
const jsRegex = /\/\/ Sparklines and trend badges[\s\S]*?\}[\s\n]*\}[\s\n]*\}\);/m;

const newJs = `            // Trend text (compare last 7 days vs previous 7 days)
            if (Array.isArray(trend) && trend.length > 1) {
                var costData = trend.map(function(t) { return t.total_cost || t.cost || 0; });
                var reqData = trend.map(function(t) { return t.request_count || t.requests || 0; });

                if (costData.length >= 14) {
                    var recentCost = costData.slice(-7).reduce(function(a, b) { return a + b; }, 0);
                    var prevCost = costData.slice(-14, -7).reduce(function(a, b) { return a + b; }, 0);
                    if (prevCost > 0) {
                        var costChange = ((recentCost - prevCost) / prevCost * 100);
                        var costColor = costChange > 10 ? 'var(--red)' : costChange < -5 ? 'var(--green)' : 'var(--text-muted)';
                        var sign = costChange >= 0 ? '+' : '';
                        document.getElementById('trendCost').innerHTML = '<span style="color:' + costColor + ';">' + sign + costChange.toFixed(1) + '%</span> vs prior 7d';
                    }
                }
                
                if (reqData.length >= 14) {
                    var recentReq = reqData.slice(-7).reduce(function(a, b) { return a + b; }, 0);
                    var prevReq = reqData.slice(-14, -7).reduce(function(a, b) { return a + b; }, 0);
                    if (prevReq > 0) {
                        var reqChange = ((recentReq - prevReq) / prevReq * 100);
                        var reqColor = reqChange > 10 ? 'var(--green)' : reqChange < -10 ? 'var(--red)' : 'var(--text-muted)';
                        var sign = reqChange >= 0 ? '+' : '';
                        document.getElementById('trendRequests').innerHTML = '<span style="color:' + reqColor + ';">' + sign + reqChange.toFixed(1) + '%</span> vs prior 7d';
                    }
                }
            }
        });`;

code = code.replace(jsRegex, newJs);

fs.writeFileSync('src/dashboard.ts', code);
console.log("Dashboard updated successfully.");

