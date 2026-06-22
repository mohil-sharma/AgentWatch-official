export const dashboardHtml = `<!DOCTYPE html>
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
        .provider-azure { background: rgba(88,166,255,0.1); color: var(--blue); border: 1px solid rgba(88,166,255,0.2); }
        .provider-bedrock { background: rgba(210,153,34,0.1); color: var(--amber); border: 1px solid rgba(210,153,34,0.2); }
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
                <a href="/" class="flex items-center gap-3 hover:opacity-80 transition-opacity" style="text-decoration:none;">
                    <div style="width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:rgba(96,165,250,0.08);border:1px solid rgba(96,165,250,0.2);">
                        <svg width="26" height="26" viewBox="0 0 100 100" fill="white">
                            <path d="M50 12 L64 40 L36 40 Z"/>
                            <path d="M15 48 L48 48 L50 52 L52 48 L85 48 L85 60 L74 60 L86 84 L70 84 L58 60 L42 60 L30 84 L14 84 L26 60 L15 60 Z"/>
                        </svg>
                    </div>
                    <span class="text-[17px] font-bold tracking-tight text-white">Agent<span style="color:var(--blue);">Watch</span></span>
                </a>
                <span class="text-[10px] font-mono px-2 py-0.5 rounded" style="background:rgba(63,185,80,0.1);border:1px solid rgba(63,185,80,0.2);color:var(--green);">DASHBOARD</span>
            </div>
            <div class="flex items-center gap-2 sm:gap-3">
                <span id="lastUpdated" class="hidden sm:inline text-[11px] font-mono" style="color:var(--text-muted);"></span>
                <span id="keyDisplay" class="hidden sm:inline text-[11px] font-mono px-2 py-1 rounded" style="background:rgba(255,255,255,0.05);border:1px solid var(--border);color:var(--text-muted);"></span>
                <button id="logoutBtn" onclick="logout()" class="text-[11px] sm:text-[12px] px-2 sm:px-3 py-1.5 rounded" style="background:rgba(248,81,73,0.1);border:1px solid rgba(248,81,73,0.2);color:var(--red);cursor:pointer;">Sign Out</button>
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
            <div class="tab whitespace-nowrap" onclick="showTab('budgets',this)">Teams & Budgets</div>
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

    <div id="createTeamModal" class="hidden fixed inset-0 z-50 flex items-center justify-center" style="background:rgba(8,10,18,0.8);backdrop-filter:blur(4px);">
        <div class="stat-card w-full max-w-sm">
            <h3 class="text-lg font-bold mb-4">Create New Team</h3>
            <div class="mb-6">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Team Name</label>
                <input type="text" id="newExplicitTeamName" class="w-full bg-[var(--surface)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--blue)]" style="color:var(--text-bright); background: rgba(0,0,0,0.2);">
            </div>
            <div class="flex justify-end gap-3">
                <button onclick="document.getElementById('createTeamModal').classList.add('hidden')" class="px-4 py-2 text-sm text-[var(--text-muted)] hover:text-white">Cancel</button>
                <button onclick="window.createTeam()" class="px-4 py-2 text-sm font-semibold rounded" style="background:var(--blue);color:#fff;">Create Team</button>
            </div>
        </div>
    </div>

    <!-- Login Screen -->
        <div id="tab-providers" class="hidden fade-in">
            <div class="chart-container overflow-x-auto">
                <table class="data-table" id="providersTable">
                    <thead>
                        <tr>
                            <th onclick="sortTable('providersTable',0)">Provider</th>
                            <th onclick="sortTable('providersTable',1)">Top Model</th>
                            <th onclick="sortTable('providersTable',2,'num')">Total Cost</th>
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
                            <th onclick="sortTable('teamsTable',3,'num')">Total Cost</th>
                        </tr>
                    </thead>
                    <tbody id="teamsBody">
                        <tr><td colspan="4" class="text-center py-8" style="color:var(--text-muted);">Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Team Budgets Tab -->
        <div id="tab-budgets" class="hidden fade-in">
            <div class="flex justify-between items-center mb-4">
                <div class="text-sm font-semibold">Registered Teams</div>
                <button onclick="document.getElementById('createTeamModal').classList.remove('hidden')" class="px-3 py-1.5 rounded text-[12px] font-semibold border border-[var(--border)] hover:bg-[var(--surface-2)]">+ Create Team</button>
            </div>
            <div class="chart-container overflow-x-auto">
                <table class="data-table" id="manageTeamsTable">
                    <thead>
                        <tr>
                            <th onclick="sortTable('manageTeamsTable',0)">Team Name</th>
                            <th onclick="sortTable('manageTeamsTable',1)">Created At</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="manageTeamsBody">
                        <tr><td colspan="3" class="text-center py-8" style="color:var(--text-muted);">No teams configured</td></tr>
                    </tbody>
                </table>
            </div>

            <div class="flex justify-between items-center mb-4 mt-8">
                <div class="text-sm font-semibold">Team Budgets</div>
                <button onclick="document.getElementById('budgetModal').classList.remove('hidden')" class="px-3 py-1.5 rounded text-[12px] font-semibold" style="background:var(--purple);color:#fff;">+ Set Budget</button>
            </div>
            <div class="chart-container overflow-x-auto">
                <table class="data-table" id="budgetsTable">
                    <thead>
                        <tr>
                            <th onclick="sortTable('budgetsTable',0)">Team</th>
                            <th onclick="sortTable('budgetsTable',1,'num')">Budget (USD)</th>
                            <th onclick="sortTable('budgetsTable',2,'num')">Current Spend</th>
                            <th onclick="sortTable('budgetsTable',3,'num')">% Used</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody id="budgetsBody">
                        <tr><td colspan="5" class="text-center py-8" style="color:var(--text-muted);">No budgets configured</td></tr>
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
                            <th>Team ID</th>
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
                <div class="px-3 py-1.5 rounded-full text-[11px] font-mono border border-[var(--border)] bg-[rgba(255,255,255,0.02)] text-[var(--text-dim)]">Current Plan: <span id="currentPlan" class="text-white font-semibold">Free Tier</span></div>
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
                    <h3 class="text-sm font-semibold mb-4">Monthly Usage</h3>
                    <div class="space-y-3">
                        <div>
                            <div class="flex justify-between text-[12px] mb-1">
                                <span class="text-[var(--text-dim)]">API Requests</span>
                                <span id="usageCount" class="text-[var(--text-muted)]">— / —</span>
                            </div>
                            <div class="w-full h-2 bg-[var(--surface-2)] rounded-full overflow-hidden">
                                <div id="usageBar" class="h-full bg-gradient-to-r from-[var(--blue)] to-[var(--cyan)] rounded-full transition-all" style="width: 0%"></div>
                            </div>
                        </div>
                    </div>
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
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Role</label>
                <select id="newKeyRole" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--blue)]">
                    <option value="developer">Developer</option>
                    <option value="admin">Admin</option>
                </select>
            </div>
            <div class="mb-6">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Team ID (Optional)</label>
                <select id="newKeyTeam" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--blue)]">
                    <option value="" selected>Global (No Team)</option>
                </select>
                <p class="text-[10px] text-[var(--text-muted)] mt-1">If set, API requests using this key will be strictly scoped to this team, overriding client headers.</p>
            </div>
            <div class="flex justify-end gap-3">
                <button onclick="document.getElementById('keyModal').classList.add('hidden')" class="px-4 py-2 rounded text-sm text-[var(--text-dim)] hover:text-[var(--text)]">Cancel</button>
                <button onclick="generateKey()" class="px-4 py-2 rounded text-sm font-semibold" style="background:var(--blue);color:#080A12;">Generate</button>
            </div>
        </div>
    </div>
    
    <!-- Budget Modal -->
    <div id="budgetModal" class="hidden fixed inset-0 z-50 flex items-center justify-center" style="background:rgba(8,10,18,0.8);backdrop-filter:blur(4px);">
        <div class="stat-card w-full max-w-md">
            <h3 class="text-lg font-bold mb-4">Set Team Budget</h3>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Team Name</label>
                <select id="bTeamName" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--blue)]">
                    <option value="" disabled selected>Select a team...</option>
                </select>
            </div>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Monthly Budget (USD)</label>
                <input type="number" id="bMonthlyUsd" placeholder="500.00" step="0.01" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--blue)]">
            </div>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Alert Threshold (%)</label>
                <input type="number" id="bAlertPct" placeholder="80" value="80" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--blue)]">
            </div>
            <div class="mb-6 flex items-center gap-2">
                <input type="checkbox" id="bHardStop" class="rounded bg-[var(--surface-2)] border border-[var(--border)]">
                <label for="bHardStop" class="text-[12px] font-mono text-[var(--text-muted)]">Enable Hard Stop (Enforce limit at edge)</label>
            </div>
            <div class="flex justify-end gap-3">
                <button onclick="document.getElementById('budgetModal').classList.add('hidden')" class="px-4 py-2 rounded text-sm text-[var(--text-dim)] hover:text-[var(--text)]">Cancel</button>
                <button onclick="saveTeamBudget()" class="px-4 py-2 rounded text-sm font-semibold" style="background:var(--purple);color:#fff;">Save Budget</button>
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
    let sessionsData = [];
    let AUTH_KEY = localStorage.getItem('agentwatch_key') || '';

    // Redirect to /login if no key
    if (!AUTH_KEY) {
        window.location.href = '/login';
    }

    window.logout = function() {
        localStorage.removeItem('agentwatch_key');
        window.location.href = '/login';
    };

    document.getElementById('logoutBtn')?.addEventListener('click', window.logout);

    // Show masked key in nav
    if (AUTH_KEY) {
        const display = document.getElementById('keyDisplay');
        if (display) {
            display.textContent = AUTH_KEY.slice(0, 10) + '...' + AUTH_KEY.slice(-4);
            display.classList.remove('hidden');
        }
    }

    // Global state for team dropdown
    window.availableTeams = new Set();
    window.updateTeamDropdown = function() {
        const selects = document.querySelectorAll('#bTeamName, #newKeyTeam');
        selects.forEach(select => {
            if (!select) return;
            const currentVal = select.value;
            const isKeyModal = select.id === 'newKeyTeam';
            
            select.innerHTML = isKeyModal ? '<option value="">Global (No Team)</option>' : '<option value="" disabled selected>Select a team...</option>';
            
            if (window.availableTeams.size === 0 && !isKeyModal) {
                select.innerHTML += '<option value="" disabled>No teams found. Create a team first.</option>';
            } else {
                Array.from(window.availableTeams).sort().forEach(t => {
                    const opt = document.createElement('option');
                    opt.value = t;
                    opt.textContent = t;
                    select.appendChild(opt);
                });
                if (window.availableTeams.has(currentVal)) {
                    select.value = currentVal;
                } else if (!isKeyModal) {
                    select.value = "";
                }
            }
        });
    };

    async function tryApi(path) {
        if (!AUTH_KEY) return null;
        try {
            const sep = path.includes('?') ? '&' : '?';
            const resp = await fetch('/v1' + path + sep + '_cb=' + Date.now(), {
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            if (!resp.ok) {
                if (resp.status === 401) { window.location.href = '/login'; return null; }
                return null;
            }
            return await resp.json();
        } catch { return null; }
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
            const maskedKey = AUTH_KEY ? AUTH_KEY.slice(0, 12) + '...' + AUTH_KEY.slice(-4) : 'YOUR_KEY';
            tbody.innerHTML = '<tr><td colspan="7" style="padding:40px 20px;text-align:center;">'
                + '<div style="font-size:14px;font-weight:600;margin-bottom:8px;color:var(--text);">No requests yet</div>'
                + '<div style="font-size:12px;color:var(--text-muted);margin-bottom:16px;">Send your first request to see data here. It takes 2 minutes.</div>'
                + '<div style="background:var(--surface-2);border:1px solid var(--border);border-radius:8px;padding:16px;text-align:left;font-family:monospace;font-size:11px;max-width:500px;margin:0 auto;line-height:1.8;">'
                + '<span style="color:var(--text-muted);"># Python</span><br>'
                + '<span style="color:var(--purple);">from</span> openai <span style="color:var(--purple);">import</span> OpenAI<br>'
                + 'client = OpenAI(<br>'
                + '&nbsp;&nbsp;base_url=<span style="color:var(--green);">"https://api.agent-watch.dev/v1"</span>,<br>'
                + '&nbsp;&nbsp;api_key=<span style="color:var(--green);">"' + esc(maskedKey) + ':sk-..."</span><br>'
                + ')</div>'
                + '</td></tr>';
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
        tryApi('/dashboard/spend-trend?days=30').then(data => {
            const list = Array.isArray(data) ? data : [];
            const el = document.getElementById('trendChart');
            if (!list.length) {
                el.innerHTML = '<div class="w-full text-center py-8" style="color:var(--text-muted);">No spend data</div>';
                return;
            }
            
            const maxCost = Math.max(...list.map(m => m.total_cost || 0), 10);
            const magnitude = Math.pow(10, Math.floor(Math.log10(maxCost)));
            const step = magnitude >= 100 ? magnitude / 2 : 50;
            const gridMax = Math.ceil(maxCost / step) * step;
            const gridMid = gridMax / 2;

            let html = '<div class="relative w-full h-[240px] flex flex-col pt-6 pb-8 px-4 pl-14">';
            
            // Grid lines
            html += '<div class="absolute inset-0 flex flex-col justify-between pt-6 pb-8 pr-4 pl-14 pointer-events-none z-0">';
            html += '<div class="w-full h-[1px] bg-[var(--border)] opacity-30 relative"><span class="absolute -left-12 -top-2 text-[10px] font-mono text-[var(--text-muted)]">$' + gridMax.toLocaleString() + '</span></div>';
            html += '<div class="w-full h-[1px] bg-[var(--border)] opacity-30 relative"><span class="absolute -left-12 -top-2 text-[10px] font-mono text-[var(--text-muted)]">$' + gridMid.toLocaleString() + '</span></div>';
            html += '<div class="w-full h-[1px] bg-[var(--border)] opacity-50 relative"><span class="absolute -left-12 -top-2 text-[10px] font-mono text-[var(--text-muted)]">$0</span></div>';
            html += '</div>';

            // Bars Container
            html += '<div class="relative z-10 w-full h-full flex items-end justify-around gap-2">';

            const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

            html += list.map(d => {
                const hPct = Math.max(2, ((d.total_cost || 0) / gridMax) * 100);
                const monthIdx = parseInt((d.month || '').slice(5)) - 1;
                const monthName = (monthIdx >= 0 && monthIdx < 12) ? monthNames[monthIdx] : (d.month || '');
                
                return '<div class="flex flex-col items-center group relative w-12 md:w-16 h-full justify-end">'
                    + '<div class="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 px-2 py-1 rounded text-xs font-mono font-bold z-20 whitespace-nowrap shadow-lg" style="background:var(--surface);border:1px solid var(--border);color:var(--green);pointer-events:none;">'
                    + '$' + (d.total_cost || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})
                    + '</div>'
                    + '<div class="w-full rounded-t-md transition-all duration-300 cursor-pointer shadow-[0_0_15px_rgba(88,166,255,0.1)] group-hover:shadow-[0_0_20px_rgba(88,166,255,0.3)] group-hover:brightness-125" style="height:' + hPct + '%;background:linear-gradient(180deg, rgba(88,166,255,0.8), rgba(88,166,255,0.05)); border-top: 2px solid var(--blue);"></div>'
                    + '<div class="absolute -bottom-6 text-[10px] font-mono font-semibold" style="color:var(--text-muted);">' + monthName + '</div>'
                    + '</div>';
            }).join('');
            
            html += '</div></div>';
            el.innerHTML = html;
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
            teams.forEach(t => { if (t.team) window.availableTeams.add(t.team); });
            if (window.updateTeamDropdown) window.updateTeamDropdown();
            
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

    function loadBudgets() {
        return fetch('/v1/teams/budgets', {
            headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
        }).then(async r => {
            if (!r.ok) {
                const text = await r.text();
                throw new Error(text);
            }
            return r.json();
        }).then(data => {
            const budgets = Array.isArray(data) ? data : [];
            const tbody = document.getElementById('budgetsBody');
            if (!budgets.length) {
                tbody.innerHTML = '<tr><td colspan="5" class="text-center py-8" style="color:var(--text-muted);">No budgets configured</td></tr>';
                return;
            }
            tbody.innerHTML = budgets.map(b => {
                let statusHtml = '';
                if (b.status === 'exceeded') statusHtml = '<span class="text-xs font-bold text-[var(--red)] px-2 py-0.5 rounded bg-[rgba(248,113,113,0.1)]">EXCEEDED</span>';
                else if (b.status === 'warning') statusHtml = '<span class="text-xs font-bold text-[var(--amber)] px-2 py-0.5 rounded bg-[rgba(251,191,36,0.1)]">WARNING</span>';
                else statusHtml = '<span class="text-xs font-bold text-[var(--green)] px-2 py-0.5 rounded bg-[rgba(52,211,153,0.1)]">OK</span>';
                
                return '<tr>'
                    + '<td><span class="font-mono text-xs font-semibold" style="color:var(--cyan);">' + esc(b.team) + '</span></td>'
                    + '<td><span class="font-mono text-sm">$' + (b.monthly_budget_usd || 0).toFixed(2) + '</span>' + (b.hard_stop ? ' <span class="text-[10px] text-[var(--red)] border border-[var(--red)] px-1 rounded ml-1">HARD STOP</span>' : '') + '</td>'
                    + '<td><span class="font-mono text-sm">$' + (b.current_spend || 0).toFixed(4) + '</span></td>'
                    + '<td><div class="flex items-center gap-2"><div class="w-16 h-1.5 bg-[var(--surface-2)] rounded-full overflow-hidden"><div class="h-full ' + (b.pct_used >= 100 ? 'bg-[var(--red)]' : b.pct_used >= 80 ? 'bg-[var(--amber)]' : 'bg-[var(--green)]') + '" style="width:' + Math.min(100, b.pct_used) + '%"></div></div><span class="font-mono text-[11px]">' + b.pct_used + '%</span></div></td>'
                    + '<td>' + statusHtml + '</td>'
                    + '</tr>';
            }).join('');
        }).catch(e => {
            console.error(e);
            document.getElementById('budgetsBody').innerHTML = '<tr><td colspan="5" class="text-center py-8" style="color:var(--red);">Error loading budgets: ' + esc(e.message) + '</td></tr>';
        });
    }

    window.saveTeamBudget = async function() {
        const team = document.getElementById('bTeamName').value;
        const monthlyUsd = parseFloat(document.getElementById('bMonthlyUsd').value);
        const alertPct = parseInt(document.getElementById('bAlertPct').value, 10);
        const hardStop = document.getElementById('bHardStop').checked;

        if (!team || isNaN(monthlyUsd)) {
            alert('Team name and monthly budget are required.');
            return;
        }

        try {
            const resp = await fetch('/v1/teams/budgets', {
                method: 'POST',
                headers: {
                    'Authorization': 'Bearer ' + AUTH_KEY,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ team: team, monthly_budget_usd: monthlyUsd, alert_threshold_pct: alertPct || 80, hard_stop: hardStop })
            });
            if (!resp.ok) throw new Error(await resp.text());
            
            document.getElementById('budgetModal').classList.add('hidden');
            document.getElementById('bTeamName').value = '';
            document.getElementById('bMonthlyUsd').value = '';
            
            loadBudgets();
        } catch (e) {
            alert('Error saving budget: ' + e.message);
        }
    }

    window.createTeam = async function() {
        const teamName = document.getElementById('newExplicitTeamName').value;
        try {
            const resp = await fetch('/v1/dashboard/manage-teams', {
                method: 'POST',
                headers: {
                    'Authorization': 'Bearer ' + AUTH_KEY,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name: teamName })
            });
            if (!resp.ok) throw new Error(await resp.text());
            
            document.getElementById('createTeamModal').classList.add('hidden');
            document.getElementById('newExplicitTeamName').value = '';
            
            loadExplicitTeams();
            loadAuditLogs();
        } catch (err) {
            alert('Failed to create team: ' + err.message);
        }
    };

    window.deleteTeam = async function(teamName) {
        if (!confirm("Are you sure you want to delete team '" + teamName + "'?")) return;
        try {
            const resp = await fetch('/v1/dashboard/manage-teams/' + encodeURIComponent(teamName), {
                method: 'DELETE',
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            if (!resp.ok) throw new Error(await resp.text());
            
            // Remove from local set
            window.availableTeams.delete(teamName);
            if (window.updateTeamDropdown) window.updateTeamDropdown();
            
            loadExplicitTeams();
            loadAuditLogs();
        } catch (err) {
            alert('Failed to delete team: ' + err.message);
        }
    };

    function loadExplicitTeams() {
        return tryApi('/dashboard/manage-teams').then(data => {
            const teams = Array.isArray(data) ? data : [];
            teams.forEach(t => { if (t.name) window.availableTeams.add(t.name); });
            if (window.updateTeamDropdown) window.updateTeamDropdown();
            
            const tbody = document.getElementById('manageTeamsBody');
            if (!teams.length) {
                tbody.innerHTML = '<tr><td colspan="3" class="text-center py-8" style="color:var(--text-muted);">No teams configured</td></tr>';
                return;
            }
            tbody.innerHTML = teams.map(t => '<tr>'
                + '<td><span class="font-mono text-xs font-semibold" style="color:var(--cyan);">' + esc(t.name) + '</span></td>'
                + '<td><span class="text-xs text-[var(--text-muted)]">' + new Date(t.created_at).toLocaleDateString() + '</span></td>'
                + '<td><button onclick="window.deleteTeam(\\'' + esc(t.name).replace(/'/g, "\\'") + '\\')" class="text-xs text-red-500 hover:text-red-400">Delete</button></td>'
                + '</tr>').join('');
        }).catch(err => console.error("Failed to load explicit teams:", err));
    }

    function loadKeys() {
        return tryApi('/dashboard/keys').then(data => {
            const keys = Array.isArray(data) ? data : [];
            keys.forEach(k => { if (k.team_id) window.availableTeams.add(k.team_id); });
            if (window.updateTeamDropdown) window.updateTeamDropdown();
            
            const tbody = document.getElementById('keysBody');
            if (keys.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center py-8" style="color:var(--text-muted);">No developer keys found</td></tr>';
                return;
            }
            tbody.innerHTML = keys.map(k => '<tr>'
                + '<td><div class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" stroke-width="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg> <span class="font-semibold">' + esc(k.name) + '</span></div></td>'
                + '<td><span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded ' + (k.role === 'admin' ? 'bg-purple-900/30 text-purple-400' : 'bg-blue-900/30 text-blue-400') + '">' + esc(k.role) + '</span></td>'
                + '<td><span class="font-mono text-xs font-semibold ' + (k.team_id ? 'text-[var(--cyan)]' : 'text-[var(--text-muted)]') + '">' + (k.team_id ? esc(k.team_id) : 'Global') + '</span></td>'
                + '<td><span class="font-mono text-xs text-[var(--text-muted)]">' + esc(k.key_prefix) + '</span></td>'
                + '<td><span class="text-xs text-[var(--green)]">active</span></td>'
                + '<td><span class="text-xs text-[var(--text-muted)]">' + new Date(k.created_at).toLocaleDateString() + '</span></td>'
                + '<td><button onclick="revokeKey(&quot;' + esc(k.key_prefix) + '&quot;)" class="text-xs text-[var(--red)] hover:underline">Revoke</button></td>'
                + '</tr>').join('');
        });
    }

    window.revokeKey = async function(prefix) {
        if (!confirm('Are you sure you want to revoke this key?')) return;
        try {
            const resp = await fetch('/v1/dashboard/keys', {
                method: 'DELETE',
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY, 'Content-Type': 'application/json' },
                body: JSON.stringify({ key_prefix: prefix })
            });
            if (resp.ok) {
                loadKeys();
                loadAuditLogs();
            } else alert('Failed to revoke key');
        } catch (e) {
            alert('Error: ' + e.message);
        }
    }

    window.generateKey = async function() {
        const name = document.getElementById('newKeyName').value;
        const role = document.getElementById('newKeyRole').value;
        const team_id = document.getElementById('newKeyTeam').value;
        try {
            const resp = await fetch('/v1/dashboard/keys', {
                method: 'POST',
                headers: {
                    'Authorization': 'Bearer ' + AUTH_KEY,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, role, team_id })
            });
            if (!resp.ok) throw new Error(await resp.text());
            const data = await resp.json();
            
            document.getElementById('keyModal').classList.add('hidden');
            document.getElementById('newKeyName').value = '';
            
            const tokenEl = document.getElementById('newTokenDisplay');
            tokenEl.textContent = data.token;
            document.getElementById('tokenModal').classList.remove('hidden');
            
            loadKeys();
            loadAuditLogs();
        } catch (err) {
            alert('Failed to generate key: ' + err.message);
        }
    }

    function loadAuditLogs() {
        tryApi('/dashboard/audit_logs').then(data => {
            const logs = Array.isArray(data) ? data : [];
            const tbody = document.getElementById('auditBody');
            if (logs.length === 0) {
                tbody.innerHTML = '<tr><td colspan="3" class="text-center py-8" style="color:var(--text-muted);">No audit logs found</td></tr>';
                return;
            }
            tbody.innerHTML = logs.map(l => '<tr>'
                + '<td><span class="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[rgba(255,255,255,0.05)] border border-[var(--border)]">' + esc(l.action) + '</span></td>'
                + '<td><pre class="text-[10px] text-[var(--text-dim)] m-0 p-0 bg-transparent border-0 font-mono">' + JSON.stringify(l.details, null, 2) + '</pre></td>'
                + '<td><span class="text-xs text-[var(--text-muted)]">' + new Date(l.created_at).toLocaleString() + '</span></td>'
                + '</tr>').join('');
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

    async function loadPlan() {
        try {
            const planData = await tryApi('/dashboard/plan');
            if (planData) {
                const planEl = document.getElementById('currentPlan');
                if (planEl) {
                    planEl.textContent = planData.plan === 'free' ? 'Free Tier' : planData.plan === 'pro' ? 'Pro Plan' : 'Enterprise';
                }
                const usageEl = document.getElementById('usageCount');
                if (usageEl) {
                    usageEl.textContent = planData.requestCount.toLocaleString() + ' / ' + (planData.requestLimit === Infinity ? '\u221E' : planData.requestLimit.toLocaleString());
                }
                const barEl = document.getElementById('usageBar');
                if (barEl && planData.requestLimit !== Infinity) {
                    const pct = Math.min(100, (planData.requestCount / planData.requestLimit) * 100);
                    barEl.style.width = pct + '%';
                }
            }
        } catch {}
    }

    function refreshAll() {
        if (!AUTH_KEY) return;
        document.getElementById('lastUpdated').textContent = 'Refreshing...';
        Promise.all([loadSummary(), loadSessions(), loadAnomalies(), loadTrend(), loadProviders(), loadTeams(), loadBudgets(), loadExplicitTeams(), loadKeys(), loadAuditLogs(), loadPlan()])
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