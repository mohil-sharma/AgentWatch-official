export const landingHtml = `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AgentWatch | Prevent runaway LLM agent loops</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <meta name="description" content="AgentWatch is an edge-deployed LLM governance platform that prevents runaway agent loops. Enforce strict API budgets, manage AI costs, and ensure compliance.">
    <meta name="theme-color" content="#080A12">
    
    <link rel="canonical" href="https://agent-watch.dev/">
    
    <!-- OpenGraph -->
    <meta property="og:title" content="AgentWatch | Prevent runaway LLM agent loops">
    <meta property="og:description" content="AgentWatch is an edge-deployed LLM governance platform that prevents runaway agent loops. Enforce strict API budgets, manage AI costs, and ensure compliance.">
    <meta property="og:type" content="website">
    <meta property="og:url" content="https://agent-watch.dev/">
    <meta property="og:image" content="https://agent-watch.dev/logo_social.svg">
    
    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="AgentWatch | Prevent runaway LLM agent loops">
    <meta name="twitter:description" content="AgentWatch is an edge-deployed LLM governance platform that prevents runaway agent loops. Enforce strict API budgets, manage AI costs, and ensure compliance.">
    <meta name="twitter:image" content="https://agent-watch.dev/logo_social.svg">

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
        .glass:hover { border-color: var(--border-hover); }

        .hero-glow { position: absolute; width: 500px; height: 500px; border-radius: 50%; filter: blur(120px); opacity: 0.12; pointer-events: none; }
        .hero-glow-blue { background: var(--blue); top: 10%; left: -10%; animation: heroFloat 8s ease-in-out infinite; }
        .hero-glow-purple { background: var(--purple); bottom: 10%; right: -5%; opacity: 0.08; animation: heroFloat 8s ease-in-out 3s infinite; }
        @keyframes heroFloat { 0%,100% { transform: translate(0, 0); } 50% { transform: translate(15px, -10px); } }

        .gradient-text { background: linear-gradient(135deg, var(--blue) 0%, var(--cyan) 40%, var(--purple) 70%, var(--blue) 100%); background-size: 200% auto; -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; animation: gradientShift 4s ease-in-out infinite; }
        @keyframes gradientShift { 0%,100% { background-position: 0% center; } 50% { background-position: 200% center; } }

        .hero-badge { position: relative; overflow: hidden; }
        .hero-badge::after { content: ''; position: absolute; top: 0; left: -100%; width: 100%; height: 100%; background: linear-gradient(90deg, transparent, rgba(63,185,80,0.15), transparent); animation: badgeShine 3s ease-in-out infinite; }
        @keyframes badgeShine { 0% { left: -100%; } 50%,100% { left: 100%; } }

        .hero-float { animation: heroFloatSoft 6s ease-in-out infinite; }
        @keyframes heroFloatSoft { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-8px); } }

        .hero-line { width: 60px; height: 2px; background: linear-gradient(90deg, var(--blue), var(--purple)); border-radius: 1px; opacity: 0; animation: lineReveal 0.8s ease-out 0.6s forwards; }
        @keyframes lineReveal { to { opacity: 1; width: 60px; } }

        .btn-glow { position: relative; overflow: hidden; }
        .btn-glow::after { content: ''; position: absolute; inset: 0; background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 50%); opacity: 0; transition: opacity 0.3s; }
        .btn-glow:hover::after { opacity: 1; }

        .terminal-float { animation: terminalFloat 7s ease-in-out infinite; }
        @keyframes terminalFloat { 0%,100% { transform: translateY(0px) rotate(0deg); } 50% { transform: translateY(-5px) rotate(0.3deg); } }

        .card-accent { position: relative; }
        .card-accent::before { content: ''; position: absolute; top: 0; left: 20px; right: 20px; height: 1px; background: linear-gradient(90deg, transparent, var(--accent-color, var(--blue)), transparent); opacity: 0; transition: opacity 0.4s; }
        .card-accent:hover::before { opacity: 0.6; }

        @keyframes budgetPulse { 0%,100% { box-shadow: 0 0 0 0 rgba(88,166,255,0.3); } 50% { box-shadow: 0 0 12px 2px rgba(88,166,255,0.15); } }
        .budget-bar-active { animation: budgetPulse 3s ease-in-out infinite; }

        .section-divider { height: 1px; background: linear-gradient(90deg, transparent, var(--border), transparent); margin: 0 auto; max-width: 200px; }

        .provider-pill { display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; border-radius: 6px; background: rgba(255,255,255,0.03); border: 1px solid var(--border); font-size: 13px; font-weight: 600; color: var(--text-dim); transition: all 0.3s; }
        @media (hover: hover) { .provider-pill:hover { border-color: var(--border-hover); color: var(--text); background: rgba(255,255,255,0.05); } }

        .cta-glow { position: absolute; inset: 0; border-radius: inherit; background: radial-gradient(ellipse at 50% 0%, rgba(88,166,255,0.08) 0%, transparent 60%); pointer-events: none; }

        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        .float-subtle { animation: float 6s ease-in-out infinite; }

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

        /* Plan selector */
        .plan-option input:checked + div { border-color: var(--blue); background: var(--blue); }
        .plan-option:has(input:checked) { border-color: rgba(88,166,255,0.4); background: rgba(88,166,255,0.05); }
        .pricing-glow { position: absolute; inset: 0; border-radius: inherit; background: radial-gradient(ellipse at 50% 0%, rgba(88,166,255,0.06) 0%, transparent 50%); pointer-events: none; }

        .btn-primary { display: inline-flex; align-items: center; justify-content: center; padding: 10px 24px; border-radius: 6px; font-size: 13px; font-weight: 600; background: #fff; color: #000; transition: all 0.25s cubic-bezier(0.16,1,0.3,1); position: relative; overflow: hidden; }
        .btn-primary:hover { background: #f0f0f0; transform: translateY(-1px); box-shadow: 0 4px 20px -4px rgba(255,255,255,0.15); }
        .btn-primary:active { transform: translateY(0); }

        .btn-secondary { display: inline-flex; align-items: center; justify-content: center; padding: 10px 24px; border-radius: 6px; font-size: 13px; font-weight: 500; background: transparent; color: var(--text-dim); border: 1px solid var(--border); transition: all 0.25s; }
        .btn-secondary:hover { color: var(--text); border-color: var(--border-hover); background: rgba(255,255,255,0.03); }

        .btn-ghost { display: inline-flex; align-items: center; justify-content: center; padding: 10px 24px; border-radius: 6px; font-size: 13px; font-weight: 500; background: rgba(255,255,255,0.05); color: var(--text-dim); transition: all 0.25s; }
        .btn-ghost:hover { color: var(--text); background: rgba(255,255,255,0.08); }

        .check-icon { color: var(--cyan); }

        /* ── Enhanced animations ── */
        .reveal-left { opacity: 0; transform: translateX(-30px); transition: all 0.7s cubic-bezier(0.16,1,0.3,1); }
        .reveal-right { opacity: 0; transform: translateX(30px); transition: all 0.7s cubic-bezier(0.16,1,0.3,1); }
        .reveal-left.visible, .reveal-right.visible { opacity: 1; transform: translateX(0); }

        .line-reveal { position: relative; overflow: hidden; }
        .line-reveal::after { content: ''; position: absolute; bottom: 0; left: 50%; width: 0; height: 2px; background: linear-gradient(90deg, var(--blue), var(--purple)); transition: all 0.8s cubic-bezier(0.16,1,0.3,1); transform: translateX(-50%); }
        .line-reveal.visible::after { width: 80px; }

        .tilt-card { transition: transform 0.3s cubic-bezier(0.16,1,0.3,1), box-shadow 0.3s; transform-style: preserve-3d; }
        @media (hover: hover) { .tilt-card:hover { box-shadow: 0 20px 60px -12px rgba(0,0,0,0.5); } }

        .typing-text { display: inline; }
        .typing-cursor { display: inline-block; width: 2px; height: 1em; background: var(--blue); margin-left: 2px; animation: blink 1s step-end infinite; vertical-align: text-bottom; }

        .stat-value { font-variant-numeric: tabular-nums; }

        .parallax-slow { will-change: transform; transition: transform 0.1s linear; }

        .price-tag { font-size: 3rem; font-weight: 900; letter-spacing: -0.03em; line-height: 1; }
        .price-tag .currency { font-size: 1.5rem; font-weight: 700; vertical-align: super; margin-right: 2px; opacity: 0.6; }
        .price-tag .period { font-size: 0.875rem; font-weight: 400; color: var(--text-muted); margin-left: 4px; }

        .founding-badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 4px; font-size: 10px; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; background: rgba(57,210,192,0.08); border: 1px solid rgba(57,210,192,0.15); color: var(--cyan); }

        .pricing-divider { height: 1px; background: linear-gradient(90deg, transparent, var(--border), transparent); margin: 16px 0; }

        .step-badge { transition: all 0.4s cubic-bezier(0.16,1,0.3,1); }
        .step-card:hover .step-badge { box-shadow: 0 0 20px -4px var(--badge-glow, var(--blue)); transform: scale(1.1); }

        .flow-line { position: relative; overflow: hidden; }
        .flow-line::after { content: ''; position: absolute; top: 0; left: -30%; width: 30%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent); animation: flowPulse 2.5s ease-in-out infinite; }
        .flow-line-d1::after { animation-delay: 0.8s; }
        .flow-line-d2::after { animation-delay: 1.6s; }
        @keyframes flowPulse { 0% { left: -30%; } 100% { left: 130%; } }

        .arch-stat { opacity: 0; transform: translateY(8px); transition: all 0.5s cubic-bezier(0.16,1,0.3,1); }
        .arch-stat.visible { opacity: 1; transform: translateY(0); }
        .arch-stat-d1 { transition-delay: 0.15s; }
        .arch-stat-d2 { transition-delay: 0.3s; }

        .nav-scrolled { box-shadow: 0 4px 30px -8px rgba(0,0,0,0.4); }

        .footer-link { position: relative; display: inline-block; }
        .footer-link::after { content: ''; position: absolute; bottom: -1px; left: 0; width: 0; height: 1px; background: var(--text-dim); transition: width 0.3s; }
        .footer-link:hover::after { width: 100%; }

        .section-gap { height: 1px; background: linear-gradient(90deg, transparent 0%, var(--border) 50%, transparent 100%); }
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
            <a href="/" class="flex items-center gap-3 group transition-transform duration-300 hover:scale-[1.02]">
                <div class="w-10 h-10 rounded-xl flex items-center justify-center relative shadow-[0_0_15px_rgba(96,165,250,0.1)] group-hover:shadow-[0_0_20px_rgba(96,165,250,0.25)] transition-shadow duration-300" style="background:rgba(96,165,250,0.08);border:1px solid rgba(96,165,250,0.2);">
                    <svg width="26" height="26" viewBox="0 0 120 120" fill="none">
                        <defs>
                            <linearGradient id="ns" x1="20" y1="10" x2="100" y2="110" gradientUnits="userSpaceOnUse">
                                <stop offset="0%" stop-color="#60A5FA"/>
                                <stop offset="40%" stop-color="#A78BFA"/>
                                <stop offset="100%" stop-color="#34D399"/>
                            </linearGradient>
                            <linearGradient id="nsf" x1="20" y1="10" x2="100" y2="110" gradientUnits="userSpaceOnUse">
                                <stop offset="0%" stop-color="#60A5FA" stop-opacity="0.12"/>
                                <stop offset="50%" stop-color="#A78BFA" stop-opacity="0.08"/>
                                <stop offset="100%" stop-color="#34D399" stop-opacity="0.05"/>
                            </linearGradient>
                            <linearGradient id="ne" x1="35" y1="45" x2="85" y2="75" gradientUnits="userSpaceOnUse">
                                <stop offset="0%" stop-color="#34D399"/>
                                <stop offset="50%" stop-color="#38BDF8"/>
                                <stop offset="100%" stop-color="#A78BFA"/>
                            </linearGradient>
                            <radialGradient id="np" cx="50%" cy="45%" r="50%">
                                <stop offset="0%" stop-color="#34D399"/>
                                <stop offset="60%" stop-color="#06B6D4"/>
                                <stop offset="100%" stop-color="#3B82F6"/>
                            </radialGradient>
                            <linearGradient id="npl" x1="15" y1="90" x2="105" y2="90" gradientUnits="userSpaceOnUse">
                                <stop offset="0%" stop-color="#60A5FA" stop-opacity="0"/>
                                <stop offset="20%" stop-color="#60A5FA"/>
                                <stop offset="50%" stop-color="#A78BFA"/>
                                <stop offset="80%" stop-color="#34D399"/>
                                <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
                            </linearGradient>
                            <filter id="ng"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                        </defs>
                        <path d="M60 12L18 30v24c0 24 17 40 42 48 25-8 42-24 42-48V30L60 12z" fill="url(#nsf)" stroke="url(#ns)" stroke-width="2" stroke-linejoin="round"/>
                        <path d="M32 58c0 0 11-16 28-16s28 16 28 16-11 16-28 16-28-16-28-16z" fill="none" stroke="url(#ne)" stroke-width="2.5" stroke-linecap="round" filter="url(#ng)"/>
                        <circle cx="60" cy="58" r="7" fill="url(#np)" opacity="0.9"/>
                        <circle cx="60" cy="58" r="3.5" fill="#080A12"/>
                        <circle cx="57" cy="55" r="1.5" fill="white" opacity="0.7"/>
                        <path d="M18 92h12l4-8 6 16 6-12 4 8 6-6 4 4h16" stroke="url(#npl)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" filter="url(#ng)"/>
                    </svg>
                </div>
                <span class="text-[17px] font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/80 group-hover:to-white transition-colors drop-shadow-sm">AgentWatch</span>
            </a>
            <div class="hidden md:flex items-center gap-7">
                <a href="https://docs.agent-watch.dev" class="text-[13px] text-[var(--text-dim)] hover:text-white transition-colors">Documentation</a>
                <a href="#features" class="text-[13px] text-[var(--text-dim)] hover:text-white transition-colors">Features</a>
                <a href="#how-it-works" class="text-[13px] text-[var(--text-dim)] hover:text-white transition-colors">How it Works</a>
                <a href="#pricing" class="text-[13px] text-[var(--text-dim)] hover:text-white transition-colors">Pricing</a>
            </div>
            <div class="flex items-center gap-4">
                <a href="/login" class="hidden sm:inline-block text-[13px] font-medium text-[var(--text-dim)] hover:text-white transition-colors">Login</a>
                <button onclick="openModal('accessModal','free_audit')" class="btn-primary" data-cursor-hover>Get Started</button>
            </div>
        </div>
    </nav>

    <main class="flex-grow relative z-10">

        <!-- ═══ HERO ═══ -->
        <section class="relative min-h-screen flex items-center pt-16 pb-20 px-5 md:px-6 overflow-hidden">
            <div class="hero-glow hero-glow-blue parallax-slow" data-parallax="0.12"></div>
            <div class="hero-glow hero-glow-purple parallax-slow" data-parallax="-0.08"></div>
            <div class="max-w-6xl mx-auto w-full grid lg:grid-cols-[1fr,420px] gap-10 lg:gap-16 items-center relative z-10">
                <!-- Left: copy -->
                <div>
                    <div class="reveal section-label mb-6 hero-badge" style="color:var(--green);">
                        <span class="dot" style="background:var(--green);"></span>
                        Edge Network Live
                    </div>
                    <div class="hero-line mb-5"></div>
                    <h1 class="reveal reveal-d1 text-[2rem] sm:text-[2.6rem] md:text-[3.2rem] lg:text-[3.8rem] font-black leading-[1.08] tracking-tight mb-5">
                        Stop runaway LLM agents from <span class="gradient-text">burning your budget.</span>
                    </h1>
                    <p class="reveal reveal-d2 text-[15px] md:text-base text-[var(--text-dim)] leading-relaxed max-w-lg mb-8">
                        Agent loops fail exponentially, not linearly. AgentWatch enforces strict server-side session budgets <strong class="text-[var(--text)]">before</strong> the API calls are ever made.
                    </p>
                    <div class="reveal reveal-d3 flex flex-col sm:flex-row gap-3">
                        <button onclick="openModal('accessModal','free_audit')" class="btn-primary btn-glow" data-cursor-hover>
                            Start 48-Hour Audit →
                        </button>
                        <a href="#how-it-works" class="btn-secondary" data-cursor-hover>
                            See How It Works
                        </a>
                    </div>
                </div>

                <!-- Right: code + live feed -->
                <div class="reveal reveal-d2 space-y-3 hero-float">
                    <!-- Code block -->
                    <div class="terminal-block terminal-float relative">
                        <div class="terminal-header flex justify-between items-center pr-2">
                            <div class="flex items-center">
                                <div class="terminal-dot" style="background:#FF5F57;"></div>
                                <div class="terminal-dot" style="background:#FEBC2E;"></div>
                                <div class="terminal-dot" style="background:#28C840;"></div>
                            </div>
                            <div class="flex gap-2">
                                <button onclick="toggleLang('py')" id="btn-py" class="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-white transition-colors">Python</button>
                                <button onclick="toggleLang('ts')" id="btn-ts" class="text-[10px] font-mono px-2 py-0.5 rounded text-[var(--text-muted)] hover:text-white transition-colors">TypeScript</button>
                            </div>
                        </div>
                        <div class="terminal-body" id="code-py">
<pre style="margin:0;white-space:pre;"><span class="cmt"># pip install aw-sdk</span>
<span class="kw">from</span> agentwatch <span class="kw">import</span> <span class="fn">WatchedOpenAI</span>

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
                        <div class="terminal-body hidden" id="code-ts">
<pre style="margin:0;white-space:pre;"><span class="cmt">// npm install @agentwatch-sdk/sdk</span>
<span class="kw">import</span> { WatchedOpenAI } <span class="kw">from</span> <span class="str">'@agentwatch-sdk/sdk'</span>;

<span class="kw">const</span> client = <span class="kw">new</span> <span class="fn">WatchedOpenAI</span>({
    <span class="op">agentwatchApiKey</span>: <span class="str">"aw_live_..."</span>,
    <span class="op">agentwatchSessionBudgetUsd</span>: <span class="num">2.00</span>,
    <span class="op">agentwatchEnforcementMode</span>: <span class="str">true</span>
});

<span class="cmt">// Budget enforced at the edge</span>
<span class="kw">const</span> response = <span class="kw">await</span> client.chat.completions.<span class="fn">create</span>({
    model: <span class="str">"gpt-4o"</span>,
    messages: [{ role: <span class="str">"user"</span>, content: <span class="str">"..."</span> }]
});</pre>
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
                    <span class="data-readout"><span class="val" style="color:var(--cyan);">Low Latency</span> budget checks</span>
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
                    <span class="data-readout"><span class="val" style="color:var(--cyan);">Low Latency</span> budget checks</span>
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

        <!-- ═══ FOUNDER INSIGHTS ═══ -->
        <section id="founder-insights" class="relative z-10 py-20 md:py-28 px-5 md:px-6 border-b border-[var(--border)]" style="background:radial-gradient(ellipse at 50% 0%, rgba(88,166,255,0.03) 0%, transparent 70%);">
            <div class="max-w-6xl mx-auto">
                <div class="flex items-center gap-3 mb-3">
                    <div class="section-label" style="color:var(--amber);"><span class="dot" style="background:var(--amber);"></span> Industry Context</div>
                </div>
                <h2 class="reveal line-reveal text-[1.8rem] sm:text-[2.2rem] md:text-[2.6rem] font-black tracking-tight mb-3">Why AgentWatch is critical right now.</h2>
                <p class="reveal reveal-d1 text-[15px] text-[var(--text-dim)] max-w-2xl mb-12 md:mb-16">Real-world incidents are proving that unmonitored agents and single-provider architectures are massive liabilities.</p>

                <div class="grid md:grid-cols-2 gap-6 md:gap-8">
                    <!-- Incident 1: Uber Runaway Spend -->
                    <div class="reveal reveal-d2 glass rounded-lg overflow-hidden card-accent tilt-card flex flex-col" style="--accent-color:var(--blue);" data-cursor-hover>
                        <div class="p-4 bg-black/40 border-b border-[var(--border)]">
                            <img src="/insight_2.png?v=2" alt="Uncontrolled AI Spend Architecture" class="w-full h-auto rounded border border-white/5 shadow-lg">
                        </div>
                        <div class="p-6 md:p-8 flex-grow flex flex-col">
                            <div class="flex items-center gap-2 mb-4">
                                <span class="px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded bg-red-500/10 text-red-400 border border-red-500/20">The $500k Runaway Loop</span>
                            </div>
                            <h3 class="text-lg font-bold mb-3">Uber's Uncontrolled Agent Spend</h3>
                            <p class="text-[14px] text-[var(--text-dim)] leading-relaxed mb-6 flex-grow">A simple logic bug caused an autonomous agent to loop infinitely over the weekend, racking up $500,000 in OpenAI API charges. AgentWatch prevents this instantly via team-level hard budget caps and runaway loop detection heuristics.</p>
                            <a href="https://www.linkedin.com/feed/update/urn:li:activity:7470741118054379520" target="_blank" class="btn-secondary self-start text-[12px] py-2 px-4" data-cursor-hover>Read my LinkedIn breakdown →</a>
                        </div>
                    </div>

                    <!-- Incident 2: Anthropic Outage -->
                    <div class="reveal reveal-d3 glass rounded-lg overflow-hidden card-accent tilt-card flex flex-col" style="--accent-color:var(--cyan);" data-cursor-hover>
                        <div class="p-4 bg-black/40 border-b border-[var(--border)]">
                            <img src="/insight_1.png?v=2" alt="Provider Failover Routing" class="w-full h-auto rounded border border-white/5 shadow-lg">
                        </div>
                        <div class="p-6 md:p-8 flex-grow flex flex-col">
                            <div class="flex items-center gap-2 mb-4">
                                <span class="px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">Global 503 Outage</span>
                            </div>
                            <h3 class="text-lg font-bold mb-3">The Anthropic Claude Shutdown</h3>
                            <p class="text-[14px] text-[var(--text-dim)] leading-relaxed mb-6 flex-grow">Anthropic suffered a major global outage, returning 503s for hours. Teams single-threaded on Claude were frozen. AgentWatch's dynamic failover routing seamlessly translated payloads and rerouted traffic to OpenAI in 40ms. Zero downtime.</p>
                            <a href="https://www.linkedin.com/feed/update/urn:li:activity:7471616903636013057" target="_blank" class="btn-secondary self-start text-[12px] py-2 px-4" data-cursor-hover>Read my LinkedIn breakdown →</a>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- ═══ FEATURES ═══ -->
        <section id="features" class="relative z-10 py-20 md:py-28 px-5 md:px-6">
            <div class="max-w-6xl mx-auto">
                <div class="flex items-center gap-3 mb-3">
                    <div class="section-label" style="color:var(--blue);"><span class="dot" style="background:var(--blue);"></span> Core Capabilities</div>
                </div>
                <h2 class="reveal line-reveal text-[1.8rem] sm:text-[2.2rem] md:text-[2.6rem] font-black tracking-tight mb-3">Built for the edge.</h2>
                <p class="reveal reveal-d1 text-[15px] text-[var(--text-dim)] max-w-lg mb-12 md:mb-16">Everything you need to prevent runaway agents, enforce budgets, and stay compliant — all at the edge.</p>

                <!-- Asymmetric layout: 2col left + 1col right -->
                <div class="grid md:grid-cols-[1fr,1fr] gap-4 md:gap-5">
                    <!-- Left column: 2 stacked cards -->
                    <div class="space-y-4 md:space-y-5">
                        <div class="reveal glass rounded-lg p-6 md:p-7 hover-lift card-accent" style="--accent-color:var(--blue);" data-cursor-hover>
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
                        <div class="reveal reveal-d1 glass rounded-lg p-6 md:p-7 hover-lift card-accent" style="--accent-color:var(--purple);" data-cursor-hover>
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
                    <div class="reveal reveal-d2 glass rounded-lg p-5 md:p-6 hover-lift relative overflow-hidden card-accent" style="--accent-color:var(--cyan);" data-parallax="0.05" data-cursor-hover>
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
                                    <span>Budget</span><span class="text-[var(--text-dim)]" id="budgetLabel">$1.42 / $2.00</span>
                                </div>
                                <div class="metric-bar budget-bar-active">
                                    <div class="metric-bar-fill" id="budgetFill" style="width:0%;background:linear-gradient(90deg,var(--blue),var(--purple));"></div>
                                </div>
                            </div>
                            <div class="grid grid-cols-3 gap-2 mb-4">
                                <div class="bg-white/5 rounded-xl p-2 text-center">
                                    <div class="text-sm font-bold stat-value" style="color:var(--blue);" id="iterCount">0</div>
                                    <div class="text-[9px] text-[var(--text-muted)] uppercase tracking-wider">Iters</div>
                                </div>
                                <div class="bg-white/5 rounded-xl p-2 text-center">
                                    <div class="text-sm font-bold stat-value" style="color:var(--purple);" id="tokenCount">0</div>
                                    <div class="text-[9px] text-[var(--text-muted)] uppercase tracking-wider">Tokens</div>
                                </div>
                                <div class="bg-white/5 rounded-xl p-2 text-center">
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
                    <div class="reveal glass rounded-lg p-6 md:p-7 flex items-start gap-4 hover-lift card-accent" style="--accent-color:var(--green);" data-cursor-hover>
                        <div class="w-9 h-9 rounded-md flex items-center justify-center shrink-0" style="background:rgba(63,185,80,0.1);border:1px solid rgba(63,185,80,0.2);">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg>
                        </div>
                        <div>
                            <h3 class="text-base font-bold mb-1.5">Fail-Open Resilience</h3>
                            <p class="text-[13px] text-[var(--text-dim)] leading-relaxed">If AgentWatch infrastructure goes down, budget checks silently fail open. Our uptime never causes your outage.</p>
                        </div>
                    </div>
                    <div class="reveal reveal-d1 glass rounded-lg p-6 md:p-7 flex items-start gap-4 hover-lift card-accent" style="--accent-color:var(--amber);" data-cursor-hover>
                        <div class="w-9 h-9 rounded-md flex items-center justify-center shrink-0" style="background:rgba(210,153,34,0.1);border:1px solid rgba(210,153,34,0.2);">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--amber)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                        </div>
                        <div>
                            <h3 class="text-base font-bold mb-1.5">SOC 2 Compliance</h3>
                            <p class="text-[13px] text-[var(--text-dim)] leading-relaxed">Automated weekly CC6.1 compliance telemetry reports. Audit-ready summaries with request volume, risk events, and provider breakdown.</p>
                        </div>
                    </div>
                </div>

                <!-- Anomaly detection card — full width, different layout -->
                <div class="reveal mt-4 md:mt-5 glass rounded-lg p-6 md:p-7 hover-lift card-accent" style="--accent-color:var(--red);" data-cursor-hover>
                    <div class="flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
                        <div class="w-9 h-9 rounded-md flex items-center justify-center shrink-0" style="background:rgba(248,81,73,0.1);border:1px solid rgba(248,81,73,0.2);">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--red)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
                        </div>
                        <div class="flex-grow">
                            <h3 class="text-base font-bold mb-1.5">Anomaly Detection</h3>
                            <p class="text-[13px] text-[var(--text-dim)] leading-relaxed">Identifies the 1.4× consecutive context-growth signature of a stuck loop within the first few iterations. Alert before it burns.</p>
                        </div>
                        <div class="flex items-center gap-3 shrink-0">
                            <div class="data-readout"><span class="val" style="color:var(--red);">1.4×</span> threshold</div>
                            <div class="data-readout"><span class="val" style="color:var(--amber);">3</span> consecutive</div>
                            <div class="data-readout"><span class="val" style="color:var(--green);">5</span> window</div>
                        </div>
                    </div>
                </div>

                <!-- Local AI Agent Tracking card — full width -->
                <div class="reveal mt-4 md:mt-5 glass rounded-lg p-6 md:p-7 hover-lift card-accent" style="--accent-color:var(--cyan);" data-cursor-hover>
                    <div class="flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
                        <div class="w-9 h-9 rounded-md flex items-center justify-center shrink-0" style="background:rgba(88,166,255,0.1);border:1px solid rgba(88,166,255,0.2);">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--cyan)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
                        </div>
                        <div class="flex-grow">
                            <h3 class="text-base font-bold mb-1.5">Developer AI Tool Tracking</h3>
                            <p class="text-[13px] text-[var(--text-dim)] leading-relaxed">Track and budget local CLI coding agents (Antigravity, Aider, Claude Code) by simply setting <code style="color:var(--cyan);background:rgba(88,166,255,0.1);padding:2px 4px;border-radius:4px;font-family:monospace;font-size:11px;">OPENAI_BASE_URL</code> to our edge proxy. No custom integration required.</p>
                        </div>
                        <div class="flex items-center gap-3 shrink-0">
                            <div class="data-readout"><span class="val" style="color:var(--cyan);">100%</span> visibility</div>
                            <div class="data-readout"><span class="val" style="color:var(--purple);">0</span> leaks</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <div class="section-gap"></div>

        <!-- ═══ HOW IT WORKS ═══ -->
        <section id="how-it-works" class="relative z-10 py-20 md:py-28 px-5 md:px-6" style="background:rgba(255,255,255,0.015);">
            <div class="max-w-6xl mx-auto">
                <div class="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
                    <!-- Left: steps -->
                    <div>
                        <div class="section-label mb-3" style="color:var(--purple);"><span class="dot" style="background:var(--purple);"></span> How it Works</div>
                        <h2 class="reveal text-[1.8rem] sm:text-[2.2rem] md:text-[2.6rem] font-black tracking-tight mb-10">Three steps to <span class="gradient-text">zero runaway spend.</span></h2>
                        <div class="relative">
                            <!-- Vertical connecting line -->
                            <div class="absolute left-[15px] top-8 bottom-8 w-px" style="background:linear-gradient(180deg, var(--blue), var(--purple), var(--cyan)); opacity:0.15;"></div>
                            <div class="space-y-3 relative">
                                <div class="reveal step-card glass rounded-lg p-5 flex gap-4 items-start hover-lift card-accent" style="--accent-color:var(--blue);" data-cursor-hover>
                                    <div class="step-badge w-8 h-8 rounded flex items-center justify-center shrink-0 text-xs font-bold relative z-10" style="background:var(--blue);color:#000;--badge-glow:var(--blue);">01</div>
                                    <div>
                                        <h4 class="font-bold text-sm mb-1">Install the SDK</h4>
                                        <p class="text-[13px] text-[var(--text-dim)] leading-relaxed">Two lines of code. Drop-in replacement for standard OpenAI/Anthropic clients. Works with your existing codebase.</p>
                                    </div>
                                </div>
                                <div class="reveal reveal-d1 step-card glass rounded-lg p-5 flex gap-4 items-start hover-lift card-accent" style="--accent-color:var(--purple);" data-cursor-hover>
                                    <div class="step-badge w-8 h-8 rounded flex items-center justify-center shrink-0 text-xs font-bold relative z-10" style="background:var(--purple);color:#000;--badge-glow:var(--purple);">02</div>
                                    <div>
                                        <h4 class="font-bold text-sm mb-1">Route Traffic</h4>
                                        <p class="text-[13px] text-[var(--text-dim)] leading-relaxed">Traffic flows through our ultra-low latency Cloudflare proxy for real-time validation and budget enforcement.</p>
                                    </div>
                                </div>
                                <div class="reveal reveal-d2 step-card glass rounded-lg p-5 flex gap-4 items-start hover-lift card-accent" style="--accent-color:var(--cyan);" data-cursor-hover>
                                    <div class="step-badge w-8 h-8 rounded flex items-center justify-center shrink-0 text-xs font-bold relative z-10" style="background:var(--cyan);color:#000;--badge-glow:var(--cyan);">03</div>
                                    <div>
                                        <h4 class="font-bold text-sm mb-1">Receive Reports</h4>
                                        <p class="text-[13px] text-[var(--text-dim)] leading-relaxed">Automated weekly SOC 2 CC6.1 compliance and vulnerability exports delivered directly to your inbox.</p>
                                    </div>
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
                                        <div class="flex-grow h-px flow-line" style="background:linear-gradient(90deg,var(--blue),transparent);"></div>
                                        <div class="px-2 py-1 rounded text-[10px] font-mono font-bold" style="background:rgba(88,166,255,0.1);border:1px solid rgba(88,166,255,0.2);color:var(--blue);">budget check</div>
                                        <div class="flex-grow h-px flow-line flow-line-d1" style="background:linear-gradient(90deg,transparent,var(--purple));"></div>
                                        <div class="w-20 text-[11px] font-mono text-[var(--text-muted)]">Edge Worker</div>
                                    </div>
                                    <div class="flex items-center gap-3">
                                        <div class="w-20 text-right text-[11px] font-mono text-[var(--text-muted)]"></div>
                                        <div class="flex-grow h-px flow-line flow-line-d1" style="background:linear-gradient(90deg,var(--cyan),transparent);"></div>
                                        <div class="px-2 py-1 rounded text-[10px] font-mono font-bold" style="background:rgba(57,210,192,0.1);border:1px solid rgba(57,210,192,0.2);color:var(--cyan);">KV state</div>
                                        <div class="flex-grow h-px flow-line flow-line-d2" style="background:linear-gradient(90deg,transparent,var(--green));"></div>
                                        <div class="w-20 text-[11px] font-mono text-[var(--text-muted)]">Cloudflare KV</div>
                                    </div>
                                    <div class="flex items-center gap-3">
                                        <div class="w-20 text-right text-[11px] font-mono text-[var(--text-muted)]"></div>
                                        <div class="flex-grow h-px flow-line flow-line-d2" style="background:linear-gradient(90deg,var(--amber),transparent);"></div>
                                        <div class="px-2 py-1 rounded text-[10px] font-mono font-bold" style="background:rgba(210,153,34,0.1);border:1px solid rgba(210,153,34,0.2);color:var(--amber);">telemetry</div>
                                        <div class="flex-grow h-px flow-line" style="background:linear-gradient(90deg,transparent,var(--purple));"></div>
                                        <div class="w-20 text-[11px] font-mono text-[var(--text-muted)]">Supabase</div>
                                    </div>
                                </div>
                                <div class="mt-5 pt-4 border-t border-[var(--border)]">
                                    <div class="grid grid-cols-3 gap-3">
                                        <div class="text-center arch-stat">
                                            <div class="text-lg font-bold" style="color:var(--cyan);">&lt; 1ms</div>
                                            <div class="text-[10px] text-[var(--text-muted)] uppercase">Latency</div>
                                        </div>
                                        <div class="text-center arch-stat arch-stat-d1">
                                            <div class="text-lg font-bold" style="color:var(--green);">Fail-Open</div>
                                            <div class="text-[10px] text-[var(--text-muted)] uppercase">Resilience</div>
                                        </div>
                                        <div class="text-center arch-stat arch-stat-d2">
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
                <div class="reveal reveal-d1 flex flex-wrap justify-center items-center gap-3 md:gap-4">
                    <span class="provider-pill" data-cursor-hover>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 12h8"/></svg>
                        OpenAI
                    </span>
                    <span class="provider-pill" data-cursor-hover>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
                        Anthropic
                    </span>
                    <span class="provider-pill" data-cursor-hover>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" stroke-width="2"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                        Groq
                    </span>
                    <span class="provider-pill" data-cursor-hover>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>
                        xAI
                    </span>
                    <span class="provider-pill" data-cursor-hover>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                        Gemini
                    </span>
                </div>
            </div>
        </section>

        <!-- ═══ PRICING ═══ -->
        <section id="pricing" class="relative z-10 py-20 md:py-28 px-5 md:px-6">
            <div class="max-w-5xl mx-auto">
                <div class="text-center mb-12">
                    <div class="reveal inline-flex items-center gap-3 mb-3">
                        <div class="section-label" style="color:var(--amber);"><span class="dot" style="background:var(--amber);"></span> Pricing</div>
                    </div>
                    <h2 class="reveal line-reveal text-[1.8rem] sm:text-[2.2rem] md:text-[2.6rem] font-black tracking-tight mb-3">Transparent Pricing</h2>
                    <p class="reveal reveal-d1 text-[15px] text-[var(--text-dim)] max-w-md mx-auto">No hidden overages. Lock in founding member rates for life.</p>
                    <div class="reveal reveal-d2 mt-4">
                        <span class="founding-badge">✦ Founding Member Pricing — Limited Time</span>
                    </div>
                </div>

                <div class="grid md:grid-cols-3 gap-4 md:gap-5 items-start">
                    <!-- Starter -->
                    <div class="reveal glass rounded-xl p-6 md:p-7 flex flex-col hover-lift card-accent" style="--accent-color:var(--cyan);" data-cursor-hover>
                        <div class="mb-5">
                            <h3 class="text-sm font-bold mb-1" style="color:var(--text);">Starter</h3>
                            <p class="text-[12px] text-[var(--text-muted)]">Single-project deployments</p>
                        </div>
                        <div class="mb-5">
                            <span class="price-tag"><span class="currency">$</span>299<span class="period">/mo</span></span>
                        </div>
                        <div class="pricing-divider"></div>
                        <ul class="space-y-3 mb-6 flex-grow text-[13px]">
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg class="check-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> 1 Active Project</li>
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg class="check-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> Unlimited Sessions</li>
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg class="check-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> Weekly Reports</li>
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg class="check-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> Anomaly Alerts</li>
                        </ul>
                        <button onclick="openModal('accessModal','starter')" class="btn-ghost w-full" data-cursor-hover>Select Starter</button>
                    </div>

                    <!-- Growth (featured) -->
                    <div class="reveal reveal-d1 glass rounded-xl p-6 md:p-7 flex flex-col relative pricing-highlight transform md:-translate-y-2 card-accent" style="--accent-color:var(--purple);border-color:rgba(88,166,255,0.3);" data-cursor-hover>
                        <div class="pricing-glow"></div>
                        <div class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest" style="background:linear-gradient(135deg,var(--blue),var(--purple));color:#fff;box-shadow:0 4px 12px -2px rgba(88,166,255,0.3);">Most Popular</div>
                        <div class="mb-5 mt-2">
                            <h3 class="text-sm font-bold mb-1" style="color:var(--text);">Growth</h3>
                            <p class="text-[12px] text-[var(--text-muted)]">Multi-agent swarms</p>
                        </div>
                        <div class="mb-5">
                            <span class="price-tag"><span class="currency">$</span>699<span class="period">/mo</span></span>
                        </div>
                        <div class="pricing-divider"></div>
                        <ul class="space-y-3 mb-6 flex-grow text-[13px]">
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg class="check-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> 5 Active Projects</li>
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg class="check-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> Unlimited Sessions</li>
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg class="check-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> Advanced Anomaly Rules</li>
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg class="check-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> Slack Webhook Alerts</li>
                        </ul>
                        <button onclick="openModal('accessModal','growth')" class="btn-primary w-full" data-cursor-hover>Select Growth</button>
                    </div>

                    <!-- Scale -->
                    <div class="reveal reveal-d2 glass rounded-xl p-6 md:p-7 flex flex-col hover-lift card-accent" style="--accent-color:var(--purple);" data-cursor-hover>
                        <div class="mb-5">
                            <h3 class="text-sm font-bold mb-1" style="color:var(--text);">Scale</h3>
                            <p class="text-[12px] text-[var(--text-muted)]">Enterprise compliance</p>
                        </div>
                        <div class="mb-5">
                            <span class="price-tag"><span class="currency">$</span>1,499<span class="period">/mo</span></span>
                        </div>
                        <div class="pricing-divider"></div>
                        <ul class="space-y-3 mb-6 flex-grow text-[13px]">
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg class="check-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> Unlimited Projects</li>
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg class="check-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> Priority Support</li>
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg class="check-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> SOC 2 CC6.1 Audit Exports</li>
                            <li class="flex items-center gap-2.5 text-[var(--text-dim)]"><svg class="check-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 13l4 4L19 7"/></svg> Custom Anomaly Models</li>
                        </ul>
                        <button onclick="openModal('accessModal','scale')" class="btn-ghost w-full" data-cursor-hover>Select Scale</button>
                    </div>
                </div>

                <!-- Trust bar -->
                <div class="reveal reveal-d3 mt-10 flex flex-wrap justify-center items-center gap-6 md:gap-10 text-[12px] text-[var(--text-muted)]">
                    <span class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2"><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg> 48-Hour Free Audit</span>
                    <span class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg> No Card Required</span>
                    <span class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2"><path d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg> Cancel Anytime</span>
                    <span class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg> Lock In Rates Forever</span>
                </div>
            </div>
        </section>

        <!-- ═══ CTA ═══ -->
        <section class="relative z-10 py-20 md:py-28 px-5 md:px-6">
            <div class="max-w-3xl mx-auto text-center">
                <div class="reveal glass rounded-lg p-8 md:p-12 relative overflow-hidden parallax-slow" data-parallax="0.03">
                    <div class="cta-glow"></div>
                    <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[200px] rounded-full blur-[100px]" style="background:rgba(88,166,255,0.08);"></div>
                    <div class="absolute bottom-0 left-1/4 w-[200px] h-[100px] rounded-full blur-[80px]" style="background:rgba(188,140,255,0.05);"></div>
                    <div class="relative z-10">
                        <h2 class="text-[1.6rem] sm:text-[2rem] md:text-[2.4rem] font-black tracking-tight mb-4">Ready to stop <span class="gradient-text">runaway agents?</span></h2>
                        <p class="text-[15px] text-[var(--text-dim)] mb-8 max-w-md mx-auto">Start your 48-hour free audit. No credit card required. See exactly how many tokens your agents are burning.</p>
                        <div class="flex flex-col sm:flex-row items-center justify-center gap-3">
                            <button onclick="openModal('accessModal','free_audit')" class="btn-primary" data-cursor-hover>Start Free Audit →</button>
                            <a href="mailto:mohil.sharma@agent-watch.dev?subject=Sales%20Inquiry%20-%20AgentWatch" class="btn-secondary" data-cursor-hover>Talk to Sales</a>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- ═══ FAQ ═══ -->
        <section id="faq" class="relative z-10 py-20 md:py-28 px-5 md:px-6 border-t border-[var(--border)]" style="background:rgba(255,255,255,0.015);">
            <div class="max-w-4xl mx-auto">
                <div class="flex items-center justify-center gap-3 mb-4">
                    <div class="section-label" style="color:var(--cyan);"><span class="dot" style="background:var(--cyan);"></span> Knowledge Base</div>
                </div>
                <h2 class="reveal text-[1.8rem] sm:text-[2.2rem] md:text-[2.6rem] font-black tracking-tight mb-12 text-center">Frequently Asked Questions</h2>
                
                <div class="space-y-4">
                    <details class="reveal glass rounded-lg group overflow-hidden" style="transition: all 0.3s;" data-cursor-hover>
                        <summary class="flex justify-between items-center cursor-pointer p-6 font-semibold text-base select-none outline-none">
                            Does routing through AgentWatch add latency?
                            <svg class="w-5 h-5 text-[var(--text-dim)] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                        </summary>
                        <div class="p-6 pt-0 text-[14px] text-[var(--text-dim)] leading-relaxed border-t border-[var(--border)] mt-2">
                            No. AgentWatch is deployed globally across the Cloudflare Edge network. The latency overhead is typically sub-1ms, as our workers run in the same edge data centers as the cloud providers you are already querying.
                        </div>
                    </details>

                    <details class="reveal reveal-d1 glass rounded-lg group overflow-hidden" style="transition: all 0.3s;" data-cursor-hover>
                        <summary class="flex justify-between items-center cursor-pointer p-6 font-semibold text-base select-none outline-none">
                            Can AgentWatch see our prompts and sensitive data?
                            <svg class="w-5 h-5 text-[var(--text-dim)] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                        </summary>
                        <div class="p-6 pt-0 text-[14px] text-[var(--text-dim)] leading-relaxed border-t border-[var(--border)] mt-2">
                            AgentWatch operates as a stateless proxy. Your prompts and completions stream directly to the providers. We only parse and log the non-sensitive token metadata required to enforce your budgets and detect loop anomalies. We are fully SOC 2 Type II compliant.
                        </div>
                    </details>

                    <details class="reveal reveal-d2 glass rounded-lg group overflow-hidden" style="transition: all 0.3s;" data-cursor-hover>
                        <summary class="flex justify-between items-center cursor-pointer p-6 font-semibold text-base select-none outline-none">
                            What happens if AgentWatch infrastructure goes down?
                            <svg class="w-5 h-5 text-[var(--text-dim)] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                        </summary>
                        <div class="p-6 pt-0 text-[14px] text-[var(--text-dim)] leading-relaxed border-t border-[var(--border)] mt-2">
                            We use a "fail-open" architecture. In the highly unlikely event that our edge nodes fail to validate a budget in time, the traffic automatically bypasses the proxy and routes directly to your LLM provider. Our downtime will never cause your downtime.
                        </div>
                    </details>

                    <details class="reveal reveal-d3 glass rounded-lg group overflow-hidden" style="transition: all 0.3s;" data-cursor-hover>
                        <summary class="flex justify-between items-center cursor-pointer p-6 font-semibold text-base select-none outline-none">
                            Do we need to rewrite our agent codebase?
                            <svg class="w-5 h-5 text-[var(--text-dim)] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                        </summary>
                        <div class="p-6 pt-0 text-[14px] text-[var(--text-dim)] leading-relaxed border-t border-[var(--border)] mt-2">
                            Not at all. The AgentWatch SDK is a 2-line drop-in replacement for the standard OpenAI and Anthropic clients. You simply initialize the <code>WatchedOpenAI</code> client with your AgentWatch API key, and your existing LangChain, AutoGen, or custom agent code continues working exactly as before.
                        </div>
                    </details>
                    
                    <details class="reveal glass rounded-lg group overflow-hidden" style="transition: all 0.3s;" data-cursor-hover>
                        <summary class="flex justify-between items-center cursor-pointer p-6 font-semibold text-base select-none outline-none">
                            What model providers do you support?
                            <svg class="w-5 h-5 text-[var(--text-dim)] group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
                        </summary>
                        <div class="p-6 pt-0 text-[14px] text-[var(--text-dim)] leading-relaxed border-t border-[var(--border)] mt-2">
                            We natively support OpenAI, Anthropic, Google Gemini, Groq, and xAI. Our universal budget engine normalizes the cost tracking across all of them, meaning you can set a $5.00 session limit that works seamlessly even if your agent switches between GPT-4o and Claude 3.5.
                        </div>
                    </details>
                </div>
            </div>
        </section>
    </main>

    <!-- ═══ FOOTER ═══ -->
    <footer class="relative z-10 border-t border-[var(--border)] py-10 md:py-12" style="background:rgba(8,10,18,0.9);">
        <div class="max-w-6xl mx-auto px-5 md:px-6">
            <div class="grid sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-10 mb-8">
                <div class="sm:col-span-2 md:col-span-2">
                    <div class="flex items-center gap-3 mb-3">
                        <div class="w-9 h-9 rounded-xl flex items-center justify-center shadow-[0_0_10px_rgba(96,165,250,0.05)]" style="background:rgba(96,165,250,0.08);border:1px solid rgba(96,165,250,0.15);">
                            <svg width="22" height="22" viewBox="0 0 120 120" fill="none">
                                <defs>
                                    <linearGradient id="fs" x1="20" y1="10" x2="100" y2="110" gradientUnits="userSpaceOnUse">
                                        <stop offset="0%" stop-color="#60A5FA"/>
                                        <stop offset="40%" stop-color="#A78BFA"/>
                                        <stop offset="100%" stop-color="#34D399"/>
                                    </linearGradient>
                                    <linearGradient id="fsf" x1="20" y1="10" x2="100" y2="110" gradientUnits="userSpaceOnUse">
                                        <stop offset="0%" stop-color="#60A5FA" stop-opacity="0.12"/>
                                        <stop offset="50%" stop-color="#A78BFA" stop-opacity="0.08"/>
                                        <stop offset="100%" stop-color="#34D399" stop-opacity="0.05"/>
                                    </linearGradient>
                                    <linearGradient id="fe" x1="35" y1="45" x2="85" y2="75" gradientUnits="userSpaceOnUse">
                                        <stop offset="0%" stop-color="#34D399"/>
                                        <stop offset="50%" stop-color="#38BDF8"/>
                                        <stop offset="100%" stop-color="#A78BFA"/>
                                    </linearGradient>
                                    <radialGradient id="fp" cx="50%" cy="45%" r="50%">
                                        <stop offset="0%" stop-color="#34D399"/>
                                        <stop offset="60%" stop-color="#06B6D4"/>
                                        <stop offset="100%" stop-color="#3B82F6"/>
                                    </radialGradient>
                                    <linearGradient id="fpl" x1="15" y1="90" x2="105" y2="90" gradientUnits="userSpaceOnUse">
                                        <stop offset="0%" stop-color="#60A5FA" stop-opacity="0"/>
                                        <stop offset="20%" stop-color="#60A5FA"/>
                                        <stop offset="50%" stop-color="#A78BFA"/>
                                        <stop offset="80%" stop-color="#34D399"/>
                                        <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
                                    </linearGradient>
                                    <filter id="fg"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                                </defs>
                                <path d="M60 12L18 30v24c0 24 17 40 42 48 25-8 42-24 42-48V30L60 12z" fill="url(#fsf)" stroke="url(#fs)" stroke-width="2" stroke-linejoin="round"/>
                                <path d="M32 58c0 0 11-16 28-16s28 16 28 16-11 16-28 16-28-16-28-16z" fill="none" stroke="url(#fe)" stroke-width="2.5" stroke-linecap="round" filter="url(#fg)"/>
                                <circle cx="60" cy="58" r="7" fill="url(#fp)" opacity="0.9"/>
                                <circle cx="60" cy="58" r="3.5" fill="#080A12"/>
                                <circle cx="57" cy="55" r="1.5" fill="white" opacity="0.7"/>
                                <path d="M18 92h12l4-8 6 16 6-12 4 8 6-6 4 4h16" stroke="url(#fpl)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" filter="url(#fg)"/>
                            </svg>
                        </div>
                        <span class="text-base font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">AgentWatch</span>
                    </div>
                    <p class="text-[13px] text-[var(--text-muted)] max-w-xs leading-relaxed">Proactive LLM governance. Prevent runaway agents, enforce budgets, and stay compliant — all at the edge.</p>
                </div>
                <div>
                    <h4 class="text-[11px] font-mono font-semibold text-[var(--text-dim)] uppercase tracking-wider mb-3">Product</h4>
                    <ul class="space-y-2 text-[13px] text-[var(--text-muted)]">
                        <li><a href="#features" class="footer-link hover:text-white transition-colors">Features</a></li>
                        <li><a href="#pricing" class="footer-link hover:text-white transition-colors">Pricing</a></li>
                        <li><a href="#how-it-works" class="footer-link hover:text-white transition-colors">How it Works</a></li>
                        <li><a href="mailto:mohil.sharma@agent-watch.dev" class="footer-link hover:text-white transition-colors">Contact</a></li>
                    </ul>
                </div>
                <div>
                    <h4 class="text-[11px] font-mono font-semibold text-[var(--text-dim)] uppercase tracking-wider mb-3">Legal</h4>
                    <ul class="space-y-2 text-[13px] text-[var(--text-muted)]">
                        <li><button onclick="openModal('privacyModal')" class="footer-link hover:text-white transition-colors text-left">Privacy Policy</button></li>
                        <li><button onclick="openModal('termsModal')" class="footer-link hover:text-white transition-colors text-left">Terms & Conditions</button></li>
                        <li><button onclick="openModal('refundModal')" class="footer-link hover:text-white transition-colors text-left">Refund Policy</button></li>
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

    <div id="accessModal" class="modal fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
        <div class="absolute inset-0 bg-black/70 backdrop-blur-sm" onclick="closeModal('accessModal')"></div>
        <div class="modal-inner relative bg-[var(--surface)] border border-[var(--border)] rounded-lg w-full max-w-md max-h-[90vh] sm:max-h-[85vh] flex flex-col shadow-2xl text-left">
            <div class="p-4 sm:p-5 border-b border-[var(--border)] flex justify-between items-center">
                <h2 class="text-lg font-bold">Get Started</h2>
                <button onclick="closeModal('accessModal')" class="text-[var(--text-muted)] hover:text-white p-1.5 rounded transition-colors" data-cursor-hover><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 18L18 6M6 6l12 12"/></svg></button>
            </div>
            <div class="p-4 sm:p-5 overflow-y-auto text-[13px] text-[var(--text-dim)] leading-relaxed">
                <!-- Step 1: Plan Selection -->
                <div id="step-plan">
                    <p class="mb-4 text-[var(--text)] font-medium">Choose your plan:</p>
                    <div class="space-y-2 mb-6">
                        <label class="plan-option flex items-center gap-3 p-3 rounded-lg border border-[var(--border)] cursor-pointer transition-all hover:border-[var(--blue)]" data-plan="free_audit">
                            <input type="radio" name="plan" value="free_audit" class="hidden">
                            <div class="w-4 h-4 rounded-full border-2 border-[var(--text-muted)] flex items-center justify-center shrink-0"><div class="w-2 h-2 rounded-full bg-[var(--blue)] hidden"></div></div>
                            <div>
                                <div class="text-sm font-semibold text-[var(--text)]">48-Hour Free Audit</div>
                                <div class="text-[11px] text-[var(--text-muted)]">See your token burn — no commitment</div>
                            </div>
                        </label>
                        <label class="plan-option flex items-center gap-3 p-3 rounded-lg border border-[var(--border)] cursor-pointer transition-all hover:border-[var(--blue)]" data-plan="starter">
                            <input type="radio" name="plan" value="starter" class="hidden">
                            <div class="w-4 h-4 rounded-full border-2 border-[var(--text-muted)] flex items-center justify-center shrink-0"><div class="w-2 h-2 rounded-full bg-[var(--blue)] hidden"></div></div>
                            <div>
                                <div class="text-sm font-semibold text-[var(--text)]">Starter — $299/mo</div>
                                <div class="text-[11px] text-[var(--text-muted)]">1 project, unlimited sessions</div>
                            </div>
                        </label>
                        <label class="plan-option flex items-center gap-3 p-3 rounded-lg border border-[var(--border)] cursor-pointer transition-all hover:border-[var(--blue)]" data-plan="growth">
                            <input type="radio" name="plan" value="growth" class="hidden">
                            <div class="w-4 h-4 rounded-full border-2 border-[var(--text-muted)] flex items-center justify-center shrink-0"><div class="w-2 h-2 rounded-full bg-[var(--blue)] hidden"></div></div>
                            <div>
                                <div class="text-sm font-semibold text-[var(--text)]">Growth — $699/mo</div>
                                <div class="text-[11px] text-[var(--text-muted)]">5 projects, advanced anomaly rules</div>
                            </div>
                        </label>
                        <label class="plan-option flex items-center gap-3 p-3 rounded-lg border border-[var(--border)] cursor-pointer transition-all hover:border-[var(--blue)]" data-plan="scale">
                            <input type="radio" name="plan" value="scale" class="hidden">
                            <div class="w-4 h-4 rounded-full border-2 border-[var(--text-muted)] flex items-center justify-center shrink-0"><div class="w-2 h-2 rounded-full bg-[var(--blue)] hidden"></div></div>
                            <div>
                                <div class="text-sm font-semibold text-[var(--text)]">Scale — $1,499/mo</div>
                                <div class="text-[11px] text-[var(--text-muted)]">Unlimited, SOC 2 exports, priority support</div>
                            </div>
                        </label>
                    </div>
                    <button onclick="showStep('form')" class="btn-primary w-full" id="planNextBtn" disabled>Continue</button>
                </div>

                <!-- Step 2: Contact Form -->
                <div id="step-form" class="hidden">
                    <div class="flex items-center gap-2 mb-4">
                        <button onclick="showStep('plan')" class="text-[var(--text-muted)] hover:text-white transition-colors">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
                        </button>
                        <span class="text-[11px] text-[var(--text-muted)]" id="selectedPlanLabel">Selected: Free Audit</span>
                    </div>
                    <form id="accessForm" onsubmit="return handleAccessSubmit(event)" class="space-y-3">
                        <div>
                            <label class="block text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-1.5">Full Name</label>
                            <input type="text" name="name" required class="w-full bg-black/30 border border-[var(--border)] rounded px-3 py-2 text-[var(--text)] focus:outline-none focus:border-[var(--blue)] transition-colors" placeholder="e.g. Sam Altman">
                        </div>
                        <div>
                            <label class="block text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-1.5">Work Email</label>
                            <input type="email" name="email" required class="w-full bg-black/30 border border-[var(--border)] rounded px-3 py-2 text-[var(--text)] focus:outline-none focus:border-[var(--blue)] transition-colors" placeholder="e.g. sam@openai.com">
                        </div>
                        <div>
                            <label class="block text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-1.5">Company Name</label>
                            <input type="text" name="company" required class="w-full bg-black/30 border border-[var(--border)] rounded px-3 py-2 text-[var(--text)] focus:outline-none focus:border-[var(--blue)] transition-colors" placeholder="e.g. OpenAI">
                        </div>
                        <div>
                            <label class="block text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-1.5">Est. Monthly LLM Spend</label>
                            <select name="spend" class="w-full bg-black/30 border border-[var(--border)] rounded px-3 py-2 text-[var(--text)] focus:outline-none focus:border-[var(--blue)] transition-colors">
                                <option value="<$5k">&lt;$5,000</option>
                                <option value="$5k-$25k">$5,000 - $25,000</option>
                                <option value="$25k+">$25,000+</option>
                            </select>
                        </div>
                        <input type="hidden" name="plan" id="planInput" value="">
                        <div id="formError" class="hidden text-xs" style="color:var(--red);"></div>
                        <div id="formSuccess" class="hidden text-xs" style="color:var(--green);">Request sent! We'll be in touch within 24 hours.</div>
                        <button type="submit" id="formSubmitBtn" class="btn-primary w-full !mt-4" data-cursor-hover>Submit Request</button>
                    </form>
                </div>
            </div>
        </div>
    </div>

    <script>
    (function(){
        // ── Plan Selection & Lead Capture ──
        let selectedPlan = '';

        window.showStep = function(step) {
            document.getElementById('step-plan').classList.toggle('hidden', step !== 'plan');
            document.getElementById('step-form').classList.toggle('hidden', step !== 'form');
            if (step === 'form') {
                document.getElementById('planInput').value = selectedPlan;
                const labels = { free_audit: 'Free Audit', starter: 'Starter ($299/mo)', growth: 'Growth ($699/mo)', scale: 'Scale ($1,499/mo)' };
                document.getElementById('selectedPlanLabel').textContent = 'Selected: ' + (labels[selectedPlan] || 'Free Audit');
            }
        };

        document.querySelectorAll('.plan-option').forEach(opt => {
            opt.addEventListener('click', function() {
                document.querySelectorAll('.plan-option').forEach(o => o.classList.remove('selected'));
                this.classList.add('selected');
                this.querySelector('input').checked = true;
                selectedPlan = this.dataset.plan;
                document.getElementById('planNextBtn').disabled = false;
            });
        });

        // Pre-select plan from CTA button data attribute
        window.openModal = function(id, plan) {
            document.getElementById(id).classList.add('active');
            document.body.style.overflow = 'hidden';
            if (plan) {
                selectedPlan = plan;
                const radio = document.querySelector('.plan-option[data-plan="' + plan + '"]');
                if (radio) { radio.click(); }
            } else {
                showStep('plan');
                selectedPlan = '';
                document.getElementById('planNextBtn').disabled = true;
                document.querySelectorAll('.plan-option input').forEach(i => i.checked = false);
                document.querySelectorAll('.plan-option').forEach(o => o.classList.remove('selected'));
            }
        };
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

        // ── Scroll Reveal (enhanced) ──
        const obs = new IntersectionObserver(entries => {
            entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
        }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
        document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .line-reveal').forEach(el => obs.observe(el));

        // ── 3D Tilt on Cards ──
        if (window.matchMedia('(hover: hover)').matches) {
            document.querySelectorAll('.tilt-card').forEach(card => {
                card.addEventListener('mousemove', e => {
                    const rect = card.getBoundingClientRect();
                    const x = (e.clientX - rect.left) / rect.width - 0.5;
                    const y = (e.clientY - rect.top) / rect.height - 0.5;
                    card.style.transform = 'perspective(800px) rotateY(' + (x * 6) + 'deg) rotateX(' + (-y * 6) + 'deg) translateY(-3px)';
                });
                card.addEventListener('mouseleave', () => {
                    card.style.transform = 'perspective(800px) rotateY(0deg) rotateX(0deg) translateY(0px)';
                });
            });
        }

        // ── Animated Counters ──
        function animateCounter(el, target, prefix, suffix, duration) {
            const start = 0;
            const startTime = performance.now();
            function update(now) {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = Math.round(start + (target - start) * eased);
                el.textContent = (prefix || '') + current.toLocaleString() + (suffix || '');
                if (progress < 1) requestAnimationFrame(update);
            }
            requestAnimationFrame(update);
        }

        const counterObs = new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting && !e.target.dataset.counted) {
                    e.target.dataset.counted = 'true';
                    const target = parseInt(e.target.dataset.target);
                    const prefix = e.target.dataset.prefix || '';
                    const suffix = e.target.dataset.suffix || '';
                    animateCounter(e.target, target, prefix, suffix, 1500);
                }
            });
        }, { threshold: 0.3 });
        document.querySelectorAll('[data-counter]').forEach(el => counterObs.observe(el));

        // ── Scroll Parallax ──
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    const scrollY = window.scrollY;
                    document.querySelectorAll('.parallax-slow').forEach(el => {
                        const speed = parseFloat(el.dataset.parallax) || 0.1;
                        const rect = el.getBoundingClientRect();
                        if (rect.top < window.innerHeight && rect.bottom > 0) {
                            el.style.transform = 'translateY(' + (scrollY * speed * -0.3) + 'px)';
                        }
                    });
                    ticking = false;
                });
                ticking = true;
            }
        });

        // ── Typing Headline Effect ──
        const heroHeadline = document.querySelector('.typing-headline');
        if (heroHeadline) {
            const text = heroHeadline.dataset.text;
            heroHeadline.textContent = '';
            heroHeadline.style.opacity = '1';
            let i = 0;
            function typeChar() {
                if (i < text.length) {
                    heroHeadline.textContent += text[i];
                    i++;
                    setTimeout(typeChar, 40 + Math.random() * 30);
                }
            }
            setTimeout(typeChar, 800);
        }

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

        // ── Dashboard Animated Counters ──
        const budgetFill = document.getElementById('budgetFill');
        const budgetLabel = document.getElementById('budgetLabel');
        const iterCount = document.getElementById('iterCount');
        const tokenCount = document.getElementById('tokenCount');
        if (budgetFill && iterCount && tokenCount) {
            let currentBudget = 0;
            const targetBudget = 71;
            let currentIter = 0;
            const targetIter = 147;
            let currentTokens = 0;
            const targetTokens = 284;
            function animateCounters() {
                const speed = 0.02;
                currentBudget += (targetBudget - currentBudget) * speed;
                currentIter += (targetIter - currentIter) * speed;
                currentTokens += (targetTokens - currentTokens) * speed;
                budgetFill.style.width = Math.round(currentBudget) + '%';
                iterCount.textContent = Math.round(currentIter);
                tokenCount.textContent = Math.round(currentTokens) + 'K';
                if (Math.abs(currentBudget - targetBudget) > 0.5 || Math.abs(currentIter - targetIter) > 0.5) {
                    requestAnimationFrame(animateCounters);
                }
            }
            const dashObs = new IntersectionObserver(entries => {
                if (entries[0].isIntersecting) { animateCounters(); dashObs.disconnect(); }
            }, { threshold: 0.3 });
            dashObs.observe(budgetFill.closest('.glass'));
        }

        // ── Navbar scroll ──
        window.addEventListener('scroll', () => {
            const nav = document.querySelector('nav');
            if (nav) {
                if (window.scrollY > 50) {
                    nav.classList.add('nav-scrolled');
                    nav.style.borderBottomColor = 'var(--border)';
                } else {
                    nav.classList.remove('nav-scrolled');
                    nav.style.borderBottomColor = 'transparent';
                }
            }
        });

        // ── Architecture stats reveal ──
        const archObs = new IntersectionObserver(entries => {
            entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
        }, { threshold: 0.3 });
        document.querySelectorAll('.arch-stat').forEach(el => archObs.observe(el));

        // ── Smooth scroll ──
        document.querySelectorAll('a[href^="#"]').forEach(a => {
            a.addEventListener('click', function(e) {
                e.preventDefault();
                const t = document.querySelector(this.getAttribute('href'));
                if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });

        // ── Modal ──
        window.closeModal = function(id) { document.getElementById(id).classList.remove('active'); document.body.style.overflow = ''; };
        document.addEventListener('keydown', e => { if (e.key === 'Escape') document.querySelectorAll('.modal.active').forEach(m => closeModal(m.id)); });

        window.handleAccessSubmit = async function(e) {
            e.preventDefault();
            const form = document.getElementById('accessForm');
            const btn = document.getElementById('formSubmitBtn');
            const errEl = document.getElementById('formError');
            const okEl = document.getElementById('formSuccess');
            errEl.classList.add('hidden');
            okEl.classList.add('hidden');

            const data = Object.fromEntries(new FormData(form));
            btn.textContent = 'Sending...';
            btn.disabled = true;

            try {
                const resp = await fetch('/v1/contact', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data),
                });
                if (!resp.ok) throw new Error('Failed');
                okEl.classList.remove('hidden');
                form.reset();
            } catch {
                errEl.textContent = 'Something went wrong. Please try again or email mohil.sharma@agent-watch.dev directly.';
                errEl.classList.remove('hidden');
            } finally {
                btn.textContent = 'Submit Request';
                btn.disabled = false;
            }
            return false;
        };

        // ── Code Language Toggle ──
        window.toggleLang = function(lang) {
            const pyBtn = document.getElementById('btn-py');
            const tsBtn = document.getElementById('btn-ts');
            const pyCode = document.getElementById('code-py');
            const tsCode = document.getElementById('code-ts');
            if (lang === 'py') {
                pyBtn.className = 'text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-white transition-colors';
                tsBtn.className = 'text-[10px] font-mono px-2 py-0.5 rounded text-[var(--text-muted)] hover:text-white transition-colors';
                pyCode.classList.remove('hidden');
                tsCode.classList.add('hidden');
            } else {
                tsBtn.className = 'text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-white transition-colors';
                pyBtn.className = 'text-[10px] font-mono px-2 py-0.5 rounded text-[var(--text-muted)] hover:text-white transition-colors';
                tsCode.classList.remove('hidden');
                pyCode.classList.add('hidden');
            }
        };
    })();
    </script>
</body>
</html>`;
