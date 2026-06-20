export const demoHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AgentWatch Dashboard</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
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
                <span id="keyDisplay" class="hidden sm:inline text-[11px] font-mono px-2 py-1 rounded" style="background:rgba(255,255,255,0.05);border:1px solid var(--border);color:var(--text-muted);"></span>
                <button onclick="logout()" class="text-[11px] sm:text-[12px] px-2 sm:px-3 py-1.5 rounded" style="background:rgba(248,81,73,0.1);border:1px solid rgba(248,81,73,0.2);color:var(--red);cursor:pointer;">Sign Out</button>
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
            <div class="tab whitespace-nowrap" onclick="showTab('teams',this)">Spend by Team</div>
            <div class="tab whitespace-nowrap" onclick="showTab('keys',this)">Access Control</div>
            <div class="tab whitespace-nowrap" onclick="showTab('audit',this)">Audit Logs</div>
            <div class="tab whitespace-nowrap" onclick="showTab('billing',this)">Billing</div>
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
            <div class="chart-container overflow-x-auto">
                <table class="data-table" id="providersTable">
                    <thead>
                        <tr>
                            <th onclick="sortTable('providersTable',0)">Provider</th>
                            <th onclick="sortTable('providersTable',1)">Top Model</th>
                            <th onclick="sortTable('providersTable',2,'num')">Estimated Cost</th>
                            <th onclick="sortTable('providersTable',3,'num')">Requests</th>
                            <th onclick="sortTable('providersTable',4,'num')">Avg Latency</th>
                            <th onclick="sortTable('providersTable',5,'num')">Errors</th>
                        </tr>
                    </thead>
                    <tbody id="providersBody">
                        <tr><td colspan="6" class="text-center py-8" style="color:var(--text-muted);">Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Teams Tab -->
        <div id="tab-teams" class="hidden fade-in">
            <div class="chart-container overflow-x-auto">
                <table class="data-table" id="teamsTable">
                    <thead>
                        <tr>
                            <th onclick="sortTable('teamsTable',0)">Team</th>
                            <th onclick="sortTable('teamsTable',1,'num')">Requests</th>
                            <th onclick="sortTable('teamsTable',2,'num')">Total Tokens</th>
                            <th onclick="sortTable('teamsTable',3,'num')">Estimated Cost</th>
                        </tr>
                    </thead>
                    <tbody id="teamsBody">
                        <tr><td colspan="4" class="text-center py-8" style="color:var(--text-muted);">Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Access Control Tab -->
        <div id="tab-keys" class="hidden fade-in">
            <div class="flex justify-between items-center mb-4">
                <div class="text-sm font-semibold">Developer Keys</div>
                <button onclick="document.getElementById('keyModal').classList.remove('hidden')" class="px-3 py-1.5 rounded text-[12px] font-semibold" style="background:var(--blue);color:#080A12;">+ Generate Key</button>
            </div>
            <div class="chart-container overflow-x-auto">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Role</th>
                            <th>Key Prefix</th>
                            <th>Status</th>
                            <th>Created At</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="keysBody">
                        <tr><td colspan="6" class="text-center py-8" style="color:var(--text-muted);">Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Audit Logs Tab -->
        <div id="tab-audit" class="hidden fade-in mt-8">
            <div class="chart-container overflow-x-auto">
                <div class="flex items-center justify-between mb-4">
                    <div class="text-sm font-semibold">Audit Logs</div>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Action</th>
                            <th>Details</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody id="auditBody">
                        <tr><td colspan="3" class="text-center py-8" style="color:var(--text-muted);">Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Billing Tab -->
        <div id="tab-billing" class="hidden fade-in">
            <div class="flex justify-between items-center mb-6">
                <div class="text-sm font-semibold">Billing & Subscription</div>
                <div class="px-3 py-1.5 rounded-full text-[11px] font-mono border border-[var(--border)] bg-[rgba(255,255,255,0.02)] text-[var(--text-dim)]">Current Plan: <span class="text-white font-semibold">Free Tier</span></div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="chart-container relative overflow-hidden">
                    <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[var(--blue)] to-[var(--cyan)]"></div>
                    <h3 class="text-lg font-bold mb-2">Upgrade Plan</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-6">Upgrade to the Pro tier for 500,000 requests/mo, caching, and provider failover.</p>
                    
                    <div class="border border-[var(--blue)] rounded-xl p-5 mb-6 relative overflow-hidden bg-[rgba(88,166,255,0.05)]">
                        <div class="absolute -top-10 -right-10 w-32 h-32 bg-[var(--blue)] opacity-20 rounded-full blur-2xl pointer-events-none"></div>
                        <div class="flex justify-between items-center mb-4">
                            <div>
                                <h4 class="text-lg font-bold text-[var(--text)]">Pro Plan</h4>
                                <p class="text-xs text-[var(--text-muted)]">Billed monthly</p>
                            </div>
                            <div class="text-right">
                                <span class="text-2xl font-bold text-[var(--blue)]">$99</span>
                                <span class="text-xs text-[var(--text-muted)]">/mo</span>
                            </div>
                        </div>
                        <ul class="space-y-2 text-[13px] text-[var(--text-dim)]">
                            <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Up to 500,000 Requests / mo</li>
                            <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Edge Prompt Caching & Failover</li>
                        </ul>
                    </div>

                    <div class="flex flex-col gap-3">
                        <button onclick="payWithRazorpay()" class="w-full py-3 rounded-lg text-sm font-bold shadow-[0_0_20px_rgba(88,166,255,0.2)] hover:shadow-[0_0_25px_rgba(88,166,255,0.4)] transition-all" style="background:linear-gradient(135deg, var(--blue), #3b82f6);color:#fff;">
                            Subscribe securely with Razorpay
                        </button>
                    </div>
                    <div id="paymentStatus" class="mt-4 text-xs font-mono text-center h-4"></div>
                </div>

                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">Payment History</h3>
                    <div class="flex flex-col items-center justify-center h-40 text-center">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="mb-3 opacity-30">
                            <rect x="2" y="5" width="20" height="14" rx="2"></rect>
                            <line x1="2" y1="10" x2="22" y2="10"></line>
                        </svg>
                        <p class="text-[12px] text-[var(--text-dim)]">No recent payments found.</p>
                        <p class="text-[11px] text-[var(--text-muted)] mt-1">Your transaction history will appear here.</p>
                    </div>
                </div>
            </div>
        </div>
    </main>

    <!-- Key Generation Modal -->
    <div id="keyModal" class="hidden fixed inset-0 z-50 flex items-center justify-center" style="background:rgba(8,10,18,0.8);backdrop-filter:blur(4px);">
        <div class="stat-card w-full max-w-md">
            <h3 class="text-lg font-bold mb-4">Generate Developer Key</h3>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Key Name</label>
                <input type="text" id="newKeyName" placeholder="e.g. CI/CD Agent" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--blue)]">
            </div>
            <div class="mb-6">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Role</label>
                <select id="newKeyRole" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--blue)]">
                    <option value="developer">Developer</option>
                    <option value="admin">Admin</option>
                </select>
            </div>
            <div class="flex justify-end gap-3">
                <button onclick="document.getElementById('keyModal').classList.add('hidden')" class="px-4 py-2 rounded text-sm text-[var(--text-dim)] hover:text-[var(--text)]">Cancel</button>
                <button onclick="generateKey()" class="px-4 py-2 rounded text-sm font-semibold" style="background:var(--blue);color:#080A12;">Generate</button>
            </div>
        </div>
    </div>
    
    <!-- Token Display Modal -->
    <div id="tokenModal" class="hidden fixed inset-0 z-50 flex items-center justify-center" style="background:rgba(8,10,18,0.8);backdrop-filter:blur(4px);">
        <div class="stat-card w-full max-w-md">
            <h3 class="text-lg font-bold mb-2">Key Generated Successfully</h3>
            <p class="text-sm text-[var(--amber)] mb-4 font-semibold">Copy this key now. You won't be able to see it again.</p>
            <div class="mb-6 p-3 rounded font-mono text-sm break-all" style="background:var(--surface-2);border:1px solid var(--border);" id="newTokenDisplay"></div>
            <div class="flex justify-end">
                <button onclick="document.getElementById('tokenModal').classList.add('hidden')" class="px-4 py-2 rounded text-sm font-semibold" style="background:var(--surface-2);border:1px solid var(--border);">Done</button>
            </div>
        </div>
    </div>

    <script>
    let currentTab = 'sessions';
    let sessionsData = [];

    // HTML escape function to prevent XSS
    function esc(str) {
        if (str == null) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(new RegExp(String.fromCharCode(60), 'g'), '&lt;')
            .replace(new RegExp(String.fromCharCode(62), 'g'), '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }
        // No Auth needed for Demo
        const AUTH_KEY = 'demo_mode';
        
        // Remove logout button for demo
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) logoutBtn.style.display = 'none';

    // Show Demo mode in nav
    const display = document.getElementById('keyDisplay');
    if (display) {
        display.innerHTML = 'DEMO MODE';
        display.style.color = 'var(--cyan)';
    }

    async function tryApi(path) {
        // Return synthetic data based on path for demo
        if (path.includes('/summary')) {
            return {
                total_cost: 245.80,
                total_requests: 142050,
                total_sessions: 845,
                total_providers: 4,
                error_rate: 0.012,
                tenant_balance: 154.20
            };
        }
        if (path.includes('/sessions')) {
            return [
                { session_id: 'sess_live_1a2b3c4d5e6f7g8h', team: 'Frontend', provider: 'openai', model: 'gpt-4o', total_cost_usd: 12.45, estimated_cost_usd: 12.45, request_count: 520, total_tokens: 1250000, error_count: 0, last_active: new Date().toISOString() },
                { session_id: 'sess_live_8h7g6f5e4d3c2b1a', team: 'Data Science', provider: 'anthropic', model: 'claude-3.5-sonnet', total_cost_usd: 4.20, estimated_cost_usd: 4.20, request_count: 140, total_tokens: 450000, error_count: 2, last_active: new Date(Date.now() - 3600000).toISOString() },
                { session_id: 'sess_live_qwe123asd456zxc7', team: 'Backend', provider: 'openai', model: 'gpt-4o-mini', total_cost_usd: 28.90, estimated_cost_usd: 28.90, request_count: 1200, total_tokens: 3800000, error_count: 0, last_active: new Date(Date.now() - 7200000).toISOString() }
            ];
        }
        if (path.includes('/anomalies')) {
            return [
                { session_id: 'sess_live_qwe123asd456zxc7', alert_type: 'runaway_detected', team: 'Data Science', iteration_index: 45, growth_ratio: 3.5, request_started_at: new Date(Date.now() - 1800000).toISOString() },
                { session_id: 'sess_live_8h7g6f5e4d3c2b1a', alert_type: 'warning', team: 'Frontend', iteration_index: 12, growth_ratio: 1.8, request_started_at: new Date(Date.now() - 86400000).toISOString() }
            ];
        }
        if (path.includes('/spend-trend')) {
            return [
                { month: '2026-01', total_cost: 45.20 },
                { month: '2026-02', total_cost: 82.50 },
                { month: '2026-03', total_cost: 120.10 },
                { month: '2026-04', total_cost: 165.40 },
                { month: '2026-05', total_cost: 210.80 },
                { month: '2026-06', total_cost: 245.80 }
            ];
        }
        if (path.includes('/providers')) {
            return [
                { provider: 'openai', estimated_cost_usd: 180.50, model: 'gpt-4o', request_count: 85000, avg_latency_ms: 450, error_count: 12 },
                { provider: 'anthropic', estimated_cost_usd: 45.20, model: 'claude-3.5-sonnet', request_count: 35000, avg_latency_ms: 380, error_count: 2 },
                { provider: 'google', estimated_cost_usd: 20.10, model: 'gemini-1.5-pro', request_count: 22050, avg_latency_ms: 310, error_count: 0 }
            ];
        }
        if (path.includes('/keys')) {
            return [
                { id: 'key_1', name: 'Production Proxy', role: 'admin', key_prefix: 'aw_live_prod...', status: 'active', created_at: new Date(Date.now() - 5000000000).toISOString() },
                { id: 'key_2', name: 'CI/CD Pipeline', role: 'developer', key_prefix: 'aw_live_ci...', status: 'active', created_at: new Date(Date.now() - 1000000000).toISOString() }
            ];
        }
        if (path.includes('/teams')) {
            return [
                { team: 'Frontend', request_count: 52000, total_tokens: 45000000, estimated_cost_usd: 120.40 },
                { team: 'Data Science', request_count: 14000, total_tokens: 89000000, estimated_cost_usd: 85.10 },
                { team: 'Marketing Agents', request_count: 8500, total_tokens: 12000000, estimated_cost_usd: 40.30 }
            ];
        }
        if (path.includes('/audit')) {
            return [
                { action: 'key_created', details: { name: 'CI/CD Pipeline', role: 'developer' }, created_at: new Date(Date.now() - 1000000000).toISOString() },
                { action: 'budget_updated', details: { team: 'Data Science', monthly_budget_usd: 500 }, created_at: new Date(Date.now() - 2000000000).toISOString() }
            ];
        }
        return null;
    }

    function loadSummary() {
        return tryApi('/dashboard/summary?days=30').then(data => {
            if (!data) return;
            document.getElementById('statCost').textContent = '$' + (data.total_cost || 0).toFixed(2);
            document.getElementById('statRequests').textContent = (data.total_requests || 0).toLocaleString();
            document.getElementById('statSessions').textContent = (data.total_sessions || 0).toLocaleString();
            document.getElementById('statErrors').textContent = ((data.error_rate || 0) * 100).toFixed(2) + '%';
            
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
            + '<td class="font-mono text-xs">' + esc((s.session_id || 'direct').slice(0, 16)) + '</td>'
            + '<td>' + esc(s.team || '-') + '</td>'
            + '<td><span class="provider-badge provider-' + esc(s.provider) + '">' + esc(s.provider) + '</span></td>'
            + '<td class="font-mono text-xs">' + esc(s.model || '-') + '</td>'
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
                + '<span class="font-mono text-xs">' + esc((a.session_id || '').slice(0, 16)) + '</span>'
                + '<span class="text-xs" style="color:var(--text-muted);">' + esc(a.team || '') + '</span>'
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
            const tbody = document.getElementById('providersBody');
            if (!providers.length) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8" style="color:var(--text-muted);">No provider data</td></tr>';
                return;
            }
            tbody.innerHTML = providers.map(p => '<tr>'
                + '<td><span class="provider-badge provider-' + esc(p.provider) + '">' + esc(p.provider) + '</span></td>'
                + '<td><span class="text-xs font-mono" style="color:var(--text-dim);">' + esc(p.model || '-') + '</span></td>'
                + '<td><span class="font-mono text-xs font-semibold" style="color:var(--green);">$' + (p.estimated_cost_usd || 0).toFixed(4) + '</span></td>'
                + '<td><span class="font-mono text-sm">' + (p.request_count || 0) + '</span></td>'
                + '<td><span class="font-mono text-sm">' + (p.avg_latency_ms || 0) + 'ms</span></td>'
                + '<td><span class="font-mono text-sm" style="color:' + ((p.error_count || 0) > 0 ? 'var(--red)' : 'var(--green)') + ';">' + (p.error_count || 0) + '</span></td>'
                + '</tr>').join('');
        });
    }

    function loadTeams() {
        tryApi('/dashboard/teams?days=30').then(data => {
            const teams = Array.isArray(data) ? data : [];
            const tbody = document.getElementById('teamsBody');
            if (!teams.length) {
                tbody.innerHTML = '<tr><td colspan="4" class="text-center py-8" style="color:var(--text-muted);">No team data</td></tr>';
                return;
            }
            tbody.innerHTML = teams.map(t => '<tr>'
                + '<td><span class="font-mono text-xs font-semibold" style="color:var(--cyan);">' + esc(t.team) + '</span></td>'
                + '<td><span class="font-mono text-sm">' + (t.request_count || 0) + '</span></td>'
                + '<td><span class="font-mono text-sm">' + (t.total_tokens || 0).toLocaleString() + '</span></td>'
                + '<td><span class="font-mono text-xs font-semibold" style="color:var(--green);">$' + (t.estimated_cost_usd || 0).toFixed(4) + '</span></td>'
                + '</tr>').join('');
        });
    }

    function loadAuditLogs() {
        return tryApi('/dashboard/audit').then(data => {
            const logs = Array.isArray(data) ? data : [];
            const tbody = document.getElementById('auditBody');
            if (logs.length === 0) {
                tbody.innerHTML = '<tr><td colspan="3" class="text-center py-8" style="color:var(--text-muted);">No audit logs found</td></tr>';
                return;
            }
            tbody.innerHTML = logs.map(l => '<tr>'
                + '<td><span class="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[rgba(255,255,255,0.05)] border border-[var(--border)]">' + esc(l.action) + '</span></td>'
                + '<td><pre class="text-[10px] m-0" style="color:var(--text-dim);">' + esc(JSON.stringify(l.details)) + '</pre></td>'
                + '<td><span class="text-xs text-[var(--text-muted)]">' + new Date(l.created_at).toLocaleString() + '</span></td>'
                + '</tr>').join('');
        });
    }

    function loadKeys() {
        return tryApi('/dashboard/keys').then(data => {
            const keys = Array.isArray(data) ? data : [];
            const tbody = document.getElementById('keysBody');
            if (keys.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8" style="color:var(--text-muted);">No developer keys found</td></tr>';
                return;
            }
            tbody.innerHTML = keys.map(k => '<tr>'
                + '<td><div class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" stroke-width="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg> <span class="font-semibold">' + esc(k.name) + '</span></div></td>'
                + '<td><span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded ' + (k.role === 'admin' ? 'bg-purple-900/30 text-purple-400' : 'bg-blue-900/30 text-blue-400') + '">' + esc(k.role) + '</span></td>'
                + '<td><span class="font-mono text-xs text-[var(--text-muted)]">' + esc(k.key_prefix) + '</span></td>'
                + '<td><span class="text-xs ' + (k.status === 'active' ? 'text-[var(--green)]' : 'text-[var(--red)]') + '">' + esc(k.status) + '</span></td>'
                + '<td><span class="text-xs text-[var(--text-muted)]">' + new Date(k.created_at).toLocaleDateString() + '</span></td>'
                + '<td><button onclick="alert(&quot;Demo mode: actions disabled&quot;)" class="text-xs text-[var(--red)] hover:underline opacity-50 cursor-not-allowed">Revoke</button></td>'
                + '</tr>').join('');
        });
    }

    window.revokeKey = async function(id) {
        alert('Action disabled in demo mode.');
    }

    window.generateKey = async function() {
        alert('Action disabled in demo mode.');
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
        Promise.all([loadSummary(), loadSessions(), loadAnomalies(), loadTrend(), loadProviders(), loadTeams(), loadKeys(), loadAuditLogs()])
            .then(() => { document.getElementById('lastUpdated').textContent = 'Updated ' + new Date().toLocaleTimeString(); })
            .catch(() => { document.getElementById('lastUpdated').textContent = 'Refresh failed'; });
    }

    async function payWithRazorpay() {
        const amountUsd = 99; // Hardcoded for Pro Plan
        
        const statusEl = document.getElementById('paymentStatus');
        statusEl.textContent = 'Initializing payment...';
        statusEl.style.color = 'var(--text-dim)';
        
        // Convert USD to INR (approx 83) and then to paise
        const amountPaise = Math.round(amountUsd * 83 * 100);

        try {
            const resp = await fetch('/v1/payments/create-order', {
                method: 'POST',
                headers: {
                    'Authorization': 'Bearer ' + AUTH_KEY,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ amount: amountPaise, currency: 'INR' })
            });

            if (!resp.ok) throw new Error(await resp.text());
            const data = await resp.json();

            const options = {
                "key": data.key_id,
                "amount": data.amount,
                "currency": data.currency,
                "name": "AgentWatch",
                "description": "Pro Subscription ($99/mo)",
                "order_id": data.order_id,
                "handler": async function (response) {
                    statusEl.textContent = 'Verifying payment...';
                    try {
                        const verifyResp = await fetch('/v1/payments/verify', {
                            method: 'POST',
                            headers: {
                                'Authorization': 'Bearer ' + AUTH_KEY,
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_signature: response.razorpay_signature
                            })
                        });
                        
                        if (!verifyResp.ok) throw new Error(await verifyResp.text());
                        
                        statusEl.textContent = 'Payment successful! Credits added.';
                        statusEl.style.color = 'var(--green)';
                    } catch (err) {
                        statusEl.textContent = 'Payment verification failed: ' + err.message;
                        statusEl.style.color = 'var(--red)';
                    }
                },
                "theme": {
                    "color": "#58A6FF"
                }
            };
            
            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response){
                statusEl.textContent = 'Payment failed: ' + response.error.description;
                statusEl.style.color = 'var(--red)';
            });
            rzp.open();
            statusEl.textContent = 'Waiting for payment...';

        } catch (err) {
            statusEl.textContent = 'Failed to create order: ' + err.message;
            statusEl.style.color = 'var(--red)';
        }
    }

    if (AUTH_KEY) {
        refreshAll();
    }
    setInterval(refreshAll, 60000);
    </script>
</body>
</html>`;