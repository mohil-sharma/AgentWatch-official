export const dashboardHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AgentWatch Dashboard</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: { sans: ['Inter', 'sans-serif'], mono: ['JetBrains Mono', 'monospace'] }
                }
            }
        }
    </script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg: #080A12; --surface: #0D1117; --surface-2: #111820;
            --border: rgba(255,255,255,0.06); --border-hover: rgba(255,255,255,0.12);
            --text: #E6EDF3; --text-dim: #7D8590; --text-muted: #484F58;
            --blue: #58A6FF; --purple: #BC8CFF; --green: #3FB950; --amber: #D29922;
            --red: #F85149; --cyan: #39D2C0;
        }
        body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, sans-serif; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: var(--bg); }
        ::-webkit-scrollbar-thumb { background: #1C2128; border-radius: 2px; }
        .stat-card { background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 20px; transition: border-color 0.2s; }
        .stat-card:hover { border-color: var(--border-hover); }
        .data-table { width: 100%; border-collapse: collapse; font-size: 13px; }
        .data-table th { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--border); color: var(--text-muted); font-weight: 500; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; cursor: pointer; user-select: none; }
        .data-table th:hover { color: var(--text-dim); }
        .data-table td { padding: 10px 12px; border-bottom: 1px solid rgba(255,255,255,0.03); }
        .data-table tr:hover td { background: rgba(255,255,255,0.02); }
        .provider-badge { display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; }
        .provider-openai { background: rgba(63,185,80,0.1); color: var(--green); border: 1px solid rgba(63,185,80,0.2); }
        .provider-anthropic { background: rgba(188,140,255,0.1); color: var(--purple); border: 1px solid rgba(188,140,255,0.2); }
        .provider-groq { background: rgba(88,166,255,0.1); color: var(--blue); border: 1px solid rgba(88,166,255,0.2); }
        .provider-xai { background: rgba(210,153,34,0.1); color: var(--amber); border: 1px solid rgba(210,153,34,0.2); }
        .provider-gemini { background: rgba(57,210,192,0.1); color: var(--cyan); border: 1px solid rgba(57,210,192,0.2); }
        .anomaly-card { background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 12px 16px; }
        .anomaly-runaway { border-left: 3px solid var(--red); }
        .anomaly-warning { border-left: 3px solid var(--amber); }
        .chart-container { background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 20px; }
        .bar-chart-bar { transition: height 0.6s cubic-bezier(0.16,1,0.3,1); }
        .loading { opacity: 0.5; pointer-events: none; }
        .tab { padding: 6px 14px; border-radius: 6px; font-size: 13px; font-weight: 500; color: var(--text-dim); cursor: pointer; transition: all 0.2s; }
        .tab:hover { color: var(--text); background: rgba(255,255,255,0.05); }
        .tab.active { color: var(--text); background: rgba(255,255,255,0.08); }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .fade-in { animation: fadeIn 0.4s ease-out; }
    </style>
</head>
<body class="min-h-screen">
    <nav style="background:rgba(8,10,18,0.95);border-bottom:1px solid var(--border);backdrop-filter:blur(12px);position:sticky;top:0;z-index:50;">
        <div class="max-w-7xl mx-auto px-5 h-14 flex items-center justify-between">
            <div class="flex items-center gap-3">
                <svg width="24" height="24" viewBox="0 0 120 120" fill="none">
                    <path d="M60 12L18 30v24c0 24 17 40 42 48 25-8 42-24 42-48V30L60 12z" fill="rgba(88,166,255,0.1)" stroke="rgba(88,166,255,0.6)" stroke-width="2" stroke-linejoin="round"/>
                    <circle cx="60" cy="58" r="7" fill="rgba(88,166,255,0.6)"/>
                    <circle cx="60" cy="58" r="3.5" fill="#080A12"/>
                </svg>
                <span class="text-sm font-bold tracking-tight">AgentWatch</span>
                <span class="text-[10px] font-mono px-2 py-0.5 rounded" style="background:rgba(63,185,80,0.1);border:1px solid rgba(63,185,80,0.2);color:var(--green);">DASHBOARD</span>
            </div>
            <div class="flex items-center gap-3">
                <span id="lastUpdated" class="text-[11px] font-mono" style="color:var(--text-muted);"></span>
                <button onclick="refreshAll()" class="text-[12px] px-3 py-1.5 rounded" style="background:rgba(255,255,255,0.05);border:1px solid var(--border);color:var(--text-dim);cursor:pointer;">Refresh</button>
            </div>
        </div>
    </nav>

    <main class="max-w-7xl mx-auto px-5 py-8">
        <!-- Summary Stats -->
        <div id="summaryGrid" class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 fade-in">
            <div class="stat-card">
                <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Total Spend</div>
                <div class="text-2xl font-bold" style="color:var(--green);" id="statCost">--</div>
            </div>
            <div class="stat-card">
                <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Requests</div>
                <div class="text-2xl font-bold" style="color:var(--blue);" id="statRequests">--</div>
            </div>
            <div class="stat-card">
                <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Sessions</div>
                <div class="text-2xl font-bold" style="color:var(--purple);" id="statSessions">--</div>
            </div>
            <div class="stat-card">
                <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Error Rate</div>
                <div class="text-2xl font-bold" style="color:var(--amber);" id="statErrors">--</div>
            </div>
        </div>

        <!-- Tabs -->
        <div class="flex gap-2 mb-6">
            <div class="tab active" onclick="showTab('sessions',this)">Sessions</div>
            <div class="tab" onclick="showTab('anomalies',this)">Anomalies</div>
            <div class="tab" onclick="showTab('trend',this)">Spend Trend</div>
            <div class="tab" onclick="showTab('providers',this)">Providers</div>
        </div>

        <!-- Sessions Tab -->
        <div id="tab-sessions" class="fade-in">
            <div class="chart-container overflow-x-auto">
                <div class="flex items-center justify-between mb-4">
                    <div class="text-sm font-semibold">Session Cost Breakdown</div>
                    <div class="text-[11px] font-mono" style="color:var(--text-muted);">Last 7 days</div>
                </div>
                <table class="data-table" id="sessionsTable">
                    <thead>
                        <tr>
                            <th onclick="sortTable('sessionsTable',0)">Session</th>
                            <th onclick="sortTable('sessionsTable',1)">Team</th>
                            <th onclick="sortTable('sessionsTable',2)">Provider</th>
                            <th onclick="sortTable('sessionsTable',3)">Model</th>
                            <th onclick="sortTable('sessionsTable',4,'num')">Cost</th>
                            <th onclick="sortTable('sessionsTable',5,'num')">Requests</th>
                            <th onclick="sortTable('sessionsTable',6,'num')">Tokens</th>
                        </tr>
                    </thead>
                    <tbody id="sessionsBody">
                        <tr><td colspan="7" class="text-center py-8" style="color:var(--text-muted);">Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Anomalies Tab -->
        <div id="tab-anomalies" class="hidden fade-in">
            <div class="space-y-3" id="anomaliesList">
                <div class="text-center py-8" style="color:var(--text-muted);">Loading...</div>
            </div>
        </div>

        <!-- Spend Trend Tab -->
        <div id="tab-trend" class="hidden fade-in">
            <div class="chart-container">
                <div class="flex items-center justify-between mb-6">
                    <div class="text-sm font-semibold">Monthly Spend</div>
                </div>
                <div id="trendChart" class="flex items-end gap-2" style="height:200px;">
                    <div class="text-center w-full py-8" style="color:var(--text-muted);">Loading...</div>
                </div>
            </div>
        </div>

        <!-- Providers Tab -->
        <div id="tab-providers" class="hidden fade-in">
            <div class="grid md:grid-cols-2 gap-4" id="providersGrid">
                <div class="text-center py-8" style="color:var(--text-muted);">Loading...</div>
            </div>
        </div>
    </main>

    <script>
    let currentTab = 'sessions';
    let sessionsData = [];

    const MOCK = {
        summary: { total_cost_usd: 1247.83, total_requests: 28419, total_sessions: 342, total_providers: 4, error_rate: 0.12 },
        sessions: [
            { session_id: 'ci-run-447', team: 'payments-eng', provider: 'openai', model: 'gpt-4o', estimated_cost_usd: 312.47, request_count: 4820, total_tokens: 18748200 },
            { session_id: 'ses_8f2k9x3m', team: 'data-science', provider: 'anthropic', model: 'claude-3-5-sonnet-20241022', estimated_cost_usd: 284.12, request_count: 1240, total_tokens: 9471300 },
            { session_id: 'prod-agent-12', team: 'backend', provider: 'openai', model: 'gpt-4o-mini', estimated_cost_usd: 187.63, request_count: 8930, total_tokens: 42180000 },
            { session_id: 'research-bot-7', team: 'data-science', provider: 'anthropic', model: 'claude-3-haiku-20240307', estimated_cost_usd: 156.29, request_count: 6210, total_tokens: 31290000 },
            { session_id: 'test-harness-3', team: 'qa', provider: 'openai', model: 'gpt-4o', estimated_cost_usd: 98.44, request_count: 2140, total_tokens: 8940000 },
            { session_id: 'deploy-checker', team: 'devops', provider: 'groq', model: 'llama-3.1-70b-versatile', estimated_cost_usd: 42.18, request_count: 3120, total_tokens: 15630000 },
            { session_id: 'ticket-triage', team: 'support', provider: 'openai', model: 'gpt-4o-mini', estimated_cost_usd: 28.71, request_count: 1890, total_tokens: 9870000 },
            { session_id: 'code-review-9', team: 'backend', provider: 'anthropic', model: 'claude-3-5-sonnet-20241022', estimated_cost_usd: 19.53, request_count: 420, total_tokens: 1260000 },
            { session_id: 'api-docs-gen', team: 'devrel', provider: 'xai', model: 'grok-2-1212', estimated_cost_usd: 12.84, request_count: 310, total_tokens: 1540000 },
            { session_id: 'slack-summary', team: 'support', provider: 'openai', model: 'gpt-4o-mini', estimated_cost_usd: 5.62, request_count: 530, total_tokens: 2650000 },
        ],
        anomalies: [
            { session_id: 'ci-run-447', team: 'payments-eng', model: 'gpt-4o', iteration_index: 47, growth_ratio: 1.82, request_started_at: '2026-06-14T03:14:22Z', alert_type: 'runaway_detected' },
            { session_id: 'ses_8f2k9x3m', team: 'data-science', model: 'claude-3-5-sonnet-20241022', iteration_index: 23, growth_ratio: 1.55, request_started_at: '2026-06-14T01:08:11Z', alert_type: 'runaway_detected' },
            { session_id: 'prod-agent-12', team: 'backend', model: 'gpt-4o-mini', iteration_index: 89, growth_ratio: 1.43, request_started_at: '2026-06-13T22:41:55Z', alert_type: 'growth_warning' },
            { session_id: 'research-bot-7', team: 'data-science', model: 'claude-3-haiku-20240307', iteration_index: 12, growth_ratio: 1.61, request_started_at: '2026-06-13T18:27:03Z', alert_type: 'runaway_detected' },
        ],
        trend: [
            { month: '2025-12', total_cost: 623.41, total_requests: 14200 },
            { month: '2026-01', total_cost: 789.22, total_requests: 18900 },
            { month: '2026-02', total_cost: 912.55, total_requests: 21400 },
            { month: '2026-03', total_cost: 1047.38, total_requests: 24100 },
            { month: '2026-04', total_cost: 1189.71, total_requests: 26800 },
            { month: '2026-05', total_cost: 1324.19, total_requests: 29200 },
            { month: '2026-06', total_cost: 1247.83, total_requests: 28419 },
        ],
        providers: [
            { provider: 'openai', model: 'gpt-4o', request_count: 12890, estimated_cost_usd: 613.24, avg_latency_ms: 423, error_count: 8 },
            { provider: 'anthropic', model: 'claude-3-5-sonnet-20241022', request_count: 4680, estimated_cost_usd: 472.65, avg_latency_ms: 512, error_count: 3 },
            { provider: 'anthropic', model: 'claude-3-haiku-20240307', request_count: 6210, estimated_cost_usd: 156.29, avg_latency_ms: 187, error_count: 1 },
            { provider: 'groq', model: 'llama-3.1-70b-versatile', request_count: 3120, estimated_cost_usd: 42.18, avg_latency_ms: 89, error_count: 0 },
            { provider: 'openai', model: 'gpt-4o-mini', request_count: 10820, estimated_cost_usd: 216.34, avg_latency_ms: 198, error_count: 2 },
            { provider: 'xai', model: 'grok-2-1212', request_count: 310, estimated_cost_usd: 12.84, avg_latency_ms: 341, error_count: 0 },
            { provider: 'gemini', model: 'gemini-2.0-flash', request_count: 389, estimated_cost_usd: 8.29, avg_latency_ms: 267, error_count: 0 },
        ]
    };

    async function tryApi(path) {
        try {
            const resp = await fetch('/v1' + path);
            if (!resp.ok) return null;
            return await resp.json();
        } catch { return null; }
    }

    function loadSummary() {
        tryApi('/dashboard/summary?days=30').then(data => {
            const d = data || MOCK.summary;
            document.getElementById('statCost').textContent = '$' + (d.total_cost_usd || 0).toFixed(2);
            document.getElementById('statRequests').textContent = (d.total_requests || 0).toLocaleString();
            document.getElementById('statSessions').textContent = (d.total_sessions || 0).toLocaleString();
            document.getElementById('statErrors').textContent = (d.error_rate || 0) + '%';
        });
    }

    function loadSessions() {
        tryApi('/dashboard/sessions?days=7').then(data => {
            sessionsData = Array.isArray(data) && data.length ? data : MOCK.sessions;
            renderSessions(sessionsData);
        });
    }

    function renderSessions(data) {
        const tbody = document.getElementById('sessionsBody');
        if (!data.length) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center py-8" style="color:var(--text-muted);">No sessions found</td></tr>';
            return;
        }
        tbody.innerHTML = data.map(s => '<tr>'
            + '<td class="font-mono text-xs">' + (s.session_id || 'direct').slice(0, 16) + '</td>'
            + '<td>' + (s.team || '-') + '</td>'
            + '<td><span class="provider-badge provider-' + s.provider + '">' + s.provider + '</span></td>'
            + '<td class="font-mono text-xs">' + (s.model || '-') + '</td>'
            + '<td class="font-mono font-semibold" style="color:var(--green);">$' + (s.estimated_cost_usd || 0).toFixed(4) + '</td>'
            + '<td class="font-mono">' + (s.request_count || 0) + '</td>'
            + '<td class="font-mono">' + (s.total_tokens || 0).toLocaleString() + '</td>'
            + '</tr>').join('');
    }

    function loadAnomalies() {
        tryApi('/dashboard/anomalies?days=7').then(data => {
            const list = Array.isArray(data) && data.length ? data : MOCK.anomalies;
            const el = document.getElementById('anomaliesList');
            if (!list.length) {
                el.innerHTML = '<div class="text-center py-8" style="color:var(--text-muted);">No anomalies detected</div>';
                return;
            }
            el.innerHTML = list.map(a => '<div class="anomaly-card anomaly-' + (a.alert_type === 'runaway_detected' ? 'runaway' : 'warning') + '">'
                + '<div class="flex items-center justify-between">'
                + '<div class="flex items-center gap-3">'
                + '<span class="text-xs font-mono font-semibold" style="color:' + (a.alert_type === 'runaway_detected' ? 'var(--red)' : 'var(--amber)') + ';">'
                + (a.alert_type === 'runaway_detected' ? 'RUNAWAY' : 'WARNING') + '</span>'
                + '<span class="font-mono text-xs">' + (a.session_id || '').slice(0, 16) + '</span>'
                + '<span class="text-xs" style="color:var(--text-muted);">' + (a.team || '') + '</span>'
                + '</div>'
                + '<div class="text-right">'
                + '<div class="text-xs font-mono" style="color:var(--text-muted);">iter ' + a.iteration_index + ' · ' + a.growth_ratio + 'x growth</div>'
                + '<div class="text-[10px] font-mono" style="color:var(--text-muted);">' + new Date(a.request_started_at).toLocaleString() + '</div>'
                + '</div></div></div>').join('');
        });
    }

    function loadTrend() {
        tryApi('/dashboard/spend-trend').then(data => {
            const months = Array.isArray(data) && data.length ? data : MOCK.trend;
            const el = document.getElementById('trendChart');
            const maxCost = Math.max(...months.map(m => m.total_cost || 0), 0.01);
            el.innerHTML = months.map(m => {
                const h = Math.max(4, ((m.total_cost || 0) / maxCost) * 180);
                return '<div class="flex flex-col items-center gap-1 flex-1">'
                    + '<div class="text-[10px] font-mono font-semibold" style="color:var(--green);">$' + (m.total_cost || 0).toFixed(2) + '</div>'
                    + '<div class="bar-chart-bar w-full rounded-t" style="height:' + h + 'px;background:linear-gradient(180deg,var(--blue),var(--purple));min-width:20px;max-width:40px;"></div>'
                    + '<div class="text-[10px] font-mono" style="color:var(--text-muted);">' + m.month.slice(5) + '</div>'
                    + '</div>';
            }).join('');
        });
    }

    function loadProviders() {
        tryApi('/dashboard/providers?days=30').then(data => {
            const providers = Array.isArray(data) && data.length ? data : MOCK.providers;
            const el = document.getElementById('providersGrid');
            el.innerHTML = providers.map(p => '<div class="stat-card">'
                + '<div class="flex items-center justify-between mb-3">'
                + '<span class="provider-badge provider-' + p.provider + '">' + p.provider + '</span>'
                + '<span class="font-mono text-xs font-semibold" style="color:var(--green);">$' + (p.estimated_cost_usd || 0).toFixed(4) + '</span>'
                + '</div>'
                + '<div class="text-xs font-mono mb-2" style="color:var(--text-dim);">' + (p.model || '-') + '</div>'
                + '<div class="grid grid-cols-3 gap-2 mt-3">'
                + '<div><div class="text-[10px] uppercase" style="color:var(--text-muted);">Requests</div><div class="font-mono text-sm font-semibold">' + (p.request_count || 0) + '</div></div>'
                + '<div><div class="text-[10px] uppercase" style="color:var(--text-muted);">Avg Latency</div><div class="font-mono text-sm font-semibold">' + (p.avg_latency_ms || 0) + 'ms</div></div>'
                + '<div><div class="text-[10px] uppercase" style="color:var(--text-muted);">Errors</div><div class="font-mono text-sm font-semibold" style="color:' + ((p.error_count || 0) > 0 ? 'var(--red)' : 'var(--green)') + ';">' + (p.error_count || 0) + '</div></div>'
                + '</div></div>').join('');
        });
    }

    function showTab(tab, el) {
        document.querySelectorAll('[id^="tab-"]').forEach(t => t.classList.add('hidden'));
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.getElementById('tab-' + tab).classList.remove('hidden');
        el.classList.add('active');
        currentTab = tab;
    }

    function sortTable(tableId, colIdx, type) {
        const table = document.getElementById(tableId);
        const tbody = table.querySelector('tbody');
        const rows = Array.from(tbody.querySelectorAll('tr'));
        const dir = table.dataset.sortDir === 'asc' ? 'desc' : 'asc';
        table.dataset.sortDir = dir;

        rows.sort((a, b) => {
            let va = a.cells[colIdx]?.textContent?.trim() || '';
            let vb = b.cells[colIdx]?.textContent?.trim() || '';
            if (type === 'num') {
                va = parseFloat(va.replace(/[$,]/g, '')) || 0;
                vb = parseFloat(vb.replace(/[$,]/g, '')) || 0;
            }
            if (dir === 'asc') return va > vb ? 1 : -1;
            return va < vb ? 1 : -1;
        });

        rows.forEach(r => tbody.appendChild(r));
    }

    function refreshAll() {
        document.getElementById('lastUpdated').textContent = 'Refreshing...';
        Promise.all([loadSummary(), loadSessions(), loadAnomalies(), loadTrend(), loadProviders()])
            .then(() => { document.getElementById('lastUpdated').textContent = 'Updated ' + new Date().toLocaleTimeString(); })
            .catch(() => { document.getElementById('lastUpdated').textContent = 'Refresh failed'; });
    }

    refreshAll();
    setInterval(refreshAll, 60000);
    </script>
</body>
</html>`;