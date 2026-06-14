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
            <div class="flex items-center gap-2 sm:gap-3">
                <span id="lastUpdated" class="hidden sm:inline text-[11px] font-mono" style="color:var(--text-muted);"></span>
                <button onclick="showLogin()" class="text-[11px] sm:text-[12px] px-2 sm:px-3 py-1.5 rounded" style="background:rgba(255,255,255,0.05);border:1px solid var(--border);color:var(--text-dim);cursor:pointer;">Key</button>
                <button onclick="refreshAll()" class="text-[11px] sm:text-[12px] px-2 sm:px-3 py-1.5 rounded" style="background:rgba(255,255,255,0.05);border:1px solid var(--border);color:var(--text-dim);cursor:pointer;">Refresh</button>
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
        <div class="flex gap-2 mb-6 overflow-x-auto pb-1" style="scrollbar-width:none;-ms-overflow-style:none;">
            <style>.flex::-webkit-scrollbar { display: none; }</style>
            <div class="tab active whitespace-nowrap" onclick="showTab('sessions',this)">Sessions</div>
            <div class="tab whitespace-nowrap" onclick="showTab('anomalies',this)">Anomalies</div>
            <div class="tab whitespace-nowrap" onclick="showTab('trend',this)">Spend Trend</div>
            <div class="tab whitespace-nowrap" onclick="showTab('providers',this)">Providers</div>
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

    <!-- Login Overlay -->
    <div id="loginOverlay" class="fixed inset-0 z-[100] flex items-center justify-center" style="background:var(--bg);">
        <div class="stat-card max-w-sm w-full mx-4 p-8 text-center">
            <div class="mb-6">
                <svg width="40" height="40" viewBox="0 0 120 120" fill="none" class="mx-auto mb-4">
                    <path d="M60 12L18 30v24c0 24 17 40 42 48 25-8 42-24 42-48V30L60 12z" fill="rgba(88,166,255,0.1)" stroke="rgba(88,166,255,0.6)" stroke-width="2" stroke-linejoin="round"/>
                    <circle cx="60" cy="58" r="7" fill="rgba(88,166,255,0.6)"/>
                    <circle cx="60" cy="58" r="3.5" fill="#080A12"/>
                </svg>
                <h2 class="text-lg font-bold mb-1">AgentWatch Dashboard</h2>
                <p class="text-xs" style="color:var(--text-muted);">Enter your API key to continue</p>
            </div>
            <form id="loginForm" onsubmit="return handleLogin(event)">
                <input type="text" id="apiKeyInput" placeholder="aw_live_..." autocomplete="off"
                    class="w-full px-3 py-2.5 rounded text-sm font-mono mb-3 outline-none"
                    style="background:rgba(255,255,255,0.05);border:1px solid var(--border);color:var(--text);"
                    onfocus="this.style.borderColor='var(--blue)'" onblur="this.style.borderColor='var(--border)'">
                <button type="submit" class="w-full py-2.5 rounded text-sm font-semibold"
                    style="background:var(--blue);color:#000;cursor:pointer;">Open Dashboard</button>
            </form>
            <p id="loginError" class="text-xs mt-3 hidden" style="color:var(--red);">Invalid API key or connection failed</p>
        </div>
    </div>

    <script>
    let currentTab = 'sessions';
    let sessionsData = [];
    let AUTH_KEY = sessionStorage.getItem('agentwatch_key') || '';

    async function handleLogin(e) {
        e.preventDefault();
        const val = document.getElementById('apiKeyInput').value.trim();
        if (!val) return false;
        
        const btn = document.querySelector('#loginForm button');
        const origText = btn.textContent;
        btn.textContent = 'Verifying...';
        btn.style.opacity = '0.7';
        btn.disabled = true;

        try {
            const resp = await fetch('/v1/dashboard/summary?days=1', { headers: { 'Authorization': 'Bearer ' + val } });
            if (!resp.ok) {
                document.getElementById('loginError').classList.remove('hidden');
                btn.textContent = origText;
                btn.style.opacity = '1';
                btn.disabled = false;
                return false;
            }
            
            AUTH_KEY = val;
            sessionStorage.setItem('agentwatch_key', val);
            document.getElementById('loginOverlay').classList.add('hidden');
            document.getElementById('loginOverlay').classList.remove('flex');
            document.getElementById('loginOverlay').style.display = 'none';
            document.getElementById('loginError').classList.add('hidden');
            refreshAll();
        } catch (err) {
            document.getElementById('loginError').classList.remove('hidden');
        } finally {
            btn.textContent = origText;
            btn.style.opacity = '1';
            btn.disabled = false;
        }
        return false;
    }

    function showLogin() {
        const el = document.getElementById('loginOverlay');
        el.style.display = 'flex';
        el.classList.remove('hidden');
        el.classList.add('flex');
        document.getElementById('loginError').classList.add('hidden');
        sessionStorage.removeItem('agentwatch_key');
        AUTH_KEY = '';
    }

    if (!AUTH_KEY) {
        // Key from URL: /v1/dashboard?key=aw_live_xxx
        const urlKey = new URLSearchParams(window.location.search).get('key');
        if (urlKey) {
            AUTH_KEY = urlKey;
            sessionStorage.setItem('agentwatch_key', urlKey);
            document.getElementById('loginOverlay').style.display = 'none';
        }
    }

    async function tryApi(path) {
        if (!AUTH_KEY) return null;
        try {
            const resp = await fetch('/v1' + path, {
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            if (!resp.ok) {
                if (resp.status === 401) { showLogin(); return null; }
                return null;
            }
            return await resp.json();
        } catch { return null; }
    }

    function loadSummary() {
        tryApi('/dashboard/summary?days=30').then(data => {
            const d = data || { total_cost_usd: 0, total_requests: 0, total_sessions: 0, total_providers: 0, error_rate: 0 };
            document.getElementById('statCost').textContent = '$' + (d.total_cost_usd || 0).toFixed(2);
            document.getElementById('statRequests').textContent = (d.total_requests || 0).toLocaleString();
            document.getElementById('statSessions').textContent = (d.total_sessions || 0).toLocaleString();
            document.getElementById('statErrors').textContent = (d.error_rate || 0) + '%';
        });
    }

    function loadSessions() {
        tryApi('/dashboard/sessions?days=7').then(data => {
            sessionsData = Array.isArray(data) ? data : [];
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
            const list = Array.isArray(data) ? data : [];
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
            const months = Array.isArray(data) ? data : [];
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
            const providers = Array.isArray(data) ? data : [];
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
        if (!AUTH_KEY) return;
        document.getElementById('lastUpdated').textContent = 'Refreshing...';
        Promise.all([loadSummary(), loadSessions(), loadAnomalies(), loadTrend(), loadProviders()])
            .then(() => { document.getElementById('lastUpdated').textContent = 'Updated ' + new Date().toLocaleTimeString(); })
            .catch(() => { document.getElementById('lastUpdated').textContent = 'Refresh failed'; });
    }

    if (AUTH_KEY) {
        document.getElementById('loginOverlay').style.display = 'none';
        refreshAll();
    }
    setInterval(refreshAll, 60000);
    </script>
</body>
</html>`;