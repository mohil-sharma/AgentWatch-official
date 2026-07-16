import { EXACT_MATCH_PRICING } from "./pricing";

const allModels = Object.keys(EXACT_MATCH_PRICING).filter(k => k !== "default").sort();
const modelOptions = allModels.map(m => `<option value="${m}">${m}</option>`).join('\n                            ');

export const dashboardHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AgentWatch | Kill the loop before it burns the budget</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script>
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
            --bg: #060a12; --surface: rgba(10, 14, 22, 0.9); --surface-2: rgba(14, 20, 30, 0.95);
            --border: rgba(255, 255, 255, 0.07); --border-hover: rgba(88,166,255,0.25);
            --text: #E6EDF3; --text-dim: #8B949E; --text-muted: #484F58;
            --accent: #58A6FF;
            --green: #3FB950; --red: #F85149; --amber: #D29922; --cyan: #39D2C0; --purple: #BC8CFF;
        }
        body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, sans-serif; position: relative; overflow-x: hidden; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; text-rendering: optimizeLegibility; }
        body::before { content: ""; position: fixed; inset: 0; background: radial-gradient(ellipse 70% 40% at 50% -5%, rgba(88,166,255,0.14), transparent 55%), radial-gradient(ellipse 50% 30% at 80% 90%, rgba(168,85,247,0.06), transparent 50%), radial-gradient(ellipse 40% 40% at 10% 80%, rgba(57,210,192,0.05), transparent 50%); z-index: -1; pointer-events: none; }
        body::after { content: ""; position: fixed; inset: 0; background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.018'/%3E%3C/svg%3E"); z-index: -1; pointer-events: none; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(88,166,255,0.12); border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(88,166,255,0.22); }
        @keyframes borderGlow { 0%,100% { opacity: 0.3; } 50% { opacity: 0.7; } }
        .stat-card {
            background: linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(88,166,255,0.025) 50%, rgba(255,255,255,0.01) 100%);
            backdrop-filter: blur(24px) saturate(1.2); -webkit-backdrop-filter: blur(24px) saturate(1.2);
            border: 1px solid rgba(88,166,255,0.08);
            border-radius: 16px; padding: 24px;
            transition: all 0.5s cubic-bezier(0.16,1,0.3,1);
            box-shadow: 0 4px 24px rgba(0,0,0,0.25), 0 0 0 1px rgba(255,255,255,0.02) inset, 0 1px 0 rgba(255,255,255,0.06) inset;
            position: relative; overflow: hidden;
        }
        .stat-card::before {
            content: ""; position: absolute; bottom: 0; left: 0; right: 0; height: 1px; top: auto;
            background: linear-gradient(90deg, transparent 5%, var(--accent) 50%, transparent 95%);
            opacity: 0; transition: opacity 0.5s ease, height 0.2s ease;
        }
        .stat-card::after {
            content: ""; position: absolute; top: 0; left: 0; right: 0; height: 1px;
            background: linear-gradient(90deg, transparent 20%, rgba(255,255,255,0.06) 50%, transparent 80%);
            opacity: 1; transition: opacity 0.3s ease;
        }
        .stat-card:hover { border-color: rgba(88,166,255,0.3); transform: translateY(-4px); box-shadow: 0 16px 48px rgba(88,166,255,0.14), 0 0 0 1px rgba(88,166,255,0.12) inset, 0 1px 0 rgba(255,255,255,0.08) inset; }
        .stat-card:hover::before { opacity: 1; height: 2px; box-shadow: 0 -4px 16px rgba(88,166,255,0.3); }
        .stat-card:hover::after { opacity: 0; }
        .stat-card svg { transition: transform 0.35s cubic-bezier(0.16,1,0.3,1), filter 0.35s ease, color 0.35s ease; }
        .stat-card:hover svg { transform: scale(1.12); filter: drop-shadow(0 0 6px rgba(88,166,255,0.4)); color: var(--accent) !important; }
        .data-table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 13px; }
        .data-table th { text-align: left; padding: 14px 16px; border-bottom: 1px solid rgba(88,166,255,0.08); color: var(--text-muted); font-weight: 600; font-size: 10px; text-transform: uppercase; letter-spacing: 0.12em; cursor: pointer; user-select: none; transition: color 0.25s ease; position: relative; }
        .data-table th::after { content: ""; position: absolute; bottom: 0; left: 16px; right: 16px; height: 1px; background: linear-gradient(90deg, transparent, rgba(88,166,255,0.15), transparent); opacity: 0; transition: opacity 0.3s; }
        .data-table th:hover { color: var(--accent); }
        .data-table th:hover::after { opacity: 1; }
        .data-table td { padding: 14px 16px; border-bottom: 1px solid rgba(255,255,255,0.025); transition: background 0.25s ease, color 0.2s ease; }
        .data-table tbody tr { transition: background 0.25s ease, transform 0.2s ease; }
        .data-table tbody tr:nth-child(even) td { background: rgba(255,255,255,0.012); }
        .data-table tbody tr:hover td { background: rgba(88,166,255,0.04); }
        .data-table tbody tr:hover td:first-child { border-top-left-radius: 8px; border-bottom-left-radius: 8px; }
        .data-table tbody tr:hover td:last-child { border-top-right-radius: 8px; border-bottom-right-radius: 8px; }
        .provider-badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 11px; border-radius: 8px; font-size: 10px; font-weight: 600; letter-spacing: 0.04em; transition: transform 0.25s cubic-bezier(0.16,1,0.3,1), box-shadow 0.25s ease; backdrop-filter: blur(8px); }
        .provider-badge:hover { transform: scale(1.06); box-shadow: 0 2px 12px rgba(0,0,0,0.2); }
        .provider-openai { background: rgba(63,185,80,0.12); color: var(--green); border: 1px solid rgba(63,185,80,0.2); }
        .provider-anthropic { background: rgba(188,140,255,0.12); color: var(--purple); border: 1px solid rgba(188,140,255,0.2); }
        .provider-groq { background: rgba(88,166,255,0.12); color: var(--accent); border: 1px solid rgba(88,166,255,0.2); }
        .provider-xai { background: rgba(210,153,34,0.12); color: var(--amber); border: 1px solid rgba(210,153,34,0.2); }
        .provider-gemini { background: rgba(57,210,192,0.12); color: var(--cyan); border: 1px solid rgba(57,210,192,0.2); }
        .provider-azure { background: rgba(88,166,255,0.12); color: var(--accent); border: 1px solid rgba(88,166,255,0.2); }
        .provider-bedrock { background: rgba(255,153,0,0.12); color: #FF9900; border: 1px solid rgba(255,153,0,0.2); }
        .anomaly-card {
            background: linear-gradient(145deg, rgba(255,255,255,0.035), rgba(255,255,255,0.012));
            backdrop-filter: blur(20px) saturate(1.1); border: 1px solid rgba(255,255,255,0.06);
            border-radius: 14px; padding: 16px 20px;
            transition: transform 0.3s cubic-bezier(0.16,1,0.3,1), box-shadow 0.3s ease, border-color 0.3s ease;
        }
        .anomaly-card:hover { transform: translateY(-3px); box-shadow: 0 12px 36px rgba(0,0,0,0.35); border-color: rgba(255,255,255,0.12); }
        .anomaly-runaway { border-left: 3px solid var(--red); box-shadow: -2px 0 20px rgba(248,81,73,0.15), 0 4px 24px rgba(0,0,0,0.25); }
        .anomaly-warning { border-left: 3px solid var(--amber); box-shadow: -2px 0 20px rgba(210,153,34,0.15), 0 4px 24px rgba(0,0,0,0.25); }
        .chart-container {
            background: linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(88,166,255,0.02) 50%, rgba(255,255,255,0.012) 100%);
            border: 1px solid rgba(88,166,255,0.08);
            border-radius: 16px; padding: 24px;
            backdrop-filter: blur(24px) saturate(1.15);
            box-shadow: 0 4px 28px rgba(0,0,0,0.22), 0 0 0 1px rgba(255,255,255,0.02) inset, 0 1px 0 rgba(255,255,255,0.06) inset;
            transition: all 0.5s cubic-bezier(0.16,1,0.3,1);
            position: relative; overflow: hidden;
        }
        .chart-container::before {
            content: ""; position: absolute; top: 0; left: 0; right: 0; height: 1px;
            background: linear-gradient(90deg, transparent 10%, rgba(88,166,255,0.2) 50%, transparent 90%);
            opacity: 0; transition: opacity 0.5s ease;
        }
        .chart-container::after {
            content: ""; position: absolute; top: 0; left: 0; right: 0; height: 1px;
            background: linear-gradient(90deg, transparent 20%, rgba(255,255,255,0.05) 50%, transparent 80%);
            opacity: 1; transition: opacity 0.3s ease;
        }
        .chart-container:hover {
            border-color: rgba(88,166,255,0.2);
            box-shadow: 0 16px 48px rgba(0,0,0,0.32), 0 0 0 1px rgba(88,166,255,0.08) inset, 0 1px 0 rgba(255,255,255,0.08) inset;
            transform: translateY(-3px);
        }
        .chart-container:hover::before { opacity: 1; }
        .chart-container:hover::after { opacity: 0; }
        .bar-chart-bar { transition: height 0.8s cubic-bezier(0.16,1,0.3,1), opacity 0.3s; }
        .bar-chart-bar:hover { opacity: 0.8; }
        .loading { opacity: 0.5; pointer-events: none; transition: opacity 0.3s; }
        .sidebar-link { display: flex; align-items: center; padding: 8px 14px; border-radius: 10px; font-size: 13px; font-weight: 500; color: var(--text-dim); cursor: pointer; transition: all 0.25s cubic-bezier(0.16,1,0.3,1); margin-bottom: 2px; position: relative; }
        .sidebar-link:hover { color: var(--text); background: rgba(88,166,255,0.07); transform: translateX(3px); }
        .sidebar-link.active { color: #fff; background: linear-gradient(90deg, rgba(88,166,255,0.12), rgba(88,166,255,0.02)); font-weight: 600; border-left: 2px solid var(--accent); padding-left: 12px; box-shadow: 0 0 16px rgba(88,166,255,0.06); }
        .sidebar-link.active svg { filter: drop-shadow(0 0 5px rgba(88,166,255,0.5)); color: var(--accent); }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulseGlow { 0% { box-shadow: 0 0 0 0 rgba(63, 185, 80, 0.5); } 70% { box-shadow: 0 0 0 6px rgba(63, 185, 80, 0); } 100% { box-shadow: 0 0 0 0 rgba(63, 185, 80, 0); } }
        .fade-in { animation: fadeInUp 0.55s cubic-bezier(0.16,1,0.3,1) forwards; }
        .pulse-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: var(--green); animation: pulseGlow 2.5s infinite; box-shadow: 0 0 10px rgba(63,185,80,0.4); }
        @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        .skeleton { background: linear-gradient(90deg, var(--surface-2) 25%, rgba(255,255,255,0.05) 50%, var(--surface-2) 75%); background-size: 200% 100%; animation: shimmer 1.8s ease-in-out infinite; border-radius: 8px; }
        .skeleton-text { height: 14px; width: 80px; }
        .skeleton-number { height: 28px; width: 60px; }
        .skeleton-bar { height: 200px; width: 100%; }
        .stat-value { background: linear-gradient(135deg, #ffffff 0%, #E6EDF3 50%, #c9d1d9 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        
        body.pro-theme { --accent: #D29922; }
        body.pro-theme .stat-card {
            background: linear-gradient(145deg, rgba(210,153,34,0.05) 0%, rgba(255,255,255,0.01) 100%);
            border-color: rgba(210,153,34,0.15);
        }
        body.pro-theme .stat-card:hover { border-color: rgba(210,153,34,0.35); box-shadow: 0 12px 40px rgba(210,153,34,0.1); }
        body.pro-theme .stat-card::before { background: linear-gradient(90deg, transparent, rgba(210,153,34,0.4), transparent); }
        body.pro-theme header { border-bottom: 1px solid rgba(210,153,34,0.2) !important; box-shadow: 0 4px 30px rgba(210,153,34,0.06); }
        body.pro-theme .logo-icon { background: rgba(210,153,34,0.1) !important; border: 1px solid rgba(210,153,34,0.25) !important; }
        body.pro-theme .pro-badge { display: inline-flex !important; }
        body.starter-theme { --accent: #39D2C0; }
        body.starter-theme .stat-card {
            background: linear-gradient(145deg, rgba(57,210,192,0.05) 0%, rgba(255,255,255,0.01) 100%);
            border-color: rgba(57,210,192,0.12);
        }
        body.starter-theme .stat-card:hover { border-color: rgba(57,210,192,0.3); box-shadow: 0 12px 40px rgba(57,210,192,0.08); }
        body.starter-theme .stat-card::before { background: linear-gradient(90deg, transparent, rgba(57,210,192,0.35), transparent); }
        body.starter-theme header { border-bottom: 1px solid rgba(57,210,192,0.15) !important; box-shadow: 0 4px 30px rgba(57,210,192,0.04); }
        body.starter-theme .logo-icon { background: rgba(57,210,192,0.08) !important; border: 1px solid rgba(57,210,192,0.2) !important; }
        body.enterprise-theme { --accent: #BC8CFF; }
        body.enterprise-theme .stat-card {
            background: linear-gradient(145deg, rgba(188,140,255,0.1) 0%, rgba(88,166,255,0.02) 100%);
            border-color: rgba(188,140,255,0.3);
            box-shadow: 0 8px 32px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.05);
            backdrop-filter: blur(12px);
            transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
        }
        body.enterprise-theme .stat-card:hover {
            border-color: rgba(188,140,255,0.6);
            box-shadow: 0 12px 40px rgba(188,140,255,0.2), inset 0 1px 0 rgba(255,255,255,0.1);
            transform: translateY(-2px);
        }
        body.enterprise-theme .stat-card::before {
            background: linear-gradient(90deg, transparent, rgba(188,140,255,0.8), transparent);
            box-shadow: 0 0 15px rgba(188,140,255,0.5);
        }
        body.enterprise-theme header {
            border-bottom: 1px solid rgba(188,140,255,0.4) !important;
            box-shadow: 0 4px 30px rgba(188,140,255,0.15);
            background: rgba(10, 14, 20, 0.8) !important;
            backdrop-filter: blur(16px);
        }
        body.enterprise-theme .logo-icon {
            background: linear-gradient(135deg, rgba(188,140,255,0.2), rgba(88,166,255,0.2)) !important;
            border: 1px solid rgba(188,140,255,0.5) !important;
            box-shadow: 0 0 20px rgba(188,140,255,0.2);
        }
        body.enterprise-theme .pro-badge {
            display: inline-flex !important;
            background: linear-gradient(135deg, rgba(188,140,255,0.2), rgba(88,166,255,0.1)) !important;
            border: 1px solid rgba(188,140,255,0.5) !important;
            color: #BC8CFF !important;
            text-shadow: 0 0 10px rgba(188,140,255,0.5);
            box-shadow: 0 0 10px rgba(188,140,255,0.2);
        }
        .pro-badge { display: none; }
        body.pro-theme .pro-badge, body.starter-theme .pro-badge, body.enterprise-theme .pro-badge { display: inline-flex; }
        body:not(.pro-theme) .pro-feature { display: none !important; }

        /* Badges */
        .badge { display: inline-flex; align-items: center; justify-content: center; padding: 3px 11px; border-radius: 12px; font-size: 10px; font-weight: 700; letter-spacing: 0.6px; text-transform: uppercase; border: 1px solid transparent; backdrop-filter: blur(6px); transition: transform 0.2s ease, box-shadow 0.2s ease; }
        .badge:hover { transform: scale(1.05); }
        .badge-safe { background: rgba(63,185,80,0.12); color: var(--green); border-color: rgba(63,185,80,0.25); box-shadow: 0 0 8px rgba(63,185,80,0.08); }
        .badge-blocked { background: rgba(248,81,73,0.12); color: var(--red); border-color: rgba(248,81,73,0.25); box-shadow: 0 0 8px rgba(248,81,73,0.08); }
        .badge-warning { background: rgba(210,153,34,0.12); color: var(--amber); border-color: rgba(210,153,34,0.25); box-shadow: 0 0 8px rgba(210,153,34,0.08); }
        .badge-info { background: rgba(88,166,255,0.12); color: var(--accent); border-color: rgba(88,166,255,0.25); box-shadow: 0 0 8px rgba(88,166,255,0.08); }

        /* Toast Notifications */

        /* Unsaved changes indicator */
        .unsaved-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--amber); display: inline-block; animation: pulseGlow 2s infinite; }

        /* Confirmation modal */
        .confirm-overlay { position: fixed; inset: 0; z-index: 9998; background: rgba(5,7,10,0.88); backdrop-filter: blur(12px) saturate(0.8); display: flex; align-items: center; justify-content: center; animation: fadeInUp 0.25s ease; }
        .confirm-box { background: linear-gradient(145deg, rgba(20,26,36,0.98), rgba(14,20,30,0.95)); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 28px; max-width: 400px; width: 90%; box-shadow: 0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.03) inset; }
    </style>
</head>
<body class="min-h-screen flex flex-col md:flex-row text-[13px] bg-[var(--bg)]">
    <div id="toastContainer" class="toast-container"></div>
    <!-- Sidebar -->
    <aside class="w-full md:w-64 shrink-0 flex flex-col border-b md:border-b-0 md:border-r border-[var(--border)] relative md:sticky top-0 md:h-screen h-auto z-40" style="background:rgba(10,14,22,0.97);backdrop-filter:blur(20px);">
        <div class="h-14 flex items-center justify-between px-4 border-b border-[var(--border)]">
            <a href="/" class="flex items-center gap-2 hover:opacity-80 transition-opacity" style="text-decoration:none;">
                <div class="logo-icon flex items-center justify-center rounded-lg" style="width:28px;height:28px;background:rgba(96,165,250,0.08);border:1px solid rgba(96,165,250,0.2);">
                    <svg width="18" height="18" viewBox="0 0 100 100" fill="white">
                        <path d="M50 12 L64 40 L36 40 Z"/>
                        <path d="M15 48 L48 48 L50 52 L52 48 L85 48 L85 60 L74 60 L86 84 L70 84 L58 60 L42 60 L30 84 L14 84 L26 60 L15 60 Z"/>
                    </svg>
                </div>
                <span class="font-bold tracking-tight text-white flex items-center text-sm">
                    Agent<span style="color:var(--accent);">Watch</span>
                    <span class="pro-badge text-[9px] font-bold px-1 py-0.5 rounded ml-1" style="background:rgba(210,153,34,0.15);color:var(--accent);border:1px solid rgba(210,153,34,0.3);">PRO</span>
                </span>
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
                    <div class="sidebar-link" onclick="showTab('replay',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>Replay</div>
                    <div class="sidebar-link" onclick="showTab('policy',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>Policy</div>
                    <div class="sidebar-link" onclick="showTab('budgets',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>Teams & Budgets ✦</div>
                    <div class="sidebar-link" onclick="showTab('keys',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg>Access Control ✦</div>
                    <div class="sidebar-link" onclick="showTab('audit',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>Audit Logs ✦</div>
                    <div class="sidebar-link" onclick="showTab('enterprise',this)" style="display:none" id="enterpriseTab"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>Enterprise Hub ✦</div>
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
        <header class="h-14 flex items-center justify-between px-6 border-b border-[var(--border)] sticky top-0 z-50" style="background:rgba(8,10,18,0.96);backdrop-filter:blur(16px) saturate(1.2);box-shadow:0 1px 0 rgba(255,255,255,0.03) inset;">
            <div class="flex items-center gap-3">
                <span class="text-[10px] font-mono px-2 py-0.5 rounded" style="background:rgba(63,185,80,0.1);border:1px solid rgba(63,185,80,0.2);color:var(--green);">DASHBOARD / <span id="currentSectionTitle">SESSIONS</span></span>
                <span id="govModeIndicator" class="text-[10px] font-mono px-2 py-0.5 rounded hidden" style="border:1px solid;"></span>
            </div>
            <div class="flex items-center gap-2 sm:gap-4">
                <div id="refreshCountdown" class="hidden sm:flex items-center gap-1.5">
                    <div class="pulse-dot" style="width:6px;height:6px;"></div>
                    <span class="text-[10px] font-mono" style="color:var(--text-muted);">Live</span>
                    <span id="countdownTimer" class="text-[10px] font-mono" style="color:var(--text-muted);">30s</span>
                </div>
                <span id="unsavedDot" class="unsaved-dot" style="display:none;" title="Unsaved changes"></span>
                <span id="lastUpdated" class="hidden sm:inline text-[11px] font-mono" style="color:var(--text-muted);"></span>
                <span id="keyDisplay" class="hidden sm:inline text-[11px] font-mono px-2 py-1 rounded mr-2" style="background:rgba(255,255,255,0.05);border:1px solid var(--border);color:var(--text-muted);"></span>
                
                <!-- Notification Bell -->
                <button class="relative p-1.5 rounded-full hover:bg-[rgba(255,255,255,0.05)] transition-colors text-[var(--text-muted)] hover:text-white" title="Notifications">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                    <span class="absolute top-1 right-1.5 w-2 h-2 bg-[var(--red)] rounded-full border border-[var(--bg)] shadow-[0_0_8px_var(--red)]"></span>
                </button>

                <!-- User Profile Dropdown -->
                <div class="relative group cursor-pointer ml-1">
                    <div class="h-8 w-8 rounded-full bg-[var(--border)] overflow-hidden border border-[rgba(255,255,255,0.1)] group-hover:border-[var(--accent)] transition-colors">
                        <div class="w-full h-full flex items-center justify-center bg-[var(--surface-2)] text-[var(--text-dim)] group-hover:text-white transition-colors">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                        </div>
                    </div>
                    <!-- Dropdown Menu -->
                    <div class="absolute right-0 mt-2 w-48 bg-[var(--surface-2)] border border-[var(--border)] rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform origin-top-right z-50 py-1">
                        <div class="px-4 py-2 border-b border-[var(--border)]">
                            <div class="text-[13px] font-semibold text-white">Admin User</div>
                            <div class="text-[11px] text-[var(--text-muted)] font-mono">admin@agentwatch.dev</div>
                        </div>
                        <button onclick="refreshAll()" class="w-full text-left px-4 py-2 text-[12px] text-[var(--text-dim)] hover:text-white hover:bg-[rgba(255,255,255,0.05)] transition-colors flex items-center gap-2">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg> Refresh Data
                        </button>
                        <button id="logoutBtn" onclick="logout()" class="w-full text-left px-4 py-2 text-[12px] text-[var(--red)] hover:bg-[rgba(248,81,73,0.1)] transition-colors flex items-center gap-2">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg> Sign Out
                        </button>
                    </div>
                </div>
            </div>
        </header>

        <div class="p-6 max-w-7xl mx-auto w-full">
        <!-- Overview Tab -->
        <div id="tab-overview" class="fade-in">
            <!-- Summary Stats -->
            <div id="summaryGrid" class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-3 stat-label flex justify-between" style="color:var(--text-muted);"><span>Total Spend</span> <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg></div>
                    <div class="text-3xl md:text-4xl font-bold tracking-tight mb-2 stat-value" style="color:var(--text);" id="statCost">--</div>
                    <div class="text-[10px] font-mono mt-1" id="trendCost"></div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-3 stat-label flex justify-between" style="color:var(--text-muted);"><span>Requests</span> <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg></div>
                    <div class="text-3xl md:text-4xl font-bold tracking-tight mb-2 stat-value" style="color:var(--text);" id="statRequests">--</div>
                    <div class="text-[10px] font-mono mt-1" id="trendRequests"></div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-3 stat-label flex justify-between" style="color:var(--text-muted);"><span>Sessions</span> <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg></div>
                    <div class="text-3xl md:text-4xl font-bold tracking-tight mb-2 stat-value" style="color:var(--text);" id="statSessions">--</div>
                    <div class="text-[10px] font-mono mt-1" id="trendSessions"></div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-3 stat-label flex justify-between" style="color:var(--text-muted);"><span>Error Rate</span> <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg></div>
                    <div class="text-3xl md:text-4xl font-bold tracking-tight mb-2 stat-value" style="color:var(--text);" id="statErrors">--</div>
                    <div class="text-[10px] font-mono mt-1" id="trendErrors"></div>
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
                            <th onclick="sortTable('sessionsTable',2)">Status</th>
                            <th onclick="sortTable('sessionsTable',3)">Provider</th>
                            <th onclick="sortTable('sessionsTable',4)">Model</th>
                            <th onclick="sortTable('sessionsTable',5,'num')">Cost</th>
                            <th onclick="sortTable('sessionsTable',6,'num')">Requests</th>
                            <th onclick="sortTable('sessionsTable',7,'num')">Tokens</th>
                        </tr>
                    </thead>
                    <tbody id="sessionsBody">
                        <tr><td colspan="7" class="text-center py-8" style="color:var(--text-muted);">Loading...</td></tr>
                    </tbody>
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
            <div id="policiesPaywall" class="absolute inset-0 z-10 hidden flex flex-col items-center justify-center" style="background:rgba(8,10,18,0.7);backdrop-filter:blur(8px);">
                <div class="text-center p-8 max-w-md">
                    <h3 class="text-2xl font-bold mb-3" style="color:var(--accent);">Upgrade to Pro</h3>
                    <p class="text-[14px] text-[var(--text-dim)] mb-6">Enforce strict limits on specific models, teams, and endpoints with granular policies.</p>
                    <a href="/#pricing" class="px-6 py-3 rounded-lg text-sm font-bold shadow-lg" style="background:var(--accent);color:#080A12;text-decoration:none;">View Plans</a>
                </div>
            </div>
            
            <div class="flex justify-between items-center mb-6">
                <div>
                    <h2 class="text-lg font-bold">Policy Enforcement</h2>
                    <p class="text-[13px] text-[var(--text-dim)]">Create rules to block or alert on specific requests.</p>
                </div>
                <button onclick="document.getElementById('createPolicyModal').classList.remove('hidden')" class="px-3 py-1.5 rounded text-sm font-semibold flex items-center gap-2" style="background:var(--accent);color:#080A12;">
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
                    <tbody id="policiesBody">
                        <tr><td colspan="5" class="text-center py-8" style="color:var(--text-muted);">Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Create Policy Modal -->
        <div id="createPolicyModal" class="hidden fixed inset-0 z-50 flex items-center justify-center fade-in" style="background:rgba(5,7,10,0.85);backdrop-filter:blur(8px);">
            <div class="stat-card w-full max-w-md transform transition-all scale-95 origin-center" style="animation: fadeInUp 0.3s cubic-bezier(0.16,1,0.3,1) forwards;">
                <h3 class="text-lg font-bold mb-4">Create New Policy</h3>
                <div class="mb-4">
                    <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Policy Name</label>
                    <input type="text" id="newPolicyName" placeholder="e.g. Block expensive models" class="w-full bg-[var(--surface)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright); background: rgba(0,0,0,0.2);">
                </div>
                <div class="mb-4">
                    <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Match Model (Optional)</label>
                    <select id="newPolicyModel" class="w-full bg-[var(--surface)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright); background: rgba(0,0,0,0.2);">
                        <option value="">Any Model (Apply to all)</option>
                        ${modelOptions}
                    </select>
                </div>
                <div class="mb-6">
                    <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Action</label>
                    <select id="newPolicyAction" class="w-full bg-[var(--surface)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright); background: rgba(0,0,0,0.2);">
                        <option value="block">Block Request</option>
                        <option value="alert">Alert Only</option>
                    </select>
                </div>
                <div class="flex justify-end gap-3">
                    <button onclick="document.getElementById('createPolicyModal').classList.add('hidden')" class="px-4 py-2 text-sm text-[var(--text-muted)] hover:text-white">Cancel</button>
                    <button onclick="window.createPolicy()" class="px-4 py-2 text-sm font-semibold rounded" style="background:var(--accent);color:#080A12;">Save Policy</button>
                </div>
            </div>
        </div>

        <!-- Anomalies Tab -->
        <div id="tab-anomalies" class="hidden fade-in relative" style="min-height: 400px;">
            <div id="anomaliesPaywall" class="absolute inset-0 z-10 hidden flex flex-col items-center justify-center" style="background:rgba(8,10,18,0.7);backdrop-filter:blur(8px);">
                <div class="text-center p-8 max-w-md">
                    <h3 class="text-2xl font-bold mb-3" style="color:var(--accent);">Upgrade to Pro</h3>
                    <p class="text-[14px] text-[var(--text-dim)] mb-6">Detect runaway agents and quadratic loops automatically with custom anomaly rules.</p>
                    <a href="/#pricing" class="px-6 py-3 rounded-lg text-sm font-bold shadow-lg" style="background:var(--accent);color:#080A12;text-decoration:none;">View Plans</a>
                </div>
            </div>
            <div class="space-y-3" id="anomaliesList">
                <div class="text-center py-8" style="color:var(--text-muted);">Loading...</div>
            </div>
        </div>

        <!-- Replay Tab -->
        <div id="tab-replay" class="hidden fade-in relative" style="min-height: 400px;">
            <div class="space-y-6">
                <!-- Session Replay -->
                <div>
                    <h3 class="text-lg font-bold mb-4" style="color:var(--text);">Session Replay</h3>
                    <div class="flex gap-3 mb-4">
                        <input type="text" id="replaySessionId" placeholder="Enter Session ID" class="flex-1 bg-[var(--surface-2)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                        <button onclick="loadSessionReplay()" class="px-5 py-2.5 rounded-lg text-sm font-bold" style="background:var(--accent);color:#080A12;">Load Replay</button>
                    </div>
                    <div id="sessionReplayStats" class="hidden grid grid-cols-2 md:grid-cols-5 gap-3 mb-4"></div>
                    <div id="sessionReplayTimeline" class="space-y-2"></div>
                </div>

                <!-- What-If Panel -->
                <div id="whatIfPanel" class="hidden glass rounded-xl p-6">
                    <h3 class="text-lg font-bold mb-4" style="color:var(--text);">What-If Analysis</h3>
                    <div class="flex items-center gap-4 mb-4">
                        <label class="text-sm" style="color:var(--text-dim);">Simulate budget:</label>
                        <input type="number" id="whatIfBudget" step="0.50" min="0" placeholder="2.00" class="w-32 bg-[var(--surface-2)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                        <span class="text-sm" style="color:var(--text-muted);">USD</span>
                        <button onclick="runWhatIf()" class="px-4 py-2 rounded-lg text-sm font-bold" style="background:var(--accent);color:#080A12;">Simulate</button>
                    </div>
                    <div id="whatIfResults" class="hidden"></div>
                </div>

                <!-- Agent Replay -->
                <div>
                    <h3 class="text-lg font-bold mb-4" style="color:var(--text);">Agent Behavior Replay</h3>
                    <div class="flex gap-3 mb-4">
                        <input type="text" id="replayAgentId" placeholder="Enter Agent ID (from metadata)" class="flex-1 bg-[var(--surface-2)] border border-[var(--border)] rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                        <select id="replayAgentDays" class="bg-[var(--surface-2)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                            <option value="7">7 days</option>
                            <option value="14">14 days</option>
                            <option value="30">30 days</option>
                        </select>
                        <button onclick="loadAgentReplay()" class="px-5 py-2.5 rounded-lg text-sm font-bold" style="background:var(--accent);color:#080A12;">Load Agent</button>
                    </div>
                    <div id="agentReplayStats" class="hidden grid grid-cols-2 md:grid-cols-4 gap-3 mb-4"></div>
                    <div id="agentReplayCharts" class="hidden grid md:grid-cols-2 gap-4 mb-4"></div>
                    <div id="agentReplayAnomalies" class="hidden"></div>
                </div>

                <!-- Cross-Provider View -->
                <div id="crossProviderPanel" class="hidden">
                    <h3 class="text-lg font-bold mb-4" style="color:var(--text);">Cross-Provider Analysis</h3>
                    <div id="crossProviderTable" class="overflow-x-auto"></div>
                    <div id="crossProviderInsights" class="mt-4"></div>
                </div>
            </div>
        </div>

        <!-- Policy-as-Code Tab -->
        <div id="tab-policy" class="hidden fade-in relative" style="min-height: 400px;">
            <div class="space-y-6">
                <div class="flex items-center justify-between">
                    <h3 class="text-lg font-bold" style="color:var(--text);">Policy-as-Code</h3>
                    <button onclick="loadPolicy()" class="px-4 py-2 rounded-lg text-sm font-bold" style="background:var(--accent);color:#080A12;">Load Policy</button>
                </div>

                <div id="policyStatus" class="glass rounded-xl p-6">
                    <div class="text-center py-8" style="color:var(--text-muted);">Click "Load Policy" to view your current policy configuration.</div>
                </div>

                <div id="policyDetails" class="hidden space-y-4">
                    <!-- Governance Mode -->
                    <div class="glass rounded-xl p-5">
                        <h4 class="text-sm font-bold mb-3" style="color:var(--text);">Governance Mode</h4>
                        <div id="policyGovernance" class="text-[13px]" style="color:var(--text-dim);"></div>
                    </div>

                    <!-- Budget Rules -->
                    <div class="glass rounded-xl p-5">
                        <h4 class="text-sm font-bold mb-3" style="color:var(--text);">Budget Rules</h4>
                        <div id="policyBudgets" class="text-[13px]" style="color:var(--text-dim);"></div>
                    </div>

                    <!-- Model Controls -->
                    <div class="glass rounded-xl p-5">
                        <h4 class="text-sm font-bold mb-3" style="color:var(--text);">Model Controls</h4>
                        <div id="policyModels" class="text-[13px]" style="color:var(--text-dim);"></div>
                    </div>

                    <!-- Provider Controls -->
                    <div class="glass rounded-xl p-5">
                        <h4 class="text-sm font-bold mb-3" style="color:var(--text);">Provider Controls</h4>
                        <div id="policyProviders" class="text-[13px]" style="color:var(--text-dim);"></div>
                    </div>

                    <!-- Custom Rules -->
                    <div class="glass rounded-xl p-5">
                        <h4 class="text-sm font-bold mb-3" style="color:var(--text);">Custom Rules</h4>
                        <div id="policyRules" class="text-[13px]" style="color:var(--text-dim);"></div>
                    </div>

                    <!-- Sync Info -->
                    <div class="glass rounded-xl p-5">
                        <h4 class="text-sm font-bold mb-3" style="color:var(--text);">Sync Status</h4>
                        <div id="policySync" class="text-[13px]" style="color:var(--text-dim);"></div>
                    </div>
                </div>

                <!-- Manual Upload -->
                <div class="glass rounded-xl p-5">
                    <h4 class="text-sm font-bold mb-3" style="color:var(--text);">Manual Policy Upload</h4>
                    <p class="text-[12px] mb-3" style="color:var(--text-muted);">Paste your agentwatch-policy.yaml content below. This overrides any Git-synced policy.</p>
                    <textarea id="policyYamlInput" rows="10" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded-lg px-4 py-3 text-sm font-mono focus:outline-none focus:border-[var(--accent)] resize-y" style="color:var(--text-bind);" placeholder="version: '1.0'\nbudgets:\n  default:\n    session_budget_usd: 5.00"></textarea>
                    <button onclick="uploadPolicy()" class="mt-3 px-5 py-2.5 rounded-lg text-sm font-bold" style="background:var(--accent);color:#080A12;">Upload Policy</button>
                </div>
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
                <input type="text" id="newExplicitTeamName" class="w-full bg-[var(--surface)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright); background: rgba(0,0,0,0.2);">
            </div>
            <div class="flex justify-end gap-3">
                <button onclick="document.getElementById('createTeamModal').classList.add('hidden')" class="px-4 py-2 text-sm text-[var(--text-muted)] hover:text-white">Cancel</button>
                <button onclick="window.createTeam()" class="px-4 py-2 text-sm font-semibold rounded" style="background:var(--accent);color:#080A12;">Create Team</button>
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
                            <th onclick="sortTable('providersTable',5,'num')">Avg Proxy Overhead</th>
                            <th onclick="sortTable('providersTable',6,'num')">Errors</th>
                        </tr>
                    </thead>
                    <tbody id="providersBody">
                        <tr><td colspan="7" class="text-center py-8" style="color:var(--text-muted);">Loading...</td></tr>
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
        <div id="tab-budgets" class="hidden fade-in relative">
            <div id="budgetsPaywall" class="absolute inset-0 z-10 hidden flex flex-col items-center justify-center" style="background:rgba(8,10,18,0.7);backdrop-filter:blur(8px);">
                <div class="text-center p-8 max-w-md">
                    <h3 class="text-2xl font-bold mb-3" style="color:var(--accent);">Upgrade to Pro</h3>
                    <p class="text-[14px] text-[var(--text-dim)] mb-6">Set hard spending limits for specific teams to prevent budget overruns.</p>
                    <a href="/#pricing" class="px-6 py-3 rounded-lg text-sm font-bold shadow-lg" style="background:var(--accent);color:#080A12;text-decoration:none;">View Plans</a>
                </div>
            </div>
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
                <div class="text-sm font-semibold">Team Budgets ✦</div>
                <button onclick="document.getElementById('budgetModal').classList.remove('hidden')" class="px-3 py-1.5 rounded text-[12px] font-semibold" style="background:var(--accent);color:#080A12;">+ Set Budget</button>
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

            <div class="flex justify-between items-center mb-4 mt-8">
                <div class="text-sm font-semibold">Agent Budgets ✦</div>
                <button onclick="showAgentBudgetModal()" class="px-3 py-1.5 rounded text-[12px] font-semibold" style="background:var(--accent);color:#080A12;">+ Set Agent Budget</button>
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
                    <tbody id="agentBudgetsBody">
                        <tr><td colspan="7" class="text-center py-8" style="color:var(--text-muted);">No agent budgets configured</td></tr>
                    </tbody>
                </table>
            </div>
        </div>


        <!-- Access Control Tab -->
        <div id="tab-keys" class="hidden fade-in relative">
            <div id="keysPaywall" class="absolute inset-0 z-10 hidden flex flex-col items-center justify-center" style="background:rgba(8,10,18,0.7);backdrop-filter:blur(8px);">
                <div class="text-center p-8 max-w-md">
                    <h3 class="text-2xl font-bold mb-3" style="color:var(--accent);">Upgrade to Pro</h3>
                    <p class="text-[14px] text-[var(--text-dim)] mb-6">Create multiple API keys with fine-grained access control and provider routing.</p>
                    <a href="/#pricing" class="px-6 py-3 rounded-lg text-sm font-bold shadow-lg" style="background:var(--accent);color:#080A12;text-decoration:none;">View Plans</a>
                </div>
            </div>
            <div class="flex justify-between items-center mb-4">
                <div class="text-sm font-semibold">Developer Keys ✦</div>
                <button onclick="document.getElementById('keyModal').classList.remove('hidden')" class="px-3 py-1.5 rounded text-[12px] font-semibold" style="background:var(--accent);color:#080A12;">+ Generate Key</button>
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
        <div id="tab-audit" class="hidden fade-in mt-8 relative">
            <div id="auditPaywall" class="absolute inset-0 z-10 hidden flex flex-col items-center justify-center" style="background:rgba(8,10,18,0.7);backdrop-filter:blur(8px);">
                <div class="text-center p-8 max-w-md">
                    <h3 class="text-2xl font-bold mb-3" style="color:var(--accent);">Upgrade to Pro</h3>
                    <p class="text-[14px] text-[var(--text-dim)] mb-6">Access comprehensive audit logs of all configuration changes and security events.</p>
                    <a href="/#pricing" class="px-6 py-3 rounded-lg text-sm font-bold shadow-lg" style="background:var(--accent);color:#080A12;text-decoration:none;">View Plans</a>
                </div>
            </div>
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
                <div class="chart-container relative overflow-hidden" id="billingUpgradeContainer">
                    <div id="dashboardPromoBanner" class="hidden mb-4 p-3 rounded-lg text-[12px] flex items-center gap-2" style="background:rgba(255,107,53,0.08);border:1px solid rgba(255,107,53,0.25);">
                        <span class="text-base">🎉</span>
                        <span class="text-[var(--text-dim)]">Product Hunt Launch — <strong class="text-[#FF6B35]">50% OFF</strong> first month with code <code class="px-1.5 py-0.5 rounded text-[11px] font-bold bg-[rgba(255,107,53,0.15)] text-[#FF6B35]">PH50</code></span>
                    </div>
                    <h3 class="text-lg font-bold mb-2">Upgrade Plan</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-6">Upgrade to the Pro tier for Advanced Analytics, 500,000 requests/mo, caching, and failover routing.</p>
                    
                    <div class="flex gap-4 mb-6">
                        <label class="flex-1 border border-[var(--border)] rounded-xl p-4 cursor-pointer hover:bg-[rgba(255,255,255,0.03)] transition-all plan-option" id="card-starter" onclick="selectPlan('starter')">
                            <input type="radio" name="plan" value="starter" class="hidden">
                            <h4 class="text-lg font-bold text-[var(--text)]">Starter</h4>
                            <p class="text-xs text-[var(--text-muted)] mb-2">150K reqs/mo</p>
                            <span class="text-xl font-bold text-[var(--text)]" id="dashboardStarterPrice">$39<span class="text-xs font-normal">/mo</span></span>
                        </label>
                        <label class="flex-1 border border-[var(--accent)] rounded-xl p-4 cursor-pointer hover:bg-[rgba(255,255,255,0.03)] transition-all plan-option relative" id="card-pro" onclick="selectPlan('pro')">
                            <input type="radio" name="plan" value="pro" class="hidden" checked>
                            <h4 class="text-lg font-bold text-[var(--text)]">Pro</h4>
                            <p class="text-xs text-[var(--text-muted)] mb-2">500K reqs/mo</p>
                            <span class="text-xl font-bold text-[var(--text)]" id="dashboardProPrice">$99<span class="text-xs font-normal">/mo</span></span>
                        </label>
                    </div>

                    <div id="dashboardPromoInput" class="hidden mb-4">
                        <div class="flex gap-2">
                            <input type="text" id="dashboardPromoCodeInput" placeholder="Promo code" class="flex-1 px-3 py-2 rounded-lg text-[13px] bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:border-[var(--accent)]">
                            <button id="dashboardPromoApplyBtn" class="px-4 py-2 rounded-lg text-[13px] font-semibold bg-[var(--accent)] text-[#080A12] hover:opacity-90 transition-opacity">Apply</button>
                        </div>
                        <p id="dashboardPromoError" class="text-[12px] text-[var(--red)] mt-1 hidden"></p>
                    </div>

                    <div class="flex flex-col gap-3">
                        <button onclick="payWithRazorpay()" class="w-full py-3 rounded-lg text-sm font-bold transition-all" style="background:var(--accent);color:#080A12;">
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
                                <div id="usageBar" class="h-full rounded-full transition-all" style="width: 0%; background: var(--accent);"></div>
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

        <!-- Enterprise Tab -->
        <div id="tab-enterprise" class="hidden fade-in">
            <div class="flex justify-between items-center mb-6">
                <div class="text-sm font-semibold">Enterprise Features</div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">SLA Status</h3>
                    <div id="slaStatus" class="space-y-3">
                        <div class="text-[12px] text-[var(--text-muted)]">Loading SLA data...</div>
                    </div>
                </div>
                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">SOC 2 Compliance</h3>
                    <div class="space-y-3">
                        <a href="#" onclick="downloadSoc2(event)" class="block px-4 py-3 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] transition-colors text-[13px]" style="color:var(--text);">Download SOC 2 Evidence Export</a>
                        <div class="text-[11px] text-[var(--text-muted)]">Generates a compliance evidence pack with access logs, auth events, and control status.</div>
                    </div>
                </div>
                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">SSO Configuration</h3>
                    <div id="ssoStatus" class="space-y-3">
                        <div class="text-[12px] text-[var(--text-muted)]">Loading SSO config...</div>
                    </div>
                </div>
                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">Data Residency</h3>
                    <div id="residencyStatus" class="space-y-3">
                        <div class="text-[12px] text-[var(--text-muted)]">Loading residency config...</div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Advanced Analytics Tab -->
        <div id="tab-advancedAnalytics" class="hidden fade-in relative">
            <div id="advancedPaywall" class="absolute inset-0 z-10 hidden flex flex-col items-center justify-center" style="background:rgba(8,10,18,0.7);backdrop-filter:blur(8px);">
                <div class="text-center p-8 max-w-md">
                    <h3 class="text-2xl font-bold mb-3" style="color:var(--accent);">Upgrade to Pro</h3>
                    <p class="text-[14px] text-[var(--text-dim)] mb-6">Unlock deep insights into your agent's cost by model, latency tracking, governance actions, and token efficiency.</p>
                    <a href="/#pricing" class="px-6 py-3 rounded-lg text-sm font-bold shadow-lg" style="background:var(--accent);color:#080A12;text-decoration:none;">View Plans</a>
                </div>
            </div>
            
            <div class="flex justify-between items-center mb-6">
                <div class="text-sm font-semibold">Advanced Analytics ✦</div>
                <div class="flex gap-2">
                    <button onclick="loadAnalyticsForDays(7)" class="px-3 py-1.5 rounded text-[11px] font-semibold analytics-range-btn" data-days="7" style="background:var(--accent);color:#080A12;">7D</button>
                    <button onclick="loadAnalyticsForDays(14)" class="px-3 py-1.5 rounded text-[11px] font-semibold analytics-range-btn" data-days="14" style="background:rgba(255,255,255,0.05);color:var(--text-dim);border:1px solid var(--border);">14D</button>
                    <button onclick="loadAnalyticsForDays(30)" class="px-3 py-1.5 rounded text-[11px] font-semibold analytics-range-btn" data-days="30" style="background:rgba(255,255,255,0.05);color:var(--text-dim);border:1px solid var(--border);">30D</button>
                </div>
            </div>

            <!-- Governance Actions Summary -->
            <div class="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4" id="govCardsRow">
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Requests Allowed</div>
                    <div class="text-2xl font-bold stat-value" id="govAllowed" style="color:var(--text);">0</div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Requests Warned</div>
                    <div class="text-2xl font-bold stat-value" id="govWarned" style="color:var(--text);">0</div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Requests Blocked</div>
                    <div class="text-2xl font-bold stat-value" id="govBlocked" style="color:var(--text);">0</div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Cost per Session</div>
                    <div class="text-2xl font-bold stat-value" id="costPerSession" style="color:var(--text);">-</div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Peak Hourly Volume</div>
                    <div class="text-2xl font-bold stat-value" id="peakHourly" style="color:var(--text);">0</div>
                </div>
            </div>

            <div id="advancedAnalyticsContent">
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
            <!-- Enterprise-only: Cost by Agent -->
            <div class="grid grid-cols-1 gap-4 mt-4" id="chartCostByAgentContainer" style="display:none;">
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
            </div><!-- /advancedAnalyticsContent -->
        </div>

        <!-- AI Tool Discovery Tab -->
        <div id="tab-shadowAI" class="hidden fade-in relative">
            <div id="shadowAIPaywall" class="absolute inset-0 z-10 hidden flex flex-col items-center justify-center" style="background:rgba(8,10,18,0.7);backdrop-filter:blur(8px);">
                <div class="text-center p-8 max-w-md">
                    <h3 class="text-2xl font-bold mb-3" style="color:var(--accent);">Upgrade to Pro</h3>
                    <p class="text-[14px] text-[var(--text-dim)] mb-6">Discover which AI tools are being used across your organization and identify unauthorized usage.</p>
                    <a href="/#pricing" class="px-6 py-3 rounded-lg text-sm font-bold shadow-lg" style="background:var(--accent);color:#080A12;text-decoration:none;">View Plans</a>
                </div>
            </div>
            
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
                            <button onclick="navigator.clipboard.writeText('https://api.agent-watch.dev/v1/proxy/openai'); this.textContent='Copied!'; setTimeout(()=>this.textContent='Copy', 2000)" class="px-3 py-2 rounded text-sm text-[var(--text-dim)] hover:text-[var(--text)] border border-[var(--border)] bg-[rgba(255,255,255,0.02)] transition-all">Copy</button>
                        </div>
                    </div>
                </div>

                <!-- Security & Reliability -->

                <!-- Performance -->
                <div class="chart-container relative overflow-hidden">
                    <h3 class="text-base font-bold mb-2">Performance</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-4">Optimize response times with edge caching.</p>
                    
                    <div class="mb-4">
                        <label class="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" id="cacheEnabled" class="w-4 h-4 accent-[var(--accent)]">
                            <div>
                                <span class="text-sm font-medium">Edge Prompt Caching</span>
                                <span class="pro-badge text-[9px] font-bold px-1 py-0.5 rounded ml-2" style="background:rgba(210,153,34,0.15);color:var(--accent);border:1px solid rgba(210,153,34,0.3);">PRO</span>
                                <p class="text-xs text-[var(--text-muted)] mt-0.5">Cache identical prompts at the edge for faster responses and lower costs.</p>
                            </div>
                        </label>
                    </div>

                    <div class="mt-4 flex justify-end">
                        <button onclick="saveSettings('performance', this)" class="px-4 py-2 rounded text-sm font-semibold transition-all" style="background:var(--accent);color:#080A12;">Save Performance Settings</button>
                    </div>
                </div>

                <!-- Global Alert Preferences -->
                <div class="chart-container relative overflow-hidden">
                    <h3 class="text-base font-bold mb-2">Global Alert Preferences</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-4">Configure default thresholds and where you want to receive notifications.</p>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Alert Email Address</label>
                            <input type="email" id="alertEmail" placeholder="team@company.com" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                        </div>
                        <div>
                            <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Default Warning Threshold (%)</label>
                            <input type="number" id="alertThreshold" placeholder="80" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                        </div>
                    </div>

                    <div class="mb-4">
                        <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Slack Webhook URL <span class="pro-badge text-[9px] font-bold px-1 py-0.5 rounded ml-1" style="background:rgba(210,153,34,0.15);color:var(--accent);border:1px solid rgba(210,153,34,0.3);">PRO</span></label>
                        <input type="text" id="slackWebhookUrl" placeholder="https://hooks.slack.com/services/..." class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                    </div>

                    <div class="flex gap-3">
                        <button onclick="saveSettings('alerts', this)" class="px-4 py-2 rounded text-sm font-semibold transition-all" style="background:var(--accent);color:#080A12;">Save Alert Settings</button>
                    </div>
                </div>

                <!-- Data & Privacy -->
                <div class="chart-container relative overflow-hidden">
                    <h3 class="text-base font-bold mb-2">Data & Privacy</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-4">Manage how long your session logs and metadata are retained.</p>
                    
                    <div class="mb-6">
                        <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-2">Data Retention Policy <span class="pro-badge text-[9px] font-bold px-1 py-0.5 rounded ml-1" style="background:rgba(210,153,34,0.15);color:var(--accent);border:1px solid rgba(210,153,34,0.3);">PRO</span></label>
                        <select id="dataRetention" class="w-full md:w-1/2 bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                            <option value="0">Zero Data Retention (Log metadata only)</option>
                            <option value="7">7 Days</option>
                            <option value="30">30 Days</option>
                        </select>
                    </div>

                    <div class="flex gap-3">
                        <button onclick="saveSettings('privacy', this)" class="px-4 py-2 rounded text-sm font-semibold transition-all" style="background:var(--accent);color:#080A12;">Save Privacy Policy</button>
                        <button onclick="exportData(this)" class="px-4 py-2 rounded text-sm text-[var(--text-dim)] hover:text-[var(--text)] border border-[var(--border)] bg-[rgba(255,255,255,0.02)] transition-all flex items-center gap-2">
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
                            <label class="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-[var(--surface-2)]">
                                <input type="radio" name="governanceMode" value="observe" class="w-4 h-4 accent-[var(--accent)]">
                                <div>
                                    <span class="text-sm font-medium">Observe</span>
                                    <p class="text-xs text-[var(--text-muted)]">Log everything, block nothing. See what would be blocked.</p>
                                </div>
                            </label>
                            <label class="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-[var(--surface-2)]" style="background:rgba(255,255,255,0.02);">
                                <input type="radio" name="governanceMode" value="soft" checked class="w-4 h-4 accent-[var(--accent)]">
                                <div>
                                    <span class="text-sm font-medium">Soft <span class="text-[10px] px-1 py-0.5 rounded" style="background:rgba(52,211,153,0.15);color:var(--green);">DEFAULT</span></span>
                                    <p class="text-xs text-[var(--text-muted)]">Warn agent via context + alert human. Nothing blocked until you enable Hard.</p>
                                </div>
                            </label>
                            <label class="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-[var(--surface-2)]">
                                <input type="radio" name="governanceMode" value="hard" class="w-4 h-4 accent-[var(--accent)]">
                                <div>
                                    <span class="text-sm font-medium">Hard</span>
                                    <p class="text-xs text-[var(--text-muted)]">Block requests that exceed policies. Use after validating detection accuracy.</p>
                                </div>
                            </label>
                        </div>
                    </div>

                    <div class="mb-4">
                        <label class="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" id="blockOnPii" class="w-4 h-4 accent-[var(--accent)]">
                            <div>
                                <span class="text-sm font-medium">Block on PII Detection</span>
                                <p class="text-xs text-[var(--text-muted)] mt-0.5">Reject requests containing emails, SSNs, credit cards, API keys. Only active in Hard mode.</p>
                            </div>
                        </label>
                    </div>

                    <div class="mb-4">
                        <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Loop Detection Action</label>
                        <select id="loopDetectionAction" class="w-full md:w-1/2 bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                            <option value="block">Block (reject request with 429)</option>
                            <option value="alert">Alert Only (log and continue)</option>
                        </select>
                    </div>

                    <div class="mb-4">
                        <label class="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" id="shadowMode" class="w-4 h-4 accent-[var(--accent)]">
                            <div>
                                <span class="text-sm font-medium">Shadow Mode</span>
                                <p class="text-xs text-[var(--text-muted)] mt-0.5">Detect anomalies but don't block. Run in observation mode to validate detection accuracy before enabling enforcement.</p>
                            </div>
                        </label>
                    </div>

                    <div class="flex gap-3">
                        <button onclick="saveSettings('security', this)" class="px-4 py-2 rounded text-sm font-semibold transition-all" style="background:var(--accent);color:#080A12;">Save Security Settings</button>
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
                            <button onclick="dangerAction(this, 'Data reset')" class="px-4 py-2 rounded text-sm font-semibold border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-all whitespace-nowrap">Reset Data</button>
                        </div>

                        <div class="flex items-center justify-between p-4 rounded-lg border border-red-900/20 bg-red-900/5">
                            <div>
                                <div class="font-semibold text-sm" style="color:var(--red);">Delete Workspace</div>
                                <div class="text-xs mt-1" style="color:var(--text-muted);">Permanently delete this workspace and all associated data. This action cannot be undone.</div>
                            </div>
                            <button onclick="dangerAction(this, 'Workspace deleted')" class="px-4 py-2 rounded text-sm font-semibold border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-all whitespace-nowrap">Delete Workspace</button>
                        </div>
                    </div>
                </div>

            </div>
            <div id="settingsStatus" class="mt-4 text-xs font-mono h-4 text-center"></div>
        </div>
    </main>

    <!-- Key Generation Modal -->
    <div id="keyModal" class="hidden fixed inset-0 z-50 flex items-center justify-center" style="background:rgba(8,10,18,0.8);backdrop-filter:blur(4px);">
        <div class="stat-card w-full max-w-md">
            <h3 class="text-lg font-bold mb-4">Generate Developer Key</h3>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Key Name</label>
                <input type="text" id="newKeyName" placeholder="e.g. CI/CD Agent" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
            </div>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Role</label>
                <select id="newKeyRole" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
                    <option value="developer">Developer</option>
                    <option value="admin">Admin</option>
                </select>
            </div>
            <div class="mb-6">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Team ID (Optional)</label>
                <select id="newKeyTeam" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
                    <option value="" selected>Global (No Team)</option>
                </select>
                <p class="text-[10px] text-[var(--text-muted)] mt-1">If set, API requests using this key will be strictly scoped to this team, overriding client headers.</p>
            </div>
            <div class="flex justify-end gap-3">
                <button onclick="document.getElementById('keyModal').classList.add('hidden')" class="px-4 py-2 rounded text-sm text-[var(--text-dim)] hover:text-[var(--text)]">Cancel</button>
                <button onclick="generateKey()" class="px-4 py-2 rounded text-sm font-semibold" style="background:var(--accent);color:#080A12;">Generate</button>
            </div>
        </div>
    </div>
    
    <!-- Budget Modal -->
    <div id="budgetModal" class="hidden fixed inset-0 z-50 flex items-center justify-center" style="background:rgba(8,10,18,0.8);backdrop-filter:blur(4px);">
        <div class="stat-card w-full max-w-md">
            <h3 class="text-lg font-bold mb-4">Set Team Budget</h3>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Team Name</label>
                <select id="bTeamName" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
                    <option value="" disabled selected>Select a team...</option>
                </select>
            </div>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Monthly Budget (USD)</label>
                <input type="number" id="bMonthlyUsd" placeholder="500.00" step="0.01" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
            </div>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Alert Threshold (%)</label>
                <input type="number" id="bAlertPct" placeholder="80" value="80" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
            </div>
            <div class="mb-6 flex items-center gap-2">
                <input type="checkbox" id="bHardStop" class="rounded bg-[var(--surface-2)] border border-[var(--border)]">
                <label for="bHardStop" class="text-[12px] font-mono text-[var(--text-muted)]">Enable Hard Stop (Enforce limit at edge)</label>
            </div>
            <div class="flex justify-end gap-3">
                <button onclick="document.getElementById('budgetModal').classList.add('hidden')" class="px-4 py-2 rounded text-sm text-[var(--text-dim)] hover:text-[var(--text)]">Cancel</button>
                <button onclick="saveTeamBudget()" class="px-4 py-2 rounded text-sm font-semibold" style="background:var(--accent);color:#080A12;">Save Budget</button>
            </div>
        </div>
    </div>

    <!-- Agent Budget Modal -->
    <div id="agentBudgetModal" class="hidden fixed inset-0 z-50 flex items-center justify-center" style="background:rgba(8,10,18,0.8);backdrop-filter:blur(4px);">
        <div class="stat-card w-full max-w-md">
            <h3 class="text-lg font-bold mb-4">Set Agent Budget</h3>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Team</label>
                <select id="abTeamName" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
                    <option value="" disabled selected>Select a team...</option>
                </select>
            </div>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Agent Name</label>
                <input type="text" id="abAgentName" placeholder="e.g., code-assistant" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
            </div>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Monthly Budget (USD)</label>
                <input type="number" id="abMonthlyUsd" placeholder="50.00" step="0.01" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
            </div>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Alert Threshold (%)</label>
                <input type="number" id="abAlertPct" placeholder="80" value="80" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
            </div>
            <div class="mb-6 flex items-center gap-2">
                <input type="checkbox" id="abHardStop" class="rounded bg-[var(--surface-2)] border border-[var(--border)]">
                <label for="abHardStop" class="text-[12px] font-mono text-[var(--text-muted)]">Enable Hard Stop (Enforce limit at edge)</label>
            </div>
            <div class="flex justify-end gap-3">
                <button onclick="document.getElementById('agentBudgetModal').classList.add('hidden')" class="px-4 py-2 rounded text-sm text-[var(--text-dim)] hover:text-[var(--text)]">Cancel</button>
                <button onclick="saveAgentBudget()" class="px-4 py-2 rounded text-sm font-semibold" style="background:var(--accent);color:#080A12;">Save Budget</button>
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

    // Toast notification system
    function showToast(message, type, duration) {
        type = type || 'info'; duration = duration || 4000;
        var container = document.getElementById('toastContainer');
        if (!container) return;
        var toast = document.createElement('div'); toast.className = 'toast ' + type;
        var icons = { success: '✓', error: '✗', warning: '⚠', info: 'ℹ' };
        toast.innerHTML = '<span style="font-size:15px;">' + (icons[type] || '') + '</span><span>' + esc(message) + '</span>';
        container.appendChild(toast);
        setTimeout(function() { toast.classList.add('exit'); setTimeout(function() { toast.remove(); }, 300); }, duration);
    }

    // Confirmation modal
    function confirmAction(message, onConfirm) {
        const overlay = document.createElement('div'); overlay.className = 'confirm-overlay';
        overlay.innerHTML = '<div class="confirm-box"><p class="text-sm mb-6" style="color:var(--text-dim);line-height:1.6;">' + esc(message) + '</p><div class="flex justify-end gap-3"><button class="cancel-btn px-4 py-2 rounded text-sm" style="color:var(--text-muted);border:1px solid var(--border);">Cancel</button><button class="confirm-btn px-4 py-2 rounded text-sm font-semibold" style="background:var(--red);color:#fff;">Confirm</button></div></div>';
        document.body.appendChild(overlay);
        overlay.querySelector('.cancel-btn').onclick = () => overlay.remove();
        overlay.querySelector('.confirm-btn').onclick = () => { overlay.remove(); onConfirm(); };
        overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
    }

    // Sparkline SVG generator
    function sparkline(data, color, width, height) {
        color = color || 'var(--accent)'; width = width || 80; height = height || 24;
        if (!data || data.length < 2) return '';
        var max = Math.max.apply(null, data), min = Math.min.apply(null, data);
        var range = max - min || 1;
        var points = data.map(function(v, i) { return ((i / (data.length - 1)) * width) + ',' + (height - ((v - min) / range) * height); }).join(' ');
        return '<svg width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '" style="overflow:visible;"><polyline points="' + points + '" fill="none" stroke="' + color + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }

    // Auto-refresh with countdown
    let refreshCountdown = 30;
    let refreshTimer = null;
    function startAutoRefresh() {
        if (refreshTimer) clearInterval(refreshTimer);
        refreshCountdown = 30;
        refreshTimer = setInterval(function() {
            refreshCountdown--;
            var el = document.getElementById('countdownTimer');
            if (el) el.textContent = refreshCountdown + 's';
            if (refreshCountdown <= 0) {
                refreshCountdown = 30;
                refreshAll();
            }
        }, 1000);
    }

    // Unsaved changes tracking
    let hasUnsavedChanges = false;
    function markUnsaved() { hasUnsavedChanges = true; var dot = document.getElementById('unsavedDot'); if (dot) dot.style.display = 'inline-block'; }
    function clearUnsaved() { hasUnsavedChanges = false; var dot = document.getElementById('unsavedDot'); if (dot) dot.style.display = 'none'; }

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

    // Parse URL for billing plan redirect
    const urlParams = new URLSearchParams(window.location.search);
    window.selectedPlan = urlParams.get('plan') === 'starter' ? 'starter' : 'pro';
    window.selectPlan = function(plan) {
        window.selectedPlan = plan;
        const cardStarter = document.getElementById('card-starter');
        const cardPro = document.getElementById('card-pro');
        if (cardStarter) cardStarter.style.borderColor = plan === 'starter' ? 'var(--accent)' : 'var(--border)';
        if (cardPro) cardPro.style.borderColor = plan === 'pro' ? 'var(--accent)' : 'var(--border)';
    };

    if (urlParams.has('plan')) {
        setTimeout(() => {
            const tabEl = document.querySelector('.sidebar-link[onclick*="billing"]');
            if (tabEl) tabEl.click();
            if (window.selectPlan) window.selectPlan(window.selectedPlan);
        }, 200);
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
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 10000);
            const resp = await fetch('/v1' + path + sep + '_cb=' + Date.now(), {
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY },
                signal: controller.signal
            });
            clearTimeout(timeout);
            if (!resp.ok) {
                if (resp.status === 401) { localStorage.removeItem('agentwatch_key'); window.location.href = '/login'; return null; }
                return null;
            }
            return await resp.json();
        } catch (e) { return null; }
    }

    function loadSummary() {
        return Promise.all([
            tryApi('/dashboard/summary?days=30'),
            tryApi('/dashboard/spend-trend')
        ]).then(function(results) {
            var data = results[0];
            var trend = results[1];
            if (!data) return;
            var costEl = document.getElementById('statCost');
            var requestsEl = document.getElementById('statRequests');
            var sessionsEl = document.getElementById('statSessions');
            var errorsEl = document.getElementById('statErrors');
            
            var cost = data.total_cost || 0;
            var requests = data.total_requests || 0;
            var sessions = data.total_sessions || 0;
            var errors = data.error_rate || 0;
            
            animateCounter(costEl, cost, '$', '', 2);
            animateCounter(requestsEl, requests, '', '', 0);
            animateCounter(sessionsEl, sessions, '', '', 0);
            animateCounter(errorsEl, errors, '', '%', 2);

                        // Trend text (compare last 7 days vs previous 7 days)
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
            tbody.innerHTML = '<tr><td colspan="8" style="padding:40px 20px;text-align:center;">'
                + '<div style="font-size:14px;font-weight:600;margin-bottom:8px;color:var(--text);">No requests yet</div>'
                + '<div style="font-size:12px;color:var(--text-muted);margin-bottom:16px;">Send your first request to see data here. It takes 2 minutes.</div>'
                + '<div style="background:var(--surface-2);border:1px solid var(--border);border-radius:8px;padding:16px;text-align:left;font-family:monospace;font-size:11px;max-width:500px;margin:0 auto;line-height:1.8;">'
                + '<span style="color:var(--text-muted);"># Python</span><br>'
                + '<span style="color:var(--accent);">from</span> openai <span style="color:var(--accent);">import</span> OpenAI<br>'
                + 'client = OpenAI(<br>'
                + '&nbsp;&nbsp;base_url=<span style="color:var(--green);">"https://api.agent-watch.dev/v1/proxy/openai"</span>,<br>'
                + '&nbsp;&nbsp;api_key=<span style="color:var(--green);">"' + esc(maskedKey) + ':sk-..."</span><br>'
                + ')</div>'
                + '</td></tr>';
            return;
        }
        tbody.innerHTML = data.map(s => {
            let statusBadge = '<span class="badge badge-safe">Allowed</span>';
            if (s.estimated_cost_usd > 2.0) statusBadge = '<span class="badge badge-warning">High Cost</span>';
            if (s.error_count > 0 || String(s.team).includes('blocked')) statusBadge = '<span class="badge badge-blocked">Blocked</span>';
            
            return '<tr>'
            + '<td class="font-mono text-xs">' + esc((s.session_id || 'direct').slice(0, 16)) + '</td>'
            + '<td>' + esc(s.team || '-') + '</td>'
            + '<td>' + statusBadge + '</td>'
            + '<td><span class="provider-badge provider-' + esc(s.provider) + '">' + esc(s.provider) + '</span></td>'
            + '<td class="font-mono text-xs">' + esc(s.model || '-') + '</td>'
            + '<td class="font-mono font-semibold" style="color:var(--green);">$' + (s.estimated_cost_usd || 0).toFixed(4) + '</td>'
            + '<td class="font-mono">' + (s.request_count || 0) + '</td>'
            + '<td class="font-mono">' + (s.total_tokens || 0).toLocaleString() + '</td>'
            + '</tr>'
        }).join('');
    }

    function loadPolicies() {
        const paywall = document.getElementById('policiesPaywall');
        if (!document.body.classList.contains('starter-theme')) {
            paywall?.classList.remove('hidden');
            document.getElementById('policiesBody').innerHTML = 
                '<tr><td class="font-medium">Block gpt-5.5 series</td><td><span class="px-2 py-0.5 rounded text-[10px] font-bold bg-red-900/30 text-red-400">BLOCK</span></td><td class="font-mono text-xs" style="color:var(--text-dim);">model == "gpt-5.5"</td><td class="text-xs" style="color:var(--text-muted);">2 days ago</td><td></td></tr>';
            return Promise.resolve();
        }
        paywall?.classList.add('hidden');
        return tryApi('/rules').then(data => {
            const list = Array.isArray(data) ? data : [];
            const tbody = document.getElementById('policiesBody');
            if (!list.length) {
                tbody.innerHTML = '<tr><td colspan="5" style="padding:40px 20px;text-align:center;">'
                    + '<div style="margin-bottom:12px;"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1" style="opacity:0.4;"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg></div>'
                    + '<div style="font-size:14px;font-weight:600;margin-bottom:4px;color:var(--text-dim);">No policies configured</div>'
                    + '<div style="font-size:12px;color:var(--text-muted);margin-bottom:12px;">Create rules to block or alert on specific requests.</div>'
                    + '<button onclick="document.getElementById(&#39;createPolicyModal&#39;).classList.remove(&#39;hidden&#39;)" class="px-4 py-2 rounded text-[12px] font-semibold" style="background:var(--accent);color:#080A12;">Create your first policy</button>'
                    + '</td></tr>';
                return;
            }
            tbody.innerHTML = list.map(r => '<tr>'
                + '<td><div class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg> <span class="font-semibold">' + esc(r.name) + '</span></div></td>'
                + '<td><span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded ' + (r.action === 'block' ? 'bg-red-900/30 text-red-400' : 'bg-amber-900/30 text-amber-400') + '">' + esc(r.action) + '</span></td>'
                + '<td><span class="font-mono text-xs text-[var(--text-dim)]">' + (r.condition && r.condition.model ? 'model == "' + esc(r.condition.model) + '"' : 'All Requests') + '</span></td>'
                + '<td><span class="text-xs text-[var(--text-muted)]">Active</span></td>'
                + '<td><button onclick="window.deletePolicy(' + r.id + ')" class="text-xs text-[var(--red)] hover:underline">Delete</button></td>'
                + '</tr>').join('');
        });
    }

    window.createPolicy = async function() {
        const name = document.getElementById('newPolicyName').value.trim();
        const model = document.getElementById('newPolicyModel').value.trim();
        const action = document.getElementById('newPolicyAction').value;
        if (!name) return showToast('Policy name is required', 'warning');
        
        try {
            const resp = await fetch('/v1/rules', {
                method: 'POST',
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY, 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: name,
                    enabled: true,
                    priority: 100,
                    condition: model ? { model: model } : {},
                    action: action
                })
            });
            if (!resp.ok) throw new Error(await resp.text());
            
            document.getElementById('createPolicyModal').classList.add('hidden');
            document.getElementById('newPolicyName').value = '';
            document.getElementById('newPolicyModel').value = '';
            showToast('Policy created successfully', 'success');
            loadPolicies();
            loadAuditLogs();
        } catch(err) {
            showToast('Failed to create policy: ' + err.message, 'error');
        }
    };

    window.deletePolicy = async function(id) {
        confirmAction('Are you sure you want to delete this policy?', async function() {
        try {
            const resp = await fetch('/v1/rules?id=' + id, {
                method: 'DELETE',
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            if (!resp.ok) throw new Error(await resp.text());
            showToast('Policy deleted', 'success');
            loadPolicies();
            loadAuditLogs();
        } catch(err) {
            showToast('Failed to delete policy: ' + err.message, 'error');
        }
    });
    };

    function loadAnomalies() {
        const paywall = document.getElementById('anomaliesPaywall');
        if (!document.body.classList.contains('starter-theme')) {
            paywall?.classList.remove('hidden');
            document.getElementById('anomaliesList').innerHTML = 
                '<div class="anomaly-card anomaly-warning"><div class="flex items-center justify-between"><div class="flex items-center gap-3"><span class="text-xs font-mono font-semibold" style="color:var(--amber);">WARNING</span><span class="font-mono text-xs">sess_abc123def456</span><span class="text-xs" style="color:var(--text-muted);">marketing-team</span></div><div class="text-right"><div class="text-xs font-mono" style="color:var(--text-muted);">iter 45 · 2.5x growth</div><div class="text-[10px] font-mono" style="color:var(--text-muted);">Just now</div></div></div></div>' +
                '<div class="anomaly-card anomaly-runaway"><div class="flex items-center justify-between"><div class="flex items-center gap-3"><span class="text-xs font-mono font-semibold" style="color:var(--red);">RUNAWAY</span><span class="font-mono text-xs">sess_xyz987qwe654</span><span class="text-xs" style="color:var(--text-muted);">eng-team</span></div><div class="text-right"><div class="text-xs font-mono" style="color:var(--text-muted);">iter 112 · 15.0x growth</div><div class="text-[10px] font-mono" style="color:var(--text-muted);">2 hours ago</div></div></div></div>';
            return Promise.resolve();
        }
        paywall?.classList.add('hidden');
        return tryApi('/dashboard/anomalies?days=7').then(data => {
            const list = Array.isArray(data) ? data : [];
            const el = document.getElementById('anomaliesList');
            if (!list.length) {
                el.innerHTML = '<div class="flex flex-col items-center justify-center py-12 text-center">'
                    + '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1" class="mb-3" style="opacity:0.4;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>'
                    + '<div style="font-size:14px;font-weight:600;margin-bottom:4px;color:var(--green);">No anomalies detected</div>'
                    + '<div style="font-size:12px;color:var(--text-muted);">Your agents are running smoothly. Anomalies will appear here when detected.</div>'
                    + '</div>';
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
                    + '<div class="w-full rounded-t-md transition-all duration-300 cursor-pointer shadow-[0_0_15px_rgba(88,166,255,0.1)] group-hover:shadow-[0_0_20px_rgba(88,166,255,0.3)] group-hover:brightness-125" style="height:' + hPct + '%;background:linear-gradient(180deg, rgba(88,166,255,0.8), rgba(88,166,255,0.05)); border-top: 2px solid var(--accent);"></div>'
                    + '<div class="absolute -bottom-6 text-[10px] font-mono font-semibold" style="color:var(--text-muted);">' + monthName + '</div>'
                    + '</div>';
            }).join('');
            
            html += '</div></div>';
            el.innerHTML = html;
        });
    }

    function loadProviders() {
        return tryApi('/dashboard/providers?days=30').then(data => {
            const providers = Array.isArray(data) ? data : [];
            window._providerData = providers;
            const tbody = document.getElementById('providersBody');
            if (!providers.length) {
                tbody.innerHTML = '<tr><td colspan="7" class="text-center py-8" style="color:var(--text-muted);">No provider data</td></tr>';
                return;
            }
            tbody.innerHTML = providers.map(p => '<tr>'
                + '<td><span class="provider-badge provider-' + esc(p.provider) + '">' + esc(p.provider) + '</span></td>'
                + '<td><span class="text-xs font-mono" style="color:var(--text-dim);">' + esc(p.model || '-') + '</span></td>'
                + '<td><span class="font-mono text-xs font-semibold" style="color:var(--green);">$' + (p.estimated_cost_usd || 0).toFixed(4) + '</span></td>'
                + '<td><span class="font-mono text-sm">' + (p.request_count || 0) + '</span></td>'
                + '<td><span class="font-mono text-sm">' + (p.avg_latency_ms || 0) + 'ms</span></td>'
                + '<td><span class="font-mono text-sm">' + (p.avg_proxy_overhead_ms || 0) + 'ms</span></td>'
                + '<td><span class="font-mono text-sm" style="color:' + ((p.error_count || 0) > 0 ? 'var(--red)' : 'var(--green)') + ';">' + (p.error_count || 0) + '</span></td>'
                + '</tr>').join('');
        });
    }

    function loadTeams() {
        return tryApi('/dashboard/teams?days=30').then(data => {
            const teams = Array.isArray(data) ? data : [];
            window._teamData = teams;
            teams.forEach(t => { if (t.team) window.availableTeams.add(t.team); });
            if (window.updateTeamDropdown) window.updateTeamDropdown();
            
            const tbody = document.getElementById('teamsBody');
            if (!teams.length) {
                tbody.innerHTML = '<tr><td colspan="4" class="text-center py-8" style="color:var(--text-muted);">No team data</td></tr>';
                return;
            }
            tbody.innerHTML = teams.map(t => '<tr>'
                + '<td><span class="font-mono text-xs font-semibold" style="color:var(--accent);">' + esc(t.team) + '</span></td>'
                + '<td><span class="font-mono text-sm">' + (t.request_count || 0) + '</span></td>'
                + '<td><span class="font-mono text-sm">' + (t.total_tokens || 0).toLocaleString() + '</span></td>'
                + '<td><span class="font-mono text-xs font-semibold" style="color:var(--green);">$' + (t.estimated_cost_usd || 0).toFixed(4) + '</span></td>'
                + '</tr>').join('');
        });
    }

    function loadBudgets() {
        const paywall = document.getElementById('budgetsPaywall');
        if (!document.body.classList.contains('starter-theme')) {
            paywall?.classList.remove('hidden');
            document.getElementById('budgetsBody').innerHTML = 
                '<tr><td><span class="font-mono text-xs font-semibold" style="color:var(--accent);">engineering</span></td><td><span class="font-mono text-sm">$500.00</span> <span class="text-[10px] text-[var(--red)] border border-[var(--red)] px-1 rounded ml-1">HARD STOP</span></td><td><span class="font-mono text-sm">$450.00</span></td><td><div class="flex items-center gap-2"><div class="w-16 h-1.5 bg-[var(--surface-2)] rounded-full overflow-hidden"><div class="h-full bg-[var(--amber)]" style="width:90%"></div></div><span class="font-mono text-[11px]">90%</span></div></td><td><span class="text-xs font-bold text-[var(--amber)] px-2 py-0.5 rounded bg-[rgba(251,191,36,0.1)]">WARNING</span></td></tr>' +
                '<tr><td><span class="font-mono text-xs font-semibold" style="color:var(--accent);">marketing</span></td><td><span class="font-mono text-sm">$100.00</span></td><td><span class="font-mono text-sm">$25.50</span></td><td><div class="flex items-center gap-2"><div class="w-16 h-1.5 bg-[var(--surface-2)] rounded-full overflow-hidden"><div class="h-full bg-[var(--green)]" style="width:25%"></div></div><span class="font-mono text-[11px]">25%</span></div></td><td><span class="text-xs font-bold text-[var(--green)] px-2 py-0.5 rounded bg-[rgba(52,211,153,0.1)]">OK</span></td></tr>';
            return Promise.resolve();
        }
        paywall?.classList.add('hidden');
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
                tbody.innerHTML = '<tr><td colspan="5" style="padding:40px 20px;text-align:center;">'
                    + '<div style="margin-bottom:12px;"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1" style="opacity:0.4;"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg></div>'
                    + '<div style="font-size:14px;font-weight:600;margin-bottom:4px;color:var(--text-dim);">No budgets configured</div>'
                    + '<div style="font-size:12px;color:var(--text-muted);margin-bottom:12px;">Set spending limits for teams and agents to prevent overruns.</div>'
                    + '<button onclick="document.getElementById(&#39;budgetModal&#39;).classList.remove(&#39;hidden&#39;)" class="px-4 py-2 rounded text-[12px] font-semibold" style="background:var(--accent);color:#080A12;">Set a budget</button>'
                    + '</td></tr>';
                return;
            }
            tbody.innerHTML = budgets.map(b => {
                let statusHtml = '';
                if (b.status === 'exceeded') statusHtml = '<span class="text-xs font-bold text-[var(--red)] px-2 py-0.5 rounded bg-[rgba(248,113,113,0.1)]">EXCEEDED</span>';
                else if (b.status === 'warning') statusHtml = '<span class="text-xs font-bold text-[var(--amber)] px-2 py-0.5 rounded bg-[rgba(251,191,36,0.1)]">WARNING</span>';
                else statusHtml = '<span class="text-xs font-bold text-[var(--green)] px-2 py-0.5 rounded bg-[rgba(52,211,153,0.1)]">OK</span>';
                
                return '<tr>'
                    + '<td><span class="font-mono text-xs font-semibold" style="color:var(--accent);">' + esc(b.team) + '</span></td>'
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
            showToast('Team name and monthly budget are required.', 'warning');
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
            showToast('Error saving budget: ' + e.message, 'error');
        }
    }

    // --- Governance Timeline ---
    window.loadTimeline = async function() {
        var sessionId = document.getElementById('timelineSessionId').value.trim();
        if (!sessionId) {
            document.getElementById('timelineContent').innerHTML = '<p style="color:var(--red);">Please enter a session ID.</p>';
            return;
        }

        document.getElementById('timelineContent').innerHTML = '<p>Loading timeline...</p>';

        try {
            var resp = await fetch('/v1/dashboard/timeline?session_id=' + encodeURIComponent(sessionId), {
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            if (!resp.ok) throw new Error('Failed to load timeline');
            var data = await resp.json();
            var events = data.events || [];

            if (events.length === 0) {
                document.getElementById('timelineContent').innerHTML = '<p>No governance events found for this session.</p>';
                return;
            }

            var html = '<div class="space-y-2">';
            events.forEach(function(evt) {
                var icon = evt.status === 'BLOCKED' ? '<span style="color:var(--red);">\\u{1F6AB}</span>'
                    : evt.status === 'WARNED' ? '<span style="color:var(--amber);">\\u26A0\\uFE0F</span>'
                    : '<span style="color:var(--green);">\\u2705</span>';
                var time = new Date(evt.timestamp).toLocaleTimeString();
                var action = evt.action || evt.action_taken || evt.action_type || 'log';
                var details = evt.metadata ? JSON.stringify(evt.metadata) : '';
                html += '<div class="flex items-start gap-3 p-2 rounded" style="background:var(--surface-2);">'
                    + '<span class="text-base mt-0.5">' + icon + '</span>'
                    + '<div class="flex-1">'
                    + '<div class="flex items-center gap-2"><span class="font-mono text-[11px]" style="color:var(--text-muted);">' + time + '</span>'
                    + '<span class="text-[11px] font-bold px-1.5 py-0.5 rounded" style="background:rgba(255,255,255,0.05);">' + action.toUpperCase() + '</span></div>'
                    + (details ? '<div class="text-[11px] mt-1 font-mono" style="color:var(--text-muted);word-break:break-all;">' + esc(details) + '</div>' : '')
                    + '</div></div>';
            });
            html += '</div>';
            document.getElementById('timelineContent').innerHTML = html;
        } catch (e) {
            document.getElementById('timelineContent').innerHTML = '<p style="color:var(--red);">Error: ' + esc(e.message) + '</p>';
        }
    };

    // --- Agent Behavior Replay ---
    window.loadSessionReplay = async function() {
        var sessionId = document.getElementById('replaySessionId').value.trim();
        if (!sessionId) return;
        var statsEl = document.getElementById('sessionReplayStats');
        var timelineEl = document.getElementById('sessionReplayTimeline');
        var whatIfPanel = document.getElementById('whatIfPanel');
        statsEl.innerHTML = '<div class="text-center py-4 col-span-full" style="color:var(--text-muted);">Loading replay...</div>';
        statsEl.classList.remove('hidden');
        timelineEl.innerHTML = '';

        try {
            var resp = await fetch('/v1/replay/session?session_id=' + encodeURIComponent(sessionId), {
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            if (!resp.ok) throw new Error('Failed to load session replay');
            var data = await resp.json();

            // Stats
            statsEl.innerHTML =
                '<div class="glass rounded-lg p-3 text-center"><div class="text-[11px] mb-1" style="color:var(--text-muted);">Total Cost</div><div class="text-lg font-bold font-mono" style="color:var(--green);">$' + (data.total_cost_usd || 0).toFixed(4) + '</div></div>'
                + '<div class="glass rounded-lg p-3 text-center"><div class="text-[11px] mb-1" style="color:var(--text-muted);">Requests</div><div class="text-lg font-bold font-mono">' + (data.total_requests || 0) + '</div></div>'
                + '<div class="glass rounded-lg p-3 text-center"><div class="text-[11px] mb-1" style="color:var(--text-muted);">Blocked</div><div class="text-lg font-bold font-mono" style="color:var(--red);">' + (data.blocked_requests || 0) + '</div></div>'
                + '<div class="glass rounded-lg p-3 text-center"><div class="text-[11px] mb-1" style="color:var(--text-muted);">Models</div><div class="text-lg font-bold font-mono">' + (data.models_used || []).length + '</div></div>'
                + '<div class="glass rounded-lg p-3 text-center"><div class="text-[11px] mb-1" style="color:var(--text-muted);">Providers</div><div class="text-lg font-bold font-mono">' + (data.providers_used || []).length + '</div></div>';

            // Timeline
            var requests = data.requests || [];
            if (requests.length === 0) {
                timelineEl.innerHTML = '<p class="text-center py-4" style="color:var(--text-muted);">No requests found for this session.</p>';
                return;
            }

            var html = '<div class="relative pl-6 border-l-2" style="border-color:var(--border);">';
            requests.forEach(function(r, i) {
                var isBlocked = r.response_status === 402 || r.response_status === 429;
                var isError = r.response_status >= 400 && !isBlocked;
                var color = isBlocked ? 'var(--red)' : isError ? 'var(--amber)' : 'var(--green)';
                var dotBg = isBlocked ? 'rgba(248,81,73,0.2)' : isError ? 'rgba(210,153,34,0.2)' : 'rgba(63,185,80,0.2)';
                var time = new Date(r.timestamp).toLocaleTimeString();
                var cost = '$' + ((r.prompt_tokens || 0) * 0.0025 + (r.completion_tokens || 0) * 0.01).toFixed(4);
                var risks = (r.identified_risks || []).length > 0 ? '<span class="ml-2 text-[10px] px-1.5 py-0.5 rounded" style="background:rgba(248,81,73,0.15);color:var(--red);">' + r.identified_risks.length + ' risk(s)</span>' : '';

                html += '<div class="relative mb-3 flex items-start gap-3">'
                    + '<div class="absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 flex items-center justify-center" style="border-color:' + color + ';background:' + dotBg + ';"><div class="w-1.5 h-1.5 rounded-full" style="background:' + color + ';"></div></div>'
                    + '<div class="flex-1 glass rounded-lg p-3">'
                    + '<div class="flex items-center justify-between mb-1">'
                    + '<span class="text-[11px] font-mono" style="color:var(--text-muted);">' + time + ' #' + (i + 1) + '</span>'
                    + '<span class="text-[11px] font-bold px-1.5 py-0.5 rounded" style="background:rgba(255,255,255,0.05);color:' + color + ';">' + (r.response_status || '?') + '</span>'
                    + '</div>'
                    + '<div class="flex items-center gap-3 text-[12px]">'
                    + '<span style="color:var(--text);">' + esc(r.provider) + '</span>'
                    + '<span class="font-mono" style="color:var(--text-dim);">' + esc(r.model || 'unknown') + '</span>'
                    + '<span class="font-mono" style="color:var(--text-dim);">' + (r.prompt_tokens || 0) + '+' + (r.completion_tokens || 0) + ' tok</span>'
                    + '<span class="font-mono" style="color:var(--green);">' + cost + '</span>'
                    + '<span class="font-mono" style="color:var(--text-muted);">' + (r.total_latency_ms || 0) + 'ms</span>'
                    + risks
                    + '</div>'
                    + '</div></div>';
            });
            html += '</div>';
            timelineEl.innerHTML = html;

            // Show what-if panel
            whatIfPanel.classList.remove('hidden');
            document.getElementById('whatIfBudget').value = (data.total_cost_usd || 0).toFixed(2);
        } catch (e) {
            statsEl.innerHTML = '';
            timelineEl.innerHTML = '<p style="color:var(--red);">Error: ' + esc(e.message) + '</p>';
        }
    };

    window.runWhatIf = async function() {
        var sessionId = document.getElementById('replaySessionId').value.trim();
        var budget = parseFloat(document.getElementById('whatIfBudget').value);
        if (!sessionId || isNaN(budget)) return;
        var resultsEl = document.getElementById('whatIfResults');
        resultsEl.innerHTML = '<p style="color:var(--text-muted);">Simulating...</p>';
        resultsEl.classList.remove('hidden');

        try {
            var resp = await fetch('/v1/replay/what-if', {
                method: 'POST',
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY, 'Content-Type': 'application/json' },
                body: JSON.stringify({ session_id: sessionId, budget_usd: budget })
            });
            if (!resp.ok) throw new Error('Simulation failed');
            var data = await resp.json();

            var blockedAt = data.would_block_after_request;
            resultsEl.innerHTML =
                '<div class="grid grid-cols-2 md:grid-cols-4 gap-3">'
                + '<div class="glass rounded-lg p-3 text-center"><div class="text-[11px] mb-1" style="color:var(--text-muted);">Budget</div><div class="text-lg font-bold font-mono" style="color:var(--accent);">$' + budget.toFixed(2) + '</div></div>'
                + '<div class="glass rounded-lg p-3 text-center"><div class="text-[11px] mb-1" style="color:var(--text-muted);">Block After</div><div class="text-lg font-bold font-mono" style="color:var(--red);">' + (blockedAt ? 'Req #' + blockedAt : 'Never') + '</div></div>'
                + '<div class="glass rounded-lg p-3 text-center"><div class="text-[11px] mb-1" style="color:var(--text-muted);">Requests Saved</div><div class="text-lg font-bold font-mono" style="color:var(--green);">' + (data.requests_over_budget || 0) + '</div></div>'
                + '<div class="glass rounded-lg p-3 text-center"><div class="text-[11px] mb-1" style="color:var(--text-muted);">Cost Saved</div><div class="text-lg font-bold font-mono" style="color:var(--green);">$' + (data.cost_saved || 0).toFixed(4) + '</div></div>'
                + '</div>';
        } catch (e) {
            resultsEl.innerHTML = '<p style="color:var(--red);">Error: ' + esc(e.message) + '</p>';
        }
    };

    window.loadAgentReplay = async function() {
        var agentId = document.getElementById('replayAgentId').value.trim();
        var days = document.getElementById('replayAgentDays').value;
        if (!agentId) return;
        var statsEl = document.getElementById('agentReplayStats');
        var chartsEl = document.getElementById('agentReplayCharts');
        var anomaliesEl = document.getElementById('agentReplayAnomalies');
        var crossPanel = document.getElementById('crossProviderPanel');
        statsEl.innerHTML = '<div class="text-center py-4 col-span-full" style="color:var(--text-muted);">Loading agent data...</div>';
        statsEl.classList.remove('hidden');

        try {
            // Load agent summary + cross-provider in parallel
            var [agentResp, crossResp, fpResp] = await Promise.all([
                fetch('/v1/replay/agent?agent_id=' + encodeURIComponent(agentId) + '&days=' + days, { headers: { 'Authorization': 'Bearer ' + AUTH_KEY } }),
                fetch('/v1/replay/cross-provider?agent_id=' + encodeURIComponent(agentId) + '&days=' + days, { headers: { 'Authorization': 'Bearer ' + AUTH_KEY } }),
                fetch('/v1/replay/fingerprint?agent_id=' + encodeURIComponent(agentId) + '&days=' + days, { headers: { 'Authorization': 'Bearer ' + AUTH_KEY } })
            ]);

            var agentData = agentResp.ok ? await agentResp.json() : {};
            var crossData = crossResp.ok ? await crossResp.json() : {};
            var fpData = fpResp.ok ? await fpResp.json() : {};

            // Stats
            statsEl.innerHTML =
                '<div class="glass rounded-lg p-3 text-center"><div class="text-[11px] mb-1" style="color:var(--text-muted);">Total Cost</div><div class="text-lg font-bold font-mono" style="color:var(--green);">$' + (agentData.total_cost_usd || 0).toFixed(4) + '</div></div>'
                + '<div class="glass rounded-lg p-3 text-center"><div class="text-[11px] mb-1" style="color:var(--text-muted);">Requests</div><div class="text-lg font-bold font-mono">' + (agentData.total_requests || 0) + '</div></div>'
                + '<div class="glass rounded-lg p-3 text-center"><div class="text-[11px] mb-1" style="color:var(--text-muted);">Avg Latency</div><div class="text-lg font-bold font-mono">' + Math.round(agentData.avg_latency_ms || 0) + 'ms</div></div>'
                + '<div class="glass rounded-lg p-3 text-center"><div class="text-[11px] mb-1" style="color:var(--text-muted);">Error Rate</div><div class="text-lg font-bold font-mono" style="color:var(--red);">' + ((agentData.error_rate || 0) * 100).toFixed(1) + '%</div></div>';

            // Daily chart
            var daily = agentData.daily || [];
            if (daily.length > 0) {
                var maxCost = Math.max(...daily.map(function(d) { return d.cost_usd || 0; }));
                var chartHtml = '<div class="glass rounded-lg p-4"><div class="text-[12px] font-bold mb-3" style="color:var(--text);">Cost by Day</div><div class="flex items-end gap-1" style="height:120px;">';
                daily.forEach(function(d) {
                    var h = maxCost > 0 ? ((d.cost_usd || 0) / maxCost * 100) : 0;
                    chartHtml += '<div class="flex-1 flex flex-col items-center gap-1"><div class="w-full rounded-t" style="height:' + Math.max(h, 2) + 'px;background:var(--accent);opacity:0.7;"></div><div class="text-[9px] font-mono" style="color:var(--text-muted);">' + new Date(d.day).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + '</div></div>';
                });
                chartHtml += '</div></div>';
                chartsEl.innerHTML = chartHtml;
                chartsEl.classList.remove('hidden');
            }

            // Anomalies
            if (agentData.anomaly_count > 0) {
                anomaliesEl.innerHTML = '<div class="glass rounded-lg p-4" style="border-color:rgba(248,81,73,0.2);"><div class="text-[13px] font-bold" style="color:var(--red);">Anomalies Detected: ' + agentData.anomaly_count + '</div><div class="text-[12px] mt-1" style="color:var(--text-dim);">Requests with identified risks in the last ' + days + ' days.</div></div>';
                anomaliesEl.classList.remove('hidden');
            }

            // Cross-provider
            var providers = crossData.providers || [];
            if (providers.length > 0) {
                var tableHtml = '<table class="w-full text-[13px]"><thead><tr style="border-bottom:1px solid var(--border);"><th class="text-left py-2 px-3" style="color:var(--text-muted);">Provider</th><th class="text-right py-2 px-3" style="color:var(--text-muted);">Requests</th><th class="text-right py-2 px-3" style="color:var(--text-muted);">Cost</th><th class="text-right py-2 px-3" style="color:var(--text-muted);">Avg Latency</th><th class="text-right py-2 px-3" style="color:var(--text-muted);">Blocked</th></tr></thead><tbody>';
                providers.forEach(function(p) {
                    tableHtml += '<tr style="border-bottom:1px solid var(--border);"><td class="py-2 px-3 font-semibold">' + esc(p.provider) + '</td><td class="py-2 px-3 text-right font-mono">' + p.requests + '</td><td class="py-2 px-3 text-right font-mono" style="color:var(--green);">$' + (p.cost_usd || 0).toFixed(4) + '</td><td class="py-2 px-3 text-right font-mono">' + Math.round(p.avg_latency || 0) + 'ms</td><td class="py-2 px-3 text-right font-mono" style="color:var(--red);">' + (p.blocked || 0) + '</td></tr>';
                });
                tableHtml += '</tbody></table>';
                document.getElementById('crossProviderTable').innerHTML = tableHtml;

                var insights = crossData.cost_optimization_potential || {};
                if (insights.potential_savings_pct > 0) {
                    document.getElementById('crossProviderInsights').innerHTML = '<div class="glass rounded-lg p-3 mt-3" style="border-color:rgba(63,185,80,0.2);"><div class="text-[12px]" style="color:var(--text-dim);">Cost optimization: switching from <strong>' + esc(insights.most_expensive_provider || '') + '</strong> to <strong>' + esc(insights.cheapest_provider || '') + '</strong> could save ~<strong style="color:var(--green);">' + insights.potential_savings_pct + '%</strong></div></div>';
                }
                crossPanel.classList.remove('hidden');
            }
        } catch (e) {
            statsEl.innerHTML = '<p style="color:var(--red);">Error: ' + esc(e.message) + '</p>';
        }
    };

    // --- Policy-as-Code ---
    window.loadPolicy = async function() {
        var statusEl = document.getElementById('policyStatus');
        var detailsEl = document.getElementById('policyDetails');
        statusEl.innerHTML = '<div class="text-center py-4" style="color:var(--text-muted);">Loading policy...</div>';

        try {
            var resp = await fetch('/v1/policy', {
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            if (!resp.ok) throw new Error('Failed to load policy');
            var data = await resp.json();

            if (!data.policy) {
                statusEl.innerHTML = '<div class="text-center py-8"><div class="text-2xl mb-3" style="color:var(--text-muted);">No Policy Configured</div><p class="text-[13px]" style="color:var(--text-muted);">Create an <code class="px-1.5 py-0.5 rounded" style="background:var(--surface-2);">agentwatch-policy.yaml</code> in your repo and set up a webhook to sync it.</p></div>';
                detailsEl.classList.add('hidden');
                return;
            }

            var p = data.policy;

            statusEl.innerHTML = '<div class="flex items-center gap-3 mb-4"><div class="w-3 h-3 rounded-full" style="background:var(--green);"></div><span class="text-sm font-bold" style="color:var(--green);">Policy Active</span></div>'
                + '<div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-[12px]">'
                + '<div><span style="color:var(--text-muted);">Version:</span> <span class="font-mono">' + (p.version || 'unknown') + '</span></div>'
                + '<div><span style="color:var(--text-muted);">Synced:</span> <span class="font-mono">' + (p.synced_at || 'manual') + '</span></div>'
                + '<div><span style="color:var(--text-muted);">Branch:</span> <span class="font-mono">' + (p.branch || 'N/A') + '</span></div>'
                + '<div><span style="color:var(--text-muted);">Repo:</span> <span class="font-mono">' + (p.repo || 'N/A') + '</span></div>'
                + '</div>';

            detailsEl.classList.remove('hidden');

            // Governance
            var gov = p.governance || {};
            document.getElementById('policyGovernance').innerHTML = '<div class="flex items-center gap-4"><span>Mode: <strong class="px-2 py-0.5 rounded text-[11px]" style="background:rgba(88,166,255,0.1);color:var(--accent);">' + (gov.mode || 'hard') + '</strong></span><span>PII: <strong class="px-2 py-0.5 rounded text-[11px]" style="background:rgba(210,153,34,0.1);color:var(--amber);">' + (gov.pii_detection || 'off') + '</strong></span></div>';

            // Budgets
            var budgets = p.budgets || {};
            var defaultBudget = budgets.default || {};
            var teams = budgets.teams || {};
            var budgetHtml = '<div class="mb-2"><span style="color:var(--text-muted);">Default:</span> $' + (defaultBudget.session_budget_usd || 5) + '/session, ' + (defaultBudget.monthly_limit_requests || 100000) + ' req/mo</div>';
            if (Object.keys(teams).length > 0) {
                budgetHtml += '<div class="space-y-1">';
                Object.keys(teams).forEach(function(team) {
                    var t = teams[team];
                    budgetHtml += '<div class="flex items-center gap-2"><span class="font-semibold">' + esc(team) + ':</span> <span class="font-mono">$' + (t.session_budget_usd || '-') + '/session, ' + (t.monthly_limit_requests || '-') + ' req/mo</span></div>';
                });
                budgetHtml += '</div>';
            }
            document.getElementById('policyBudgets').innerHTML = budgetHtml;

            // Models
            var models = p.models || {};
            var modelHtml = '';
            if (models.allow && models.allow.length > 0) modelHtml += '<div>Allow: <span class="font-mono">' + models.allow.join(', ') + '</span></div>';
            if (models.block && models.block.length > 0) modelHtml += '<div>Block: <span class="font-mono" style="color:var(--red);">' + models.block.join(', ') + '</span></div>';
            if (!modelHtml) modelHtml = '<span style="color:var(--text-muted);">All models allowed</span>';
            document.getElementById('policyModels').innerHTML = modelHtml;

            // Providers
            var providers = p.providers || {};
            var provHtml = '';
            if (providers.allow && providers.allow.length > 0) provHtml += '<div>Allow: <span class="font-mono">' + providers.allow.join(', ') + '</span></div>';
            if (providers.block && providers.block.length > 0) provHtml += '<div>Block: <span class="font-mono" style="color:var(--red);">' + providers.block.join(', ') + '</span></div>';
            if (!provHtml) provHtml = '<span style="color:var(--text-muted);">All providers allowed</span>';
            document.getElementById('policyProviders').innerHTML = provHtml;

            // Rules
            var rules = p.rules || [];
            if (rules.length > 0) {
                var rulesHtml = '<div class="space-y-2">';
                rules.forEach(function(r) {
                    rulesHtml += '<div class="glass rounded-lg p-3"><div class="flex items-center justify-between mb-1"><span class="font-semibold">' + esc(r.name || 'Unnamed rule') + '</span><span class="text-[10px] px-1.5 py-0.5 rounded" style="background:rgba(248,81,73,0.1);color:var(--red);">' + (r.action || 'block') + '</span></div><div class="text-[11px] font-mono" style="color:var(--text-muted);">' + esc(r.message || '') + '</div></div>';
                });
                rulesHtml += '</div>';
                document.getElementById('policyRules').innerHTML = rulesHtml;
            } else {
                document.getElementById('policyRules').innerHTML = '<span style="color:var(--text-muted);">No custom rules</span>';
            }

            // Sync info
            document.getElementById('policySync').innerHTML = '<div class="text-[12px]" style="color:var(--text-muted);">Policy synced via webhook or manual upload. Git-synced policies auto-update on push to agentwatch-policy.yaml.</div>';

        } catch (e) {
            statusEl.innerHTML = '<p style="color:var(--red);">Error: ' + esc(e.message) + '</p>';
        }
    };

    window.uploadPolicy = async function() {
        var yaml = document.getElementById('policyYamlInput').value.trim();
        if (!yaml) return;
        var statusEl = document.getElementById('policyStatus');
        try {
            var resp = await fetch('/v1/policy', {
                method: 'PUT',
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY, 'Content-Type': 'application/json' },
                body: JSON.stringify({ yaml })
            });
            if (!resp.ok) throw new Error('Failed to upload policy');
            var data = await resp.json();
            statusEl.innerHTML = '<div class="flex items-center gap-3 mb-2"><div class="w-3 h-3 rounded-full" style="background:var(--green);"></div><span class="text-sm font-bold" style="color:var(--green);">Policy uploaded (v' + data.version + ')</span></div>';
            loadPolicy();
        } catch (e) {
            statusEl.innerHTML = '<p style="color:var(--red);">Error: ' + esc(e.message) + '</p>';
        }
    };

    // --- Agent Budget Handlers ---
    window.loadAgentBudgets = async function() {
        try {
            const resp = await fetch('/v1/teams/agent-budgets', {
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            if (!resp.ok) return;
            const data = await resp.json();
            const tbody = document.getElementById('agentBudgetsBody');
            if (!data || !Array.isArray(data) || data.length === 0) {
                tbody.innerHTML = '<tr><td colspan="7" class="text-center py-8" style="color:var(--text-muted);">No agent budgets configured</td></tr>';
                return;
            }
            tbody.innerHTML = data.map(function(b) {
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
                    + '<td><button onclick="deleteAgentBudget(this.dataset.team, this.dataset.agent)" data-team="' + esc(b.team) + '" data-agent="' + esc(b.agent_name) + '" class="text-[11px] text-[var(--red)] hover:underline">Delete</button></td>'
                    + '</tr>';
            }).join('');
        } catch (e) {
            console.error('Failed to load agent budgets', e);
        }
    };

    window.showAgentBudgetModal = function() {
        var select = document.getElementById('abTeamName');
        select.innerHTML = '<option value="" disabled selected>Select a team...</option>';
        (window.availableTeams || []).forEach(function(t) {
            select.innerHTML += '<option value="' + esc(t) + '">' + esc(t) + '</option>';
        });
        document.getElementById('agentBudgetModal').classList.remove('hidden');
    };

    window.saveAgentBudget = async function() {
        var team = document.getElementById('abTeamName').value;
        var agentName = document.getElementById('abAgentName').value.trim();
        var monthlyUsd = parseFloat(document.getElementById('abMonthlyUsd').value);
        var alertPct = parseInt(document.getElementById('abAlertPct').value, 10);
        var hardStop = document.getElementById('abHardStop').checked;

        if (!team || !agentName || isNaN(monthlyUsd)) {
            showToast('Team, agent name, and monthly budget are required.', 'warning');
            return;
        }

        try {
            var resp = await fetch('/v1/teams/agent-budgets', {
                method: 'POST',
                headers: {
                    'Authorization': 'Bearer ' + AUTH_KEY,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ team: team, agent_name: agentName, monthly_budget_usd: monthlyUsd, alert_threshold_pct: alertPct || 80, hard_stop: hardStop })
            });
            if (!resp.ok) throw new Error(await resp.text());

            document.getElementById('agentBudgetModal').classList.add('hidden');
            document.getElementById('abAgentName').value = '';
            document.getElementById('abMonthlyUsd').value = '';

            loadAgentBudgets();
        } catch (e) {
            showToast('Error saving agent budget: ' + e.message, 'error');
        }
    };

    window.deleteAgentBudget = async function(team, agentName) {
        if (!confirm('Delete budget for agent "' + agentName + '" in team "' + team + '"?')) return;
        try {
            var resp = await fetch('/v1/teams/agent-budgets/' + encodeURIComponent(team) + '/' + encodeURIComponent(agentName), {
                method: 'DELETE',
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            if (!resp.ok) throw new Error(await resp.text());
            loadAgentBudgets();
        } catch (e) {
            showToast('Error deleting agent budget: ' + e.message, 'error');
        }
    };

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
            showToast('Failed to create team: ' + err.message, 'error');
        }
    };

    window.deleteTeam = async function(teamName) {
        confirmAction("Are you sure you want to delete team '" + teamName + "'?", async function() {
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
                showToast('Failed to delete team: ' + err.message, 'error');
            }
        });
    };

    function loadExplicitTeams() {
        return tryApi('/dashboard/manage-teams').then(data => {
            const teams = Array.isArray(data) ? data : [];
            teams.forEach(t => { if (t.name) window.availableTeams.add(t.name); });
            if (window.updateTeamDropdown) window.updateTeamDropdown();
            
            const tbody = document.getElementById('manageTeamsBody');
            if (!teams.length) {
                tbody.innerHTML = '<tr><td colspan="3" style="padding:40px 20px;text-align:center;">'
                    + '<div style="margin-bottom:12px;"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1" style="opacity:0.4;"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg></div>'
                    + '<div style="font-size:14px;font-weight:600;margin-bottom:4px;color:var(--text-dim);">No teams configured</div>'
                    + '<div style="font-size:12px;color:var(--text-muted);margin-bottom:12px;">Create teams to organize agents and set per-team budgets.</div>'
                    + '<button onclick="document.getElementById(&#39;createTeamModal&#39;).classList.remove(&#39;hidden&#39;)" class="px-4 py-2 rounded text-[12px] font-semibold" style="background:var(--accent);color:#080A12;">Create a team</button>'
                    + '</td></tr>';
                return;
            }
            tbody.innerHTML = teams.map(t => '<tr>'
                + '<td><span class="font-mono text-xs font-semibold" style="color:var(--accent);">' + esc(t.name) + '</span></td>'
                + '<td><span class="text-xs text-[var(--text-muted)]">' + new Date(t.created_at).toLocaleDateString() + '</span></td>'
                + '<td><button onclick="window.deleteTeam(this.dataset.name)" data-name="' + esc(t.name) + '" class="text-xs text-red-500 hover:text-red-400">Delete</button></td>'
                + '</tr>').join('');
        }).catch(err => console.error("Failed to load explicit teams:", err));
    }

    function loadKeys() {
        const paywall = document.getElementById('keysPaywall');
        if (!document.body.classList.contains('pro-theme')) {
            paywall?.classList.remove('hidden');
            document.getElementById('keysBody').innerHTML = 
                '<tr><td class="font-medium">production-api</td><td><span class="px-2 py-0.5 rounded text-[10px] font-bold" style="background:var(--surface-2);color:var(--text-dim);">admin</span></td><td><span class="text-xs font-mono" style="color:var(--text-muted);">engineering</span></td><td class="font-mono text-xs" style="color:var(--accent);">sk_live_***</td><td><span class="text-xs font-bold text-[var(--green)] px-2 py-0.5 rounded bg-[rgba(52,211,153,0.1)]">active</span></td><td class="text-xs" style="color:var(--text-muted);">Oct 12, 2023</td><td><button disabled class="text-xs px-2 py-1 rounded border border-[var(--border)] opacity-50">Revoke</button></td></tr>' +
                '<tr><td class="font-medium">ci-runner</td><td><span class="px-2 py-0.5 rounded text-[10px] font-bold" style="background:var(--surface-2);color:var(--text-dim);">viewer</span></td><td><span class="text-xs font-mono" style="color:var(--text-muted);">qa-team</span></td><td class="font-mono text-xs" style="color:var(--accent);">sk_test_***</td><td><span class="text-xs font-bold text-[var(--green)] px-2 py-0.5 rounded bg-[rgba(52,211,153,0.1)]">active</span></td><td class="text-xs" style="color:var(--text-muted);">Nov 05, 2023</td><td><button disabled class="text-xs px-2 py-1 rounded border border-[var(--border)] opacity-50">Revoke</button></td></tr>';
            return Promise.resolve();
        }
        paywall?.classList.add('hidden');
        return tryApi('/dashboard/keys').then(data => {
            const keys = Array.isArray(data) ? data : [];
            keys.forEach(k => { if (k.team_id) window.availableTeams.add(k.team_id); });
            if (window.updateTeamDropdown) window.updateTeamDropdown();
            
            const tbody = document.getElementById('keysBody');
            if (keys.length === 0) {
                tbody.innerHTML = '<tr><td colspan="7" class="text-center py-8" style="color:var(--text-muted);">No developer keys found</td></tr>';
                return;
            }
            tbody.innerHTML = keys.map(k => '<tr>'
                + '<td><div class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" stroke-width="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg> <span class="font-semibold">' + esc(k.name) + '</span></div></td>'
                + '<td><span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded ' + (k.role === 'admin' ? 'bg-purple-900/30 text-purple-400' : 'bg-blue-900/30 text-blue-400') + '">' + esc(k.role) + '</span></td>'
                + '<td><span class="font-mono text-xs font-semibold ' + (k.team_id ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]') + '">' + (k.team_id ? esc(k.team_id) : 'Global') + '</span></td>'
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
                showToast('Key revoked', 'success');
                loadKeys();
                loadAuditLogs();
            } else showToast('Failed to revoke key', 'error');
        } catch (e) {
            showToast('Error: ' + e.message, 'error');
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
            showToast('Key generated — copy it now', 'success');
            
            const tokenEl = document.getElementById('newTokenDisplay');
            tokenEl.textContent = data.token;
            document.getElementById('tokenModal').classList.remove('hidden');
            
            loadKeys();
            loadAuditLogs();
        } catch (err) {
            showToast('Failed to generate key: ' + err.message, 'error');
        }
    }

    function loadAuditLogs() {
        const paywall = document.getElementById('auditPaywall');
        if (!document.body.classList.contains('pro-theme')) {
            paywall?.classList.remove('hidden');
            document.getElementById('auditBody').innerHTML = 
                '<tr><td class="text-xs font-mono" style="color:var(--text-muted);">2 mins ago</td><td><span class="text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--surface-2)]">budget.updated</span></td><td class="text-xs font-mono">admin@company.com</td><td class="text-xs font-mono">team: engineering</td><td class="text-xs" style="color:var(--text-muted);">Changed monthly_budget_usd from 1000 to 1500</td></tr>' +
                '<tr><td class="text-xs font-mono" style="color:var(--text-muted);">1 hour ago</td><td><span class="text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--surface-2)]">key.created</span></td><td class="text-xs font-mono">system_api</td><td class="text-xs font-mono">key: sk_live_***</td><td class="text-xs" style="color:var(--text-muted);">Created new admin key for deployment</td></tr>' +
                '<tr><td class="text-xs font-mono" style="color:var(--text-muted);">Yesterday</td><td><span class="text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--surface-2)]">team.created</span></td><td class="text-xs font-mono">admin@company.com</td><td class="text-xs font-mono">team: marketing</td><td class="text-xs" style="color:var(--text-muted);">Created team with default policies</td></tr>';
            return Promise.resolve();
        }
        paywall?.classList.add('hidden');
        return tryApi('/dashboard/audit_logs').then(data => {
            const logs = Array.isArray(data) ? data : [];
            const tbody = document.getElementById('auditBody');
            if (logs.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" style="padding:40px 20px;text-align:center;">'
                    + '<div style="margin-bottom:12px;"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1" style="opacity:0.4;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg></div>'
                    + '<div style="font-size:14px;font-weight:600;margin-bottom:4px;color:var(--text-dim);">No audit logs found</div>'
                    + '<div style="font-size:12px;color:var(--text-muted);">Events will appear here as they occur — key creation, policy changes, and security events.</div>'
                    + '</td></tr>';
                return;
            }
            tbody.innerHTML = logs.map(l => '<tr>'
                + '<td class="text-xs font-mono" style="color:var(--text-muted);">' + new Date(l.timestamp).toLocaleString() + '</td>'
                + '<td><span class="text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--surface-2)]">' + esc(l.action) + '</span></td>'
                + '<td class="text-xs font-mono">' + esc(l.actor || "system") + '</td>'
                + '<td class="text-xs font-mono">' + esc(l.resource || "-") + '</td>'
                + '<td class="text-xs" style="color:var(--text-muted);">' + (l.metadata ? esc(JSON.stringify(l.metadata)) : "") + '</td>'
                + '</tr>').join('');
        });
    }

    function showTab(tab, el) {
        document.querySelectorAll('[id^="tab-"]').forEach(t => t.classList.add('hidden'));
        document.querySelectorAll('.sidebar-link').forEach(t => t.classList.remove('active'));
        document.getElementById('tab-' + tab).classList.remove('hidden');
        if (el) el.classList.add('active');
        currentTab = tab;
        const titleEl = document.getElementById('currentSectionTitle');
        if (titleEl && el) {
            titleEl.textContent = el.textContent.trim().toUpperCase().replace(' ✦', '');
        }
    }

    // --- Animated Number Counter ---
    function animateCounter(el, target, prefix, suffix, decimals) {
        prefix = prefix || '';
        suffix = suffix || '';
        decimals = decimals || 0;
        var start = 0;
        var duration = 1000;
        var startTime = null;
        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            var progress = Math.min((timestamp - startTime) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 4); // ease-out quartic
            var current = start + (target - start) * eased;
            
            // Format number with commas
            var currentStr = current.toFixed(decimals);
            var parts = currentStr.split('.');
            parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
            currentStr = parts.join('.');
            
            el.textContent = prefix + currentStr + suffix;
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    // --- Skeleton Loading ---
    function showSkeletons() {
        document.querySelectorAll('.stat-value').forEach(function(el) {
            el.innerHTML = '<div class="skeleton skeleton-number"></div>';
        });
        document.querySelectorAll('.stat-label').forEach(function(el) {
            el.innerHTML = '<div class="skeleton skeleton-text"></div>';
        });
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

    let dashboardAppliedPromo = null;

    async function checkDashboardPromo() {
        try {
            const resp = await fetch('/v1/promos/status');
            const data = await resp.json();
            if (data.enabled) {
                const banner = document.getElementById('dashboardPromoBanner');
                if (banner) banner.classList.remove('hidden');
                const input = document.getElementById('dashboardPromoInput');
                if (input) input.classList.remove('hidden');
            }
        } catch (err) {}
    }

    async function applyDashboardPromo() {
        const input = document.getElementById('dashboardPromoCodeInput');
        const btn = document.getElementById('dashboardPromoApplyBtn');
        const errorEl = document.getElementById('dashboardPromoError');
        const code = input.value.trim();
        if (!code) return;

        btn.textContent = 'Validating...';
        btn.disabled = true;
        errorEl.classList.add('hidden');

        try {
            const resp = await fetch('/v1/promos/validate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code })
            });
            const data = await resp.json();

            if (data.valid) {
                dashboardAppliedPromo = data;
                const activePriceEl = window.selectedPlan === 'starter' ? document.getElementById('dashboardStarterPrice') : document.getElementById('dashboardProPrice');
                if (activePriceEl) {
                    activePriceEl.innerHTML = '<span class="line-through text-xs mr-2 text-[var(--text-muted)]">$' + (window.selectedPlan === 'starter' ? '39' : '99') + '</span><span class="text-[var(--green)]">$' + data.discountedPrice.toFixed(2) + '</span><span class="text-xs font-normal">/mo</span>';
                }
                errorEl.classList.add('hidden');
            } else {
                const errorMsg = typeof data.error === 'object' ? (data.error.message || 'Invalid promo code') : (data.error || 'Invalid promo code');
                errorEl.textContent = errorMsg;
                errorEl.classList.remove('hidden');
                dashboardAppliedPromo = null;
            }
        } catch (err) {
            errorEl.textContent = 'Failed to validate promo code';
            errorEl.classList.remove('hidden');
        } finally {
            btn.textContent = 'Apply';
            btn.disabled = false;
        }
    }

    async function loadPlan() {
        try {
            const planData = await tryApi('/dashboard/plan');
            if (planData) {
                document.body.classList.remove('pro-theme', 'enterprise-theme', 'starter-theme');
                if (planData.plan === 'enterprise') {
                    document.body.classList.add('enterprise-theme', 'pro-theme', 'starter-theme');
                    document.querySelectorAll('.pro-badge').forEach(b => b.textContent = 'ENT');
                } else if (planData.plan === 'pro') {
                    document.body.classList.add('pro-theme', 'starter-theme');
                    document.querySelectorAll('.pro-badge').forEach(b => b.textContent = 'PRO');
                } else if (planData.plan === 'starter') {
                    document.body.classList.add('starter-theme');
                    document.querySelectorAll('.pro-badge').forEach(b => b.textContent = 'STARTER');
                } else {
                    document.querySelectorAll('.pro-badge').forEach(b => b.textContent = 'FREE');
                }

                let paywallTitle = "Upgrade to Pro";
                let paywallAction = "View Plans";
                let paywallLink = "/#pricing";
                if (planData.plan === 'free') {
                    paywallTitle = "Upgrade to Starter";
                } else if (planData.plan === 'starter') {
                    paywallTitle = "Upgrade to Pro";
                } else if (planData.plan === 'pro') {
                    paywallTitle = "Upgrade to Enterprise";
                    paywallAction = "Contact Sales";
                    paywallLink = "mailto:sales@agent-watch.dev";
                }
                
                document.querySelectorAll('[id$="Paywall"] h3').forEach(el => {
                    if (el) el.textContent = paywallTitle;
                });
                document.querySelectorAll('[id$="Paywall"] a').forEach(el => {
                    if (el) {
                        el.textContent = paywallAction;
                        el.href = paywallLink;
                    }
                });

                const planEl = document.getElementById('currentPlan');
                if (planEl) {
                    planEl.textContent = planData.plan === 'free' ? 'Free Tier' : planData.plan === 'starter' ? 'Starter Plan' : planData.plan === 'pro' ? 'Pro Plan' : 'Enterprise';
                }

                if (planData.plan === 'enterprise') {
                    var entTab = document.getElementById('enterpriseTab');
                    if (entTab) entTab.style.display = 'flex';
                }

                const upgradeContainer = document.getElementById('billingUpgradeContainer');
                if (upgradeContainer) {
                    if (planData.plan === 'pro') {
                        upgradeContainer.innerHTML = \`
                            <h3 class="text-lg font-bold mb-2">Upgrade to Enterprise</h3>
                            <p class="text-[13px] text-[var(--text-dim)] mb-6">Get unlimited requests, custom SSO, dedicated support, and on-premise deployment options.</p>
                            
                            <div class="border border-[var(--border)] rounded-xl p-5 mb-6 relative overflow-hidden bg-[rgba(255,255,255,0.02)]">
                                <div class="flex justify-between items-center mb-4">
                                    <div>
                                        <h4 class="text-lg font-bold text-[var(--text)]">Enterprise Plan</h4>
                                        <p class="text-xs text-[var(--text-muted)]">Custom billing</p>
                                    </div>
                                    <div class="text-right">
                                        <span class="text-2xl font-bold text-[var(--accent)]">Custom</span>
                                    </div>
                                </div>
                                <ul class="space-y-2 text-[13px] text-[var(--text-dim)]">
                                    <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Unlimited Requests</li>
                                    <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Single Sign-On (SSO)</li>
                                    <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Custom Data Retention</li>
                                    <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Dedicated Support Channel</li>
                                    <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> On-Premise Deployment</li>
                                </ul>
                            </div>

                            <div class="flex flex-col gap-3">
                                <button onclick="window.location.href='https://agent-watch.dev/contact'" class="w-full py-3 rounded-lg text-sm font-bold transition-all" style="background:var(--accent);color:#080A12;">
                                    Contact Sales
                                </button>
                            </div>
                        \`;
                    } else if (planData.plan === 'enterprise') {
                        upgradeContainer.innerHTML = \`
                            <h3 class="text-lg font-bold mb-2">Enterprise Plan Active</h3>
                            <p class="text-[13px] text-[var(--text-dim)] mb-6">You are on the highest tier. For support or custom configuration, contact your account manager.</p>
                            
                            <div class="flex flex-col gap-3">
                                <button onclick="window.location.href='mailto:hello@agent-watch.dev'" class="w-full py-3 rounded-lg text-sm font-bold transition-all" style="background:var(--surface-2);color:var(--text);">
                                    Contact Support
                                </button>
                            </div>
                        \`;
                    }
                }
                // Update dynamic pricing if available
                if (planData.pricing) {
                    const priceEl = document.querySelector('#billingUpgradeContainer .text-2xl.font-bold');
                    if (priceEl && planData.plan === 'free') priceEl.textContent = '$' + planData.pricing.proPriceUsd;
                    const requestLimitEl = document.querySelector('#billingUpgradeContainer .space-y-2 li:first-child');
                    if (requestLimitEl && planData.plan === 'free') requestLimitEl.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> ' + planData.pricing.proRequestLimit.toLocaleString() + ' Requests / mo';
                }

                // Show promo banner if enabled and user is on free plan
                if (planData.plan === 'free') {
                    checkDashboardPromo();
                }

                // Governance mode indicator
                updateGovModeIndicator();

                // Usage bar
                const usageEl = document.getElementById('usageCount');
                const isUnlimited = planData.requestLimit === null || planData.requestLimit === undefined || planData.requestLimit === Infinity;
                if (usageEl) {
                    usageEl.textContent = planData.requestCount.toLocaleString() + ' / ' + (isUnlimited ? '∞' : planData.requestLimit.toLocaleString());
                }
                const barEl = document.getElementById('usageBar');
                if (barEl && !isUnlimited) {
                    const pct = Math.min(100, (planData.requestCount / planData.requestLimit) * 100);
                    barEl.style.width = pct + '%';
                } else if (barEl && isUnlimited) {
                    barEl.style.width = '100%';
                }
            }
        } catch (e) {
            console.error('Failed to load plan', e);
        }
    }

    // --- Governance Mode Indicator ---
    function updateGovModeIndicator() {
        tryApi('/dashboard/settings').then(function(data) {
            var indicator = document.getElementById('govModeIndicator');
            if (!indicator || !data) return;
            var mode = data.governance_mode || 'soft';
            indicator.classList.remove('hidden');
            if (mode === 'observe') {
                indicator.textContent = 'OBSERVE';
                indicator.style.background = 'rgba(57,210,192,0.1)';
                indicator.style.borderColor = 'rgba(57,210,192,0.3)';
                indicator.style.color = 'var(--cyan)';
            } else if (mode === 'soft') {
                indicator.textContent = 'SOFT';
                indicator.style.background = 'rgba(63,185,80,0.1)';
                indicator.style.borderColor = 'rgba(63,185,80,0.3)';
                indicator.style.color = 'var(--green)';
            } else if (mode === 'hard') {
                indicator.textContent = 'HARD';
                indicator.style.background = 'rgba(248,81,73,0.1)';
                indicator.style.borderColor = 'rgba(248,81,73,0.3)';
                indicator.style.color = 'var(--red)';
            }
        });
    }

    async function loadEnterprise() {
        try {
            const slaData = await tryApi('/dashboard/sla');
            if (slaData) {
                const slaEl = document.getElementById('slaStatus');
                if (slaEl) {
                    var uptimePct = (slaData.actualUptime).toFixed(3);
                    var targetPct = (slaData.targetUptime).toFixed(1);
                    var avgLatency = slaData.latency ? slaData.latency.avgMs.toFixed(0) : 0;
                    var p99Latency = slaData.latency ? slaData.latency.p99Ms.toFixed(0) : 0;
                    var downtime = (slaData.actualDowntimeMinutes || 0).toFixed(1);
                    var isBreached = !slaData.downtimeWithinBudget;

                    slaEl.innerHTML = '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Uptime</span><span class="text-white">' + uptimePct + '%</span></div>' +
                        '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Target</span><span class="text-white">' + targetPct + '%</span></div>' +
                        '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Avg Latency</span><span class="text-white">' + avgLatency + 'ms</span></div>' +
                        '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">P99 Latency</span><span class="text-white">' + p99Latency + 'ms</span></div>' +
                        '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Downtime</span><span style="color:' + (isBreached ? 'var(--red)' : 'var(--green)') + ';">' + downtime + ' min</span></div>';
                }
            }
        } catch (e) {}
        try {
            var residencyData = await tryApi('/residency');
            if (residencyData) {
                var resEl = document.getElementById('residencyStatus');
                if (resEl) {
                    resEl.innerHTML = '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Region</span><span class="text-white">' + residencyData.region.toUpperCase() + '</span></div>' +
                        '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Enforced</span><span style="color:' + (residencyData.data_residency_enforced ? 'var(--green)' : 'var(--text-muted)') + ';">' + (residencyData.data_residency_enforced ? 'Yes' : 'No') + '</span></div>';
                }
            }
        } catch (e) {}
        try {
            var ssoData = await tryApi('/dashboard/sso-status');
            var ssoEl = document.getElementById('ssoStatus');
            if (ssoEl) {
                if (ssoData && ssoData.configured) {
                    ssoEl.innerHTML = '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Status</span><span style="color:var(--green);">Configured</span></div>' +
                        '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Protocol</span><span class="text-white">SAML 2.0</span></div>' +
                        '<div class="text-[11px] text-[var(--text-muted)]">XML signature verification enabled.</div>';
                } else {
                    ssoEl.innerHTML = '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Status</span><span style="color:var(--text-muted);">Not configured</span></div>' +
                        '<div class="text-[11px] text-[var(--text-muted)]">Configure your Identity Provider (Okta, Azure AD, etc.) with the SP metadata URL.</div>';
                }
            }
        } catch (e) {}
    }

    async function downloadSoc2(event) {
        event.preventDefault();
        const btn = event.currentTarget;
        const originalText = btn.textContent;
        btn.textContent = 'Generating Export...';
        btn.style.pointerEvents = 'none';
        btn.style.opacity = '0.7';

        try {
            const response = await fetch('/v1/dashboard/compliance/soc2', {
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            
            if (!response.ok) throw new Error('Failed to download');
            
            const htmlText = await response.text();
            const blob = new Blob([htmlText], { type: 'text/html' });
            const url = window.URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = 'AgentWatch_SOC2_Export_' + new Date().toISOString().split('T')[0] + '.html';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        } catch (e) {
            showToast('Error generating SOC 2 export. Please try again.', 'error');
        } finally {
            btn.textContent = originalText;
            btn.style.pointerEvents = 'auto';
            btn.style.opacity = '1';
        }
    }

    async function loadPaymentHistory() {
        try {
            const data = await tryApi('/dashboard/payments');
            if (data && data.payments && data.payments.length > 0) {
                const container = document.getElementById('paymentHistoryContent');
                if (container) {
                    container.className = 'flex flex-col gap-2';
                    container.innerHTML = data.payments.map(function(p) {
                        return '<div class="flex justify-between items-center py-2 border-b border-[var(--border)]">'
                            + '<div>'
                            + '<p class="text-[13px] text-[var(--text)]">' + esc(p.promo_code || 'Payment') + '</p>'
                            + '<p class="text-[11px] text-[var(--text-muted)]">' + new Date(p.created_at).toLocaleDateString() + '</p>'
                            + '</div>'
                            + '<span class="text-[13px] font-mono text-[var(--accent)]">$' + (p.discount_amount || 0) + '</span>'
                            + '</div>';
                    }).join('');
                }
            }
        } catch (e) { /* ignore */ }
    }

                let overviewCharts = {};
    function renderOverviewCharts() {
        // Provider Distribution Donut Chart
        const ctxModel = document.getElementById('chartModelDistribution');
        if (ctxModel) {
            const ctx = ctxModel.getContext('2d');
            const grad1 = ctx.createLinearGradient(0, 0, 0, 300); grad1.addColorStop(0, '#58A6FF'); grad1.addColorStop(1, 'rgba(88,166,255,0.4)');
            const grad2 = ctx.createLinearGradient(0, 0, 0, 300); grad2.addColorStop(0, '#BC8CFF'); grad2.addColorStop(1, 'rgba(188,140,255,0.4)');
            const grad3 = ctx.createLinearGradient(0, 0, 0, 300); grad3.addColorStop(0, '#39D2C0'); grad3.addColorStop(1, 'rgba(57,210,192,0.4)');
            const grad4 = ctx.createLinearGradient(0, 0, 0, 300); grad4.addColorStop(0, '#D29922'); grad4.addColorStop(1, 'rgba(210,153,34,0.4)');
            const grad5 = ctx.createLinearGradient(0, 0, 0, 300); grad5.addColorStop(0, '#F85149'); grad5.addColorStop(1, 'rgba(248,81,73,0.4)');

            const shadowPlugin = {
                id: 'shadowPlugin',
                beforeDraw: (chart) => {
                    const ctx = chart.ctx;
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

            const pData = (window._providerData || []).filter(p => p.request_count > 0);
            const labels = pData.map(p => p.provider || 'unknown');
            const data = pData.map(p => p.request_count || 0);

            if (data.length === 0) {
                labels.push('No Data');
                data.push(1);
            }

            const colors = [grad1, grad2, grad3, grad4, grad5];
            const bgColors = data.map((_, i) => colors[i % colors.length]);

            if (overviewCharts.model) {
                overviewCharts.model.data.labels = labels;
                overviewCharts.model.data.datasets[0].data = data;
                overviewCharts.model.data.datasets[0].backgroundColor = bgColors;
                overviewCharts.model.update();
            } else {
                overviewCharts.model = new Chart(ctxModel, {
                    type: 'doughnut',
                    data: {
                        labels: labels,
                        datasets: [{
                            data: data,
                            backgroundColor: bgColors,
                            borderColor: '#0d1117',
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
        }
        
        // Spend by Team Bar Chart
        const ctxTeam = document.getElementById('chartSpendByTeam');
        if (ctxTeam) {
            const ctx = ctxTeam.getContext('2d');
            const barGrad1 = ctx.createLinearGradient(0, 0, 0, 300); barGrad1.addColorStop(0, '#58A6FF'); barGrad1.addColorStop(1, 'rgba(88,166,255,0.2)');
            const barGrad2 = ctx.createLinearGradient(0, 0, 0, 300); barGrad2.addColorStop(0, '#BC8CFF'); barGrad2.addColorStop(1, 'rgba(188,140,255,0.2)');
            const barGrad3 = ctx.createLinearGradient(0, 0, 0, 300); barGrad3.addColorStop(0, '#39D2C0'); barGrad3.addColorStop(1, 'rgba(57,210,192,0.2)');
            const colors = [barGrad1, barGrad2, barGrad3];

            const tData = (window._teamData || []).filter(t => t.estimated_cost_usd > 0);
            const labels = tData.map(t => t.team || 'unknown');
            const data = tData.map(t => t.estimated_cost_usd || 0);

            if (data.length === 0) {
                labels.push('No Data');
                data.push(0);
            }
            
            const bgColors = data.map((_, i) => colors[i % colors.length]);

            if (overviewCharts.team) {
                overviewCharts.team.data.labels = labels;
                overviewCharts.team.data.datasets = [{
                    label: 'Spend',
                    data: data,
                    backgroundColor: bgColors,
                    borderRadius: 6,
                    barThickness: 32,
                    borderSkipped: false
                }];
                overviewCharts.team.update();
            } else {
                overviewCharts.team = new Chart(ctxTeam, {
                    type: 'bar',
                    data: {
                        labels: labels,
                        datasets: [
                            { label: 'Spend', data: data, backgroundColor: bgColors, borderRadius: 6, barThickness: 32, borderSkipped: false }
                        ]
                    },
                    options: {
                        layout: { padding: 20 },
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                            x: { grid: { display: false }, ticks: { color: '#8B949E', font: { family: 'JetBrains Mono', size: 10 } } },
                            y: { border: { dash: [4, 4], display: false }, grid: { color: 'rgba(255,255,255,0.04)', tickLength: 0 }, ticks: { color: '#8B949E', font: { family: 'JetBrains Mono', size: 10 }, callback: function(value) { return '$' + value; }, padding: 10 } }
                        },
                        plugins: {
                            legend: { display: false },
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
                                bodyFont: { family: 'JetBrains Mono', size: 12 },
                                callbacks: {
                                    label: function(context) {
                                        return ' $' + context.raw.toFixed(4);
                                    }
                                }
                            }
                        }
                    }
                });
            }
        }
    }

    async function refreshAll() {
        if (!AUTH_KEY) return;
        document.getElementById('lastUpdated').textContent = 'Refreshing...';
        try {
            await loadPlan();
            await Promise.allSettled([loadSummary(), loadSessions(), loadPolicies(), loadAnomalies(), loadTrend(), loadProviders(), loadTeams(), loadBudgets(), loadAgentBudgets(), loadExplicitTeams(), loadKeys(), loadAuditLogs(), loadSettings(), loadAdvancedAnalytics(14), loadEnterprise(), loadPaymentHistory(), loadShadowAI(30)]);
            renderOverviewCharts();
            document.getElementById('lastUpdated').textContent = 'Updated ' + new Date().toLocaleTimeString();
            refreshCountdown = 30; // Reset countdown after refresh
        } catch (e) {
            document.getElementById('lastUpdated').textContent = 'Refresh failed';
        }
    }

    async function payWithRazorpay() {
        // Load Razorpay dynamically if not already loaded
        if (!window.Razorpay) {
            await new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = 'https://checkout.razorpay.com/v1/checkout.js';
                script.onload = resolve;
                script.onerror = reject;
                document.head.appendChild(script);
            });
        }

        const amountUsd = window.selectedPlan === 'starter' ? 39 : 99;
        
        const statusEl = document.getElementById('paymentStatus');
        statusEl.textContent = 'Initializing payment...';
        statusEl.style.color = 'var(--text-dim)';
        
        // Use USD (cents) — discount applied by backend if promo code provided
        const amountCents = amountUsd * 100;
        let description = (window.selectedPlan === 'starter' ? 'Starter' : 'Pro') + ' Subscription ($' + amountUsd + '/mo)';
        if (dashboardAppliedPromo) {
            description = (window.selectedPlan === 'starter' ? 'Starter' : 'Pro') + ' Subscription - 50% OFF first month ($' + dashboardAppliedPromo.discountedPrice + '/mo)';
        }

        try {
            const body = { amount: amountCents, currency: 'USD', target_plan: window.selectedPlan || 'pro' };
            if (dashboardAppliedPromo) body.promo_code = dashboardAppliedPromo.code || 'PH50';

            const resp = await fetch('/v1/payments/create-order', {
                method: 'POST',
                headers: {
                    'Authorization': 'Bearer ' + AUTH_KEY,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(body)
            });

            if (!resp.ok) throw new Error(await resp.text());
            const data = await resp.json();

            const options = {
                "key": data.key_id,
                "amount": data.amount,
                "currency": data.currency,
                "name": "AgentWatch",
                "description": description,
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

    function loadSettings() {
        tryApi('/dashboard/settings').then(data => {
            if (data) {
                document.getElementById('slackWebhookUrl').value = data.webhookUrl || '';
                document.getElementById('alertEmail').value = data.alertEmail || '';
                document.getElementById('alertThreshold').value = data.alertThreshold || 80;
                document.getElementById('dataRetention').value = data.dataRetention || 0;
                


                if (data.cacheEnabled) {
                    document.getElementById('cacheEnabled').checked = true;
                }
                if (data.block_on_pii) {
                    document.getElementById('blockOnPii').checked = true;
                }
                if (data.loop_detection_action) {
                    document.getElementById('loopDetectionAction').value = data.loop_detection_action;
                }
                if (data.shadow_mode) {
                    document.getElementById('shadowMode').checked = true;
                }
                if (data.governance_mode) {
                    var govModeEl = document.querySelector('input[name="governanceMode"][value="' + data.governance_mode + '"]');
                    if (govModeEl) govModeEl.checked = true;
                }
            }
        }).catch(function(e) { console.error('loadSettings error', e); });
    }

    async function saveSettings(type, btn) {
        const originalText = btn.textContent;
        btn.textContent = 'Saving...';
        const statusEl = document.getElementById('settingsStatus');
        
        let payload = {};
        if (type === 'alerts') {
            payload = {
                alertEmail: document.getElementById('alertEmail').value,
                alertThreshold: parseInt(document.getElementById('alertThreshold').value) || 80,
                webhookUrl: document.getElementById('slackWebhookUrl').value.trim()
            };
        } else if (type === 'privacy') {
            payload = {
                dataRetention: parseInt(document.getElementById('dataRetention').value) || 0
            };

        } else if (type === 'performance') {
            payload = {
                cacheEnabled: document.getElementById('cacheEnabled').checked
            };
        } else if (type === 'security') {
            var governanceModeEl = document.querySelector('input[name="governanceMode"]:checked');
            payload = {
                governance_mode: governanceModeEl ? governanceModeEl.value : 'soft',
                block_on_pii: document.getElementById('blockOnPii').checked,
                loop_detection_action: document.getElementById('loopDetectionAction').value,
                shadow_mode: document.getElementById('shadowMode').checked
            };
        }

        try {
            const resp = await fetch('/v1/dashboard/settings', {
                method: 'POST',
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY, 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!resp.ok) {
                const err = await resp.json();
                throw new Error(err.error || err.message || 'Failed to save');
            }
            btn.textContent = 'Saved!';
            showToast('Settings saved', 'success');
            clearUnsaved();
            statusEl.textContent = 'Settings updated successfully.';
            statusEl.style.color = 'var(--green)';
            setTimeout(() => { btn.textContent = originalText; statusEl.textContent = ''; }, 2000);
            // Update governance mode indicator if security settings were saved
            if (type === 'security') updateGovModeIndicator();
        } catch (e) {
            btn.textContent = originalText;
            statusEl.textContent = e.message;
            statusEl.style.color = 'var(--red)';
        }
    }

    async function exportData(btn) {
        const originalText = btn.innerHTML;
        btn.innerHTML = 'Exporting...';
        const statusEl = document.getElementById('settingsStatus');
        
        try {
            const resp = await fetch('/v1/dashboard/settings/export', {
                method: 'POST',
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            if (!resp.ok) {
                const err = await resp.json();
                throw new Error(err.error || err.message || 'Export failed');
            }
            
            const blob = await resp.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'agentwatch_logs.csv';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();
            
            btn.innerHTML = originalText;
            statusEl.textContent = 'Export complete.';
            statusEl.style.color = 'var(--green)';
            setTimeout(() => statusEl.textContent = '', 3000);
        } catch (e) {
            btn.innerHTML = originalText;
            statusEl.textContent = e.message;
            statusEl.style.color = 'var(--red)';
        }
    }

    async function dangerAction(btn, action) {
        if (!confirm('Are you absolutely sure? This action cannot be undone.')) return;
        const originalText = btn.textContent;
        btn.textContent = 'Processing...';
        const statusEl = document.getElementById('settingsStatus');
        
        const endpoint = action === 'Data reset' ? '/v1/dashboard/settings/reset' : '/v1/dashboard/settings/delete';
        
        try {
            const resp = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            if (!resp.ok) {
                const err = await resp.json();
                throw new Error(err.error || err.message || 'Action failed');
            }
            if (action === 'Workspace deleted') {
                localStorage.removeItem('agentwatch_key');
                window.location.reload();
                return;
            }
            btn.textContent = originalText;
            statusEl.textContent = action + ' successfully.';
            statusEl.style.color = 'var(--red)';
            setTimeout(() => statusEl.textContent = '', 3000);
        } catch (e) {
            btn.textContent = originalText;
            statusEl.textContent = e.message;
            statusEl.style.color = 'var(--red)';
        }
    }

    let chartsInstance = {};
    Chart.defaults.color = '#7D8590';
    Chart.defaults.font.family = 'Inter';

    function initOrUpdateChart(id, type, data, options) {
        if (chartsInstance[id]) chartsInstance[id].destroy();
        const ctx = document.getElementById(id).getContext('2d');
        chartsInstance[id] = new Chart(ctx, { type, data, options });
    }

    function loadAdvancedAnalytics(days) {
        days = days || 14;

        // Tier-based feature gating
        var isPro = document.body.classList.contains('pro-theme') || document.body.classList.contains('starter-theme');
        var isEnt = document.body.classList.contains('enterprise-theme');

        // Time range: Free=7D only, Starter/Pro=7/14/30D, Enterprise=all
        if (!isPro && days > 7) days = 7;
        document.querySelectorAll('.analytics-range-btn').forEach(function(btn) {
            var btnDays = parseInt(btn.getAttribute('data-days'));
            if (!isPro && btnDays > 7) {
                btn.style.opacity = '0.3';
                btn.style.pointerEvents = 'none';
                btn.title = 'Upgrade to Starter for extended time ranges';
            } else {
                btn.style.opacity = '1';
                btn.style.pointerEvents = 'auto';
                btn.title = '';
            }
        });

        // Hide Pro/Enterprise features for Free users
        var govCards = document.getElementById('govCardsRow');
        var govChart = document.getElementById('chartGovernance');
        var teamChart = document.getElementById('chartCostByTeam');
        var agentContainer = document.getElementById('chartCostByAgentContainer');
        if (govCards) govCards.style.display = isPro ? 'grid' : 'none';
        if (govChart) govChart.closest('.chart-container').style.display = isPro ? 'block' : 'none';
        if (teamChart) teamChart.closest('.chart-container').style.display = isPro ? 'block' : 'none';
        if (agentContainer) agentContainer.style.display = isEnt ? 'block' : 'none';
        document.querySelectorAll('.analytics-range-btn').forEach(function(btn) {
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

        Promise.all([
            tryApi('/dashboard/analytics/advanced?days=' + days),
            tryApi('/dashboard/teams?days=' + days),
            tryApi('/dashboard/agent-spend?days=' + days)
        ]).then(function(results) {
            var data = results[0];
            const paywall = document.getElementById('advancedPaywall');
            if (!data || data.error) {
                paywall.classList.remove('hidden');
                // Use muted colors for paywall placeholders
                var mutedColor = '#2a2f35';
                var mutedBorder = '#3a3f45';
                initOrUpdateChart('chartTraffic', 'line', { 
                    labels:['','','','',''], 
                    datasets:[{
                        data:[10,20,15,30,25],
                        borderColor: mutedBorder,
                        backgroundColor: 'rgba(42,47,53,0.3)',
                        fill: true,
                        tension: 0.4,
                        pointRadius: 0
                    }]
                }, {responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{display:false},y:{display:false}}});
                initOrUpdateChart('chartCostByModel', 'bar', { 
                    labels:['A','B','C'], 
                    datasets:[{
                        data:[10,20,15],
                        backgroundColor: mutedColor,
                        borderColor: mutedBorder,
                        borderWidth: 1
                    }]
                }, {responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{display:false},y:{display:false}}});
                initOrUpdateChart('chartLatency', 'bar', { 
                    labels:['X','Y'], 
                    datasets:[{
                        data:[100,200],
                        backgroundColor: mutedColor,
                        borderColor: mutedBorder,
                        borderWidth: 1
                    }]
                }, {responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{display:false},y:{display:false}}});
                initOrUpdateChart('chartTokens', 'doughnut', { 
                    labels:['P','C'], 
                    datasets:[{
                        data:[70,30],
                        backgroundColor:[mutedColor, '#1a1f25'],
                        borderColor: [mutedBorder, '#2a2f35'],
                        borderWidth: 1
                    }]
                }, {responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}}});
                initOrUpdateChart('chartGovernance', 'bar', { 
                    labels:['Allowed','Warned','Blocked'], 
                    datasets:[{
                        data:[100,5,2],
                        backgroundColor:[mutedColor, mutedColor, mutedColor],
                        borderColor: [mutedBorder, mutedBorder, mutedBorder],
                        borderWidth: 1
                    }]
                }, {responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,grid:{color:'rgba(255,255,255,0.04)'}},x:{grid:{display:false}}}});
                initOrUpdateChart('chartCostByTeam', 'bar', { 
                    labels:['Team A','Team B'], 
                    datasets:[{
                        data:[0.5,0.3],
                        backgroundColor:[mutedColor, mutedColor],
                        borderColor: [mutedBorder, mutedBorder],
                        borderWidth: 1
                    }]
                }, {responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,grid:{color:'rgba(255,255,255,0.04)'}},x:{grid:{display:false}}}});
                return;
            }

            data.costByTeam = Array.isArray(results[1]) ? results[1] : [];
            data.costByAgent = Array.isArray(results[2]) ? results[2] : [];

            if (!data.traffic || data.traffic.length === 0) {
                var container = document.getElementById('advancedAnalyticsContent');
                if (container) {
                    container.innerHTML = '<div class="text-center py-16"><div class="text-2xl mb-2" style="color:var(--text-dim);">No Advanced Analytics Data Yet</div><div style="color:var(--text-muted);">It may take a few hours for data to populate here once you start processing requests.</div></div>';
                }
                return;
            }
            
            paywall.classList.add('hidden');

            // Governance actions metrics
            var gov = data.governanceActions || { blocked: 0, warned: 0, allowed: 0 };
            var govTotal = gov.blocked + gov.warned + gov.allowed;
            animateCounter(document.getElementById('govAllowed'), gov.allowed, '', '', 0);
            animateCounter(document.getElementById('govWarned'), gov.warned, '', '', 0);
            animateCounter(document.getElementById('govBlocked'), gov.blocked, '', '', 0);

            // Cost per session
            var sessions = data.traffic ? data.traffic.reduce(function(a, d) { return a + (d.sessions || 0); }, 0) : 0;
            var totalCost = data.costByModel ? data.costByModel.reduce(function(a, d) { return a + d.cost; }, 0) : 0;
            var costPerSession = sessions > 0 ? totalCost / sessions : 0;
            animateCounter(document.getElementById('costPerSession'), costPerSession, '$', '', 4);

            // Peak hourly volume
            var peakHour = 0;
            if (data.traffic && data.traffic.length > 0) {
                for (var h = 0; h < data.traffic.length; h++) {
                    if (data.traffic[h].requests > peakHour) peakHour = data.traffic[h].requests;
                }
            }
            animateCounter(document.getElementById('peakHourly'), peakHour, '', '', 0);

            // Dependency Map Table
            var depMap = data.dependencyMap || [];
            var depTbody = document.getElementById('dependencyMapTableBody');
            if (depTbody) {
                if (depMap.length === 0) {
                    depTbody.innerHTML = '<tr><td colspan="5" class="text-center py-8 text-sm text-[var(--text-dim)]">No dependency data available for this period.</td></tr>';
                } else {
                    depTbody.innerHTML = depMap.map(function(d) {
                        var pClass = 'provider-' + (d.provider || '').toLowerCase();
                        return '<tr>' +
                            '<td><div class="font-semibold" style="color:var(--text)">' + esc(d.team || 'unattributed') + '</div></td>' +
                            '<td><span class="provider-badge ' + pClass + '">' + esc(d.provider) + '</span></td>' +
                            '<td><div class="font-mono text-[11px]" style="color:var(--text-dim)">' + esc(d.model) + '</div></td>' +
                            '<td style="text-align:right"><div class="font-mono">' + (d.request_count || 0).toLocaleString() + '</div></td>' +
                            '<td style="text-align:right"><div class="font-mono font-semibold" style="color:var(--text)">$' + (d.cost || 0).toFixed(4) + '</div></td>' +
                        '</tr>';
                    }).join('');
                }
            }

            // Refined Color System — 5 core colors, no gimmick
            var palette = {
                primary: { r: 88, g: 166, b: 255, hex: '#58A6FF' },    // Blue accent
                secondary: { r: 167, g: 119, b: 227, hex: '#A777E3' }, // Purple
                success: { r: 63, g: 185, b: 80, hex: '#3FB950' },     // Green
                warning: { r: 210, g: 153, b: 34, hex: '#D29922' },    // Amber
                danger: { r: 248, g: 81, b: 73, hex: '#F85149' },      // Red
                muted: { r: 139, g: 148, b: 158, hex: '#8B949E' }      // Gray
            };

            function rgba(color, alpha) {
                return 'rgba(' + color.r + ',' + color.g + ',' + color.b + ',' + alpha + ')';
            }

            function createGradient(ctx, area, colorTop, colorBottom) {
                var gradient = ctx.createLinearGradient(0, area.top, 0, area.bottom);
                gradient.addColorStop(0, rgba(colorTop, 0.3));
                gradient.addColorStop(0.5, rgba(colorTop, 0.12));
                gradient.addColorStop(1, rgba(colorBottom, 0.02));
                return gradient;
            }

            // Color assignments per chart — restrained, professional
            var chartColors = {
                traffic: { line: palette.primary, fill: palette.primary },
                costByModel: { bars: [palette.primary, palette.secondary, palette.muted, palette.muted, palette.muted] },
                latency: { bars: [palette.primary, palette.secondary, palette.muted, palette.muted, palette.muted] },
                tokens: { prompt: palette.primary, completion: palette.secondary },
                governance: { allowed: palette.success, warned: palette.warning, blocked: palette.danger },
                costByTeam: { bars: [palette.primary, palette.secondary, palette.muted, palette.muted] }
            };



            // Daily Request Traffic — refined gradient
            initOrUpdateChart('chartTraffic', 'line', {
                labels: data.traffic.map(function(d) { return d.date; }),
                datasets: [{
                    label: 'Requests',
                    data: data.traffic.map(function(d) { return d.requests; }),
                    borderColor: chartColors.traffic.line.hex,
                    tension: 0.4,
                    fill: true,
                    backgroundColor: function(ctx) {
                        var chart = ctx.chart;
                        var area = chart.chartArea;
                        if (!area) return rgba(chartColors.traffic.line, 0.1);
                        return createGradient(chart.ctx, area, chartColors.traffic.line, chartColors.traffic.fill);
                    },
                    pointBackgroundColor: chartColors.traffic.line.hex,
                    pointBorderColor: '#0d1117',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 7,
                    pointHoverBackgroundColor: chartColors.traffic.line.hex,
                    pointHoverBorderColor: '#ffffff',
                    pointHoverBorderWidth: 2,
                    borderWidth: 2.5
                }]
            }, { 
                responsive: true, 
                maintainAspectRatio: false, 
                plugins: { 
                    legend: { display: false }, 
                    tooltip: { 
                        backgroundColor: 'rgba(13,17,23,0.95)', 
                        titleColor: '#F0F6FC', 
                        bodyColor: '#8B949E', 
                        borderColor: 'rgba(255,255,255,0.1)', 
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
                        displayColors: false,
                        callbacks: {
                            label: function(ctx) {
                                return ctx.parsed.y.toLocaleString() + ' requests';
                            }
                        }
                    } 
                }, 
                scales: { 
                    y: { 
                        beginAtZero: true, 
                        grid: { 
                            color: 'rgba(255,255,255,0.03)'
                        }, 
                        ticks: { 
                            color: '#484F58',
                            font: { size: 11 }
                        },
                        border: { display: false }
                    }, 
                    x: { 
                        grid: { display: false }, 
                        ticks: { 
                            color: '#484F58', 
                            maxRotation: 45,
                            font: { size: 11 }
                        },
                        border: { display: false }
                    } 
                }, 
                animation: { 
                    duration: 1200, 
                    easing: 'easeOutQuart' 
                } 
            });

            // Cost by Model — refined gradient bars
            initOrUpdateChart('chartCostByModel', 'bar', {
                labels: data.costByModel.map(function(d) { return d.model; }),
                datasets: [{
                    label: 'Cost ($)',
                    data: data.costByModel.map(function(d) { return d.cost; }),
                    backgroundColor: function(ctx) {
                        var chart = ctx.chart;
                        var area = chart.chartArea;
                        if (!area) return chartColors.costByModel.bars[0].hex;
                        var colorIndex = ctx.dataIndex % chartColors.costByModel.bars.length;
                        var baseColor = chartColors.costByModel.bars[colorIndex];
                        var gradient = chart.ctx.createLinearGradient(0, area.bottom, 0, area.top);
                        gradient.addColorStop(0, rgba(baseColor, 0.2));
                        gradient.addColorStop(0.5, rgba(baseColor, 0.55));
                        gradient.addColorStop(1, rgba(baseColor, 0.85));
                        return gradient;
                    },
                    borderColor: function(ctx) {
                        var colorIndex = ctx.dataIndex % chartColors.costByModel.bars.length;
                        return chartColors.costByModel.bars[colorIndex].hex;
                    },
                    borderWidth: 1,
                    borderRadius: 6,
                    borderSkipped: false,
                    hoverBackgroundColor: function(ctx) {
                        var colorIndex = ctx.dataIndex % chartColors.costByModel.bars.length;
                        return rgba(chartColors.costByModel.bars[colorIndex], 0.95);
                    }
                }]
            }, { 
                responsive: true, 
                maintainAspectRatio: false, 
                plugins: { 
                    legend: { display: false }, 
                    tooltip: { 
                        backgroundColor: 'rgba(13,17,23,0.95)', 
                        titleColor: '#F0F6FC', 
                        bodyColor: '#8B949E', 
                        borderColor: 'rgba(255,255,255,0.1)', 
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: { 
                            label: function(ctx) { 
                                return '$' + ctx.parsed.y.toFixed(4); 
                            } 
                        } 
                    } 
                }, 
                scales: { 
                    y: { 
                        beginAtZero: true, 
                        grid: { 
                            color: 'rgba(255,255,255,0.03)'
                        }, 
                        ticks: { 
                            color: '#484F58',
                            font: { size: 11 }
                        },
                        border: { display: false }
                    }, 
                    x: { 
                        grid: { display: false }, 
                        ticks: { 
                            color: '#484F58',
                            font: { size: 11 }
                        },
                        border: { display: false }
                    } 
                }, 
                animation: { 
                    duration: 1200, 
                    easing: 'easeOutQuart' 
                } 
            });

            // Avg Latency by Provider — refined gradient bars
            initOrUpdateChart('chartLatency', 'bar', {
                labels: data.latencyByProvider.map(function(d) { return d.provider; }),
                datasets: [{
                    label: 'Latency (ms)',
                    data: data.latencyByProvider.map(function(d) { return d.avgLatency; }),
                    backgroundColor: function(ctx) {
                        var chart = ctx.chart;
                        var area = chart.chartArea;
                        if (!area) return chartColors.latency.bars[0].hex;
                        var colorIndex = ctx.dataIndex % chartColors.latency.bars.length;
                        var baseColor = chartColors.latency.bars[colorIndex];
                        var gradient = chart.ctx.createLinearGradient(area.left, 0, area.right, 0);
                        gradient.addColorStop(0, rgba(baseColor, 0.2));
                        gradient.addColorStop(0.5, rgba(baseColor, 0.55));
                        gradient.addColorStop(1, rgba(baseColor, 0.85));
                        return gradient;
                    },
                    borderColor: function(ctx) {
                        var colorIndex = ctx.dataIndex % chartColors.latency.bars.length;
                        return chartColors.latency.bars[colorIndex].hex;
                    },
                    borderWidth: 1,
                    borderRadius: 6,
                    borderSkipped: false,
                    hoverBackgroundColor: function(ctx) {
                        var colorIndex = ctx.dataIndex % chartColors.latency.bars.length;
                        return rgba(chartColors.latency.bars[colorIndex], 0.95);
                    }
                }]
            }, { 
                indexAxis: 'y', 
                responsive: true, 
                maintainAspectRatio: false, 
                plugins: { 
                    legend: { display: false }, 
                    tooltip: { 
                        backgroundColor: 'rgba(13,17,23,0.95)', 
                        titleColor: '#F0F6FC', 
                        bodyColor: '#8B949E', 
                        borderColor: 'rgba(255,255,255,0.1)', 
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: { 
                            label: function(ctx) { 
                                return ctx.parsed.x.toFixed(0) + 'ms'; 
                            } 
                        } 
                    } 
                }, 
                scales: { 
                    x: { 
                        beginAtZero: true, 
                        grid: { 
                            color: 'rgba(255,255,255,0.03)'
                        }, 
                        ticks: { 
                            color: '#484F58',
                            font: { size: 11 }
                        },
                        border: { display: false }
                    }, 
                    y: { 
                        grid: { display: false }, 
                        ticks: { 
                            color: '#484F58',
                            font: { size: 11 }
                        },
                        border: { display: false }
                    } 
                }, 
                animation: { 
                    duration: 1200, 
                    easing: 'easeOutQuart' 
                } 
            });

            // Token Efficiency — refined doughnut
            initOrUpdateChart('chartTokens', 'doughnut', {
                labels: ['Prompt Tokens', 'Completion Tokens'],
                datasets: [{ 
                    data: [data.tokens.promptTokens, data.tokens.completionTokens], 
                    backgroundColor: [
                        rgba(chartColors.tokens.prompt, 0.85),
                        rgba(chartColors.tokens.completion, 0.65)
                    ],
                    borderColor: [
                        chartColors.tokens.prompt.hex,
                        chartColors.tokens.completion.hex
                    ],
                    borderWidth: 2,
                    hoverOffset: 10,
                    hoverBackgroundColor: [
                        rgba(chartColors.tokens.prompt, 0.95),
                        rgba(chartColors.tokens.completion, 0.85)
                    ]
                }]
            }, { 
                responsive: true, 
                maintainAspectRatio: false, 
                plugins: { 
                    legend: { 
                        position: 'bottom', 
                        labels: { 
                            color: '#8B949E', 
                            padding: 16, 
                            usePointStyle: true, 
                            pointStyle: 'circle',
                            font: { size: 12 }
                        } 
                    }, 
                    tooltip: { 
                        backgroundColor: 'rgba(13,17,23,0.95)', 
                        titleColor: '#F0F6FC', 
                        bodyColor: '#8B949E', 
                        borderColor: 'rgba(255,255,255,0.1)', 
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: {
                            label: function(ctx) {
                                var total = ctx.dataset.data.reduce(function(a, b) { return a + b; }, 0);
                                var percentage = ((ctx.raw / total) * 100).toFixed(1);
                                return ctx.label + ': ' + ctx.raw.toLocaleString() + ' (' + percentage + '%)';
                            }
                        }
                    } 
                }, 
                cutout: '70%', 
                animation: { 
                    animateRotate: true, 
                    duration: 1200,
                    easing: 'easeOutQuart'
                } 
            });

            // Governance Actions — refined semantic colors
            initOrUpdateChart('chartGovernance', 'bar', {
                labels: ['Allowed', 'Warned', 'Blocked'],
                datasets: [{
                    label: 'Count',
                    data: [gov.allowed, gov.warned, gov.blocked],
                    backgroundColor: function(ctx) {
                        var chart = ctx.chart;
                        var area = chart.chartArea;
                        if (!area) return chartColors.governance.allowed.hex;
                        var colors = [
                            chartColors.governance.allowed,
                            chartColors.governance.warned,
                            chartColors.governance.blocked
                        ];
                        var baseColor = colors[ctx.dataIndex] || colors[0];
                        var gradient = chart.ctx.createLinearGradient(0, area.bottom, 0, area.top);
                        gradient.addColorStop(0, rgba(baseColor, 0.2));
                        gradient.addColorStop(0.5, rgba(baseColor, 0.55));
                        gradient.addColorStop(1, rgba(baseColor, 0.85));
                        return gradient;
                    },
                    borderColor: function(ctx) {
                        var colors = [
                            chartColors.governance.allowed.hex,
                            chartColors.governance.warned.hex,
                            chartColors.governance.blocked.hex
                        ];
                        return colors[ctx.dataIndex] || colors[0];
                    },
                    borderWidth: 1,
                    borderRadius: 6,
                    borderSkipped: false,
                    hoverBackgroundColor: function(ctx) {
                        var colors = [
                            chartColors.governance.allowed,
                            chartColors.governance.warned,
                            chartColors.governance.blocked
                        ];
                        return rgba(colors[ctx.dataIndex] || colors[0], 0.95);
                    }
                }]
            }, { 
                responsive: true, 
                maintainAspectRatio: false, 
                plugins: { 
                    legend: { display: false }, 
                    tooltip: { 
                        backgroundColor: 'rgba(13,17,23,0.95)', 
                        titleColor: '#F0F6FC', 
                        bodyColor: '#8B949E', 
                        borderColor: 'rgba(255,255,255,0.1)', 
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8
                    } 
                }, 
                scales: { 
                    y: { 
                        beginAtZero: true, 
                        grid: { 
                            color: 'rgba(255,255,255,0.03)'
                        }, 
                        ticks: { 
                            color: '#484F58',
                            font: { size: 11 }
                        },
                        border: { display: false }
                    }, 
                    x: { 
                        grid: { display: false }, 
                        ticks: { 
                            color: '#484F58',
                            font: { size: 11 }
                        },
                        border: { display: false }
                    } 
                }, 
                animation: { 
                    duration: 1200, 
                    easing: 'easeOutQuart' 
                } 
            });

            // Cost by Team — refined gradient bars
            initOrUpdateChart('chartCostByTeam', 'bar', {
                labels: data.costByTeam.map(function(d) { return d.team || 'unattributed'; }),
                datasets: [{
                    label: 'Cost ($)',
                    data: data.costByTeam.map(function(d) { return d.estimated_cost_usd || d.cost_usd || 0; }),
                    backgroundColor: function(ctx) {
                        var chart = ctx.chart;
                        var area = chart.chartArea;
                        if (!area) return chartColors.costByTeam.bars[0].hex;
                        var colorIndex = ctx.dataIndex % chartColors.costByTeam.bars.length;
                        var baseColor = chartColors.costByTeam.bars[colorIndex];
                        var gradient = chart.ctx.createLinearGradient(0, area.bottom, 0, area.top);
                        gradient.addColorStop(0, rgba(baseColor, 0.2));
                        gradient.addColorStop(0.5, rgba(baseColor, 0.55));
                        gradient.addColorStop(1, rgba(baseColor, 0.85));
                        return gradient;
                    },
                    borderColor: function(ctx) {
                        var colorIndex = ctx.dataIndex % chartColors.costByTeam.bars.length;
                        return chartColors.costByTeam.bars[colorIndex].hex;
                    },
                    borderWidth: 1,
                    borderRadius: 6,
                    borderSkipped: false,
                    hoverBackgroundColor: function(ctx) {
                        var colorIndex = ctx.dataIndex % chartColors.costByTeam.bars.length;
                        return rgba(chartColors.costByTeam.bars[colorIndex], 0.95);
                    }
                }]
            }, { 
                responsive: true, 
                maintainAspectRatio: false, 
                plugins: { 
                    legend: { display: false }, 
                    tooltip: { 
                        backgroundColor: 'rgba(13,17,23,0.95)', 
                        titleColor: '#F0F6FC', 
                        bodyColor: '#8B949E', 
                        borderColor: 'rgba(255,255,255,0.1)', 
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: { 
                            label: function(ctx) { 
                                return '$' + ctx.parsed.y.toFixed(4); 
                            } 
                        } 
                    } 
                }, 
                scales: { 
                    y: { 
                        beginAtZero: true, 
                        grid: { 
                            color: 'rgba(255,255,255,0.03)'
                        }, 
                        ticks: { 
                            color: '#484F58',
                            font: { size: 11 }
                        },
                        border: { display: false }
                    }, 
                    x: { 
                        grid: { display: false }, 
                        ticks: { 
                            color: '#484F58',
                            font: { size: 11 }
                        },
                        border: { display: false }
                    } 
                }, 
                animation: { 
                    duration: 1200, 
                    easing: 'easeOutQuart' 
                } 
            });

            // Cost by Agent — refined gradient bars
            if (isEnt && document.getElementById('chartCostByAgent')) {
                initOrUpdateChart('chartCostByAgent', 'bar', {
                    labels: data.costByAgent.map(function(d) { return d.agent || 'unattributed'; }),
                    datasets: [{
                        label: 'Cost ($)',
                        data: data.costByAgent.map(function(d) { return d.estimated_cost_usd || d.cost_usd || 0; }),
                        backgroundColor: function(ctx) {
                            var chart = ctx.chart;
                            var area = chart.chartArea;
                            if (!area) return chartColors.costByTeam.bars[0].hex;
                            var colorIndex = ctx.dataIndex % chartColors.costByTeam.bars.length;
                            var baseColor = chartColors.costByTeam.bars[colorIndex];
                            var gradient = chart.ctx.createLinearGradient(0, area.bottom, 0, area.top);
                            gradient.addColorStop(0, rgba(baseColor, 0.2));
                            gradient.addColorStop(0.5, rgba(baseColor, 0.55));
                            gradient.addColorStop(1, rgba(baseColor, 0.85));
                            return gradient;
                        },
                        borderColor: function(ctx) {
                            var colorIndex = ctx.dataIndex % chartColors.costByTeam.bars.length;
                            return chartColors.costByTeam.bars[colorIndex].hex;
                        },
                        borderWidth: 1,
                        borderRadius: 6,
                        borderSkipped: false,
                        hoverBackgroundColor: function(ctx) {
                            var colorIndex = ctx.dataIndex % chartColors.costByTeam.bars.length;
                            return rgba(chartColors.costByTeam.bars[colorIndex], 0.95);
                        }
                    }]
                }, { 
                    responsive: true, 
                    maintainAspectRatio: false, 
                    plugins: { 
                        legend: { display: false }, 
                        tooltip: { 
                            backgroundColor: 'rgba(13,17,23,0.95)', 
                            titleColor: '#F0F6FC', 
                            bodyColor: '#8B949E', 
                            borderColor: 'rgba(255,255,255,0.1)', 
                            borderWidth: 1,
                            padding: 12,
                            cornerRadius: 8,
                            callbacks: { 
                                label: function(ctx) { 
                                    return '$' + ctx.parsed.y.toFixed(4); 
                                } 
                            } 
                        } 
                    }, 
                    scales: { 
                        y: { 
                            beginAtZero: true, 
                            grid: { 
                                color: 'rgba(255,255,255,0.03)'
                            }, 
                            ticks: { 
                                color: '#484F58',
                                font: { size: 11 }
                            },
                            border: { display: false }
                        }, 
                        x: { 
                            grid: { display: false }, 
                            ticks: { 
                                color: '#484F58',
                                font: { size: 11 }
                            },
                            border: { display: false }
                        } 
                    }, 
                    animation: { 
                        duration: 1200, 
                        easing: 'easeOutQuart' 
                    } 
                });
            }
        });
    }

    function loadShadowAI(days) {
        days = days || 30;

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

        tryApi('/dashboard/shadow-ai?days=' + days).then(function(data) {
            var paywall = document.getElementById('shadowAIPaywall');
            if (!data || data.error) {
                paywall.classList.remove('hidden');
                return;
            }
            paywall.classList.add('hidden');

            var summary = data.summary || {};
            var tools = data.tools || [];

            // Update summary cards
            document.getElementById('shadowAITools').textContent = summary.uniqueProviders || 0;
            document.getElementById('shadowAIRequests').textContent = (summary.totalRequests || 0).toLocaleString();
            document.getElementById('shadowAICost').textContent = '$' + (summary.totalCost || 0).toFixed(2);

            var riskEl = document.getElementById('shadowAIRisk');
            var riskScore = summary.riskScore || 0;
            riskEl.textContent = riskScore + '/100';
            if (riskScore >= 70) {
                riskEl.style.color = 'var(--red)';
            } else if (riskScore >= 40) {
                riskEl.style.color = 'var(--amber)';
            } else {
                riskEl.style.color = 'var(--green)';
            }

            // Update tool usage table
            var tbody = document.getElementById('shadowAITableBody');
            if (tools.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" class="text-center py-8 text-sm text-[var(--text-dim)]">No AI tool usage detected yet.</td></tr>';
            } else {
                tbody.innerHTML = tools.map(function(t) {
                    var lastSeen = t.lastSeen ? new Date(t.lastSeen).toLocaleDateString() : 'Never';
                    return '<tr>' +
                        '<td><span class="font-semibold" style="color:var(--text)">' + esc(t.provider) + '</span></td>' +
                        '<td><span class="text-[11px] font-mono" style="color:var(--text-dim)">' + t.models.map(esc).join(', ') + '</span></td>' +
                        '<td style="text-align:right"><span class="font-mono">' + t.requests.toLocaleString() + '</span></td>' +
                        '<td style="text-align:right"><span class="font-mono font-semibold" style="color:var(--text)">$' + t.cost.toFixed(4) + '</span></td>' +
                        '<td><span class="text-[11px]" style="color:var(--text-dim)">' + lastSeen + '</span></td>' +
                    '</tr>';
                }).join('');
            }

            // Risk assessment
            var riskEl2 = document.getElementById('shadowAIRiskAssessment');
            var riskText = '';
            if (riskScore >= 70) {
                riskText = '<p style="color:var(--red);font-weight:600;">High Risk: Multiple AI tools detected with significant usage. Review tool usage policies and consider restricting unapproved tools.</p>';
            } else if (riskScore >= 40) {
                riskText = '<p style="color:var(--amber);font-weight:600;">Medium Risk: Some AI tools detected. Monitor usage patterns and ensure compliance with organizational policies.</p>';
            } else {
                riskText = '<p style="color:var(--green);font-weight:600;">Low Risk: Minimal AI tool usage detected. Current usage appears within normal parameters.</p>';
            }
            riskEl2.innerHTML = riskText;
        });
    }

    function loadAnalyticsForDays(days) {
        loadAdvancedAnalytics(days);
    }

    if (AUTH_KEY) {
        refreshAll();
        // Show countdown timer and start auto-refresh
        document.getElementById('refreshCountdown').classList.remove('hidden');
        startAutoRefresh();
        // Set up promo apply button
        const promoApplyBtn = document.getElementById('dashboardPromoApplyBtn');
        if (promoApplyBtn) {
            promoApplyBtn.addEventListener('click', applyDashboardPromo);
        }
        // Track unsaved changes in settings
        document.querySelectorAll('#tab-settings input, #tab-settings select').forEach(function(el) {
            el.addEventListener('change', markUnsaved);
        });
    }
    </script>
</body>
</html>`;