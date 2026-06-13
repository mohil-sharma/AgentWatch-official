export const landingHtml = `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AgentWatch | Prevent runaway LLM agent loops</title>
    <meta name="description" content="AgentWatch stops runaway LLM agent loops from burning budget before it starts. Session tracking, budget enforcement, and anomaly detection.">
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: { sans: ['Inter', 'sans-serif'], mono: ['JetBrains Mono', 'monospace'] },
                    colors: {
                        dark: '#06080F',
                        surface: '#0D1117',
                        surfaceHover: '#161B22',
                        brand: { 400: '#60A5FA', 500: '#3B82F6', 600: '#2563EB' },
                        accent: { 400: '#A78BFA', 500: '#8B5CF6' }
                    }
                }
            }
        }
    </script>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background-color: #06080F; color: #FFFFFF; font-family: 'Inter', sans-serif; overflow-x: hidden; }

        /* Scrollbar */
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #06080F; }
        ::-webkit-scrollbar-thumb { background: #1E293B; border-radius: 3px; }

        /* Glass panels */
        .glass { background: rgba(13, 17, 23, 0.6); backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px); border: 1px solid rgba(255,255,255,0.06); }
        .glass-card { background: rgba(13, 17, 23, 0.5); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border: 1px solid rgba(255,255,255,0.06); transition: all 0.5s cubic-bezier(0.4,0,0.2,1); }
        .glass-card:hover { border-color: rgba(255,255,255,0.12); background: rgba(13, 17, 23, 0.7); transform: translateY(-4px); box-shadow: 0 20px 60px -12px rgba(0,0,0,0.5); }

        /* Gradient text */
        .text-gradient { background: linear-gradient(135deg, #60A5FA 0%, #A78BFA 50%, #60A5FA 100%); background-size: 200% auto; -webkit-background-clip: text; -webkit-text-fill-color: transparent; animation: shimmer 3s ease-in-out infinite; }
        @keyframes shimmer { 0%,100% { background-position: 0% center; } 50% { background-position: 200% center; } }

        .text-gradient-warm { background: linear-gradient(135deg, #F59E0B 0%, #EF4444 50%, #EC4899 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }

        /* Canvas background */
        #bgCanvas { position: fixed; top: 0; left: 0; width: 100%; height: 100%; z-index: 0; pointer-events: none; }

        /* Scroll reveal */
        .reveal { opacity: 0; transform: translateY(40px); transition: all 0.8s cubic-bezier(0.16, 1, 0.3, 1); }
        .reveal.visible { opacity: 1; transform: translateY(0); }
        .reveal-delay-1 { transition-delay: 0.1s; }
        .reveal-delay-2 { transition-delay: 0.2s; }
        .reveal-delay-3 { transition-delay: 0.3s; }

        /* Glow effects */
        .glow-blue { box-shadow: 0 0 40px -8px rgba(59,130,246,0.3); }
        .glow-purple { box-shadow: 0 0 40px -8px rgba(139,92,246,0.3); }

        /* Floating animation */
        @keyframes float { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-12px); } }
        .float { animation: float 6s ease-in-out infinite; }
        .float-delay { animation: float 6s ease-in-out 2s infinite; }

        /* Pulse ring */
        @keyframes pulse-ring { 0% { transform: scale(1); opacity: 1; } 100% { transform: scale(1.5); opacity: 0; } }
        .pulse-ring::before { content: ''; position: absolute; inset: -4px; border-radius: 50%; border: 2px solid currentColor; animation: pulse-ring 2s ease-out infinite; }

        /* Code block styling */
        .code-block { background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; font-family: 'JetBrains Mono', monospace; font-size: 13px; line-height: 1.7; }
        .code-block .keyword { color: #C084FC; }
        .code-block .string { color: #34D399; }
        .code-block .comment { color: #4B5563; }
        .code-block .func { color: #60A5FA; }
        .code-block .param { color: #F59E0B; }

        /* Magnetic button */
        .btn-magnetic { position: relative; overflow: hidden; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
        .btn-magnetic::before { content: ''; position: absolute; inset: 0; background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 50%); opacity: 0; transition: opacity 0.3s; }
        .btn-magnetic:hover::before { opacity: 1; }

        /* Animated border gradient */
        .border-gradient { position: relative; }
        .border-gradient::before { content: ''; position: absolute; inset: 0; border-radius: inherit; padding: 1px; background: linear-gradient(135deg, #3B82F6, #8B5CF6, #3B82F6); background-size: 200% 200%; animation: borderShift 4s ease infinite; -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; }
        @keyframes borderShift { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }

        /* Nav blur */
        .nav-blur { backdrop-filter: blur(20px) saturate(1.8); -webkit-backdrop-filter: blur(20px) saturate(1.8); background: rgba(6, 8, 15, 0.8); border-bottom: 1px solid rgba(255,255,255,0.04); }

        /* Stat counter */
        .stat-number { font-variant-numeric: tabular-nums; }

        /* Modal */
        .modal { opacity: 0; pointer-events: none; transition: opacity 0.3s ease; }
        .modal.active { opacity: 1; pointer-events: auto; }
        .modal-content { transform: scale(0.95) translateY(10px); transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .modal.active .modal-content { transform: scale(1) translateY(0); }

        /* Ticker animation */
        @keyframes ticker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .ticker { animation: ticker 30s linear infinite; }
        .ticker:hover { animation-play-state: paused; }

        /* Typing cursor */
        @keyframes blink { 0%,50% { opacity: 1; } 51%,100% { opacity: 0; } }
        .cursor-blink::after { content: '|'; animation: blink 1s step-end infinite; color: #60A5FA; }

        /* Grid pattern */
        .grid-pattern { background-image: linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px); background-size: 60px 60px; }
    </style>
</head>
<body class="antialiased min-h-screen flex flex-col relative">

    <!-- Animated Canvas Background -->
    <canvas id="bgCanvas"></canvas>

    <!-- Gradient Orbs -->
    <div class="fixed top-[-30%] left-[-15%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[150px] pointer-events-none z-0" style="animation: float 8s ease-in-out infinite;"></div>
    <div class="fixed bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[150px] pointer-events-none z-0" style="animation: float 8s ease-in-out 3s infinite;"></div>
    <div class="fixed top-[40%] right-[20%] w-[300px] h-[300px] bg-indigo-600/5 rounded-full blur-[120px] pointer-events-none z-0"></div>

    <!-- Navigation -->
    <nav class="nav-blur fixed top-0 left-0 right-0 z-50 transition-all duration-500" id="navbar">
        <div class="w-full max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
            <div class="flex items-center gap-3">
                <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 relative">
                    <svg class="w-4.5 h-4.5 text-white" width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                </div>
                <span class="text-lg font-bold tracking-tight">AgentWatch</span>
            </div>
            <div class="hidden md:flex items-center gap-8 text-sm text-gray-400">
                <a href="#features" class="hover:text-white transition-colors duration-300">Features</a>
                <a href="#how-it-works" class="hover:text-white transition-colors duration-300">How it Works</a>
                <a href="#pricing" class="hover:text-white transition-colors duration-300">Pricing</a>
            </div>
            <div class="flex items-center gap-3">
                <a href="#pricing" class="btn-magnetic px-5 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-semibold shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300 hover:scale-105 active:scale-95">Get Started</a>
            </div>
        </div>
    </nav>

    <main class="flex-grow relative z-10">

        <!-- Hero Section -->
        <section class="relative min-h-screen flex items-center justify-center pt-20 pb-32 px-6">
            <div class="absolute inset-0 grid-pattern opacity-40"></div>
            <div class="text-center max-w-5xl mx-auto relative z-10">
                <!-- Badge -->
                <div class="reveal inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-10 cursor-default group">
                    <span class="relative flex h-2.5 w-2.5">
                        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                    </span>
                    <span class="text-xs font-semibold uppercase tracking-widest text-gray-300">Edge Network Live</span>
                    <svg class="w-3.5 h-3.5 text-gray-500 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
                </div>

                <!-- Headline -->
                <h1 class="reveal text-5xl md:text-7xl lg:text-8xl font-black tracking-tight mb-8 leading-[1.05]">
                    Stop runaway LLM agents<br class="hidden md:block"/> from <span class="text-gradient">burning your budget.</span>
                </h1>

                <!-- Subheadline -->
                <p class="reveal reveal-delay-1 text-lg md:text-xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
                    Agent loops fail exponentially, not linearly. AgentWatch enforces strict server-side session budgets <strong class="text-gray-200">before</strong> the API calls are ever made.
                </p>

                <!-- CTAs -->
                <div class="reveal reveal-delay-2 flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
                    <a href="#pricing" class="btn-magnetic group w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold text-lg shadow-2xl shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-500 hover:-translate-y-1 flex items-center justify-center gap-2">
                        Start 48-Hour Audit
                        <svg class="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                    </a>
                    <a href="#how-it-works" class="btn-magnetic w-full sm:w-auto px-8 py-4 rounded-2xl glass text-white font-semibold text-lg hover:bg-white/5 transition-all duration-300 flex items-center justify-center gap-2">
                        <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        See How It Works
                    </a>
                </div>

                <!-- Hero Visual: Floating Code Snippet -->
                <div class="reveal reveal-delay-3 max-w-2xl mx-auto">
                    <div class="code-block p-6 text-left relative overflow-hidden float">
                        <div class="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[60px] rounded-full"></div>
                        <div class="flex items-center gap-2 mb-4 pb-3 border-b border-white/5">
                            <div class="w-3 h-3 rounded-full bg-red-500/60"></div>
                            <div class="w-3 h-3 rounded-full bg-yellow-500/60"></div>
                            <div class="w-3 h-3 rounded-full bg-green-500/60"></div>
                            <span class="ml-2 text-xs text-gray-600">agent.py</span>
                        </div>
                        <pre class="text-gray-300 overflow-x-auto"><span class="keyword">from</span> agentwatch <span class="keyword">import</span> <span class="func">WatchedOpenAI</span>

client = <span class="func">WatchedOpenAI</span>(
    <span class="param">agentwatch_api_key</span>=<span class="string">"aw_live_..."</span>,
    <span class="param">agentwatch_session_budget_usd</span>=<span class="string">2.00</span>,
    <span class="param">agentwatch_enforcement_mode</span>=<span class="string">True</span>
)

<span class="comment"># Standard OpenAI usage — budget enforced at the edge</span>
response = client.chat.completions.<span class="func">create</span>(
    model=<span class="string">"gpt-4o"</span>,
    messages=[{<span class="string">"role"</span>: <span class="string">"user"</span>, <span class="string">"content"</span>: <span class="string">"Refactor..."</span>}]
)</pre>
                    </div>
                </div>
            </div>

            <!-- Scroll indicator -->
            <div class="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-600">
                <span class="text-xs uppercase tracking-widest">Scroll</span>
                <div class="w-5 h-8 rounded-full border border-gray-700 flex items-start justify-center p-1">
                    <div class="w-1 h-2 bg-gray-500 rounded-full" style="animation: float 2s ease-in-out infinite;"></div>
                </div>
            </div>
        </section>

        <!-- Stats Ticker -->
        <section class="relative z-10 py-12 border-y border-white/5 overflow-hidden">
            <div class="flex ticker whitespace-nowrap">
                <div class="flex items-center gap-16 px-8">
                    <div class="flex items-center gap-3"><span class="text-2xl font-black text-gradient">Sub-1ms</span><span class="text-sm text-gray-500">Edge Latency</span></div>
                    <div class="w-1 h-1 rounded-full bg-gray-700"></div>
                    <div class="flex items-center gap-3"><span class="text-2xl font-black text-gradient">$0</span><span class="text-sm text-gray-500">Runaway Spend</span></div>
                    <div class="w-1 h-1 rounded-full bg-gray-700"></div>
                    <div class="flex items-center gap-3"><span class="text-2xl font-black text-gradient">5 Providers</span><span class="text-sm text-gray-500">Supported</span></div>
                    <div class="w-1 h-1 rounded-full bg-gray-700"></div>
                    <div class="flex items-center gap-3"><span class="text-2xl font-black text-gradient">24/7</span><span class="text-sm text-gray-500">Monitoring</span></div>
                    <div class="w-1 h-1 rounded-full bg-gray-700"></div>
                    <div class="flex items-center gap-3"><span class="text-2xl font-black text-gradient">SOC 2</span><span class="text-sm text-gray-500">CC6.1 Ready</span></div>
                    <div class="w-1 h-1 rounded-full bg-gray-700"></div>
                    <div class="flex items-center gap-3"><span class="text-2xl font-black text-gradient">Fail-Open</span><span class="text-sm text-gray-500">Architecture</span></div>
                    <div class="w-1 h-1 rounded-full bg-gray-700"></div>
                </div>
                <div class="flex items-center gap-16 px-8">
                    <div class="flex items-center gap-3"><span class="text-2xl font-black text-gradient">Sub-1ms</span><span class="text-sm text-gray-500">Edge Latency</span></div>
                    <div class="w-1 h-1 rounded-full bg-gray-700"></div>
                    <div class="flex items-center gap-3"><span class="text-2xl font-black text-gradient">$0</span><span class="text-sm text-gray-500">Runaway Spend</span></div>
                    <div class="w-1 h-1 rounded-full bg-gray-700"></div>
                    <div class="flex items-center gap-3"><span class="text-2xl font-black text-gradient">5 Providers</span><span class="text-sm text-gray-500">Supported</span></div>
                    <div class="w-1 h-1 rounded-full bg-gray-700"></div>
                    <div class="flex items-center gap-3"><span class="text-2xl font-black text-gradient">24/7</span><span class="text-sm text-gray-500">Monitoring</span></div>
                    <div class="w-1 h-1 rounded-full bg-gray-700"></div>
                    <div class="flex items-center gap-3"><span class="text-2xl font-black text-gradient">SOC 2</span><span class="text-sm text-gray-500">CC6.1 Ready</span></div>
                    <div class="w-1 h-1 rounded-full bg-gray-700"></div>
                    <div class="flex items-center gap-3"><span class="text-2xl font-black text-gradient">Fail-Open</span><span class="text-sm text-gray-500">Architecture</span></div>
                    <div class="w-1 h-1 rounded-full bg-gray-700"></div>
                </div>
            </div>
        </section>

        <!-- Features Section -->
        <section id="features" class="relative z-10 py-32 px-6">
            <div class="max-w-7xl mx-auto">
                <div class="text-center mb-20">
                    <div class="reveal inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs font-semibold uppercase tracking-widest text-blue-400 mb-6">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                        Core Capabilities
                    </div>
                    <h2 class="reveal text-4xl md:text-5xl font-black tracking-tight mb-6">Built for the edge.</h2>
                    <p class="reveal reveal-delay-1 text-lg text-gray-400 max-w-xl mx-auto">Everything you need to prevent runaway agents, enforce budgets, and stay compliant — all at the edge.</p>
                </div>

                <div class="grid md:grid-cols-3 gap-6">
                    <!-- Card 1 -->
                    <div class="reveal glass-card rounded-3xl p-8 relative overflow-hidden group">
                        <div class="absolute top-0 right-0 w-40 h-40 bg-blue-500/5 blur-[60px] rounded-full group-hover:bg-blue-500/10 transition-all duration-700"></div>
                        <div class="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                            <svg class="w-7 h-7 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                        </div>
                        <h3 class="text-xl font-bold mb-3">Session Tracking</h3>
                        <p class="text-gray-400 leading-relaxed text-sm">Global state tracked across your entire agent network via sub-1ms Cloudflare KV edge storage. Never lose context.</p>
                    </div>

                    <!-- Card 2 -->
                    <div class="reveal reveal-delay-1 glass-card rounded-3xl p-8 relative overflow-hidden group border-gradient">
                        <div class="absolute top-0 right-0 w-40 h-40 bg-purple-500/5 blur-[60px] rounded-full group-hover:bg-purple-500/10 transition-all duration-700"></div>
                        <div class="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                            <svg class="w-7 h-7 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                        </div>
                        <h3 class="text-xl font-bold mb-3">Budget Enforcement</h3>
                        <p class="text-gray-400 leading-relaxed text-sm">Synchronous pre-call budget ceiling check. Drops the request instantly if the session exceeds limits. Zero latency added.</p>
                    </div>

                    <!-- Card 3 -->
                    <div class="reveal reveal-delay-2 glass-card rounded-3xl p-8 relative overflow-hidden group">
                        <div class="absolute top-0 right-0 w-40 h-40 bg-indigo-500/5 blur-[60px] rounded-full group-hover:bg-indigo-500/10 transition-all duration-700"></div>
                        <div class="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                            <svg class="w-7 h-7 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
                        </div>
                        <h3 class="text-xl font-bold mb-3">Anomaly Detection</h3>
                        <p class="text-gray-400 leading-relaxed text-sm">Identifies the 1.4x consecutive context-growth signature of a stuck loop at iteration 10, not 100. Alert before it burns.</p>
                    </div>
                </div>

                <!-- Extra feature row -->
                <div class="grid md:grid-cols-2 gap-6 mt-6">
                    <div class="reveal glass-card rounded-3xl p-8 relative overflow-hidden group flex gap-6 items-start">
                        <div class="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-500">
                            <svg class="w-7 h-7 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                        </div>
                        <div>
                            <h3 class="text-xl font-bold mb-2">Fail-Open Resilience</h3>
                            <p class="text-gray-400 leading-relaxed text-sm">If AgentWatch infrastructure goes down, budget checks silently fail open. Our uptime never causes your outage.</p>
                        </div>
                    </div>
                    <div class="reveal reveal-delay-1 glass-card rounded-3xl p-8 relative overflow-hidden group flex gap-6 items-start">
                        <div class="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-500">
                            <svg class="w-7 h-7 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                        </div>
                        <div>
                            <h3 class="text-xl font-bold mb-2">SOC 2 Compliance</h3>
                            <p class="text-gray-400 leading-relaxed text-sm">Automated weekly CC6.1 compliance and vulnerability exports. Pre-formatted audit packages, control-mapped for your auditor.</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- How It Works -->
        <section id="how-it-works" class="relative z-10 py-32 px-6">
            <div class="max-w-7xl mx-auto">
                <div class="grid lg:grid-cols-2 gap-16 items-center">
                    <!-- Left: Steps -->
                    <div>
                        <div class="reveal inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs font-semibold uppercase tracking-widest text-purple-400 mb-6">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                            How it Works
                        </div>
                        <h2 class="reveal text-4xl md:text-5xl font-black tracking-tight mb-12">Three steps to<br/> <span class="text-gradient">zero runaway spend.</span></h2>

                        <div class="space-y-2">
                            <div class="reveal glass-card rounded-2xl p-6 flex gap-5 items-start group">
                                <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shrink-0 text-lg font-black shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform duration-500">1</div>
                                <div>
                                    <h4 class="font-bold text-lg mb-1">Install the SDK</h4>
                                    <p class="text-gray-400 text-sm leading-relaxed">Two lines of code. Drop-in replacement for standard OpenAI/Anthropic clients. Works with your existing codebase.</p>
                                </div>
                            </div>
                            <div class="reveal reveal-delay-1 glass-card rounded-2xl p-6 flex gap-5 items-start group">
                                <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center shrink-0 text-lg font-black shadow-lg shadow-purple-500/20 group-hover:scale-110 transition-transform duration-500">2</div>
                                <div>
                                    <h4 class="font-bold text-lg mb-1">Route Traffic</h4>
                                    <p class="text-gray-400 text-sm leading-relaxed">Traffic flows through our ultra-low latency Cloudflare proxy for real-time validation and budget enforcement.</p>
                                </div>
                            </div>
                            <div class="reveal reveal-delay-2 glass-card rounded-2xl p-6 flex gap-5 items-start group">
                                <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center shrink-0 text-lg font-black shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform duration-500">3</div>
                                <div>
                                    <h4 class="font-bold text-lg mb-1">Receive Reports</h4>
                                    <p class="text-gray-400 text-sm leading-relaxed">Automated weekly SOC 2 CC6.1 compliance and vulnerability exports delivered directly to your inbox.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Right: Visual -->
                    <div class="reveal reveal-delay-1 relative">
                        <div class="glass rounded-3xl p-8 relative overflow-hidden">
                            <div class="absolute -top-20 -right-20 w-60 h-60 bg-blue-500/10 blur-[80px] rounded-full"></div>
                            <div class="absolute -bottom-20 -left-20 w-60 h-60 bg-purple-500/10 blur-[80px] rounded-full"></div>

                            <!-- Simulated Dashboard -->
                            <div class="relative z-10">
                                <div class="flex items-center justify-between mb-6">
                                    <div>
                                        <div class="text-xs text-gray-500 uppercase tracking-wider mb-1">Live Session</div>
                                        <div class="text-sm font-mono text-gray-300">ses_8f2k9x3m</div>
                                    </div>
                                    <div class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                                        <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                        <span class="text-xs font-semibold text-emerald-400">Protected</span>
                                    </div>
                                </div>

                                <!-- Budget bar -->
                                <div class="mb-6">
                                    <div class="flex justify-between text-xs text-gray-500 mb-2">
                                        <span>Budget Used</span>
                                        <span class="text-gray-300">$1.42 / $2.00</span>
                                    </div>
                                    <div class="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                                        <div class="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-1000" style="width: 71%"></div>
                                    </div>
                                </div>

                                <!-- Stats grid -->
                                <div class="grid grid-cols-3 gap-4 mb-6">
                                    <div class="bg-white/5 rounded-xl p-3 text-center">
                                        <div class="text-lg font-bold text-blue-400">147</div>
                                        <div class="text-[10px] text-gray-500 uppercase tracking-wider">Iterations</div>
                                    </div>
                                    <div class="bg-white/5 rounded-xl p-3 text-center">
                                        <div class="text-lg font-bold text-purple-400">284K</div>
                                        <div class="text-[10px] text-gray-500 uppercase tracking-wider">Tokens</div>
                                    </div>
                                    <div class="bg-white/5 rounded-xl p-3 text-center">
                                        <div class="text-lg font-bold text-emerald-400">0</div>
                                        <div class="text-[10px] text-gray-500 uppercase tracking-wider">Anomalies</div>
                                    </div>
                                </div>

                                <!-- Activity log -->
                                <div class="space-y-2">
                                    <div class="flex items-center gap-3 text-xs">
                                        <span class="text-gray-600 font-mono">14:32:01</span>
                                        <span class="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                                        <span class="text-gray-400">Budget check passed</span>
                                    </div>
                                    <div class="flex items-center gap-3 text-xs">
                                        <span class="text-gray-600 font-mono">14:32:00</span>
                                        <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                        <span class="text-gray-400">Proxy routed to openai/gpt-4o</span>
                                    </div>
                                    <div class="flex items-center gap-3 text-xs">
                                        <span class="text-gray-600 font-mono">14:31:58</span>
                                        <span class="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                                        <span class="text-gray-400">Session created: ses_8f2k9x3m</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Supported Providers -->
        <section class="relative z-10 py-20 px-6 border-y border-white/5">
            <div class="max-w-7xl mx-auto text-center">
                <p class="reveal text-sm text-gray-500 uppercase tracking-widest mb-8">Supported Providers</p>
                <div class="reveal reveal-delay-1 flex flex-wrap justify-center items-center gap-8 md:gap-14">
                    <div class="text-xl font-bold text-gray-400 hover:text-white transition-colors duration-300 cursor-default">OpenAI</div>
                    <div class="text-xl font-bold text-gray-400 hover:text-white transition-colors duration-300 cursor-default">Anthropic</div>
                    <div class="text-xl font-bold text-gray-400 hover:text-white transition-colors duration-300 cursor-default">Groq</div>
                    <div class="text-xl font-bold text-gray-400 hover:text-white transition-colors duration-300 cursor-default">xAI</div>
                    <div class="text-xl font-bold text-gray-400 hover:text-white transition-colors duration-300 cursor-default">Gemini</div>
                </div>
            </div>
        </section>

        <!-- Pricing -->
        <section id="pricing" class="relative z-10 py-32 px-6">
            <div class="max-w-7xl mx-auto">
                <div class="text-center mb-20">
                    <div class="reveal inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs font-semibold uppercase tracking-widest text-amber-400 mb-6">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        Pricing
                    </div>
                    <h2 class="reveal text-4xl md:text-5xl font-black tracking-tight mb-4">Transparent Pricing</h2>
                    <p class="reveal reveal-delay-1 text-lg text-gray-400">No hidden overages. Lock in founding member rates for life.</p>
                </div>

                <div class="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                    <!-- Starter -->
                    <div class="reveal glass-card rounded-3xl p-8 flex flex-col relative overflow-hidden">
                        <div class="mb-6">
                            <h3 class="text-lg font-bold mb-1">Starter</h3>
                            <p class="text-sm text-gray-500">Single-project deployments</p>
                        </div>
                        <div class="mb-6">
                            <span class="text-5xl font-black">$299</span>
                            <span class="text-gray-500 font-normal">/mo</span>
                        </div>
                        <div class="w-full h-px bg-white/5 mb-6"></div>
                        <ul class="space-y-3 mb-8 flex-grow">
                            <li class="flex items-center gap-3 text-sm text-gray-300"><svg class="w-4 h-4 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"></path></svg> 1 Active Project</li>
                            <li class="flex items-center gap-3 text-sm text-gray-300"><svg class="w-4 h-4 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"></path></svg> Unlimited Sessions</li>
                            <li class="flex items-center gap-3 text-sm text-gray-300"><svg class="w-4 h-4 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"></path></svg> Weekly Reports</li>
                            <li class="flex items-center gap-3 text-sm text-gray-300"><svg class="w-4 h-4 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"></path></svg> Anomaly Alerts</li>
                        </ul>
                        <a href="mailto:mohil.sharma@agent-watch.dev?subject=AgentWatch%20Starter%20Plan" class="btn-magnetic w-full py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 font-semibold transition-all duration-300 hover:border-white/20 text-center block">Select Starter</a>
                    </div>

                    <!-- Growth (Featured) -->
                    <div class="reveal reveal-delay-1 glass-card rounded-3xl p-8 flex flex-col border-blue-500/40 relative overflow-hidden transform md:-translate-y-4 shadow-2xl shadow-blue-500/10">
                        <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600"></div>
                        <div class="absolute -top-20 -right-20 w-40 h-40 bg-blue-500/10 blur-[60px] rounded-full"></div>
                        <div class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-[10px] font-bold uppercase tracking-widest py-1.5 px-4 rounded-full shadow-lg shadow-blue-500/30">Most Popular</div>
                        <div class="mb-6 mt-2">
                            <h3 class="text-lg font-bold mb-1">Growth</h3>
                            <p class="text-sm text-gray-500">Multi-agent swarms</p>
                        </div>
                        <div class="mb-6">
                            <span class="text-5xl font-black">$699</span>
                            <span class="text-gray-500 font-normal">/mo</span>
                        </div>
                        <div class="w-full h-px bg-white/5 mb-6"></div>
                        <ul class="space-y-3 mb-8 flex-grow">
                            <li class="flex items-center gap-3 text-sm text-gray-300"><svg class="w-4 h-4 text-purple-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"></path></svg> 5 Active Projects</li>
                            <li class="flex items-center gap-3 text-sm text-gray-300"><svg class="w-4 h-4 text-purple-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"></path></svg> Unlimited Sessions</li>
                            <li class="flex items-center gap-3 text-sm text-gray-300"><svg class="w-4 h-4 text-purple-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"></path></svg> Advanced Anomaly Rules</li>
                            <li class="flex items-center gap-3 text-sm text-gray-300"><svg class="w-4 h-4 text-purple-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"></path></svg> Slack Webhook Alerts</li>
                        </ul>
                        <a href="mailto:mohil.sharma@agent-watch.dev?subject=AgentWatch%20Growth%20Plan" class="btn-magnetic w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 font-semibold transition-all duration-300 shadow-lg shadow-blue-600/30 hover:shadow-blue-600/50 hover:-translate-y-0.5 text-center block">Select Growth</a>
                    </div>

                    <!-- Scale -->
                    <div class="reveal reveal-delay-2 glass-card rounded-3xl p-8 flex flex-col relative overflow-hidden">
                        <div class="mb-6">
                            <h3 class="text-lg font-bold mb-1">Scale</h3>
                            <p class="text-sm text-gray-500">Enterprise compliance</p>
                        </div>
                        <div class="mb-6">
                            <span class="text-5xl font-black">$1,499</span>
                            <span class="text-gray-500 font-normal">/mo</span>
                        </div>
                        <div class="w-full h-px bg-white/5 mb-6"></div>
                        <ul class="space-y-3 mb-8 flex-grow">
                            <li class="flex items-center gap-3 text-sm text-gray-300"><svg class="w-4 h-4 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"></path></svg> Unlimited Projects</li>
                            <li class="flex items-center gap-3 text-sm text-gray-300"><svg class="w-4 h-4 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"></path></svg> Priority Support</li>
                            <li class="flex items-center gap-3 text-sm text-gray-300"><svg class="w-4 h-4 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"></path></svg> SOC 2 CC6.1 Audit Exports</li>
                            <li class="flex items-center gap-3 text-sm text-gray-300"><svg class="w-4 h-4 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"></path></svg> Custom Anomaly Models</li>
                        </ul>
                        <a href="mailto:mohil.sharma@agent-watch.dev?subject=AgentWatch%20Scale%20Plan" class="btn-magnetic w-full py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 font-semibold transition-all duration-300 hover:border-white/20 text-center block">Select Scale</a>
                    </div>
                </div>
            </div>
        </section>

        <!-- CTA Section -->
        <section class="relative z-10 py-32 px-6">
            <div class="max-w-4xl mx-auto text-center">
                <div class="reveal glass rounded-3xl p-12 md:p-16 relative overflow-hidden border-gradient">
                    <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-blue-500/5 blur-[100px] rounded-full"></div>
                    <div class="relative z-10">
                        <h2 class="text-3xl md:text-5xl font-black tracking-tight mb-6">Ready to stop<br/> <span class="text-gradient">runaway agents?</span></h2>
                        <p class="text-lg text-gray-400 mb-10 max-w-xl mx-auto">Start your 48-hour free audit. No credit card required. See exactly how many tokens your agents are burning.</p>
                        <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <a href="#pricing" class="btn-magnetic group px-10 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold text-lg shadow-2xl shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-500 hover:-translate-y-1 flex items-center gap-2">
                                Start Free Audit
                                <svg class="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                            </a>
                            <a href="mailto:mohil.sharma@agent-watch.dev" class="px-8 py-4 rounded-2xl glass text-white font-semibold text-lg hover:bg-white/5 transition-all duration-300">Talk to Sales</a>
                        </div>
                    </div>
                </div>
            </div>
        </section>

    </main>

    <!-- Footer -->
    <footer class="relative z-10 border-t border-white/5 bg-dark/80 backdrop-blur-md py-12">
        <div class="max-w-7xl mx-auto px-6">
            <div class="grid md:grid-cols-4 gap-10 mb-10">
                <div class="md:col-span-2">
                    <div class="flex items-center gap-2 mb-4">
                        <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                            <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                        </div>
                        <span class="text-lg font-bold">AgentWatch</span>
                    </div>
                    <p class="text-sm text-gray-500 max-w-xs leading-relaxed">Proactive LLM governance. Prevent runaway agents, enforce budgets, and stay compliant — all at the edge.</p>
                </div>
                <div>
                    <h4 class="text-sm font-semibold text-gray-300 mb-4">Product</h4>
                    <ul class="space-y-2 text-sm text-gray-500">
                        <li><a href="#features" class="hover:text-white transition-colors">Features</a></li>
                        <li><a href="#pricing" class="hover:text-white transition-colors">Pricing</a></li>
                        <li><a href="#how-it-works" class="hover:text-white transition-colors">How it Works</a></li>
                        <li><a href="mailto:mohil.sharma@agent-watch.dev" class="hover:text-white transition-colors">Contact</a></li>
                    </ul>
                </div>
                <div>
                    <h4 class="text-sm font-semibold text-gray-300 mb-4">Legal</h4>
                    <ul class="space-y-2 text-sm text-gray-500">
                        <li><button onclick="openModal('privacyModal')" class="hover:text-white transition-colors text-left">Privacy Policy</button></li>
                        <li><button onclick="openModal('termsModal')" class="hover:text-white transition-colors text-left">Terms & Conditions</button></li>
                        <li><button onclick="openModal('refundModal')" class="hover:text-white transition-colors text-left">Refund Policy</button></li>
                    </ul>
                </div>
            </div>
            <div class="w-full h-px bg-white/5 mb-6"></div>
            <div class="flex flex-col md:flex-row justify-between items-center gap-4">
                <p class="text-xs text-gray-600">&copy; 2026 Mohil Sharma. All rights reserved.</p>
                <p class="text-xs text-gray-600">Contact: <a href="mailto:mohil.sharma@agent-watch.dev" class="text-blue-400/60 hover:text-blue-400 transition-colors">mohil.sharma@agent-watch.dev</a></p>
            </div>
        </div>
    </footer>

    <!-- Privacy Modal -->
    <div id="privacyModal" class="modal fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/70 backdrop-blur-md" onclick="closeModal('privacyModal')"></div>
        <div class="modal-content relative bg-surface border border-white/10 rounded-3xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
            <div class="p-6 border-b border-white/5 flex justify-between items-center">
                <h2 class="text-2xl font-bold">Privacy Policy</h2>
                <button onclick="closeModal('privacyModal')" class="text-gray-400 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-xl"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
            </div>
            <div class="p-6 overflow-y-auto text-gray-300 prose prose-invert prose-sm">
                <p>Last updated: June 2026</p>
                <h3>1. Information Collection</h3>
                <p>We collect telemetry data, token usage metrics, and PII risk classifications from your LLM requests via our proxy. We DO NOT persistently store the prompt content itself.</p>
                <h3>2. Information Usage</h3>
                <p>Data is used exclusively to enforce budgets, detect anomalies, and generate your weekly compliance reports.</p>
                <h3>3. Data Protection</h3>
                <p>All data is encrypted at rest and in transit via Cloudflare's edge infrastructure.</p>
            </div>
        </div>
    </div>

    <!-- Terms Modal -->
    <div id="termsModal" class="modal fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/70 backdrop-blur-md" onclick="closeModal('termsModal')"></div>
        <div class="modal-content relative bg-surface border border-white/10 rounded-3xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
            <div class="p-6 border-b border-white/5 flex justify-between items-center">
                <h2 class="text-2xl font-bold">Terms & Conditions</h2>
                <button onclick="closeModal('termsModal')" class="text-gray-400 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-xl"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
            </div>
            <div class="p-6 overflow-y-auto text-gray-300 prose prose-invert prose-sm">
                <p>Last updated: June 2026</p>
                <h3>1. Acceptance of Terms</h3>
                <p>By accessing AgentWatch, you agree to these Terms and Conditions. AgentWatch provides B2B LLM observability services.</p>
                <h3>2. Service Availability</h3>
                <p>AgentWatch operates on a fail-open architecture to prioritize your production uptime. We do not provide a 99.9% uptime SLA at current pricing tiers.</p>
                <h3>3. Limitation of Liability</h3>
                <p>AgentWatch shall not be held liable for upstream LLM provider outages, rate limits, or indirect damages caused by third-party APIs.</p>
            </div>
        </div>
    </div>

    <!-- Refund Modal -->
    <div id="refundModal" class="modal fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/70 backdrop-blur-md" onclick="closeModal('refundModal')"></div>
        <div class="modal-content relative bg-surface border border-white/10 rounded-3xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
            <div class="p-6 border-b border-white/5 flex justify-between items-center">
                <h2 class="text-2xl font-bold">Refund & Cancellation Policy</h2>
                <button onclick="closeModal('refundModal')" class="text-gray-400 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-xl"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
            </div>
            <div class="p-6 overflow-y-auto text-gray-300 prose prose-invert prose-sm">
                <p>Last updated: June 2026</p>
                <h3>1. Cancellations</h3>
                <p>You may cancel your monthly or annual subscription at any time via the Stripe Billing Portal. Your service will remain active until the end of your current billing cycle.</p>
                <h3>2. Refunds</h3>
                <p>Because AgentWatch provisions high-availability infrastructure globally, we do not offer pro-rated refunds for mid-cycle cancellations. If you experience critical technical failures directly attributed to our proxy within your first 14 days, please contact mohil.sharma@agent-watch.dev for a manual refund review.</p>
            </div>
        </div>
    </div>

    <script>
        // === Particle Canvas Background ===
        const canvas = document.getElementById('bgCanvas');
        const ctx = canvas.getContext('2d');
        let particles = [];
        let mouse = { x: null, y: null };

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 1.5 + 0.5;
                this.speedX = (Math.random() - 0.5) * 0.3;
                this.speedY = (Math.random() - 0.5) * 0.3;
                this.opacity = Math.random() * 0.5 + 0.1;
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;
                if (this.x > canvas.width) this.x = 0;
                if (this.x < 0) this.x = canvas.width;
                if (this.y > canvas.height) this.y = 0;
                if (this.y < 0) this.y = canvas.height;
            }
            draw() {
                ctx.fillStyle = \`rgba(100, 140, 200, \${this.opacity})\`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        function initParticles() {
            particles = [];
            const count = Math.min(80, Math.floor((canvas.width * canvas.height) / 15000));
            for (let i = 0; i < count; i++) {
                particles.push(new Particle());
            }
        }
        initParticles();

        function connectParticles() {
            for (let a = 0; a < particles.length; a++) {
                for (let b = a + 1; b < particles.length; b++) {
                    const dx = particles[a].x - particles[b].x;
                    const dy = particles[a].y - particles[b].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 150) {
                        ctx.strokeStyle = \`rgba(100, 140, 200, \${0.06 * (1 - dist / 150)})\`;
                        ctx.lineWidth = 0.5;
                        ctx.beginPath();
                        ctx.moveTo(particles[a].x, particles[a].y);
                        ctx.lineTo(particles[b].x, particles[b].y);
                        ctx.stroke();
                    }
                }
            }
        }

        function animateParticles() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(p => { p.update(); p.draw(); });
            connectParticles();
            requestAnimationFrame(animateParticles);
        }
        animateParticles();

        // === Scroll Reveal ===
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

        document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

        // === Navbar scroll effect ===
        let lastScroll = 0;
        window.addEventListener('scroll', () => {
            const navbar = document.getElementById('navbar');
            const scrollY = window.scrollY;
            if (scrollY > 100) {
                navbar.classList.add('shadow-lg');
            } else {
                navbar.classList.remove('shadow-lg');
            }
            lastScroll = scrollY;
        });

        // === Modal ===
        function openModal(id) {
            document.getElementById(id).classList.add('active');
            document.body.style.overflow = 'hidden';
        }
        function closeModal(id) {
            document.getElementById(id).classList.remove('active');
            document.body.style.overflow = '';
        }
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.active').forEach(modal => {
                    closeModal(modal.id);
                });
            }
        });

        // === Smooth scroll for anchor links ===
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });

        // === Mouse parallax on hero ===
        document.addEventListener('mousemove', (e) => {
            const x = (e.clientX / window.innerWidth - 0.5) * 20;
            const y = (e.clientY / window.innerHeight - 0.5) * 20;
            document.querySelectorAll('.float').forEach(el => {
                el.style.transform = \`translateY(0px) translateX(\${x * 0.3}px)\`;
            });
        });
    </script>
</body>
</html>`;
