export const landingHtml = `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AgentWatch | Prevent runaway LLM agent loops</title>
    <meta name="description" content="AgentWatch stops runaway LLM agent loops from burning budget before it starts. Session tracking, budget enforcement, and anomaly detection.">
    <meta name="theme-color" content="#080A12">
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
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@300;400;500;600&display=swap" rel="stylesheet">
    <style>
        *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
        :root {
            --bg: #080A12; --surface: #0D1117; --surface-2: #111820;
            --border: rgba(255,255,255,0.06); --border-hover: rgba(255,255,255,0.12);
            --text: #E6EDF3; --text-dim: #7D8590; --text-muted: #484F58;
            --blue: #58A6FF; --purple: #BC8CFF; --green: #3FB950; --amber: #D29922;
            --red: #F85149; --cyan: #39D2C0;
        }
        html { scroll-behavior: smooth; }
        body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, sans-serif; overflow-x: hidden; -webkit-font-smoothing: antialiased; }

        @media (pointer: fine) {
            body { cursor: none; }
            .cursor-dot { position: fixed; width: 6px; height: 6px; background: var(--cyan); border-radius: 50%; pointer-events: none; z-index: 9999; transform: translate(-50%, -50%); transition: transform 0.1s ease, opacity 0.3s; mix-blend-mode: difference; }
            .cursor-ring { position: fixed; width: 36px; height: 36px; border: 1.5px solid rgba(57,210,192,0.4); border-radius: 50%; pointer-events: none; z-index: 9998; transform: translate(-50%, -50%); transition: width 0.2s, height 0.2s, border-color 0.2s; }
            .cursor-ping { position: fixed; width: 6px; height: 6px; border: 1.5px solid var(--cyan); border-radius: 50%; pointer-events: none; z-index: 9997; transform: translate(-50%, -50%); animation: cursorPing 0.6s ease-out forwards; opacity: 0; }
            @keyframes cursorPing { 0% { width: 6px; height: 6px; opacity: 0.8; } 100% { width: 50px; height: 50px; opacity: 0; } }
            body.cursor-hover .cursor-ring { width: 52px; height: 52px; border-color: var(--blue); }
        }
        @media (pointer: coarse) {
            .cursor-dot, .cursor-ring, .cursor-ping { display: none !important; }
            body { cursor: auto; }
        }

        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: var(--bg); }
        ::-webkit-scrollbar-thumb { background: #1C2128; border-radius: 2px; }

        #bgCanvas { position: fixed; inset: 0; z-index: 0; pointer-events: none; }

        .scanline { position: fixed; inset: 0; z-index: 1; pointer-events: none; background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.008) 2px, rgba(255,255,255,0.008) 4px); }

        .section-label { display: inline-flex; align-items: center; gap: 6px; font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; padding: 5px 12px; border-radius: 4px; background: rgba(255,255,255,0.03); border: 1px solid var(--border); }
        .section-label .dot { width: 6px; height: 6px; border-radius: 50%; animation: livePulse 2s ease-in-out infinite; }
        @keyframes livePulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }

        .terminal-block { background: #0A0E14; border: 1px solid var(--border); border-radius: 8px; font-family: 'JetBrains Mono', monospace; font-size: 12px; line-height: 1.8; overflow: hidden; }
        .terminal-header { display: flex; align-items: center; gap: 6px; padding: 10px 14px; border-bottom: 1px solid var(--border); background: rgba(255,255,255,0.02); }
        .terminal-dot { width: 8px; height: 8px; border-radius: 50%; }
        .terminal-body { padding: 16px; overflow-x: auto; }
        .terminal-body .kw { color: var(--purple); }
        .terminal-body .fn { color: var(--blue); }
        .terminal-body .str { color: var(--green); }
        .terminal-body .cmt { color: var(--text-muted); }
        .terminal-body .num { color: var(--amber); }
        .terminal-body .op { color: var(--text-dim); }

        .glitch { position: relative; }
        .glitch::before, .glitch::after { content: attr(data-text); position: absolute; inset: 0; clip-path: inset(0); }
        .glitch::before { animation: glitch1 3s infinite linear alternate-reverse; color: var(--cyan); opacity: 0.04; }
        .glitch::after { animation: glitch2 2s infinite linear alternate-reverse; color: var(--red); opacity: 0.03; }
        @keyframes glitch1 { 0% { clip-path: inset(40% 0 61% 0); transform: translate(-2px, 1px); } 20% { clip-path: inset(92% 0 1% 0); transform: translate(1px, -1px); } 40% { clip-path: inset(43% 0 1% 0); transform: translate(-1px, 2px); } 60% { clip-path: inset(25% 0 58% 0); transform: translate(2px, 1px); } 80% { clip-path: inset(54% 0 7% 0); transform: translate(-1px, -2px); } 100% { clip-path: inset(58% 0 43% 0); transform: translate(2px, -1px); } }
        @keyframes glitch2 { 0% { clip-path: inset(65% 0 13% 0); transform: translate(2px, -1px); } 20% { clip-path: inset(17% 0 63% 0); transform: translate(-1px, 2px); } 40% { clip-path: inset(79% 0 2% 0); transform: translate(1px, -1px); } 60% { clip-path: inset(33% 0 45% 0); transform: translate(-2px, 1px); } 80% { clip-path: inset(5% 0 82% 0); transform: translate(1px, 2px); } 100% { clip-path: inset(47% 0 31% 0); transform: translate(-1px, -1px); } }

        .ticker-feed { font-family: 'JetBrains Mono', monospace; font-size: 11px; line-height: 1.6; color: var(--text-dim); }
        .ticker-feed .ev-budget { color: var(--green); }
        .ticker-feed .ev-anomaly { color: var(--amber); }
        .ticker-feed .ev-session { color: var(--blue); }
        .ticker-feed .ev-block { color: var(--red); }
        .ticker-feed .ts { color: var(--text-muted); }

        .glass { background: rgba(13,17,23,0.65); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border: 1px solid var(--border); }

        .data-readout { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: var(--text-dim); letter-spacing: 0.02em; }
        .data-readout .val { color: var(--text); font-weight: 600; }

        .metric-bar { height: 3px; border-radius: 2px; background: rgba(255,255,255,0.05); overflow: hidden; }
        .metric-bar-fill { height: 100%; border-radius: 2px; transition: width 1.5s cubic-bezier(0.16,1,0.3,1); }

        .reveal { opacity: 0; transform: translateY(30px); transition: opacity 0.7s cubic-bezier(0.16,1,0.3,1), transform 0.7s cubic-bezier(0.16,1,0.3,1); }
        .reveal.visible { opacity: 1; transform: translateY(0); }
        .reveal-d1 { transition-delay: 0.08s; }
        .reveal-d2 { transition-delay: 0.16s; }
        .reveal-d3 { transition-delay: 0.24s; }

        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
            .reveal { opacity: 1; transform: none; }
        }

        .modal { opacity: 0; pointer-events: none; transition: opacity 0.25s; }
        .modal.active { opacity: 1; pointer-events: auto; }
        .modal-inner { transform: translateY(12px) scale(0.97); transition: transform 0.25s cubic-bezier(0.16,1,0.3,1); }
        .modal.active .modal-inner { transform: translateY(0) scale(1); }

        @keyframes tickerScroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .ticker-scroll { animation: tickerScroll 40s linear infinite; }
        .ticker-scroll:hover { animation-play-state: paused; }

        @keyframes typeIn { from { width: 0; } to { width: 100%; } }
        @keyframes blink { 0%,50% { opacity: 1; } 51%,100% { opacity: 0; } }
        .typing-cursor::after { content: '█'; animation: blink 1s step-end infinite; color: var(--green); font-weight: 400; }

        .edge-node { position: absolute; width: 8px; height: 8px; border-radius: 50%; background: var(--cyan); opacity: 0.15; animation: nodePulse 4s ease-in-out infinite; }
        @keyframes nodePulse { 0%,100% { opacity: 0.1; transform: scale(1); } 50% { opacity: 0.3; transform: scale(1.4); } }

        .hover-lift { transition: transform 0.3s cubic-bezier(0.16,1,0.3,1), box-shadow 0.3s; }
        @media (hover: hover) { .hover-lift:hover { transform: translateY(-3px); box-shadow: 0 12px 40px -8px rgba(0,0,0,0.5); } }

        .pricing-highlight { position: relative; }
        .pricing-highlight::before { content: ''; position: absolute; inset: -1px; border-radius: inherit; padding: 1px; background: linear-gradient(135deg, var(--blue), var(--purple)); -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0); -webkit-mask-composite: xor; mask-composite: exclude; pointer-events: none; }
    </style>
</head>
<body class="min-h-screen flex flex-col">

    <canvas id="bgCanvas"></canvas>
    <div class="scanline"></div>

    <div class="cursor-dot" id="cursorDot"></div>
    <div class="cursor-ring" id="cursorRing"></div>

    <!-- ─── NAV ─── -->
    <nav class="fixed top-0 left-0 right-0 z-50" style="backdrop-filter:blur(20px) saturate(1.6);-webkit-backdrop-filter:blur(20px) saturate(1.6);background:rgba(8,10,18,0.82);border-bottom:1px solid var(--border);">
        <div class="max-w-6xl mx-auto px-5 md:px-6 h-14 flex items-center justify-between">
            <a href="/" class="flex items-center gap-2.5 group">
                <div class="w-7 h-7 rounded-md flex items-center justify-center" style="background:linear-gradient(135deg,var(--blue),var(--purple));">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                </div>
                <span class="text-sm font-bold tracking-tight">AgentWatch</span>
            </a>
            <div class="hidden md:flex items-center gap-7">
                <a href="#features" class="text-[13px] text-[var(--text-dim)] hover:text-white transition-colors">Features</a>
                <a href="#how-it-works" class="text-[13px] text-[var(--text-dim)] hover:text-white transition-colors">How it Works</a>
                <a href="#pricing" class="text-[13px] text-[var(--text-dim)] hover:text-white transition-colors">Pricing</a>
            </div>
            <a href="#pricing" class="px-4 py-1.5 rounded-md text-[13px] font-semibold transition-all" style="background:var(--blue);color:#000;" data-cursor-hover>Get Started</a>
        </div>
    </nav>

    <main class="flex-grow relative z-10">

        <!-- ═══ HERO ═══ -->
        <section class="relative min-h-screen flex items-center pt-16 pb-20 px-5 md:px-6">
            <div class="max-w-6xl mx-auto w-full grid lg:grid-cols-[1fr,420px] gap-10 lg:gap-16 items-center">
                <!-- Left: copy -->
                <div>
                    <div class="reveal section-label mb-6" style="color:var(--green);">
                        <span class="dot" style="background:var(--green);"></span>
                        Edge Network Live
                    </div>
                    <h1 class="reveal reveal-d1 text-[2rem] sm:text-[2.6rem] md:text-[3.2rem] lg:text-[3.8rem] font-black leading-[1.08] tracking-tight mb-5">
                        Stop runaway LLM agents from <span class="glitch" data-text="burning your budget." style="color:var(--blue);">burning your budget.</span>
                    </h1>
                    <p class="reveal reveal-d2 text-[15px] md:text-base text-[var(--text-dim)] leading-relaxed max-w-lg mb-8">
                        Agent loops fail exponentially, not linearly. AgentWatch enforces strict server-side session budgets <strong class="text-[var(--text)]">before</strong> the API calls are ever made.
                    </p>
                    <div class="reveal reveal-d3 flex flex-col sm:flex-row gap-3">
                        <a href="#pricing" class="px-6 py-3 rounded-md text-sm font-bold text-center transition-all" style="background:var(--blue);color:#000;" data-cursor-hover>
                            Start 48-Hour Audit →
                        </a>
                        <a href="#how-it-works" class="px-6 py-3 rounded-md text-sm font-semibold text-center glass text-[var(--text-dim)] hover:text-white transition-colors" data-cursor-hover>
                            See How It Works
                        </a>
                    </div>
                </div>

                <!-- Right: code + live feed -->
                <div class="reveal reveal-d2 space-y-3">
                    <!-- Code block -->
                    <div class="terminal-block">
                        <div class="terminal-header">
                            <div class="terminal-dot" style="background:#FF5F57;"></div>
                            <div class="terminal-dot" style="background:#FEBC2E;"></div>
                            <div class="terminal-dot" style="background:#28C840;"></div>
                            <span class="ml-2 text-[11px] text-[var(--text-muted)]">agent.py</span>
                        </div>
                        <div class="terminal-body">
<pre style="margin:0;white-space:pre;"><span class="kw">from</span> agentwatch <span class="kw">import</span> <span class="fn">WatchedOpenAI</span>

client = <span class="fn">WatchedOpenAI</span>(
    <span class="op">agentwatch_api_key</span>=<span class="str">"aw_live_..."</span>,
    <span class="op">agentwatch_session_budget_usd</span>=<span class="num">2.00</span>,
    <span class="op">agentwatch_enforcement_mode</span>=<span class="str">True</span>
)

<span class="cmt"># Budget enforced at the edge</span>
response = client.chat.completions.<span class="fn">create</span>(
    model=<span class="str">"gpt-4o"</span>,
    messages=[{<span class="str">"role"</span>: <span class="str">"user"</span>, <span class="str">"content"</span>: <span class="str">"..."</span>}]
)</pre>
                        </div>
                    </div>
                    <!-- Live event feed -->
                    <div class="terminal-block" style="max-height:160px;overflow:hidden;">
                        <div class="terminal-header">
                            <span class="dot" style="width:6px;height:6px;border-radius:50%;background:var(--green);animation:livePulse 2s ease-in-out infinite;"></span>
                            <span class="text-[11px] text-[var(--text-muted)]">live session feed</span>
                        </div>
                        <div class="terminal-body ticker-feed" id="heroFeed" style="padding:10px 14px;max-height:120px;overflow:hidden;">
                            <div><span class="ts">14:32:01</span> <span class="ev-budget">✓ budget check passed</span> <span style="color:var(--text-muted);">— $1.42 / $2.00</span></div>
                            <div><span class="ts">14:32:00</span> <span class="ev-session">→ routed to openai/gpt-4o</span></div>
                            <div><span class="ts">14:31:58</span> <span class="ev-session">↻ session ses_8f2k9x3m</span> iter <span style="color:var(--text);">147</span></div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- Scroll indicator -->
            <div class="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-[var(--text-muted)]">
                <span class="text-[10px] font-medium tracking-widest uppercase">Scroll</span>
                <div class="w-4 h-7 rounded-full border border-[var(--text-muted)] flex items-start justify-center pt-1.5">
                    <div class="w-[3px] h-[6px] rounded-full bg-[var(--text-dim)]" style="animation:livePulse 1.5s ease-in-out infinite;"></div>
                </div>
            </div>
        </section>

        <!-- ═══ LIVE TICKER BAR ═══ -->
        <section class="relative z-10 py-6 border-y border-[var(--border)] overflow-hidden" style="background:rgba(255,255,255,0.01);">
            <div class="flex ticker-scroll whitespace-nowrap">
                <div class="flex items-center gap-10 px-6">
                    <span class="data-readout"><span class="val" style="color:var(--cyan);">Sub-1ms</span> edge latency</span>
                    <span style="color:var(--text-muted);">│</span>
                    <span class="data-readout"><span class="val" style="color:var(--green);">$0</span> runaway spend</span>
                    <span style="color:var(--text-muted);">│</span>
                    <span class="data-readout"><span class="val" style="color:var(--blue);">5</span> providers</span>
                    <span style="color:var(--text-muted);">│</span>
                    <span class="data-readout"><span class="val" style="color:var(--amber);">24/7</span> monitoring</span>
                    <span style="color:var(--text-muted);">│</span>
                    <span class="data-readout"><span class="val" style="color:var(--purple);">SOC 2</span> CC6.1</span>
                    <span style="color:var(--text-muted);">│</span>
                    <span class="data-readout"><span class="val" style="color:var(--green);">fail-open</span> architecture</span>
                    <span style="color:var(--text-muted);">│</span>
                </div>
                <div class="flex items-center gap-10 px-6" aria-hidden="true">
                    <span class="data-readout"><span class="val" style="color:var(--cyan);">Sub-1ms</span> edge latency</span>
                    <span style="color:var(--text-muted);">│</span>
                    <span class="data-readout"><span class="val" style="color:var(--green);">$0</span> runaway spend</span>
                    <span style="color:var(--text-muted);">│</span>
                    <span class="data-readout"><span class="val" style="color:var(--blue);">5</span> providers</span>
                    <span style="color:var(--text-muted);">│</span>
                    <span class="data-readout"><span class="val" style="color:var(--amber);">24/7</span> monitoring</span>
                    <span style="color:var(--text-muted);">│</span>
                    <span class="data-readout"><span class="val" style="color:var(--purple);">SOC 2</span> CC6.1</span>
                    <span style="color:var(--text-muted);">│</span>
                    <span class="data-readout"><span class="val" style="color:var(--green);">fail-open</span> architecture</span>
                    <span style="color:var(--text-muted);">│</span>
                </div>
            </div>
        </section>

        <!-- ═══ FEATURES ═══ -->
        <section id="features" class="relative z-10 py-20 md:py-28 px-5 md:px-6">
            <div class="max-w-6xl mx-auto">
                <div class="flex items-center gap-3 mb-3">
                    <div class="section-label" style="color:var(--blue);"><span class="dot" style="background:var(--blue);"></span> Core Capabilities</div>
                </div>
                <h2 class="reveal text-[1.8rem] sm:text-[2.2rem] md:text-[2.6rem] font-black tracking-tight mb-3">Built for the edge.</h2>
                <p class="reveal reveal-d1 text-[15px] text-[var(--text-dim)] max-w-lg mb-12 md:mb-16">Everything you need to prevent runaway agents, enforce budgets, and stay compliant — all at the edge.</p>

                <!-- Asymmetric layout: 2col left + 1col right -->
                <div class="grid md:grid-cols-[1fr,1fr] gap-4 md:gap-5">
                    <!-- Left column: 2 stacked cards -->
                    <div class="space-y-4 md:space-y-5">
                        <div class="reveal glass rounded-lg p-6 md:p-7 hover-lift" data-cursor-hover>
                            <div class="flex items-start gap-4">
                                <div class="w-9 h-9 rounded-md flex items-center justify-center shrink-0" style="background:rgba(88,166,255,0.1);border:1px solid rgba(88,166,255,0.2);">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                                </div>
                                <div>
                                    <h3 class="text-base font-bold mb-1.5">Session Tracking</h3>
                                    <p class="text-[13px] text-[var(--text-dim)] leading-relaxed">Global state tracked across your entire agent network via sub-1ms Cloudflare KV edge storage. Never lose context.</p>
                                </div>
                            </div>
                        </div>
                        <div class="reveal reveal-d1 glass rounded-lg p-6 md:p-7 hover-lift" data-cursor-hover>
                            <div class="flex items-start gap-4">
                                <div class="w-9 h-9 rounded-md flex items-center justify-center shrink-0" style="background:rgba(188,140,255,0.1);border:1px solid rgba(188,140,255,0.2);">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                                </div>
                                <div>
                                    <h3 class="text-base font-bold mb-1.5">Budget Enforcement</h3>
                                    <p class="text-[13px] text-[var(--text-dim)] leading-relaxed">Synchronous pre-call budget ceiling check. Drops the request instantly if the session exceeds limits. Zero latency added.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <!-- Right column: dashboard mockup -->
                    <div class="reveal reveal-d2 glass rounded-lg p-5 md:p-6 hover-lift relative overflow-hidden" data-cursor-hover>
                        <div class="absolute top-0 right-0 w-40 h-40 rounded-full blur-[80px]" style="background:rgba(88,166,255,0.06);"></div>
                        <div class="relative z-10">
                            <div class="flex items-center justify-between mb-4">
                                <div class="data-readout"><span class="val">ses_8f2k9x3m</span></div>
                                <div class="flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-semibold" style="background:rgba(63,185,80,0.1);border:1px solid rgba(63,185,80,0.2);color:var(--green);">
                                    <span class="w-1.5 h-1.5 rounded-full" style="background:var(--green);animation:livePulse 2s ease-in-out infinite;"></span>
                                    PROTECTED
                                </div>
                            </div>
                            <div class="mb-4">
                                <div class="flex justify-between text-[11px] text-[var(--text-muted)] mb-1.5">
                                    <span>Budget</span><span class="text-[var(--text-dim)]">$1.42 / $2.00</span>
                                </div>
                                <div class="metric-bar">
                                    <div class="metric-bar-fill" style="width:71%;background:linear-gradient(90deg,var(--blue),var(--purple));"></div>
                                </div>
                            </div>
                            <div class="grid grid-cols-3 gap-2 mb-4">
                                <div class="rounded p-2 text-center" style="background:rgba(255,255,255,0.03);">
                                    <div class="text-sm font-bold" style="color:var(--blue);">147</div>
                                    <div class="text-[9px] text-[var(--text-muted)] uppercase tracking-wider">Iters</div>
                                </div>
                                <div class="rounded p-2 text-center" style="background:rgba(255,255,255,0.03);">
                                    <div class="text-sm font-bold" style="color:var(--purple);">284K</div>
                                    <div class="text-[9px] text-[var(--text-muted)] uppercase tracking-wider">Tokens</div>
                                </div>
                                <div class="rounded p-2 text-center" style="background:rgba(255,255,255,0.03);">
                                    <div class="text-sm font-bold" style="color:var(--green);">0</div>
                                    <div class="text-[9px] text-[var(--text-muted)] uppercase tracking-wider">Alerts</div>
                                </div>
                            </div>
                            <div class="space-y-1.5 text-[11px] font-mono" style="color:var(--text-muted);">
                                <div class="flex gap-2"><span>14:32:01</span><span style="color:var(--green);">✓</span><span>budget check passed</span></div>
                                <div class="flex gap-2"><span>14:32:00</span><span style="color:var(--blue);">→</span><span>routed openai/gpt-4o</span></div>
                                <div class="flex gap-2"><span>14:31:58</span><span style="color:var(--purple);">↻</span><span>session created</span></div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Bottom row: 2 cards -->
                <div class="grid md:grid-cols-2 gap-4 md:gap-5 mt-4 md:mt-5">
                    <div class="reveal glass rounded-lg p-6 md:p-7 flex items-start gap-4 hover-lift" data-cursor-hover>
                        <div class="w-9 h-9 rounded-md flex items-center justify-center shrink-0" style="background:rgba(63,185,80,0.1);border:1px solid rgba(63,185,80,0.2);">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                        </div>
                        <div>
                            <h3 class="text-base font-bold mb-1.5">Fail-Open Resilience</h3>
                            <p class="text-[13px] text-[var(--text-dim)] leading-relaxed">If AgentWatch infrastructure goes down, budget checks silently fail open. Our uptime never causes your outage.</p>
                        </div>
                    </div>
                    <div class="reveal reveal-d1 glass rounded-lg p-6 md:p-7 flex items-start gap-4 hover-lift" data-cursor-hover>
                        <div class="w-9 h-9 rounded-md flex items-center justify-center shrink-0" style="background:rgba(210,153,34,0.1);border:1px solid rgba(210,153,34,0.2);">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--amber)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                        </div>
                        <div>
                            <h3 class="text-base font-bold mb-1.5">SOC 2 Compliance</h3>
                            <p class="text-[13px] text-[var(--text-dim)] leading-relaxed">Automated weekly CC6.1 compliance and vulnerability exports. Pre-formatted audit packages, control-mapped for your auditor.</p>
                        </div>
                    </div>
                </div>

                <!-- Anomaly detection card — full width, different layout -->
                <div class="reveal mt-4 md:mt-5 glass rounded-lg p-6 md:p-7 hover-lift" data-cursor-hover>
                    <div class="flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
                        <div class="w-9 h-9 rounded-md flex items-center justify-center shrink-0" style="background:rgba(248,81,73,0.1);border:1px solid rgba(248,81,73,0.2);">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--red)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
                        </div>
                        <div class="flex-grow">
                            <h3 class="text-base font-bold mb-1.5">Anomaly Detection</h3>
                            <p class="text-[13px] text-[var(--text-dim)] leading-relaxed">Identifies the 1.4× consecutive context-growth signature of a stuck loop at iteration 10, not 100. Alert before it burns.</p>
                        </div>
                        <div class="flex items-center gap-3 shrink-0">
                            <div class="data-readout"><span class="val" style="color:var(--red);">1.4×</span> threshold</div>
                            <div class="data-readout"><span class="val" style="color:var(--amber);">3</span> consecutive</div>
                            <div class="data-readout"><span class="val" style="color:var(--green);">5</span> window</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- ═══ HOW IT WORKS ═══ -->
        <section id="how-it-works" class="relative z-10 py-20 md:py-28 px-5 md:px-6" style="background:rgba(255,255,255,0.015);">
            <div class="max-w-6xl mx-auto">
                <div class="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
                    <!-- Left: steps -->
                    <div>
                        <div class="section-label mb-3" style="color:var(--purple);"><span class="dot" style="background:var(--purple);"></span> How it Works</div>
                        <h2 class="reveal text-[1.8rem] sm:text-[2.2rem] md:text-[2.6rem] font-black tracking-tight mb-10">Three steps to <span style="color:var(--blue);">zero runaway spend.</span></h2>
                        <div class="space-y-3">
                            <div class="reveal glass rounded-lg p-5 flex gap-4 items-start hover-lift" data-cursor-hover>
                                <div class="w-8 h-8 rounded flex items-center justify-center shrink-0 text-xs font-bold" style="background:var(--blue);color:#000;">01</div>
                                <div>
                                    <h4 class="font-bold text-sm mb-1">Install the SDK</h4>
                                    <p class="text-[13px] text-[var(--text-dim)] leading-relaxed">Two lines of code. Drop-in replacement for standard OpenAI/Anthropic clients. Works with your existing codebase.</p>
                                </div>
                            </div>
                            <div class="reveal reveal-d1 glass rounded-lg p-5 flex gap-4 items-start hover-lift" data-cursor-hover>
                                <div class="w-8 h-8 rounded flex items-center justify-center shrink-0 text-xs font-bold" style="background:var(--purple);color:#000;">02</div>
                                <div>
                                    <h4 class="font-bold text-sm mb-1">Route Traffic</h4>
                                    <p class="text-[13px] text-[var(--text-dim)] leading-relaxed">Traffic flows through our ultra-low latency Cloudflare proxy for real-time validation and budget enforcement.</p>
                                </div>
                            </div>
                            <div class="reveal reveal-d2 glass rounded-lg p-5 flex gap-4 items-start hover-lift" data-cursor-hover>
                                <div class="w-8 h-8 rounded flex items-center justify-center shrink-0 text-xs font-bold" style="background:var(--cyan);color:#000;">03</div>
                                <div>
                                    <h4 class="font-bold text-sm mb-1">Receive Reports</h4>
                                    <p class="text-[13px] text-[var(--text-dim)] leading-relaxed">Automated weekly SOC 2 CC6.1 compliance and vulnerability exports delivered directly to your inbox.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <!-- Right: architecture diagram -->
                    <div class="reveal reveal-d1">
                        <div class="glass rounded-lg p-5 md:p-6 relative overflow-hidden">
                            <div class="absolute top-0 right-0 w-32 h-32 rounded-full blur-[60px]" style="background:rgba(57,210,192,0.06);"></div>
                            <div class="relative z-10">
                                <div class="text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider mb-4">Architecture Flow</div>
                                <!-- Flow diagram -->
                                <div class="space-y-3">
                                    <div class="flex items-center gap-3">
                                        <div class="w-20 text-right text-[11px] font-mono text-[var(--text-muted)]">SDK</div>
                                        <div class="flex-grow h-px" style="background:linear-gradient(90deg,var(--blue),transparent);"></div>
                                        <div class="px-2 py-1 rounded text-[10px] font-mono font-bold" style="background:rgba(88,166,255,0.1);border:1px solid rgba(88,166,255,0.2);color:var(--blue);">budget check</div>
                                        <div class="flex-grow h-px" style="background:linear-gradient(90deg,transparent,var(--purple));"></div>
                                        <div class="w-20 text-[11px] font-mono text-[var(--text-muted)]">Edge Worker</div>
                                    </div>
                                    <div class="flex items-center gap-3">
                                        <div class="w-20 text-right text-[11px] font-mono text-[var(--text-muted)]"></div>
                                        <div class="flex-grow h-px" style="background:linear-gradient(90deg,var(--cyan),transparent);"></div>
                                        <div class="px-2 py-1 rounded text-[10px] font-mono font-bold" style="background:rgba(57,210,192,0.1);border:1px solid rgba(57,210,192,0.2);color:var(--cyan);">KV state</div>
                                        <div class="flex-grow h-px" style="background:linear-gradient(90deg,transparent,var(--green));"></div>
                                        <div class="w-20 text-[11px] font-mono text-[var(--text-muted)]">Cloudflare KV</div>
                                    </div>
                                    <div class="flex items-center gap-3">
                                        <div class="w-20 text-right text-[11px] font-mono text-[var(--text-muted)]"></div>
                                        <div class="flex-grow h-px" style="background:linear-gradient(90deg,var(--amber),transparent);"></div>
                                        <div class="px-2 py-1 rounded text-[10px] font-mono font-bold" style="background:rgba(210,153,34,0.1);border:1px solid rgba(210,153,34,0.2);color:var(--amber);">telemetry</div>
                                        <div class="flex-grow h-px" style="background:linear-gradient(90deg,transparent,var(--purple));"></div>
                                        <div class="w-20 text-[11px] font-mono text-[var(--text-muted)]">Supabase</div>
                                    </div>
                                </div>
                                <div class="mt-5 pt-4 border-t border-[var(--border)]">
                                    <div class="grid grid-cols-3 gap-3">
                                        <div class="text-center">
                                            <div class="text-lg font-bold" style="color:var(--cyan);">< 1ms</div>
                                            <div class="text-[10px] text-[var(--text-muted)] uppercase">Latency</div>
                                        </div>
                                        <div class="text-center">
                                            <div class="text-lg font-bold" style="color:var(--green);">Fail-Open</div>
                                            <div class="text-[10px] text-[var(--text-muted)] uppercase">Resilience</div>
                                        </div>
                                        <div class="text-center">
                                            <div class="text-lg font-bold" style="color:var(--amber);">90 Days</div>
                                            <div class="text-[10px] text-[var(--text-muted)] uppercase">Retention</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- ═══ PROVIDERS ═══ -->
        <section class="relative z-10 py-12 md:py-16 px-5 md:px-6 border-y border-[var(--border)]">
            <div class="max-w-6xl mx-auto text-center">
                <p class="reveal text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-widest mb-6">Supported Providers</p>
                <div class="reveal reveal-d1 flex flex-wrap justify-center items-center gap-6 md:gap-10">
                    <span class="text-sm font-bold text-[var(--text-dim)] hover:text-white transition-colors">OpenAI</span>
                    <span class="text-sm font-bold text-[var(--text-dim)] hover:text-white transition-colors">Anthropic</span>
                    <span class="text-sm font-bold text-[var(--text-dim)] hover:text-white transition-colors">Groq</span>
                    <span class="text-sm font-bold text-[var(--text-dim)] hover:text-white transition-colors">xAI</span>
                    <span class="text-sm font-bold text-[var(--text-dim)] hover:text-white transition-colors">Gemini</span>
                </div>
            </div>
        </section>

        <!-- ═══ PRICING ═══ -->
        <section id="pricing" class="relative z-10 py-20 md:py-28 px-5 md:px-6">
            <div class="max-w-5xl mx-auto">
                <div class="flex items-center gap-3 mb-3">
                    <div class="section-label" style="color:var(--amber);"><span class="dot" style="background:var(--amber);"></span> Pricing</div>
                </div>
                <h2 class="reveal text-[1.8rem] sm:text-[2.2rem] md:text-[2.6rem] font-black tracking-tight mb-2">Transparent Pricing</h2>
                <p class="reveal reveal-d1 text-[15px] text-[var(--text-dim)] mb-12">No hidden overages. Lock in founding member rates for life.</p>

                <div class="grid md:grid-cols-3 gap-4 md:gap-5">
                    <!-- Starter -->
                    <div class="reveal glass rounded-lg p-6 flex flex-col hover-lift" data-cursor-hover>
                        <div class="mb-4">
                            <h3 class="text-sm font-bold mb-0.5">Starter</h3>
                            <p class="text-[12px] text-[var(--text-muted)]">Single-project deployments</p>
                        </div>
                        <div class="mb-4"><span class="text-[2rem] font-black">$299</span><span class="text-[var(--text-muted)] text-sm">/mo</span></div>
                        <div class="h-px bg-[var(--border)] mb-4"></div>
                        <ul class="space-y-2.5 mb-6 flex-grow text-[13px]">
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> 1 Active Project</li>
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> Unlimited Sessions</li>
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> Weekly Reports</li>
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> Anomaly Alerts</li>
                        </ul>
                        <a href="mailto:mohil.sharma@agent-watch.dev?subject=AgentWatch%20Starter%20Plan" class="w-full py-2.5 rounded-md text-sm font-semibold text-center transition-all" style="background:rgba(255,255,255,0.05);border:1px solid var(--border);" data-cursor-hover>Select Starter</a>
                    </div>

                    <!-- Growth (featured) -->
                    <div class="reveal reveal-d1 glass rounded-lg p-6 flex flex-col relative pricing-highlight transform md:-translate-y-2" style="border-color:rgba(88,166,255,0.3);" data-cursor-hover>
                        <div class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-3 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest" style="background:var(--blue);color:#000;">Most Popular</div>
                        <div class="mb-4 mt-1">
                            <h3 class="text-sm font-bold mb-0.5">Growth</h3>
                            <p class="text-[12px] text-[var(--text-muted)]">Multi-agent swarms</p>
                        </div>
                        <div class="mb-4"><span class="text-[2rem] font-black">$699</span><span class="text-[var(--text-muted)] text-sm">/mo</span></div>
                        <div class="h-px bg-[var(--border)] mb-4"></div>
                        <ul class="space-y-2.5 mb-6 flex-grow text-[13px]">
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> 5 Active Projects</li>
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> Unlimited Sessions</li>
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> Advanced Anomaly Rules</li>
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> Slack Webhook Alerts</li>
                        </ul>
                        <a href="mailto:mohil.sharma@agent-watch.dev?subject=AgentWatch%20Growth%20Plan" class="w-full py-2.5 rounded-md text-sm font-bold text-center transition-all" style="background:var(--blue);color:#000;" data-cursor-hover>Select Growth</a>
                    </div>

                    <!-- Scale -->
                    <div class="reveal reveal-d2 glass rounded-lg p-6 flex flex-col hover-lift" data-cursor-hover>
                        <div class="mb-4">
                            <h3 class="text-sm font-bold mb-0.5">Scale</h3>
                            <p class="text-[12px] text-[var(--text-muted)]">Enterprise compliance</p>
                        </div>
                        <div class="mb-4"><span class="text-[2rem] font-black">$1,499</span><span class="text-[var(--text-muted)] text-sm">/mo</span></div>
                        <div class="h-px bg-[var(--border)] mb-4"></div>
                        <ul class="space-y-2.5 mb-6 flex-grow text-[13px]">
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> Unlimited Projects</li>
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> Priority Support</li>
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> SOC 2 CC6.1 Audit Exports</li>
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> Custom Anomaly Models</li>
                        </ul>
                        <a href="mailto:mohil.sharma@agent-watch.dev?subject=AgentWatch%20Scale%20Plan" class="w-full py-2.5 rounded-md text-sm font-semibold text-center transition-all" style="background:rgba(255,255,255,0.05);border:1px solid var(--border);" data-cursor-hover>Select Scale</a>
                    </div>
                </div>
            </div>
        </section>

        <!-- ═══ CTA ═══ -->
        <section class="relative z-10 py-20 md:py-28 px-5 md:px-6">
            <div class="max-w-3xl mx-auto text-center">
                <div class="reveal glass rounded-lg p-8 md:p-12 relative overflow-hidden">
                    <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[200px] rounded-full blur-[100px]" style="background:rgba(88,166,255,0.06);"></div>
                    <div class="relative z-10">
                        <h2 class="text-[1.6rem] sm:text-[2rem] md:text-[2.4rem] font-black tracking-tight mb-4">Ready to stop <span style="color:var(--blue);">runaway agents?</span></h2>
                        <p class="text-[15px] text-[var(--text-dim)] mb-8 max-w-md mx-auto">Start your 48-hour free audit. No credit card required. See exactly how many tokens your agents are burning.</p>
                        <div class="flex flex-col sm:flex-row items-center justify-center gap-3">
                            <a href="#pricing" class="w-full sm:w-auto px-7 py-3 rounded-md text-sm font-bold text-center transition-all" style="background:var(--blue);color:#000;" data-cursor-hover>Start Free Audit →</a>
                            <a href="mailto:mohil.sharma@agent-watch.dev" class="w-full sm:w-auto px-7 py-3 rounded-md text-sm font-semibold text-center glass text-[var(--text-dim)] hover:text-white transition-colors" data-cursor-hover>Talk to Sales</a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </main>

    <!-- ═══ FOOTER ═══ -->
    <footer class="relative z-10 border-t border-[var(--border)] py-10 md:py-12" style="background:rgba(8,10,18,0.9);">
        <div class="max-w-6xl mx-auto px-5 md:px-6">
            <div class="grid sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-10 mb-8">
                <div class="sm:col-span-2 md:col-span-2">
                    <div class="flex items-center gap-2 mb-3">
                        <div class="w-6 h-6 rounded flex items-center justify-center" style="background:linear-gradient(135deg,var(--blue),var(--purple));">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                        </div>
                        <span class="text-sm font-bold">AgentWatch</span>
                    </div>
                    <p class="text-[13px] text-[var(--text-muted)] max-w-xs leading-relaxed">Proactive LLM governance. Prevent runaway agents, enforce budgets, and stay compliant — all at the edge.</p>
                </div>
                <div>
                    <h4 class="text-[11px] font-mono font-semibold text-[var(--text-dim)] uppercase tracking-wider mb-3">Product</h4>
                    <ul class="space-y-2 text-[13px] text-[var(--text-muted)]">
                        <li><a href="#features" class="hover:text-white transition-colors">Features</a></li>
                        <li><a href="#pricing" class="hover:text-white transition-colors">Pricing</a></li>
                        <li><a href="#how-it-works" class="hover:text-white transition-colors">How it Works</a></li>
                        <li><a href="mailto:mohil.sharma@agent-watch.dev" class="hover:text-white transition-colors">Contact</a></li>
                    </ul>
                </div>
                <div>
                    <h4 class="text-[11px] font-mono font-semibold text-[var(--text-dim)] uppercase tracking-wider mb-3">Legal</h4>
                    <ul class="space-y-2 text-[13px] text-[var(--text-muted)]">
                        <li><button onclick="openModal('privacyModal')" class="hover:text-white transition-colors text-left">Privacy Policy</button></li>
                        <li><button onclick="openModal('termsModal')" class="hover:text-white transition-colors text-left">Terms & Conditions</button></li>
                        <li><button onclick="openModal('refundModal')" class="hover:text-white transition-colors text-left">Refund Policy</button></li>
                    </ul>
                </div>
            </div>
            <div class="h-px bg-[var(--border)] mb-5"></div>
            <div class="flex flex-col sm:flex-row justify-between items-center gap-3">
                <p class="text-[11px] text-[var(--text-muted)]">&copy; 2026 Mohil Sharma. All rights reserved.</p>
                <p class="text-[11px] text-[var(--text-muted)]">Contact: <a href="mailto:mohil.sharma@agent-watch.dev" class="hover:text-white transition-colors">mohil.sharma@agent-watch.dev</a></p>
            </div>
        </div>
    </footer>

    <!-- ═══ MODALS ═══ -->
    <div id="privacyModal" class="modal fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
        <div class="absolute inset-0 bg-black/70 backdrop-blur-sm" onclick="closeModal('privacyModal')"></div>
        <div class="modal-inner relative bg-[var(--surface)] border border-[var(--border)] rounded-lg w-full max-w-xl max-h-[85vh] sm:max-h-[80vh] flex flex-col shadow-2xl">
            <div class="p-4 sm:p-5 border-b border-[var(--border)] flex justify-between items-center">
                <h2 class="text-lg font-bold">Privacy Policy</h2>
                <button onclick="closeModal('privacyModal')" class="text-[var(--text-muted)] hover:text-white p-1.5 rounded transition-colors" data-cursor-hover><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 18L18 6M6 6l12 12"/></svg></button>
            </div>
            <div class="p-4 sm:p-5 overflow-y-auto text-[13px] text-[var(--text-dim)] leading-relaxed space-y-3">
                <p class="text-[var(--text-muted)] text-[11px]">Last updated: June 2026</p>
                <h3 class="text-sm font-bold text-[var(--text)]">1. Information Collection</h3>
                <p>We collect telemetry data, token usage metrics, and PII risk classifications from your LLM requests via our proxy. We DO NOT persistently store the prompt content itself.</p>
                <h3 class="text-sm font-bold text-[var(--text)]">2. Information Usage</h3>
                <p>Data is used exclusively to enforce budgets, detect anomalies, and generate your weekly compliance reports.</p>
                <h3 class="text-sm font-bold text-[var(--text)]">3. Data Protection</h3>
                <p>All data is encrypted at rest and in transit via Cloudflare's edge infrastructure.</p>
            </div>
        </div>
    </div>

    <div id="termsModal" class="modal fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
        <div class="absolute inset-0 bg-black/70 backdrop-blur-sm" onclick="closeModal('termsModal')"></div>
        <div class="modal-inner relative bg-[var(--surface)] border border-[var(--border)] rounded-lg w-full max-w-xl max-h-[85vh] sm:max-h-[80vh] flex flex-col shadow-2xl">
            <div class="p-4 sm:p-5 border-b border-[var(--border)] flex justify-between items-center">
                <h2 class="text-lg font-bold">Terms & Conditions</h2>
                <button onclick="closeModal('termsModal')" class="text-[var(--text-muted)] hover:text-white p-1.5 rounded transition-colors" data-cursor-hover><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 18L18 6M6 6l12 12"/></svg></button>
            </div>
            <div class="p-4 sm:p-5 overflow-y-auto text-[13px] text-[var(--text-dim)] leading-relaxed space-y-3">
                <p class="text-[var(--text-muted)] text-[11px]">Last updated: June 2026</p>
                <h3 class="text-sm font-bold text-[var(--text)]">1. Acceptance of Terms</h3>
                <p>By accessing AgentWatch, you agree to these Terms and Conditions. AgentWatch provides B2B LLM observability services.</p>
                <h3 class="text-sm font-bold text-[var(--text)]">2. Service Availability</h3>
                <p>AgentWatch operates on a fail-open architecture to prioritize your production uptime. We do not provide a 99.9% uptime SLA at current pricing tiers.</p>
                <h3 class="text-sm font-bold text-[var(--text)]">3. Limitation of Liability</h3>
                <p>AgentWatch shall not be held liable for upstream LLM provider outages, rate limits, or indirect damages caused by third-party APIs.</p>
            </div>
        </div>
    </div>

    <div id="refundModal" class="modal fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
        <div class="absolute inset-0 bg-black/70 backdrop-blur-sm" onclick="closeModal('refundModal')"></div>
        <div class="modal-inner relative bg-[var(--surface)] border border-[var(--border)] rounded-lg w-full max-w-xl max-h-[85vh] sm:max-h-[80vh] flex flex-col shadow-2xl">
            <div class="p-4 sm:p-5 border-b border-[var(--border)] flex justify-between items-center">
                <h2 class="text-lg font-bold">Refund & Cancellation</h2>
                <button onclick="closeModal('refundModal')" class="text-[var(--text-muted)] hover:text-white p-1.5 rounded transition-colors" data-cursor-hover><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 18L18 6M6 6l12 12"/></svg></button>
            </div>
            <div class="p-4 sm:p-5 overflow-y-auto text-[13px] text-[var(--text-dim)] leading-relaxed space-y-3">
                <p class="text-[var(--text-muted)] text-[11px]">Last updated: June 2026</p>
                <h3 class="text-sm font-bold text-[var(--text)]">1. Cancellations</h3>
                <p>You may cancel your monthly or annual subscription at any time via the Stripe Billing Portal. Your service will remain active until the end of your current billing cycle.</p>
                <h3 class="text-sm font-bold text-[var(--text)]">2. Refunds</h3>
                <p>Because AgentWatch provisions high-availability infrastructure globally, we do not offer pro-rated refunds for mid-cycle cancellations. If you experience critical technical failures directly attributed to our proxy within your first 14 days, please contact mohil.sharma@agent-watch.dev for a manual refund review.</p>
            </div>
        </div>
    </div>

    <script>
    (function(){
        // ── Cursor ──
        const dot = document.getElementById('cursorDot');
        const ring = document.getElementById('cursorRing');
        const isFine = window.matchMedia('(pointer: fine)').matches;
        if (isFine && dot && ring) {
            let mx = -100, my = -100, rx = -100, ry = -100;
            document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.left = mx + 'px'; dot.style.top = my + 'px'; });
            (function animRing() { rx += (mx - rx) * 0.15; ry += (my - ry) * 0.15; ring.style.left = rx + 'px'; ring.style.top = ry + 'px'; requestAnimationFrame(animRing); })();
            document.addEventListener('click', e => {
                const ping = document.createElement('div');
                ping.className = 'cursor-ping';
                ping.style.left = e.clientX + 'px';
                ping.style.top = e.clientY + 'px';
                document.body.appendChild(ping);
                setTimeout(() => ping.remove(), 600);
            });
            document.querySelectorAll('[data-cursor-hover], a, button').forEach(el => {
                el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
                el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
            });
        }

        // ── Edge Network Canvas ──
        const canvas = document.getElementById('bgCanvas');
        const ctx = canvas.getContext('2d');
        let W, H, nodes = [];
        function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
        resize();
        window.addEventListener('resize', resize);

        const isMobile = window.innerWidth < 768;
        const NODE_COUNT = isMobile ? 20 : 45;
        const CONNECTION_DIST = isMobile ? 100 : 160;

        class Node {
            constructor() {
                this.x = Math.random() * W;
                this.y = Math.random() * H;
                this.vx = (Math.random() - 0.5) * (isMobile ? 0.15 : 0.25);
                this.vy = (Math.random() - 0.5) * (isMobile ? 0.15 : 0.25);
                this.r = Math.random() * 1.5 + 0.5;
                this.pulse = Math.random() * Math.PI * 2;
            }
            update() {
                this.x += this.vx; this.y += this.vy;
                if (this.x < 0 || this.x > W) this.vx *= -1;
                if (this.y < 0 || this.y > H) this.vy *= -1;
                this.pulse += 0.008;
            }
            draw() {
                const alpha = 0.15 + Math.sin(this.pulse) * 0.08;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(57,210,192,' + alpha + ')';
                ctx.fill();
            }
        }

        for (let i = 0; i < NODE_COUNT; i++) nodes.push(new Node());

        function drawConnections() {
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const dx = nodes[i].x - nodes[j].x;
                    const dy = nodes[i].y - nodes[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < CONNECTION_DIST) {
                        const alpha = 0.04 * (1 - dist / CONNECTION_DIST);
                        ctx.strokeStyle = 'rgba(57,210,192,' + alpha + ')';
                        ctx.lineWidth = 0.5;
                        ctx.beginPath();
                        ctx.moveTo(nodes[i].x, nodes[i].y);
                        ctx.lineTo(nodes[j].x, nodes[j].y);
                        ctx.stroke();
                    }
                }
            }
        }

        // Occasional "data pulse" traveling along a connection
        let pulse = null;
        function maybeSpawnPulse() {
            if (pulse || Math.random() > 0.005) return;
            const a = nodes[Math.floor(Math.random() * nodes.length)];
            const b = nodes[Math.floor(Math.random() * nodes.length)];
            if (a === b) return;
            const dx = b.x - a.x, dy = b.y - a.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > CONNECTION_DIST) return;
            pulse = { ax: a.x, ay: a.y, bx: b.x, by: b.y, t: 0 };
        }

        function drawPulse() {
            if (!pulse) return;
            pulse.t += 0.015;
            if (pulse.t >= 1) { pulse = null; return; }
            const x = pulse.ax + (pulse.bx - pulse.ax) * pulse.t;
            const y = pulse.ay + (pulse.by - pulse.ay) * pulse.t;
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(88,166,255,' + (1 - pulse.t) * 0.6 + ')';
            ctx.fill();
        }

        function animate() {
            ctx.clearRect(0, 0, W, H);
            nodes.forEach(n => { n.update(); n.draw(); });
            drawConnections();
            maybeSpawnPulse();
            drawPulse();
            requestAnimationFrame(animate);
        }
        animate();

        // ── Scroll Reveal ──
        const obs = new IntersectionObserver(entries => {
            entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
        }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
        document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

        // ── Hero Live Feed ──
        const feed = document.getElementById('heroFeed');
        if (feed) {
            const events = [
                { cls: 'ev-budget', icon: '✓', text: 'budget check passed', detail: '$0.87 / $2.00' },
                { cls: 'ev-session', icon: '→', text: 'routed to openai/gpt-4o', detail: '' },
                { cls: 'ev-session', icon: '↻', text: 'session ses_8f2k9x3m', detail: 'iter 148' },
                { cls: 'ev-budget', icon: '✓', text: 'budget check passed', detail: '$1.44 / $2.00' },
                { cls: 'ev-anomaly', icon: '⚠', text: 'growth ratio 1.38×', detail: 'near threshold' },
                { cls: 'ev-session', icon: '→', text: 'routed to anthropic/claude-3-5-sonnet', detail: '' },
                { cls: 'ev-budget', icon: '✓', text: 'budget check passed', detail: '$1.46 / $2.00' },
                { cls: 'ev-session', icon: '↻', text: 'session ses_8f2k9x3m', detail: 'iter 149' },
                { cls: 'ev-block', icon: '✗', text: 'budget exceeded', detail: '$2.01 / $2.00 — BLOCKED' },
                { cls: 'ev-session', icon: '↻', text: 'new session ses_a3b7k2m9', detail: 'iter 1' },
                { cls: 'ev-budget', icon: '✓', text: 'budget check passed', detail: '$0.00 / $5.00' },
                { cls: 'ev-session', icon: '→', text: 'routed to openai/gpt-4o-mini', detail: '' },
            ];
            let idx = 0;
            function addEvent() {
                const ev = events[idx % events.length];
                const now = new Date();
                const ts = [now.getHours(), now.getMinutes(), now.getSeconds()].map(n => String(n).padStart(2, '0')).join(':');
                const div = document.createElement('div');
                div.innerHTML = '<span class="ts">' + ts + '</span> <span class="' + ev.cls + '">' + ev.icon + ' ' + ev.text + '</span>' + (ev.detail ? ' <span style="color:var(--text-muted);">— ' + ev.detail + '</span>' : '');
                div.style.opacity = '0';
                div.style.transform = 'translateY(-4px)';
                feed.appendChild(div);
                requestAnimationFrame(() => { div.style.transition = 'all 0.3s ease'; div.style.opacity = '1'; div.style.transform = 'translateY(0)'; });
                while (feed.children.length > 5) feed.removeChild(feed.firstChild);
                idx++;
            }
            setInterval(addEvent, 2500);
        }

        // ── Navbar scroll ──
        window.addEventListener('scroll', () => {
            const nav = document.querySelector('nav');
            if (nav) nav.style.borderBottomColor = window.scrollY > 50 ? 'var(--border)' : 'transparent';
        });

        // ── Smooth scroll ──
        document.querySelectorAll('a[href^="#"]').forEach(a => {
            a.addEventListener('click', function(e) {
                e.preventDefault();
                const t = document.querySelector(this.getAttribute('href'));
                if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });

        // ── Modal ──
        window.openModal = function(id) { document.getElementById(id).classList.add('active'); document.body.style.overflow = 'hidden'; };
        window.closeModal = function(id) { document.getElementById(id).classList.remove('active'); document.body.style.overflow = ''; };
        document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.modal.active').forEach(m => closeModal(m.id)); });
    })();
    </script>
</body>
</html>`;
