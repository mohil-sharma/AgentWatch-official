export const demoHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AgentWatch Dashboard</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script>
    function demoAlert(msg) { alert(msg); }
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: { sans: ['Inter', 'sans-serif'], mono: ['JetBrains Mono', 'monospace'] }
                }
            }
        }
    </script>
    <link rel="preload" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" as="style" onload="this.onload=null;this.rel='stylesheet'">
    <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"></noscript>
    <style>
        :root {
            --bg: #05070a; --surface: rgba(13, 17, 23, 0.7); --surface-2: rgba(17, 24, 32, 0.8);
            --border: rgba(255, 255, 255, 0.08); --border-hover: rgba(255, 255, 255, 0.2);
            --text: #F0F6FC; --text-dim: #8B949E; --text-muted: #484F58;
            --accent: #58A6FF;
            --green: #3FB950; --red: #F85149; --amber: #D29922; --cyan: #39D2C0; --purple: #BC8CFF;
        }
        body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, sans-serif; position: relative; }
        body::before { content: ""; position: fixed; inset: 0; background: radial-gradient(circle at 50% 0%, rgba(88,166,255,0.03), transparent 60%); z-index: -1; pointer-events: none; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: var(--bg); }
        ::-webkit-scrollbar-thumb { background: #1C2128; border-radius: 2px; }
        .stat-card { background: var(--surface); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border: 1px solid var(--border); border-radius: 12px; padding: 20px; transition: transform 0.3s cubic-bezier(0.16,1,0.3,1), border-color 0.3s ease, box-shadow 0.3s ease; box-shadow: 0 4px 20px rgba(0,0,0,0.2); }
        .stat-card:hover { border-color: var(--border-hover); transform: translateY(-2px); box-shadow: 0 8px 30px rgba(88,166,255,0.05); }
        .data-table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 13px; }
        .data-table th { text-align: left; padding: 12px 14px; border-bottom: 1px solid var(--border); color: var(--text-muted); font-weight: 500; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; cursor: pointer; user-select: none; transition: color 0.2s; }
        .data-table th:hover { color: var(--text-dim); }
        .data-table td { padding: 12px 14px; border-bottom: 1px solid rgba(255,255,255,0.03); transition: background 0.2s; }
        .data-table tr { transition: transform 0.2s ease, background 0.2s ease; }
        .data-table tbody tr:hover { transform: scale(1.005); }
        .data-table tbody tr:hover td { background: rgba(255,255,255,0.04); }
        .data-table tbody tr:hover td:first-child { border-top-left-radius: 6px; border-bottom-left-radius: 6px; }
        .data-table tbody tr:hover td:last-child { border-top-right-radius: 6px; border-bottom-right-radius: 6px; }
        .provider-badge { display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; box-shadow: inset 0 0 0 1px rgba(255,255,255,0.05); }
        .provider-openai { background: rgba(63,185,80,0.1); color: var(--green); border: 1px solid rgba(63,185,80,0.2); }
        .provider-anthropic { background: rgba(188,140,255,0.1); color: var(--purple); border: 1px solid rgba(188,140,255,0.2); }
        .provider-groq { background: rgba(88,166,255,0.1); color: var(--accent); border: 1px solid rgba(88,166,255,0.2); }
        .provider-xai { background: rgba(210,153,34,0.1); color: var(--amber); border: 1px solid rgba(210,153,34,0.2); }
        .provider-gemini { background: rgba(57,210,192,0.1); color: var(--cyan); border: 1px solid rgba(57,210,192,0.2); }
        .provider-azure { background: rgba(88,166,255,0.1); color: var(--accent); border: 1px solid rgba(88,166,255,0.2); }
        .provider-bedrock { background: rgba(255,153,0,0.1); color: #FF9900; border: 1px solid rgba(255,153,0,0.2); }
        .anomaly-card { background: var(--surface); backdrop-filter: blur(8px); border: 1px solid var(--border); border-radius: 10px; padding: 14px 18px; transition: transform 0.2s, box-shadow 0.2s; }
        .anomaly-card:hover { transform: translateY(-2px); box-shadow: 0 4px 15px rgba(0,0,0,0.3); }
        .anomaly-runaway { border-left: 3px solid var(--red); box-shadow: -4px 0 15px rgba(248,81,73,0.1); }
        .anomaly-warning { border-left: 3px solid var(--amber); box-shadow: -4px 0 15px rgba(210,153,34,0.1); }
        .chart-container {
            background: var(--surface);
            border: 1px solid var(--border);
            border-radius: 12px;
            padding: 20px;
            backdrop-filter: blur(12px);
            box-shadow: 0 4px 20px rgba(0,0,0,0.2);
            transition: all 0.3s cubic-bezier(0.16,1,0.3,1);
        }
        .chart-container:hover {
            border-color: rgba(255,255,255,0.12);
            box-shadow: 0 8px 30px rgba(0,0,0,0.3);
            transform: translateY(-2px);
        }
        .bar-chart-bar { transition: height 0.8s cubic-bezier(0.16,1,0.3,1), opacity 0.3s; }
        .bar-chart-bar:hover { opacity: 0.8; }
        .loading { opacity: 0.5; pointer-events: none; transition: opacity 0.3s; }
        .sidebar-link { display: flex; align-items: center; padding: 8px 12px; border-radius: 6px; font-size: 13px; font-weight: 500; color: var(--text-dim); cursor: pointer; transition: all 0.2s ease; margin-bottom: 2px; }
        .sidebar-link:hover { color: var(--text); background: rgba(255,255,255,0.06); transform: translateX(2px); }
        .sidebar-link.active { color: var(--text); background: rgba(88,166,255,0.1); font-weight: 600; border-left: 2px solid var(--accent); padding-left: 10px; }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulseGlow { 0% { box-shadow: 0 0 0 0 rgba(63, 185, 80, 0.4); } 70% { box-shadow: 0 0 0 6px rgba(63, 185, 80, 0); } 100% { box-shadow: 0 0 0 0 rgba(63, 185, 80, 0); } }
        .fade-in { animation: fadeInUp 0.5s cubic-bezier(0.16,1,0.3,1) forwards; }
        .pulse-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: var(--green); animation: pulseGlow 2s infinite; }

        /* Confirmation modal */
        .confirm-overlay { position: fixed; inset: 0; z-index: 9998; background: rgba(5,7,10,0.85); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; animation: fadeInUp 0.2s ease; }
        .confirm-box { background: var(--surface-2); border: 1px solid var(--border); border-radius: 14px; padding: 28px; max-width: 400px; width: 90%; box-shadow: 0 24px 64px rgba(0,0,0,0.5); }
    </style>
</head>
<body class="min-h-screen flex flex-col md:flex-row text-[13px] bg-[var(--bg)]">
    <!-- Sidebar -->
    <aside class="w-full md:w-64 shrink-0 flex flex-col border-b md:border-b-0 md:border-r border-[var(--border)] relative md:sticky top-0 md:h-screen h-auto z-40" style="background:var(--surface);">
        <div class="h-14 flex items-center justify-between px-4 border-b border-[var(--border)]">
            <a href="/" class="flex items-center gap-2 hover:opacity-80 transition-opacity" style="text-decoration:none;">
                <div class="logo-icon flex items-center justify-center rounded-lg" style="width:28px;height:28px;background:rgba(96,165,250,0.08);border:1px solid rgba(96,165,250,0.2);">
                    <svg width="18" height="18" viewBox="0 0 100 100" fill="white">
                        <path d="M50 12 L64 40 L36 40 Z"/>
                        <path d="M15 48 L48 48 L50 52 L52 48 L85 48 L85 60 L74 60 L86 84 L70 84 L58 60 L42 60 L30 84 L14 84 L26 60 L15 60 Z"/>
                    </svg>
                </div>
                <span class="font-bold tracking-tight text-white flex items-center text-sm">Agent<span style="color:var(--accent);">Watch</span></span>
            </a>
            <button onclick="document.getElementById('sidebarMenu').classList.toggle('hidden')" class="md:hidden p-2 text-[var(--text-muted)] hover:text-white transition-colors">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
            </button>
        </div>

        <div id="sidebarMenu" class="hidden md:block flex-1 overflow-y-auto px-3 py-4 md:py-0 md:pb-4 space-y-6">
            <div>
                <div class="px-2 mb-2 text-[11px] font-semibold tracking-wider uppercase" style="color:var(--text-muted);">Observe</div>
                <div class="space-y-0.5">
                    <div class="sidebar-link active" onclick="showTab('overview',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>Overview</div>
                    <div class="sidebar-link" onclick="showTab('sessions',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>Sessions</div>
                    <div class="sidebar-link" onclick="showTab('trend',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>Spend Trend</div>
                    <div class="sidebar-link" onclick="showTab('providers',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>Providers</div>
                    <div class="sidebar-link" onclick="showTab('teams',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>Spend by Team</div>
                    <div class="sidebar-link" onclick="showTab('advancedAnalytics',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>Advanced Analytics ✦</div>
                    <div class="sidebar-link" onclick="showTab('shadowAI',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>AI Tool Discovery ✦</div>
                </div>
            </div>

            <div>
                <div class="px-2 mb-2 text-[11px] font-semibold tracking-wider uppercase" style="color:var(--text-muted);">Protect & Control</div>
                <div class="space-y-0.5">
                    <div class="sidebar-link" onclick="showTab('policies',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>Policies ✦</div>
                    <div class="sidebar-link" onclick="showTab('anomalies',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>Anomalies ✦</div>
                    <div class="sidebar-link" onclick="showTab('budgets',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>Teams & Budgets ✦</div>
                    <div class="sidebar-link" onclick="showTab('keys',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg>Access Control ✦</div>
                    <div class="sidebar-link" onclick="showTab('audit',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>Audit Logs ✦</div>
                    <div class="sidebar-link" onclick="showTab('enterprise',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>Enterprise Hub ✦</div>
                </div>
            </div>

            <div>
                <div class="px-2 mb-2 text-[11px] font-semibold tracking-wider uppercase" style="color:var(--text-muted);">Account</div>
                <div class="space-y-0.5">
                    <div class="sidebar-link" onclick="showTab('billing',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>Billing</div>
                    <div class="sidebar-link" onclick="showTab('settings',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>Settings</div>
                </div>
            </div>
        </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 flex flex-col min-w-0">
        <header class="h-14 flex items-center justify-between px-6 border-b border-[var(--border)] sticky top-0 z-50" style="background:rgba(8,10,18,0.95);backdrop-filter:blur(12px);">
            <div class="flex items-center gap-3">
                <span class="text-[10px] font-mono px-2 py-0.5 rounded" style="background:rgba(255,107,53,0.12);border:1px solid rgba(255,107,53,0.3);color:#FF6B35;">DEMO MODE</span>
                <span class="text-[10px] font-mono px-2 py-0.5 rounded" style="background:rgba(63,185,80,0.1);border:1px solid rgba(63,185,80,0.2);color:var(--green);">DASHBOARD / <span id="currentSectionTitle">OVERVIEW</span></span>
            </div>
            <div class="flex items-center gap-2 sm:gap-3">
                <span id="lastUpdated" class="hidden sm:inline text-[11px] font-mono" style="color:var(--text-muted);"></span>
                <span id="keyDisplay" class="hidden sm:inline text-[11px] font-mono px-2 py-1 rounded" style="background:rgba(255,255,255,0.05);border:1px solid var(--border);color:var(--text-muted);">DEMO MODE</span>
                <button onclick="refreshAll()" class="text-[11px] sm:text-[12px] px-2 sm:px-3 py-1.5 rounded" style="background:rgba(255,255,255,0.05);border:1px solid var(--border);color:var(--text-dim);cursor:pointer;">Refresh</button>
            </div>
        </header>

        <div class="p-6 max-w-7xl mx-auto w-full">
            <!-- Summary Stats -->
            

        
        <!-- Overview Tab -->
        <div id="tab-overview" class="fade-in">
            <!-- Summary Stats -->
            <div id="summaryGrid" class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Total Spend</div>
                    <div class="text-2xl font-bold" style="color:var(--text);" id="statCost">$245.80</div>
                    <div class="text-[10px] font-mono mt-1" style="color:var(--green);">+12.3% vs prior 7d</div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Requests</div>
                    <div class="text-2xl font-bold" style="color:var(--text);" id="statRequests">142,050</div>
                    <div class="text-[10px] font-mono mt-1" style="color:var(--green);">+8.7% vs prior 7d</div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Sessions</div>
                    <div class="text-2xl font-bold" style="color:var(--text);" id="statSessions">845</div>
                    <div class="text-[10px] font-mono mt-1" style="color:var(--text-muted);">+3.1% vs prior 7d</div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Error Rate</div>
                    <div class="text-2xl font-bold" style="color:var(--text);" id="statErrors">1.20%</div>
                    <div class="text-[10px] font-mono mt-1" style="color:var(--green);">-0.5% vs prior 7d</div>
                </div>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">Model Usage Distribution</h3>
                    <div style="height:280px; position: relative;"><canvas id="chartModelDistribution"></canvas></div>
                </div>
                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">Spend by Team (USD)</h3>
                    <div style="height:280px; position: relative;"><canvas id="chartSpendByTeam"></canvas></div>
                </div>
            </div>
        </div>
<!-- Sessions Tab -->
        <div id="tab-sessions" class="hidden fade-in">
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
                    <tbody id="sessionsBody"></tbody>
                </table>
            </div>

            <!-- Governance Timeline -->
            <div class="chart-container overflow-x-auto mt-6">
                <div class="flex items-center justify-between mb-4">
                    <div class="text-sm font-semibold">Governance Timeline</div>
                    <div class="flex items-center gap-2">
                        <input type="text" id="timelineSessionId" placeholder="Session ID" class="bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-1.5 text-[11px] font-mono focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);width:200px;">
                        <button onclick="loadTimeline()" class="px-3 py-1.5 rounded text-[11px] font-semibold" style="background:var(--accent);color:#080A12;">Load Timeline</button>
                    </div>
                </div>
                <div id="timelineContent" class="text-[13px]" style="color:var(--text-dim);">
                    <p>Enter a session ID above to see the governance timeline — what was allowed, warned, and blocked.</p>
                </div>
            </div>
        </div>

        <!-- Policies Tab -->
        <div id="tab-policies" class="hidden fade-in relative" style="min-height: 400px;">
            <div class="flex justify-between items-center mb-6">
                <div>
                    <h2 class="text-lg font-bold">Policy Enforcement</h2>
                    <p class="text-[13px] text-[var(--text-dim)]">Create rules to block or alert on specific requests.</p>
                </div>
                <button onclick="alert('Demo mode: actions disabled')" class="px-3 py-1.5 rounded text-sm font-semibold flex items-center gap-2" style="background:var(--accent);color:#080A12;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg> Create Policy
                </button>
            </div>
            <div class="chart-container overflow-x-auto">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Policy Name</th>
                            <th>Action</th>
                            <th>Condition</th>
                            <th>Created</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody id="policiesBody"></tbody>
                </table>
            </div>
        </div>

        <!-- Anomalies Tab -->
        <div id="tab-anomalies" class="hidden fade-in relative" style="min-height: 400px;">
            <div class="space-y-3" id="anomaliesList"></div>
        </div>

        <!-- Spend Trend Tab -->
        <div id="tab-trend" class="hidden fade-in">
            <div class="chart-container">
                <div class="flex items-center justify-between mb-6">
                    <div class="text-sm font-semibold">Monthly Spend</div>
                </div>
                <div id="trendChart" class="flex items-end gap-2" style="height:200px;"></div>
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
                            <th onclick="sortTable('providersTable',2,'num')">Total Cost</th>
                            <th onclick="sortTable('providersTable',3,'num')">Requests</th>
                            <th onclick="sortTable('providersTable',4,'num')">Avg Latency</th>
                            <th onclick="sortTable('providersTable',5,'num')">Avg Proxy Overhead</th>
                            <th onclick="sortTable('providersTable',6,'num')">Errors</th>
                        </tr>
                    </thead>
                    <tbody id="providersBody"></tbody>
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
                    <tbody id="teamsBody"></tbody>
                </table>
            </div>
        </div>

        <!-- Team Budgets Tab -->
        <div id="tab-budgets" class="hidden fade-in relative">
            <div class="flex justify-between items-center mb-4">
                <div class="text-sm font-semibold">Registered Teams</div>
                <button onclick="alert('Demo mode: actions disabled')" class="px-3 py-1.5 rounded text-[12px] font-semibold border border-[var(--border)] hover:bg-[var(--surface-2)]">+ Create Team</button>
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
                    <tbody id="manageTeamsBody"></tbody>
                </table>
            </div>

            <div class="flex justify-between items-center mb-4 mt-8">
                <div class="text-sm font-semibold">Team Budgets ✦</div>
                <button onclick="alert('Demo mode: actions disabled')" class="px-3 py-1.5 rounded text-[12px] font-semibold" style="background:var(--accent);color:#080A12;">+ Set Budget</button>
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
                    <tbody id="budgetsBody"></tbody>
                </table>
            </div>

            <div class="flex justify-between items-center mb-4 mt-8">
                <div class="text-sm font-semibold">Agent Budgets ✦</div>
                <button onclick="alert('Demo mode: actions disabled')" class="px-3 py-1.5 rounded text-[12px] font-semibold" style="background:var(--accent);color:#080A12;">+ Set Agent Budget</button>
            </div>
            <div class="chart-container overflow-x-auto">
                <table class="data-table" id="agentBudgetsTable">
                    <thead>
                        <tr>
                            <th onclick="sortTable('agentBudgetsTable',0)">Team</th>
                            <th onclick="sortTable('agentBudgetsTable',1)">Agent</th>
                            <th onclick="sortTable('agentBudgetsTable',2,'num')">Budget (USD)</th>
                            <th onclick="sortTable('agentBudgetsTable',3,'num')">Current Spend</th>
                            <th onclick="sortTable('agentBudgetsTable',4,'num')">% Used</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="agentBudgetsBody"></tbody>
                </table>
            </div>
        </div>

        <!-- Access Control Tab -->
        <div id="tab-keys" class="hidden fade-in relative">
            <div class="flex justify-between items-center mb-4">
                <div class="text-sm font-semibold">Developer Keys ✦</div>
                <button onclick="alert('Demo mode: actions disabled')" class="px-3 py-1.5 rounded text-[12px] font-semibold" style="background:var(--accent);color:#080A12;">+ Generate Key</button>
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
                    <tbody id="keysBody"><tr><td colspan="7" class="text-center py-8" style="color:var(--text-muted);">Loading...</td></tr></tbody>
                </table>
            </div>
        </div>

        <!-- Audit Logs Tab -->
        <div id="tab-audit" class="hidden fade-in mt-8 relative">
            <div class="chart-container overflow-x-auto">
                <div class="flex items-center justify-between mb-4">
                    <div class="text-sm font-semibold">Audit Logs ✦</div>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Action</th>
                            <th>Details</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody id="auditBody"></tbody>
                </table>
            </div>
        </div>

        <!-- Advanced Analytics Tab -->
        <div id="tab-advancedAnalytics" class="hidden fade-in relative">
            <div class="flex justify-between items-center mb-6">
                <div class="text-sm font-semibold">Advanced Analytics ✦</div>
                <div class="flex gap-2">
                    <button onclick="loadAnalyticsForDays(7)" class="px-3 py-1.5 rounded text-[11px] font-semibold analytics-range-btn" data-days="7" style="background:var(--accent);color:#080A12;">7D</button>
                    <button onclick="loadAnalyticsForDays(14)" class="px-3 py-1.5 rounded text-[11px] font-semibold analytics-range-btn" data-days="14" style="background:rgba(255,255,255,0.05);color:var(--text-dim);border:1px solid var(--border);">14D</button>
                    <button onclick="loadAnalyticsForDays(30)" class="px-3 py-1.5 rounded text-[11px] font-semibold analytics-range-btn" data-days="30" style="background:rgba(255,255,255,0.05);color:var(--text-dim);border:1px solid var(--border);">30D</button>
                </div>
            </div>

            <!-- Governance Actions Summary -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4" id="govCardsRow">
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Requests Allowed</div>
                    <div class="text-2xl font-bold stat-value" id="govAllowed" style="color:var(--accent);">138,420</div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Requests Warned</div>
                    <div class="text-2xl font-bold stat-value" id="govWarned" style="color:var(--amber);">2,847</div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Requests Blocked</div>
                    <div class="text-2xl font-bold stat-value" id="govBlocked" style="color:var(--red);">783</div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Cost per Session</div>
                    <div class="text-2xl font-bold stat-value" id="costPerSession" style="color:var(--accent);">$0.2909</div>
                </div>
            </div>

            <!-- Charts Row 1 -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div class="chart-container">
                    <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">Daily Request Traffic</h3>
                    <div style="height:220px;"><canvas id="chartTraffic"></canvas></div>
                </div>
                <div class="chart-container">
                    <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">Cost by Model (USD)</h3>
                    <div style="height:220px;"><canvas id="chartCostByModel"></canvas></div>
                </div>
            </div>
            <!-- Charts Row 2 -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div class="chart-container">
                    <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">Avg Latency by Provider (ms)</h3>
                    <div style="height:220px;"><canvas id="chartLatency"></canvas></div>
                </div>
                <div class="chart-container">
                    <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">Token Efficiency</h3>
                    <div style="height:220px;"><canvas id="chartTokens"></canvas></div>
                </div>
            </div>
            <!-- Charts Row 3 -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="chart-container">
                    <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">Governance Actions</h3>
                    <div style="height:220px;"><canvas id="chartGovernance"></canvas></div>
                </div>
                <div class="chart-container">
                    <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">Cost by Team (USD)</h3>
                    <div style="height:220px;"><canvas id="chartCostByTeam"></canvas></div>
                </div>
            </div>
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
        </div>

        <!-- Enterprise Tab -->
        <div id="tab-enterprise" class="hidden fade-in">
            <div class="flex justify-between items-center mb-6">
                <div class="text-sm font-semibold">Enterprise Features</div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">SLA Status</h3>
                    <div id="slaStatus" class="space-y-3">
                        <div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Uptime</span><span class="text-white">99.987%</span></div>
                        <div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Target</span><span class="text-white">99.9%</span></div>
                        <div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Avg Latency</span><span class="text-white">245ms</span></div>
                        <div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">P99 Latency</span><span class="text-white">890ms</span></div>
                        <div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Downtime</span><span style="color:var(--green);">5.4 min</span></div>
                    </div>
                </div>
                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">SOC 2 Compliance</h3>
                    <div class="space-y-3">
                        <a href="#" onclick="alert('Demo mode: export disabled');return false" class="block px-4 py-3 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] transition-colors text-[13px]" style="color:var(--text);">Download SOC 2 Evidence Export</a>
                        <div class="text-[11px] text-[var(--text-muted)]">Generates a compliance evidence pack with access logs, auth events, and control status.</div>
                    </div>
                </div>
                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">SSO Configuration</h3>
                    <div id="ssoStatus" class="space-y-3">
                        <div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Status</span><span style="color:var(--green);">Configured</span></div>
                        <div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Protocol</span><span class="text-white">SAML 2.0</span></div>
                        <div class="text-[11px] text-[var(--text-muted)]">XML signature verification enabled.</div>
                    </div>
                </div>
                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">Data Residency</h3>
                    <div id="residencyStatus" class="space-y-3">
                        <div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Region</span><span class="text-white">US-EAST</span></div>
                        <div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Enforced</span><span style="color:var(--green);">Yes</span></div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Billing Tab -->
        <div id="tab-billing" class="hidden fade-in">
            <div class="flex justify-between items-center mb-6">
                <div class="text-sm font-semibold">Billing & Subscription</div>
                <div class="px-3 py-1.5 rounded-full text-[11px] font-mono border border-[var(--border)] bg-[rgba(255,255,255,0.02)] text-[var(--text-dim)]">Current Plan: <span id="currentPlan" class="text-white font-semibold">Free Tier</span></div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="chart-container relative overflow-hidden" id="billingUpgradeContainer">
                    <div id="dashboardPromoBanner" class="mb-4 p-3 rounded-lg text-[12px] flex items-center gap-2" style="background:rgba(255,107,53,0.08);border:1px solid rgba(255,107,53,0.25);">
                        <span class="text-base">&#127881;</span>
                        <span class="text-[var(--text-dim)]">Product Hunt Launch — <strong class="text-[#FF6B35]">50% OFF</strong> first month with code <code class="px-1.5 py-0.5 rounded text-[11px] font-bold bg-[rgba(255,107,53,0.15)] text-[#FF6B35]">PH50</code></span>
                    </div>
                    <h3 class="text-lg font-bold mb-2">Upgrade Plan</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-6">Upgrade to the Pro tier for Advanced Analytics, 500,000 requests/mo, caching, and failover routing.</p>

                    <div class="border border-[var(--border)] rounded-xl p-5 mb-6 relative overflow-hidden bg-[rgba(255,255,255,0.02)]">
                        <div class="flex justify-between items-center mb-4">
                            <div>
                                <h4 class="text-lg font-bold text-[var(--text)]">Pro Plan</h4>
                                <p class="text-xs text-[var(--text-muted)]">Billed monthly</p>
                            </div>
                            <div class="text-right">
                                <span id="dashboardPromoPrice" class="hidden text-sm text-[#FF6B35] font-bold mr-2 line-through">$99</span>
                                <span id="dashboardDiscountedPrice" class="hidden text-2xl font-bold text-[var(--green)]">$49.50</span>
                                <span id="dashboardNormalPrice" class="text-2xl font-bold text-[var(--accent)]">$99</span>
                                <span class="text-xs text-[var(--text-muted)]">/mo</span>
                            </div>
                        </div>
                        <ul class="space-y-2 text-[13px] text-[var(--text-dim)]">
                            <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> 500,000 Requests / mo</li>
                            <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Advanced Dashboard Analytics</li>
                            <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Edge Prompt Caching</li>
                            <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Provider Failover Routing</li>
                            <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Quadratic Loop Detection</li>
                            <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Real-time Slack Webhooks</li>
                            <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Custom Anomaly Rules</li>
                        </ul>
                    </div>

                    <div id="dashboardPromoInput" class="mb-4">
                        <div class="flex gap-2">
                            <input type="text" id="dashboardPromoCodeInput" placeholder="Promo code" class="flex-1 px-3 py-2 rounded-lg text-[13px] bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:border-[var(--accent)]">
                            <button id="dashboardPromoApplyBtn" onclick="applyDashboardPromo()" class="px-4 py-2 rounded-lg text-[13px] font-semibold bg-[var(--accent)] text-[#080A12] hover:opacity-90 transition-opacity">Apply</button>
                        </div>
                        <p id="dashboardPromoError" class="text-[12px] text-[var(--red)] mt-1 hidden"></p>
                    </div>

                    <div class="flex flex-col gap-3">
                        <button onclick="alert('Demo mode: payments disabled')" class="w-full py-3 rounded-lg text-sm font-bold transition-all" style="background:var(--accent);color:#080A12;">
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
                                <span id="usageCount" class="text-[var(--text-muted)]">42,350 / 50,000</span>
                            </div>
                            <div class="w-full h-2 bg-[var(--surface-2)] rounded-full overflow-hidden">
                                <div id="usageBar" class="h-full rounded-full transition-all" style="width: 84.7%; background: var(--amber);"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">Payment History</h3>
                    <div id="paymentHistoryContent" class="flex flex-col items-center justify-center h-40 text-center">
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

        <!-- Settings Tab -->
        <div id="tab-settings" class="hidden fade-in">
            <div class="flex justify-between items-center mb-6">
                <div class="text-sm font-semibold">Workspace Settings</div>
            </div>

            <div class="space-y-6">
                <!-- Developer Setup -->
                <div class="chart-container relative overflow-hidden">
                    <h3 class="text-base font-bold mb-2" style="color:var(--blue);">Developer Setup</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-4">Integrate AgentWatch into your existing workflow by pointing your SDKs to the proxy endpoint.</p>
                    <div class="mb-4">
                        <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Proxy Base URL</label>
                        <div class="flex gap-2">
                            <input type="text" readonly value="https://api.agent-watch.dev/v1/proxy/openai" class="flex-1 bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-[13px] font-mono focus:outline-none" style="color:var(--text-bright);">
                            <button onclick="alert('Demo mode: clipboard disabled')" class="px-3 py-2 rounded text-sm text-[var(--text-dim)] hover:text-[var(--text)] border border-[var(--border)] bg-[rgba(255,255,255,0.02)] transition-all">Copy</button>
                        </div>
                    </div>
                </div>

                <!-- Performance -->
                <div class="chart-container relative overflow-hidden">
                    <h3 class="text-base font-bold mb-2">Performance</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-4">Optimize response times with edge caching.</p>
                    <div class="mb-4">
                        <label class="flex items-center gap-3 cursor-not-allowed opacity-70">
                            <input type="checkbox" checked disabled class="w-4 h-4 accent-[var(--accent)]">
                            <div>
                                <span class="text-sm font-medium">Edge Prompt Caching</span>
                                <span class="pro-badge text-[9px] font-bold px-1 py-0.5 rounded ml-2" style="background:rgba(210,153,34,0.15);color:var(--amber);border:1px solid rgba(210,153,34,0.3);">PRO</span>
                                <p class="text-xs text-[var(--text-muted)] mt-0.5">Cache identical prompts at the edge for faster responses and lower costs.</p>
                            </div>
                        </label>
                    </div>
                    <div class="mt-4 flex justify-end">
                        <button onclick="alert('Demo mode: settings saved (simulated)')" class="px-4 py-2 rounded text-sm font-semibold transition-all" style="background:var(--accent);color:#080A12;">Save Performance Settings</button>
                    </div>
                </div>

                <!-- Global Alert Preferences -->
                <div class="chart-container relative overflow-hidden">
                    <h3 class="text-base font-bold mb-2">Global Alert Preferences</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-4">Configure default thresholds and where you want to receive notifications.</p>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Alert Email Address</label>
                            <input type="email" id="alertEmail" value="team@demo.com" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                        </div>
                        <div>
                            <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Default Warning Threshold (%)</label>
                            <input type="number" id="alertThreshold" value="80" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                        </div>
                    </div>
                    <div class="mb-4">
                        <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Slack Webhook URL <span class="pro-badge text-[9px] font-bold px-1 py-0.5 rounded ml-1" style="background:rgba(210,153,34,0.15);color:var(--amber);border:1px solid rgba(210,153,34,0.3);">PRO</span></label>
                        <input type="text" id="slackWebhookUrl" placeholder="https://hooks.slack.com/services/..." class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                    </div>
                    <div class="flex gap-3">
                        <button onclick="alert('Demo mode: settings saved (simulated)')" class="px-4 py-2 rounded text-sm font-semibold transition-all" style="background:var(--accent);color:#080A12;">Save Alert Settings</button>
                    </div>
                </div>

                <!-- Data & Privacy -->
                <div class="chart-container relative overflow-hidden">
                    <h3 class="text-base font-bold mb-2">Data & Privacy</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-4">Manage how long your session logs and metadata are retained.</p>
                    <div class="mb-6">
                        <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-2">Data Retention Policy <span class="pro-badge text-[9px] font-bold px-1 py-0.5 rounded ml-1" style="background:rgba(210,153,34,0.15);color:var(--amber);border:1px solid rgba(210,153,34,0.3);">PRO</span></label>
                        <select id="dataRetention" class="w-full md:w-1/2 bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                            <option value="0" selected>Zero Data Retention (Log metadata only)</option>
                            <option value="7">7 Days</option>
                            <option value="30">30 Days</option>
                        </select>
                    </div>
                    <div class="flex gap-3">
                        <button onclick="alert('Demo mode: settings saved (simulated)')" class="px-4 py-2 rounded text-sm font-semibold transition-all" style="background:var(--accent);color:#080A12;">Save Privacy Policy</button>
                        <button onclick="alert('Demo mode: export disabled')" class="px-4 py-2 rounded text-sm text-[var(--text-dim)] hover:text-[var(--text)] border border-[var(--border)] bg-[rgba(255,255,255,0.02)] transition-all flex items-center gap-2">
                            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                            Export Session Logs
                        </button>
                    </div>
                </div>

                <!-- Security & Governance -->
                <div class="chart-container relative overflow-hidden">
                    <h3 class="text-base font-bold mb-2">Security & Governance</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-4">Configure how AgentWatch handles policy violations. Start with Soft mode to see warnings before enabling blocking.</p>
                    <div class="mb-4">
                        <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-2">Governance Mode</label>
                        <div class="flex flex-col gap-2">
                            <label class="flex items-center gap-3 cursor-not-allowed opacity-70 p-2 rounded">
                                <input type="radio" name="governanceMode" value="observe" class="w-4 h-4 accent-[var(--accent)]" disabled>
                                <div>
                                    <span class="text-sm font-medium">Observe</span>
                                    <p class="text-xs text-[var(--text-muted)]">Log everything, block nothing. See what would be blocked.</p>
                                </div>
                            </label>
                            <label class="flex items-center gap-3 cursor-not-allowed opacity-70 p-2 rounded" style="background:rgba(255,255,255,0.02);">
                                <input type="radio" name="governanceMode" value="soft" checked disabled class="w-4 h-4 accent-[var(--accent)]">
                                <div>
                                    <span class="text-sm font-medium">Soft <span class="text-[10px] px-1 py-0.5 rounded" style="background:rgba(52,211,153,0.15);color:var(--green);">DEFAULT</span></span>
                                    <p class="text-xs text-[var(--text-muted)]">Warn agent via context + alert human. Nothing blocked until you enable Hard.</p>
                                </div>
                            </label>
                            <label class="flex items-center gap-3 cursor-not-allowed opacity-70 p-2 rounded">
                                <input type="radio" name="governanceMode" value="hard" class="w-4 h-4 accent-[var(--accent)]" disabled>
                                <div>
                                    <span class="text-sm font-medium">Hard</span>
                                    <p class="text-xs text-[var(--text-muted)]">Block requests that exceed policies. Use after validating detection accuracy.</p>
                                </div>
                            </label>
                        </div>
                    </div>
                    <div class="mb-4">
                        <label class="flex items-center gap-3 cursor-not-allowed opacity-70">
                            <input type="checkbox" disabled class="w-4 h-4 accent-[var(--accent)]">
                            <div>
                                <span class="text-sm font-medium">Block on PII Detection</span>
                                <p class="text-xs text-[var(--text-muted)] mt-0.5">Reject requests containing emails, SSNs, credit cards, API keys. Only active in Hard mode.</p>
                            </div>
                        </label>
                    </div>
                    <div class="mb-4">
                        <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Loop Detection Action</label>
                        <select disabled class="w-full md:w-1/2 bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                            <option value="block" selected>Block (reject request with 429)</option>
                            <option value="alert">Alert Only (log and continue)</option>
                        </select>
                    </div>
                    <div class="flex gap-3">
                        <button onclick="alert('Demo mode: settings saved (simulated)')" class="px-4 py-2 rounded text-sm font-semibold transition-all" style="background:var(--accent);color:#080A12;">Save Security Settings</button>
                    </div>
                </div>

                <!-- Danger Zone -->
                <div class="chart-container relative overflow-hidden border-red-900/30">
                    <h3 class="text-base font-bold mb-2" style="color:var(--red);">Danger Zone</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-6">Destructive actions for your workspace.</p>
                    <div class="flex flex-col gap-4">
                        <div class="flex items-center justify-between p-4 rounded-lg border border-red-900/20 bg-red-900/5">
                            <div>
                                <div class="font-semibold text-sm" style="color:var(--red);">Reset Workspace Data</div>
                                <div class="text-xs mt-1" style="color:var(--text-muted);">Permanently delete all session logs, analytics, and spending history. API Keys and Teams will remain.</div>
                            </div>
                            <button onclick="alert('Demo mode: action disabled')" class="px-4 py-2 rounded text-sm font-semibold border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-all whitespace-nowrap">Reset Data</button>
                        </div>
                        <div class="flex items-center justify-between p-4 rounded-lg border border-red-900/20 bg-red-900/5">
                            <div>
                                <div class="font-semibold text-sm" style="color:var(--red);">Delete Workspace</div>
                                <div class="text-xs mt-1" style="color:var(--text-muted);">Permanently delete this workspace and all associated data. This action cannot be undone.</div>
                            </div>
                            <button onclick="alert('Demo mode: action disabled')" class="px-4 py-2 rounded text-sm font-semibold border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-all whitespace-nowrap">Delete Workspace</button>
                        </div>
                    </div>
                </div>
            </div>
            <div id="settingsStatus" class="mt-4 text-xs font-mono h-4 text-center"></div>
        </div>

    <!-- AI Tool Discovery Tab -->
        <div id="tab-shadowAI" class="hidden fade-in relative">
            <div class="flex justify-between items-center mb-6">
                <div class="text-sm font-semibold">AI Tool Discovery</div>
                <div class="flex gap-2">
                    <button onclick="loadShadowAI(7)" class="px-3 py-1.5 rounded text-[11px] font-semibold shadow-ai-range-btn" data-days="7" style="background:var(--accent);color:#080A12;">7D</button>
                    <button onclick="loadShadowAI(14)" class="px-3 py-1.5 rounded text-[11px] font-semibold shadow-ai-range-btn" data-days="14" style="background:rgba(255,255,255,0.05);color:var(--text-dim);border:1px solid var(--border);">14D</button>
                    <button onclick="loadShadowAI(30)" class="px-3 py-1.5 rounded text-[11px] font-semibold shadow-ai-range-btn" data-days="30" style="background:rgba(255,255,255,0.05);color:var(--text-dim);border:1px solid var(--border);">30D</button>
                </div>
            </div>

            <!-- Summary Cards -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">AI Tools Detected</div>
                    <div class="text-2xl font-bold stat-value" id="shadowAITools" style="color:var(--text);">0</div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Total Requests</div>
                    <div class="text-2xl font-bold stat-value" id="shadowAIRequests" style="color:var(--text);">0</div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Total Cost</div>
                    <div class="text-2xl font-bold stat-value" id="shadowAICost" style="color:var(--text);">$0</div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Risk Score</div>
                    <div class="text-2xl font-bold stat-value" id="shadowAIRisk" style="color:var(--text);">0</div>
                </div>
            </div>

            <!-- Tool Usage Table -->
            <div class="chart-container">
                <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">AI Tool Usage by Provider</h3>
                <div class="overflow-x-auto">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Provider</th>
                                <th>Models Used</th>
                                <th style="text-align:right">Requests</th>
                                <th style="text-align:right">Cost</th>
                                <th>Last Seen</th>
                            </tr>
                        </thead>
                        <tbody id="shadowAITableBody">
                            <tr><td colspan="5" class="text-center py-8 text-sm text-[var(--text-dim)]">No AI tool usage detected yet.</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Risk Assessment -->
            <div class="chart-container mt-4">
                <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">Risk Assessment</h3>
                <div id="shadowAIRiskAssessment" class="text-sm" style="color:var(--text-dim);">
                    <p>Analyzing usage patterns...</p>
                </div>
            </div>
        </div>
        </div>
    </main>

    <script>
    function demoAlert(msg) { alert(msg); }
    var _dmo = 'Demo mode: actions disabled';

    let currentTab = 'overview';

    function esc(str) {
        if (str == null) return '';
        return String(str).replace(/&/g, '&amp;').replace(new RegExp(String.fromCharCode(60), 'g'), '&lt;').replace(new RegExp(String.fromCharCode(62), 'g'), '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    // Confirmation modal (styled, not native confirm)
    function confirmAction(message, onConfirm) {
        var overlay = document.createElement('div'); overlay.className = 'confirm-overlay';
        overlay.innerHTML = '<div class="confirm-box"><p class="text-sm mb-6" style="color:var(--text-dim);line-height:1.6;">' + esc(message) + '</p><div class="flex justify-end gap-3"><button class="cancel-btn px-4 py-2 rounded text-sm" style="color:var(--text-muted);border:1px solid var(--border);">Cancel</button><button class="confirm-btn px-4 py-2 rounded text-sm font-semibold" style="background:var(--red);color:#fff;">Confirm</button></div></div>';
        document.body.appendChild(overlay);
        overlay.querySelector('.cancel-btn').onclick = function() { overlay.remove(); };
        overlay.querySelector('.confirm-btn').onclick = function() { overlay.remove(); onConfirm(); };
        overlay.addEventListener('click', function(e) { if (e.target === overlay) overlay.remove(); });
    }

    // Mock Data
    const MOCK = {
        sessions: [
            { session_id: 'sess_live_a1b2c3d4e5f67890', team: 'Frontend', provider: 'openai', model: 'gpt-4o', estimated_cost_usd: 12.4523, request_count: 520, total_tokens: 1250000 },
            { session_id: 'sess_live_f0e1d2c3b4a59687', team: 'Data Science', provider: 'anthropic', model: 'claude-sonnet-4-20250514', estimated_cost_usd: 4.2018, request_count: 140, total_tokens: 450000 },
            { session_id: 'sess_live_q9w8e7r6t5y4u3i2', team: 'Backend', provider: 'openai', model: 'gpt-4o-mini', estimated_cost_usd: 28.9047, request_count: 1200, total_tokens: 3800000 },
            { session_id: 'sess_live_m3n4o5p6q7r8s9t0', team: 'Frontend', provider: 'gemini', model: 'gemini-2.5-flash', estimated_cost_usd: 0.8732, request_count: 890, total_tokens: 320000 },
            { session_id: 'sess_live_z1x2c3v4b5n6m7l8', team: 'Marketing', provider: 'openai', model: 'gpt-4o', estimated_cost_usd: 7.6290, request_count: 312, total_tokens: 890000 },
            { session_id: 'sess_live_h9g8f7e6d5c4b3a2', team: 'Data Science', provider: 'anthropic', model: 'claude-3-5-sonnet-latest', estimated_cost_usd: 15.3400, request_count: 680, total_tokens: 2100000 },
            { session_id: 'sess_live_p0o9i8u7y6t5r4e3', team: 'Backend', provider: 'groq', model: 'llama-3.3-70b-versatile', estimated_cost_usd: 1.2050, request_count: 2400, total_tokens: 5600000 },
            { session_id: 'sess_live_w2q1a2s3d4f5g6h7', team: 'Marketing', provider: 'openai', model: 'gpt-4o-mini', estimated_cost_usd: 3.4780, request_count: 540, total_tokens: 1200000 },
            { session_id: 'sess_live_j5k6l7z8x9c0v1b2', team: 'Frontend', provider: 'anthropic', model: 'claude-sonnet-4-20250514', estimated_cost_usd: 9.1200, request_count: 290, total_tokens: 780000 },
            { session_id: 'sess_live_n8m7b6v5c4x3z2a1', team: 'Backend', provider: 'gemini', model: 'gemini-2.5-pro', estimated_cost_usd: 5.6300, request_count: 180, total_tokens: 650000 }
        ],
        policies: [
            { name: 'Block gpt-5.5 series', action: 'block', condition: { model: 'gpt-5.5' }, created_at: new Date(Date.now() - 172800000).toISOString() },
            { name: 'Block anthropic provider', action: 'block', condition: { provider: 'anthropic' }, created_at: new Date(Date.now() - 604800000).toISOString() },
            { name: 'Alert on expensive models', action: 'alert', condition: { model: 'gpt-4o' }, created_at: new Date(Date.now() - 2592000000).toISOString() },
            { name: 'Rate limit by IP', action: 'block', condition: {}, created_at: new Date(Date.now() - 3456000000).toISOString() }
        ],
        anomalies: [
            { session_id: 'sess_live_q9w8e7r6t5y4u3i2', alert_type: 'runaway_detected', team: 'Backend', iteration_index: 112, growth_ratio: 15.0, request_started_at: new Date(Date.now() - 7200000).toISOString() },
            { session_id: 'sess_live_m3n4o5p6q7r8s9t0', alert_type: 'warning', team: 'Frontend', iteration_index: 45, growth_ratio: 2.5, request_started_at: new Date(Date.now() - 1800000).toISOString() },
            { session_id: 'sess_live_h9g8f7e6d5c4b3a2', alert_type: 'warning', team: 'Data Science', iteration_index: 32, growth_ratio: 1.9, request_started_at: new Date(Date.now() - 86400000).toISOString() }
        ],
        spendTrend: [
            { month: '2026-01', total_cost: 45.20 }, { month: '2026-02', total_cost: 82.50 }, { month: '2026-03', total_cost: 120.10 },
            { month: '2026-04', total_cost: 165.40 }, { month: '2026-05', total_cost: 210.80 }, { month: '2026-06', total_cost: 245.80 }
        ],
        providers: [
            { provider: 'openai', estimated_cost_usd: 180.5047, model: 'gpt-4o', request_count: 85000, avg_latency_ms: 450, avg_proxy_overhead_ms: 12, error_count: 12 },
            { provider: 'anthropic', estimated_cost_usd: 45.2018, model: 'claude-sonnet-4-20250514', request_count: 35000, avg_latency_ms: 380, avg_proxy_overhead_ms: 8, error_count: 2 },
            { provider: 'gemini', estimated_cost_usd: 20.1032, model: 'gemini-2.5-flash', request_count: 22050, avg_latency_ms: 310, avg_proxy_overhead_ms: 15, error_count: 0 }
        ],
        teams: [
            { team: 'Frontend', request_count: 52000, total_tokens: 45000000, estimated_cost_usd: 120.4023 },
            { team: 'Data Science', request_count: 14000, total_tokens: 89000000, estimated_cost_usd: 85.1018 },
            { team: 'Backend', request_count: 58200, total_tokens: 62000000, estimated_cost_usd: 28.9047 },
            { team: 'Marketing', request_count: 17850, total_tokens: 2090000, estimated_cost_usd: 11.1070 }
        ],
        manageTeams: [
            { name: 'Frontend', created_at: new Date(Date.now() - 2592000000).toISOString() },
            { name: 'Data Science', created_at: new Date(Date.now() - 1296000000).toISOString() },
            { name: 'Backend', created_at: new Date(Date.now() - 4320000000).toISOString() },
            { name: 'Marketing', created_at: new Date(Date.now() - 864000000).toISOString() }
        ],
        budgets: [
            { team: 'Frontend', monthly_budget_usd: 200.00, current_spend: 120.40, pct_used: 60, status: 'ok', hard_stop: true },
            { team: 'Data Science', monthly_budget_usd: 100.00, current_spend: 85.10, pct_used: 85, status: 'warning', hard_stop: false },
            { team: 'Backend', monthly_budget_usd: 50.00, current_spend: 28.90, pct_used: 58, status: 'ok', hard_stop: true }
        ],
        agentBudgets: [
            { team: 'Frontend', agent_name: 'code-assistant', monthly_budget_usd: 50.00, current_spend: 12.45, pct_used: 24.9, status: 'ok' },
            { team: 'Data Science', agent_name: 'data-pipeline', monthly_budget_usd: 80.00, current_spend: 72.30, pct_used: 90.4, status: 'warning' },
            { team: 'Backend', agent_name: 'api-proxy', monthly_budget_usd: 30.00, current_spend: 8.20, pct_used: 27.3, status: 'ok' }
        ],
        keys: [
            { name: 'Production Proxy', role: 'admin', team_id: 'Frontend', key_prefix: 'aw_live_prod...', status: 'active', created_at: new Date(Date.now() - 5000000000).toISOString() },
            { name: 'CI/CD Pipeline', role: 'developer', team_id: null, key_prefix: 'aw_live_ci...', status: 'active', created_at: new Date(Date.now() - 1000000000).toISOString() },
            { name: 'Staging Test', role: 'developer', team_id: 'Backend', key_prefix: 'aw_live_stg...', status: 'active', created_at: new Date(Date.now() - 2500000000).toISOString() }
        ],
        auditLogs: [
            { action: 'key_created', actor: 'dashboard_user', resource: 'key: aw_live_prod...', metadata: '{"name":"Production Proxy","role":"admin"}', created_at: new Date(Date.now() - 1000000000).toISOString() },
            { action: 'budget_updated', actor: 'dashboard_user', resource: 'team: Data Science', metadata: '{"monthly_budget_usd":100}', created_at: new Date(Date.now() - 2000000000).toISOString() },
            { action: 'policy_created', actor: 'dashboard_user', resource: 'rule: block_gpt55', metadata: '{"action":"block","model":"gpt-5.5"}', created_at: new Date(Date.now() - 3000000000).toISOString() },
            { action: 'anomaly_detected', actor: 'system', resource: 'sess_q9w8e7r6t5y4u3i2', metadata: '{"reason":"Runaway loop detected at iteration 112"}', created_at: new Date(Date.now() - 7200000).toISOString() },
            { action: 'team_created', actor: 'dashboard_user', resource: 'team: Marketing', metadata: '{"created_by":"admin@demo.com"}', created_at: new Date(Date.now() - 864000000).toISOString() }
        ]
    };

    // --- Rendering Functions ---

    function renderSessions() {
        var tbody = document.getElementById('sessionsBody');
        tbody.innerHTML = MOCK.sessions.map(function(s) {
            return '<tr>'
                + '<td class="font-mono text-xs">' + esc((s.session_id || 'direct').slice(0, 20)) + '</td>'
                + '<td>' + esc(s.team || '-') + '</td>'
                + '<td><span class="provider-badge provider-' + esc(s.provider) + '">' + esc(s.provider) + '</span></td>'
                + '<td class="font-mono text-xs">' + esc(s.model || '-') + '</td>'
                + '<td class="font-mono font-semibold" style="color:var(--green);">$' + (s.estimated_cost_usd || 0).toFixed(4) + '</td>'
                + '<td class="font-mono">' + (s.request_count || 0) + '</td>'
                + '<td class="font-mono">' + (s.total_tokens || 0).toLocaleString() + '</td>'
                + '</tr>';
        }).join('');
    }

    function renderPolicies() {
        var tbody = document.getElementById('policiesBody');
        tbody.innerHTML = MOCK.policies.map(function(p) {
            var cond = 'All Requests';
            if (p.condition && p.condition.model) cond = 'model == "' + esc(p.condition.model) + '"';
            else if (p.condition && p.condition.provider) cond = 'provider == "' + esc(p.condition.provider) + '"';
            return '<tr>'
                + '<td><div class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg> <span class="font-semibold">' + esc(p.name) + '</span></div></td>'
                + '<td><span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded ' + (p.action === 'block' ? 'bg-red-900/30 text-red-400' : 'bg-amber-900/30 text-amber-400') + '">' + esc(p.action) + '</span></td>'
                + '<td><span class="font-mono text-xs text-[var(--text-dim)]">' + cond + '</span></td>'
                + '<td><span class="text-xs text-[var(--text-muted)]">' + new Date(p.created_at).toLocaleDateString() + '</span></td>'
                + '<td><button onclick="demoAlert(_dmo)" class="text-xs text-[var(--red)] hover:underline opacity-50 cursor-not-allowed">Delete</button></td>'
                + '</tr>';
        }).join('');
    }

    function renderAnomalies() {
        var el = document.getElementById('anomaliesList');
        el.innerHTML = MOCK.anomalies.map(function(a) {
            var isRunaway = a.alert_type === 'runaway_detected';
            return '<div class="anomaly-card anomaly-' + (isRunaway ? 'runaway' : 'warning') + '">'
                + '<div class="flex items-center justify-between"><div class="flex items-center gap-3">'
                + '<span class="text-xs font-mono font-semibold" style="color:' + (isRunaway ? 'var(--red)' : 'var(--amber)') + ';">' + (isRunaway ? 'RUNAWAY' : 'WARNING') + '</span>'
                + '<span class="font-mono text-xs">' + esc((a.session_id || '').slice(0, 20)) + '</span>'
                + '<span class="text-xs" style="color:var(--text-muted);">' + esc(a.team || '') + '</span></div>'
                + '<div class="text-right"><div class="text-xs font-mono" style="color:var(--text-muted);">iter ' + a.iteration_index + ' &middot; ' + a.growth_ratio + 'x growth</div>'
                + '<div class="text-[10px] font-mono" style="color:var(--text-muted);">' + new Date(a.request_started_at).toLocaleString() + '</div></div></div></div>';
        }).join('');
    }

    function renderTrend() {
        var months = MOCK.spendTrend;
        var el = document.getElementById('trendChart');
        var maxCost = Math.max.apply(null, months.map(function(m) { return m.total_cost || 0; }).concat([0.01]));
        el.innerHTML = months.map(function(m) {
            var h = Math.max(4, ((m.total_cost || 0) / maxCost) * 180);
            return '<div class="flex flex-col items-center gap-1 flex-1">'
                + '<div class="text-[10px] font-mono font-semibold" style="color:var(--green);">$' + (m.total_cost || 0).toFixed(2) + '</div>'
                + '<div class="bar-chart-bar w-full rounded-t" style="height:' + h + 'px;background:var(--accent);min-width:20px;max-width:40px;"></div>'
                + '<div class="text-[10px] font-mono" style="color:var(--text-muted);">' + m.month.slice(5) + '</div></div>';
        }).join('');
    }

    function renderProviders() {
        var tbody = document.getElementById('providersBody');
        tbody.innerHTML = MOCK.providers.map(function(p) {
            return '<tr>'
                + '<td><span class="provider-badge provider-' + esc(p.provider) + '">' + esc(p.provider) + '</span></td>'
                + '<td><span class="text-xs font-mono" style="color:var(--text-dim);">' + esc(p.model || '-') + '</span></td>'
                + '<td><span class="font-mono text-xs font-semibold" style="color:var(--green);">$' + (p.estimated_cost_usd || 0).toFixed(4) + '</span></td>'
                + '<td><span class="font-mono text-sm">' + (p.request_count || 0).toLocaleString() + '</span></td>'
                + '<td><span class="font-mono text-sm">' + (p.avg_latency_ms || 0) + 'ms</span></td>'
                + '<td><span class="font-mono text-sm">' + (p.avg_proxy_overhead_ms || 0) + 'ms</span></td>'
                + '<td><span class="font-mono text-sm" style="color:' + ((p.error_count || 0) > 0 ? 'var(--red)' : 'var(--green)') + ';">' + (p.error_count || 0) + '</span></td>'
                + '</tr>';
        }).join('');
    }

    function renderTeams() {
        var tbody = document.getElementById('teamsBody');
        tbody.innerHTML = MOCK.teams.map(function(t) {
            return '<tr>'
                + '<td><span class="font-mono text-xs font-semibold" style="color:var(--accent);">' + esc(t.team) + '</span></td>'
                + '<td><span class="font-mono text-sm">' + (t.request_count || 0).toLocaleString() + '</span></td>'
                + '<td><span class="font-mono text-sm">' + (t.total_tokens || 0).toLocaleString() + '</span></td>'
                + '<td><span class="font-mono text-xs font-semibold" style="color:var(--green);">$' + (t.estimated_cost_usd || 0).toFixed(4) + '</span></td>'
                + '</tr>';
        }).join('');
    }

    function renderManageTeams() {
        var tbody = document.getElementById('manageTeamsBody');
        tbody.innerHTML = MOCK.manageTeams.map(function(t) {
            return '<tr>'
                + '<td><span class="font-mono text-xs font-semibold" style="color:var(--accent);">' + esc(t.name) + '</span></td>'
                + '<td><span class="text-xs text-[var(--text-muted)]">' + new Date(t.created_at).toLocaleDateString() + '</span></td>'
                + '<td><button class="text-xs text-red-500 hover:text-red-400 opacity-50 cursor-not-allowed">Delete</button></td>'
                + '</tr>';
        }).join('');
    }

    function renderBudgets() {
        var tbody = document.getElementById('budgetsBody');
        tbody.innerHTML = MOCK.budgets.map(function(b) {
            var statusHtml = '';
            if (b.status === 'exceeded') statusHtml = '<span class="text-xs font-bold text-[var(--red)] px-2 py-0.5 rounded bg-[rgba(248,113,113,0.1)]">EXCEEDED</span>';
            else if (b.status === 'warning') statusHtml = '<span class="text-xs font-bold text-[var(--amber)] px-2 py-0.5 rounded bg-[rgba(251,191,36,0.1)]">WARNING</span>';
            else statusHtml = '<span class="text-xs font-bold text-[var(--green)] px-2 py-0.5 rounded bg-[rgba(52,211,153,0.1)]">OK</span>';
            var barColor = b.status === 'warning' ? 'var(--amber)' : 'var(--green)';
            return '<tr>'
                + '<td><span class="font-mono text-xs font-semibold" style="color:var(--accent);">' + esc(b.team) + '</span></td>'
                + '<td><span class="font-mono text-sm">$' + (b.monthly_budget_usd || 0).toFixed(2) + '</span>' + (b.hard_stop ? ' <span class="text-[10px] text-[var(--red)] border border-[var(--red)] px-1 rounded ml-1">HARD STOP</span>' : '') + '</td>'
                + '<td><span class="font-mono text-sm">$' + (b.current_spend || 0).toFixed(4) + '</span></td>'
                + '<td><div class="flex items-center gap-2"><div class="w-16 h-1.5 bg-[var(--surface-2)] rounded-full overflow-hidden"><div class="h-full" style="width:' + Math.min(100, b.pct_used) + '%;background:' + barColor + ';"></div></div><span class="font-mono text-[11px]">' + b.pct_used + '%</span></div></td>'
                + '<td>' + statusHtml + '</td>'
                + '</tr>';
        }).join('');
    }

    function renderAgentBudgets() {
        var tbody = document.getElementById('agentBudgetsBody');
        tbody.innerHTML = MOCK.agentBudgets.map(function(b) {
            var statusHtml = '';
            if (b.status === 'exceeded') statusHtml = '<span class="text-xs font-bold px-2 py-0.5 rounded" style="background:rgba(248,113,113,0.1);color:var(--red);">EXCEEDED</span>';
            else if (b.status === 'warning') statusHtml = '<span class="text-xs font-bold px-2 py-0.5 rounded" style="background:rgba(251,191,36,0.1);color:var(--amber);">WARNING</span>';
            else statusHtml = '<span class="text-xs font-bold px-2 py-0.5 rounded" style="background:rgba(52,211,153,0.1);color:var(--green);">OK</span>';
            var pct = Math.min(b.pct_used || 0, 100);
            var barColor = b.status === 'exceeded' ? 'var(--red)' : b.status === 'warning' ? 'var(--amber)' : 'var(--green)';
            return '<tr>'
                + '<td><span class="font-mono text-xs font-semibold" style="color:var(--accent);">' + esc(b.team) + '</span></td>'
                + '<td><span class="font-mono text-xs">' + esc(b.agent_name) + '</span></td>'
                + '<td><span class="font-mono text-sm">$' + (b.monthly_budget_usd || 0).toFixed(2) + '</span></td>'
                + '<td><span class="font-mono text-sm">$' + (b.current_spend || 0).toFixed(4) + '</span></td>'
                + '<td><div class="flex items-center gap-2"><div class="w-16 h-1.5 bg-[var(--surface-2)] rounded-full overflow-hidden"><div class="h-full rounded-full" style="width:' + pct + '%;background:' + barColor + ';"></div></div><span class="font-mono text-[11px]" style="color:' + barColor + ';">' + pct.toFixed(1) + '%</span></div></td>'
                + '<td>' + statusHtml + '</td>'
                + '<td><button class="text-[11px] text-[var(--red)] hover:underline opacity-50 cursor-not-allowed">Delete</button></td>'
                + '</tr>';
        }).join('');
    }

    function renderKeys() {
        var tbody = document.getElementById('keysBody');
        tbody.innerHTML = MOCK.keys.map(function(k) {
            return '<tr>'
                + '<td><div class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" stroke-width="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg> <span class="font-semibold">' + esc(k.name) + '</span></div></td>'
                + '<td><span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded ' + (k.role === 'admin' ? 'bg-purple-900/30 text-purple-400' : 'bg-blue-900/30 text-blue-400') + '">' + esc(k.role) + '</span></td>'
                + '<td><span class="font-mono text-xs font-semibold ' + (k.team_id ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]') + '">' + (k.team_id ? esc(k.team_id) : 'Global') + '</span></td>'
                + '<td><span class="font-mono text-xs text-[var(--text-muted)]">' + esc(k.key_prefix) + '</span></td>'
                + '<td><span class="text-xs text-[var(--green)]">' + esc(k.status) + '</span></td>'
                + '<td><span class="text-xs text-[var(--text-muted)]">' + new Date(k.created_at).toLocaleDateString() + '</span></td>'
                + '<td><button class="text-xs text-[var(--red)] hover:underline opacity-50 cursor-not-allowed">Revoke</button></td>'
                + '</tr>';
        }).join('');
    }

    function renderAuditLogs() {
        var tbody = document.getElementById('auditBody');
        tbody.innerHTML = MOCK.auditLogs.map(function(l) {
            return '<tr>'
                + '<td class="text-xs font-mono text-[var(--text-muted)]">' + new Date(l.created_at).toLocaleString() + '</td>'
                + '<td><span class="text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--surface-2)]">' + esc(l.action) + '</span></td>'
                + '<td class="text-xs font-mono">' + esc(l.actor || 'system') + '</td>'
                + '<td class="text-xs font-mono">' + esc(l.resource || '-') + '</td>'
                + '<td class="text-xs" style="color:var(--text-muted);">' + esc(l.metadata || '') + '</td>'
                + '</tr>';
        }).join('');
    }

    // --- Governance Timeline (demo mock) ---
    function loadTimeline() {
        var sessionId = document.getElementById('timelineSessionId').value.trim();
        if (!sessionId) {
            document.getElementById('timelineContent').innerHTML = '<p style="color:var(--red);">Please enter a session ID.</p>';
            return;
        }
        var events = [
            { timestamp: new Date(Date.now() - 3600000).toISOString(), status: 'ALLOWED', action: 'log', metadata: null },
            { timestamp: new Date(Date.now() - 1800000).toISOString(), status: 'WARNED', action: 'budget_check', metadata: '{"budget_remaining":"$12.50"}' },
            { timestamp: new Date(Date.now() - 600000).toISOString(), status: 'ALLOWED', action: 'log', metadata: null },
            { timestamp: new Date(Date.now() - 120000).toISOString(), status: 'BLOCKED', action: 'policy_violation', metadata: '{"policy":"Block gpt-5.5 series"}' }
        ];
        var html = '<div class="space-y-2">';
        events.forEach(function(evt) {
            var icon = evt.status === 'BLOCKED' ? '<span style="color:var(--red);">&#128683;</span>'
                : evt.status === 'WARNED' ? '<span style="color:var(--amber);">&#9888;&#65039;</span>'
                : '<span style="color:var(--green);">&#9989;</span>';
            var time = new Date(evt.timestamp).toLocaleTimeString();
            var details = evt.metadata ? evt.metadata : '';
            html += '<div class="flex items-start gap-3 p-2 rounded" style="background:var(--surface-2);">'
                + '<span class="text-base mt-0.5">' + icon + '</span>'
                + '<div class="flex-1">'
                + '<div class="flex items-center gap-2"><span class="font-mono text-[11px]" style="color:var(--text-muted);">' + time + '</span>'
                + '<span class="text-[11px] font-bold px-1.5 py-0.5 rounded" style="background:rgba(255,255,255,0.05);">' + evt.status + '</span></div>'
                + (details ? '<div class="text-[11px] mt-1 font-mono" style="color:var(--text-muted);word-break:break-all;">' + esc(details) + '</div>' : '')
                + '</div></div>';
        });
        html += '</div>';
        document.getElementById('timelineContent').innerHTML = html;
    }

    // --- Promo Code Flow (demo mock) ---
    function applyDashboardPromo() {
        var input = document.getElementById('dashboardPromoCodeInput');
        var errorEl = document.getElementById('dashboardPromoError');
        var code = input.value.trim();
        if (!code) return;

        errorEl.classList.add('hidden');

        if (code.toUpperCase() === 'PH50') {
            document.getElementById('dashboardPromoPrice').classList.remove('hidden');
            document.getElementById('dashboardDiscountedPrice').classList.remove('hidden');
            document.getElementById('dashboardNormalPrice').classList.add('hidden');
            document.getElementById('dashboardDiscountedPrice').textContent = '$49.50';
            document.getElementById('dashboardPromoPrice').textContent = '$99';
        } else {
            errorEl.textContent = 'Invalid promo code (try PH50)';
            errorEl.classList.remove('hidden');
            document.getElementById('dashboardPromoPrice').classList.add('hidden');
            document.getElementById('dashboardDiscountedPrice').classList.add('hidden');
            document.getElementById('dashboardNormalPrice').classList.remove('hidden');
        }
    }

    // --- Tab Navigation ---
    function showTab(tab, el) {
        document.querySelectorAll('[id^="tab-"]').forEach(function(t) { t.classList.add('hidden'); });
        document.querySelectorAll('.sidebar-link').forEach(function(t) { t.classList.remove('active'); });
        document.getElementById('tab-' + tab).classList.remove('hidden');
        if (el) el.classList.add('active');
        currentTab = tab;
        var titleEl = document.getElementById('currentSectionTitle');
        if (titleEl && el) {
            titleEl.textContent = el.textContent.trim().toUpperCase().replace(' \\u2726', '');
        }
    }

    // --- Table Sorting ---
    function sortTable(tableId, colIdx, type) {
        var table = document.getElementById(tableId);
        var tbody = table.querySelector('tbody');
        var rows = Array.from(tbody.querySelectorAll('tr'));
        var dir = table.dataset.sortDir === 'asc' ? 'desc' : 'asc';
        table.dataset.sortDir = dir;
        rows.sort(function(a, b) {
            var va = (a.cells[colIdx] ? a.cells[colIdx].textContent.trim() : '') || '';
            var vb = (b.cells[colIdx] ? b.cells[colIdx].textContent.trim() : '') || '';
            if (type === 'num') { va = parseFloat(va.replace(/[$,]/g, '')) || 0; vb = parseFloat(vb.replace(/[$,]/g, '')) || 0; }
            if (dir === 'asc') return va > vb ? 1 : -1;
            return va < vb ? 1 : -1;
        });
        rows.forEach(function(r) { tbody.appendChild(r); });
    }

    // --- Chart.js Advanced Analytics ---
    var chartsInstance = {};
    Chart.defaults.color = '#7D8590';
    Chart.defaults.font.family = 'Inter';

    function initOrUpdateChart(id, type, data, options) {
        if (chartsInstance[id]) chartsInstance[id].destroy();
        var ctx = document.getElementById(id);
        if (!ctx) return;
        chartsInstance[id] = new Chart(ctx.getContext('2d'), { type: type, data: data, options: options });
    }

                    let overviewCharts = {};
    function renderOverviewCharts() {
        // Model Distribution Donut Chart
        var ctxModel = document.getElementById('chartModelDistribution');
        if (ctxModel && !overviewCharts.model) {
            var ctx = ctxModel.getContext('2d');
            var grad1 = ctx.createLinearGradient(0, 0, 0, 300); grad1.addColorStop(0, '#58A6FF'); grad1.addColorStop(1, 'rgba(88,166,255,0.4)');
            var grad2 = ctx.createLinearGradient(0, 0, 0, 300); grad2.addColorStop(0, '#BC8CFF'); grad2.addColorStop(1, 'rgba(188,140,255,0.4)');
            var grad3 = ctx.createLinearGradient(0, 0, 0, 300); grad3.addColorStop(0, '#39D2C0'); grad3.addColorStop(1, 'rgba(57,210,192,0.4)');
            var grad4 = ctx.createLinearGradient(0, 0, 0, 300); grad4.addColorStop(0, '#D29922'); grad4.addColorStop(1, 'rgba(210,153,34,0.4)');
            var grad5 = ctx.createLinearGradient(0, 0, 0, 300); grad5.addColorStop(0, '#F85149'); grad5.addColorStop(1, 'rgba(248,81,73,0.4)');

            // Drop shadow plugin
            var shadowPlugin = {
                id: 'shadowPlugin',
                beforeDraw: (chart) => {
                    var ctx = chart.ctx;
                    ctx.save();
                    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
                    ctx.shadowBlur = 15;
                    ctx.shadowOffsetX = 0;
                    ctx.shadowOffsetY = 10;
                },
                afterDraw: (chart) => {
                    chart.ctx.restore();
                }
            };

            overviewCharts.model = new Chart(ctxModel, {
                type: 'doughnut',
                data: {
                    labels: ['gpt-4o', 'claude-3-opus', 'gemini-1.5-pro', 'gpt-4o-mini', 'llama-3'],
                    datasets: [{
                        data: [45, 25, 15, 10, 5],
                        backgroundColor: [grad1, grad2, grad3, grad4, grad5],
                        borderColor: '#0d1117', // Match typical dark background for gap effect
                        borderWidth: 3,
                        hoverOffset: 6
                    }]
                },
                plugins: [shadowPlugin],
                options: {
                    layout: { padding: 20 },
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '78%',
                    plugins: {
                        legend: { position: 'right', labels: { color: '#8B949E', font: { family: 'JetBrains Mono', size: 11 }, padding: 20, usePointStyle: true, pointStyle: 'circle' } },
                        tooltip: {
                            backgroundColor: 'rgba(22, 27, 34, 0.85)',
                            titleColor: '#fff',
                            bodyColor: '#c9d1d9',
                            borderColor: 'rgba(255, 255, 255, 0.1)',
                            borderWidth: 1,
                            padding: 12,
                            cornerRadius: 8,
                            boxPadding: 6,
                            usePointStyle: true,
                            bodyFont: { family: 'JetBrains Mono', size: 12 }
                        }
                    }
                }
            });
        }
        
        // Spend by Team Stacked Bar Chart
        var ctxTeam = document.getElementById('chartSpendByTeam');
        if (ctxTeam && !overviewCharts.team) {
            var ctx = ctxTeam.getContext('2d');
            var barGrad1 = ctx.createLinearGradient(0, 0, 0, 300); barGrad1.addColorStop(0, '#58A6FF'); barGrad1.addColorStop(1, 'rgba(88,166,255,0.2)');
            var barGrad2 = ctx.createLinearGradient(0, 0, 0, 300); barGrad2.addColorStop(0, '#BC8CFF'); barGrad2.addColorStop(1, 'rgba(188,140,255,0.2)');
            var barGrad3 = ctx.createLinearGradient(0, 0, 0, 300); barGrad3.addColorStop(0, '#39D2C0'); barGrad3.addColorStop(1, 'rgba(57,210,192,0.2)');

            overviewCharts.team = new Chart(ctxTeam, {
                type: 'bar',
                data: {
                    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                    datasets: [
                        { label: 'Engineering', data: [120, 150, 180, 130, 160, 90, 80], backgroundColor: barGrad1, borderRadius: { bottomLeft: 6, bottomRight: 6, topLeft: 0, topRight: 0 }, barThickness: 24, borderSkipped: false },
                        { label: 'Product', data: [40, 50, 60, 40, 50, 20, 20], backgroundColor: barGrad2, borderRadius: 0, barThickness: 24, borderSkipped: false },
                        { label: 'Marketing', data: [20, 30, 25, 30, 35, 10, 5], backgroundColor: barGrad3, borderRadius: { topLeft: 6, topRight: 6, bottomLeft: 0, bottomRight: 0 }, barThickness: 24, borderSkipped: false }
                    ]
                },
                options: {
                    layout: { padding: 20 },
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: { mode: 'index', intersect: false },
                    scales: {
                        x: { stacked: true, grid: { display: false }, ticks: { color: '#8B949E', font: { family: 'JetBrains Mono', size: 10 } } },
                        y: { stacked: true, border: { dash: [4, 4], display: false }, grid: { color: 'rgba(255,255,255,0.04)', tickLength: 0 }, ticks: { color: '#8B949E', font: { family: 'JetBrains Mono', size: 10 }, callback: function(value) { return '$' + value; }, padding: 10 } }
                    },
                    plugins: {
                        legend: { position: 'top', labels: { color: '#8B949E', usePointStyle: true, boxWidth: 8, font: { family: 'JetBrains Mono', size: 11 } } },
                        tooltip: {
                            backgroundColor: 'rgba(22, 27, 34, 0.85)',
                            titleColor: '#fff',
                            bodyColor: '#c9d1d9',
                            borderColor: 'rgba(255, 255, 255, 0.1)',
                            borderWidth: 1,
                            padding: 12,
                            cornerRadius: 8,
                            boxPadding: 6,
                            usePointStyle: true,
                            titleFont: { family: 'Inter', size: 13, weight: 'bold' },
                            bodyFont: { family: 'JetBrains Mono', size: 12 }
                        }
                    }
                }
            });
        }
    }
\n\n    function loadAdvancedAnalytics(days) {
        days = days || 14;
        document.querySelectorAll('.analytics-range-btn').forEach(function(btn) {
            var btnDays = parseInt(btn.getAttribute('data-days'));
            if (parseInt(btn.getAttribute('data-days')) === days) {
                btn.style.background = 'var(--accent)';
                btn.style.color = '#080A12';
                btn.style.border = 'none';
            } else {
                btn.style.background = 'rgba(255,255,255,0.05)';
                btn.style.color = 'var(--text-dim)';
                btn.style.border = '1px solid var(--border)';
            }
        });

        var labels = [];
        for (var i = days; i >= 1; i--) {
            var d = new Date(Date.now() - i * 86400000);
            labels.push((d.getMonth() + 1) + '/' + d.getDate());
        }

        var trafficData = labels.map(function() { return Math.floor(Math.random() * 8000) + 4000; });
        var costByModelData = [82.40, 45.20, 20.10, 12.80, 5.30];
        var costByModelLabels = ['gpt-4o', 'claude-sonnet-4', 'gemini-2.5-flash', 'gpt-4o-mini', 'llama-3.3-70b'];
        var latencyData = [450, 380, 310, 180];
        var latencyLabels = ['openai', 'anthropic', 'gemini', 'groq'];

        var accent = '#58A6FF';
        var secondary = '#A777E3';
        var muted = '#8B949E';
        var green = '#3FB950';
        var amber = '#D29922';
        var red = '#F85149';

        initOrUpdateChart('chartTraffic', 'line', {
            labels: labels,
            datasets: [{ label: 'Requests', data: trafficData, borderColor: accent, tension: 0.4, fill: true, backgroundColor: 'rgba(88,166,255,0.1)', pointRadius: 3, borderWidth: 2 }]
        }, { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.03)' } }, x: { grid: { display: false } } } });

        initOrUpdateChart('chartCostByModel', 'bar', {
            labels: costByModelLabels,
            datasets: [{ label: 'Cost ($)', data: costByModelData, backgroundColor: [accent, secondary, muted, muted, muted], borderRadius: 6 }]
        }, { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.03)' } }, x: { grid: { display: false } } } });

        initOrUpdateChart('chartLatency', 'bar', {
            labels: latencyLabels,
            datasets: [{ label: 'Latency (ms)', data: latencyData, backgroundColor: [accent, secondary, muted, muted], borderRadius: 6 }]
        }, { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.03)' } }, y: { grid: { display: false } } } });

        initOrUpdateChart('chartTokens', 'doughnut', {
            labels: ['Prompt Tokens', 'Completion Tokens'],
            datasets: [{ data: [6500000, 4200000], backgroundColor: ['rgba(88,166,255,0.85)', 'rgba(167,119,227,0.65)'], borderWidth: 2, hoverOffset: 10 }]
        }, { responsive: true, maintainAspectRatio: false, cutout: '70%', plugins: { legend: { position: 'bottom', labels: { color: '#8B949E', padding: 16, usePointStyle: true } } } });

        initOrUpdateChart('chartGovernance', 'bar', {
            labels: ['Allowed', 'Warned', 'Blocked'],
            datasets: [{ label: 'Count', data: [138420, 2847, 783], backgroundColor: [green, amber, red], borderRadius: 6 }]
        }, { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.03)' } }, x: { grid: { display: false } } } });

        initOrUpdateChart('chartCostByTeam', 'bar', {
            labels: ['Frontend', 'Data Science', 'Backend', 'Marketing'],
            datasets: [{ label: 'Cost ($)', data: [120.40, 85.10, 28.90, 11.11], backgroundColor: [accent, secondary, muted, muted], borderRadius: 6 }]
        }, { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.03)' } }, x: { grid: { display: false } } } });
    }

    function loadAnalyticsForDays(days) {
        loadAdvancedAnalytics(days);
    }

    // --- Refresh ---
    function loadShadowAI(days) {
        days = days || 7;

        // Update button styles
        document.querySelectorAll('.shadow-ai-range-btn').forEach(function(btn) {
            var btnDays = parseInt(btn.getAttribute('data-days'));
            if (btnDays === days) {
                btn.style.background = 'var(--accent)';
                btn.style.color = '#080A12';
                btn.style.border = 'none';
            } else {
                btn.style.background = 'rgba(255,255,255,0.05)';
                btn.style.color = 'var(--text-dim)';
                btn.style.border = '1px solid var(--border)';
            }
        });

        var mockTools = [
            { provider: 'openai', models: ['gpt-4o', 'gpt-4o-mini', 'o3-mini'], requests: 42100, cost: 42.10, lastSeen: new Date(Date.now() - 3600000).toISOString() },
            { provider: 'anthropic', models: ['claude-sonnet-4', 'claude-3-5-sonnet'], requests: 15400, cost: 85.10, lastSeen: new Date(Date.now() - 7200000).toISOString() },
            { provider: 'gemini', models: ['gemini-2.5-flash', 'gemini-2.5-pro'], requests: 8900, cost: 12.40, lastSeen: new Date(Date.now() - 86400000).toISOString() },
            { provider: 'groq', models: ['llama-3.3-70b'], requests: 22300, cost: 3.80, lastSeen: new Date(Date.now() - 1800000).toISOString() },
            { provider: 'deepseek', models: ['deepseek-chat'], requests: 4200, cost: 1.20, lastSeen: new Date(Date.now() - 172800000).toISOString() }
        ];

        var totalRequests = mockTools.reduce(function(a, t) { return a + t.requests; }, 0);
        var totalCost = mockTools.reduce(function(a, t) { return a + t.cost; }, 0);
        var riskScore = 42;

        document.getElementById('shadowAITools').textContent = mockTools.length;
        document.getElementById('shadowAIRequests').textContent = totalRequests.toLocaleString();
        document.getElementById('shadowAICost').textContent = '$' + totalCost.toFixed(2);

        var riskEl = document.getElementById('shadowAIRisk');
        riskEl.textContent = riskScore + '/100';
        riskEl.style.color = 'var(--amber)';

        var tbody = document.getElementById('shadowAITableBody');
        tbody.innerHTML = mockTools.map(function(t) {
            var lastSeen = new Date(t.lastSeen).toLocaleDateString();
            return '<tr>' +
                '<td><span class="font-semibold" style="color:var(--text)">' + esc(t.provider) + '</span></td>' +
                '<td><span class="text-[11px] font-mono" style="color:var(--text-dim)">' + t.models.map(esc).join(', ') + '</span></td>' +
                '<td style="text-align:right"><span class="font-mono">' + t.requests.toLocaleString() + '</span></td>' +
                '<td style="text-align:right"><span class="font-mono font-semibold" style="color:var(--text)">$' + t.cost.toFixed(4) + '</span></td>' +
                '<td><span class="text-[11px]" style="color:var(--text-dim)">' + lastSeen + '</span></td>' +
            '</tr>';
        }).join('');

        var riskEl2 = document.getElementById('shadowAIRiskAssessment');
        riskEl2.innerHTML = '<p style="color:var(--amber);font-weight:600;">Medium Risk: Multiple AI tools detected across 5 providers. Monitor usage patterns and ensure compliance with organizational policies.</p>';
    }

    function refreshAll() {
        document.getElementById('lastUpdated').textContent = 'Refreshing...';
        setTimeout(function() {
            renderSessions();
            renderOverviewCharts();
            renderPolicies();
            renderAnomalies();
            renderTrend();
            renderProviders();
            renderTeams();
            renderManageTeams();
            renderBudgets();
            renderAgentBudgets();
            renderKeys();
            renderAuditLogs();
            loadAdvancedAnalytics(14);
            loadShadowAI(7);
            document.getElementById('lastUpdated').textContent = 'Updated ' + new Date().toLocaleTimeString();
        }, 300);
    }

    // Initial render
    refreshAll();
    setInterval(refreshAll, 60000);
    </script>


<!-- Signup CTA Banner -->
    <div style="position:fixed;bottom:0;left:0;right:0;z-index:9999;background:rgba(5,7,10,0.95);backdrop-filter:blur(12px);border-top:1px solid rgba(255,255,255,0.08);padding:12px 20px;display:flex;align-items:center;justify-content:center;gap:16px;">
        <span style="color:var(--text-dim);font-size:13px;">This is a demo — <strong style="color:var(--text);">your real dashboard looks like this</strong>.</span>
        <a href="/login?mode=signup" style="display:inline-flex;align-items:center;gap:6px;padding:8px 20px;border-radius:8px;background:var(--accent);color:#080A12;font-size:13px;font-weight:600;text-decoration:none;transition:opacity 0.2s;white-space:nowrap;">Start Free — No Credit Card</a>
    </div>
</body>
</html>`;
