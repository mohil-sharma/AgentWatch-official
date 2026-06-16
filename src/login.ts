export const loginHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AgentWatch — Sign In</title>
    <meta name="theme-color" content="#080A12">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
        *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
        :root {
            --bg: #080A12; --surface: #0D1117; --surface-2: #111820;
            --border: rgba(255,255,255,0.06); --border-hover: rgba(255,255,255,0.12);
            --text: #E6EDF3; --text-dim: #7D8590; --text-muted: #484F58;
            --blue: #58A6FF; --purple: #BC8CFF; --green: #3FB950;
            --red: #F85149; --cyan: #39D2C0;
        }
        body {
            background: var(--bg); color: var(--text);
            font-family: 'Inter', system-ui, sans-serif;
            min-height: 100vh; display: flex; align-items: center; justify-content: center;
            overflow: hidden;
        }
        .login-container {
            width: 100%; max-width: 400px; padding: 20px; position: relative; z-index: 1;
        }
        .login-card {
            background: var(--surface); border: 1px solid var(--border); border-radius: 12px;
            padding: 40px 32px; position: relative; overflow: hidden;
        }
        .login-card::before {
            content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px;
            background: linear-gradient(90deg, transparent, var(--blue), var(--purple), transparent);
        }
        .logo { text-align: center; margin-bottom: 32px; }
        .logo-icon {
            width: 48px; height: 48px; margin: 0 auto 16px;
            background: rgba(88,166,255,0.08); border: 1px solid rgba(88,166,255,0.15);
            border-radius: 12px; display: flex; align-items: center; justify-content: center;
        }
        .logo h1 { font-size: 20px; font-weight: 700; letter-spacing: -0.02em; margin-bottom: 4px; }
        .logo p { font-size: 13px; color: var(--text-muted); }
        .form-group { margin-bottom: 20px; }
        .form-label { display: block; font-size: 12px; font-weight: 600; color: var(--text-dim); margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.05em; }
        .form-input {
            width: 100%; padding: 12px 14px; border-radius: 8px; font-size: 14px;
            font-family: 'JetBrains Mono', monospace; outline: none; transition: all 0.2s;
            background: rgba(255,255,255,0.04); border: 1px solid var(--border); color: var(--text);
        }
        .form-input:focus { border-color: var(--blue); box-shadow: 0 0 0 3px rgba(88,166,255,0.1); }
        .form-input::placeholder { color: var(--text-muted); }
        .btn-primary {
            width: 100%; padding: 12px; border-radius: 8px; font-size: 14px; font-weight: 600;
            border: none; cursor: pointer; transition: all 0.2s;
            background: var(--blue); color: #000;
        }
        .btn-primary:hover { filter: brightness(1.1); transform: translateY(-1px); }
        .btn-primary:active { transform: translateY(0); }
        .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
        .error-msg {
            font-size: 13px; color: var(--red); margin-top: 12px; text-align: center;
            display: none;
        }
        .error-msg.visible { display: block; }
        .footer-links {
            text-align: center; margin-top: 24px; font-size: 12px; color: var(--text-muted);
        }
        .footer-links a { color: var(--text-dim); text-decoration: none; transition: color 0.2s; }
        .footer-links a:hover { color: var(--text); }
        .footer-links span { margin: 0 8px; opacity: 0.3; }

        /* Background effects */
        .bg-glow {
            position: fixed; width: 400px; height: 400px; border-radius: 50%;
            filter: blur(120px); pointer-events: none; opacity: 0.08;
        }
        .bg-glow-1 { background: var(--blue); top: -10%; left: -10%; }
        .bg-glow-2 { background: var(--purple); bottom: -10%; right: -10%; }

        /* Key visibility toggle */
        .input-wrapper { position: relative; }
        .input-wrapper .toggle-vis {
            position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
            background: none; border: none; color: var(--text-muted); cursor: pointer;
            padding: 4px; font-size: 14px; line-height: 1;
        }
        .input-wrapper .toggle-vis:hover { color: var(--text-dim); }

        /* Loading spinner */
        .spinner {
            display: inline-block; width: 16px; height: 16px; border: 2px solid transparent;
            border-top-color: currentColor; border-radius: 50%; animation: spin 0.6s linear infinite;
            vertical-align: middle; margin-right: 6px;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Success state */
        .success-icon {
            width: 64px; height: 64px; margin: 0 auto 20px; border-radius: 50%;
            background: rgba(63,185,80,0.1); border: 2px solid rgba(63,185,80,0.3);
            display: flex; align-items: center; justify-content: center;
            animation: scaleIn 0.3s ease-out;
        }
        @keyframes scaleIn { from { transform: scale(0.8); opacity: 0; } to { transform: scale(1); opacity: 1; } }

        /* Reduced motion */
        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }
    </style>
</head>
<body>
    <div class="bg-glow bg-glow-1"></div>
    <div class="bg-glow bg-glow-2"></div>

    <div class="login-container">
        <div class="login-card">
            <div class="logo">
                <div class="logo-icon">
                    <svg width="24" height="24" viewBox="0 0 120 120" fill="none">
                        <path d="M60 12L18 30v24c0 24 17 40 42 48 25-8 42-24 42-48V30L60 12z" fill="rgba(88,166,255,0.15)" stroke="rgba(88,166,255,0.6)" stroke-width="2" stroke-linejoin="round"/>
                        <circle cx="60" cy="58" r="7" fill="rgba(88,166,255,0.6)"/>
                        <circle cx="60" cy="58" r="3.5" fill="#080A12"/>
                    </svg>
                </div>
                <h1>AgentWatch</h1>
                <p>Sign in with your API key</p>
            </div>

            <form id="loginForm" onsubmit="return handleLogin(event)">
                <div class="form-group">
                    <label class="form-label" for="apiKey">API Key</label>
                    <div class="input-wrapper">
                        <input type="password" id="apiKey" class="form-input" placeholder="aw_live_..." autocomplete="off" spellcheck="false">
                        <button type="button" class="toggle-vis" onclick="toggleKeyVisibility()" aria-label="Toggle key visibility">
                            <span id="eyeIcon">👁</span>
                        </button>
                    </div>
                </div>
                <button type="submit" id="submitBtn" class="btn-primary">Sign In</button>
                <div id="errorMsg" class="error-msg">Invalid API key or connection failed</div>
            </form>

            <div class="footer-links">
                <a href="/">Home</a>
                <span>·</span>
                <a href="https://docs.agent-watch.dev">Docs</a>
                <span>·</span>
                <a href="/#pricing">Request Access</a>
            </div>
        </div>
    </div>

    <script>
    // Check for key in URL: /login?key=aw_live_xxx
    const urlKey = new URLSearchParams(window.location.search).get('key');
    if (urlKey) {
        sessionStorage.setItem('agentwatch_key', urlKey);
        window.location.href = '/v1/dashboard';
    }

    // Check if already logged in
    const existingKey = sessionStorage.getItem('agentwatch_key');
    if (existingKey) {
        window.location.href = '/v1/dashboard';
    }

    function toggleKeyVisibility() {
        const input = document.getElementById('apiKey');
        const icon = document.getElementById('eyeIcon');
        if (input.type === 'password') {
            input.type = 'text';
            icon.textContent = '🔒';
        } else {
            input.type = 'password';
            icon.textContent = '👁';
        }
    }

    async function handleLogin(e) {
        e.preventDefault();
        const val = document.getElementById('apiKey').value.trim();
        if (!val) return false;

        const btn = document.getElementById('submitBtn');
        const errorEl = document.getElementById('errorMsg');
        const origText = btn.textContent;

        btn.innerHTML = '<span class="spinner"></span> Verifying...';
        btn.disabled = true;
        errorEl.classList.remove('visible');

        try {
            const resp = await fetch('/v1/dashboard/summary?days=1', {
                headers: { 'Authorization': 'Bearer ' + val }
            });

            if (!resp.ok) {
                errorEl.textContent = resp.status === 401
                    ? 'Invalid API key. Check your key and try again.'
                    : 'Connection failed. Please try again.';
                errorEl.classList.add('visible');
                btn.textContent = origText;
                btn.disabled = false;
                return false;
            }

            // Success — store key and redirect
            sessionStorage.setItem('agentwatch_key', val);
            window.location.href = '/v1/dashboard';

        } catch (err) {
            errorEl.textContent = 'Network error. Check your connection.';
            errorEl.classList.add('visible');
            btn.textContent = origText;
            btn.disabled = false;
        }
        return false;
    }

    // Focus the input on load
    document.getElementById('apiKey').focus();
    </script>
</body>
</html>`;
