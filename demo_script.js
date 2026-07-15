        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: { sans: ['Inter', 'sans-serif'], mono: ['JetBrains Mono', 'monospace'] }
                }
            }
        }
    function demoAlert(msg) { alert(msg); }
    var _dmo = 'Demo mode: actions disabled';

    let currentTab = 'sessions';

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

        
        var mockData = {
            traffic: [],
            costByModel: [
                { model: 'gpt-4o', cost: 82.40 },
                { model: 'claude-sonnet-4', cost: 45.20 },
                { model: 'gemini-2.5-flash', cost: 20.10 },
                { model: 'gpt-4o-mini', cost: 12.80 },
                { model: 'llama-3.3-70b', cost: 5.30 }
            ],
            latencyByProvider: [
                { provider: 'openai', latency: 450 },
                { provider: 'anthropic', latency: 380 },
                { provider: 'gemini', latency: 310 },
                { provider: 'groq', latency: 180 }
            ],
            tokens: { prompt: 6500000, completion: 4200000 },
            governanceActions: { allowed: 138420, warned: 2847, blocked: 783 },
            costByTeam: [
                { team: 'Frontend', cost: 120.40 },
                { team: 'Data Science', cost: 85.10 },
                { team: 'Backend', cost: 28.90 },
                { team: 'Marketing', cost: 11.11 }
            ],
            dependencyMap: [
                { team: 'Frontend', provider: 'openai', model: 'gpt-4o', request_count: 42100, cost: 42.10 },
                { team: 'Data Science', provider: 'anthropic', model: 'claude-sonnet-4', request_count: 15400, cost: 85.10 },
                { team: 'Backend', provider: 'openai', model: 'gpt-4o-mini', request_count: 85400, cost: 28.90 }
            ]
        };
        for (var i = days; i >= 1; i--) {
            var d = new Date(Date.now() - i * 86400000);
            mockData.traffic.push({
                date: (d.getMonth() + 1) + '/' + d.getDate(),
                requests: Math.floor(Math.random() * 8000) + 4000,
                sessions: Math.floor(Math.random() * 80) + 40
            });
        }
        
        Promise.resolve(mockData).then(data => {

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

            if (!data.traffic || data.traffic.length === 0) {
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
            animateCounter(document.getElementById('costPerSession'), costPerSession, '(days) {
        loadAdvancedAnalytics(days);
    }

    // --- Refresh ---
    
    function renderSummary() {
        if(document.getElementById('statCost')) document.getElementById('statCost').textContent = '$1,245.50';
        if(document.getElementById('statRequests')) document.getElementById('statRequests').textContent = '4.2M';
        if(document.getElementById('statSessions')) document.getElementById('statSessions').textContent = '12.4K';
        if(document.getElementById('statErrors')) document.getElementById('statErrors').textContent = '0.01%';
        if(document.getElementById('trendCost')) document.getElementById('trendCost').innerHTML = '<span style="color:var(--green)">+12%</span> <span class="text-[10px] text-[var(--text-muted)] ml-1">vs last week</span>';
        if(document.getElementById('trendRequests')) document.getElementById('trendRequests').innerHTML = '<span style="color:var(--green)">+5%</span> <span class="text-[10px] text-[var(--text-muted)] ml-1">vs last week</span>';
        if(document.getElementById('trendSessions')) document.getElementById('trendSessions').innerHTML = '<span style="color:var(--green)">+8%</span> <span class="text-[10px] text-[var(--text-muted)] ml-1">vs last week</span>';
        if(document.getElementById('trendErrors')) document.getElementById('trendErrors').innerHTML = '<span style="color:var(--green)">-2%</span> <span class="text-[10px] text-[var(--text-muted)] ml-1">vs last week</span>';
    }
    
    function renderShadowAI() {
        const tbody = document.getElementById('shadowAIBody');
        if(tbody) {
            tbody.innerHTML = '<tr><td>Marketing</td><td>ChatGPT Plus</td><td><span class="badge badge-warning">Medium Risk</span></td><td>14</td><td>$280.00</td></tr><tr><td>Engineering</td><td>GitHub Copilot</td><td><span class="badge badge-safe">Approved</span></td><td>42</td><td>$420.00</td></tr><tr><td>Sales</td><td>Jasper AI</td><td><span class="badge badge-blocked">Blocked</span></td><td>0</td><td>$0.00</td></tr>';
        }
    }

    document.body.className = 'min-h-screen flex flex-col md:flex-row text-[13px] bg-[var(--bg)] pro-theme';

    function refreshAll() {
        document.getElementById('lastUpdated').textContent = 'Refreshing...';
        setTimeout(function() {
            renderSummary();
            renderShadowAI();
            renderSessions();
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
            document.getElementById('lastUpdated').textContent = 'Updated ' + new Date().toLocaleTimeString();
        }, 300);
    }

    // Initial render
    refreshAll();
    setInterval(refreshAll, 60000);
