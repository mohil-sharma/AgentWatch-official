export const landingHtml = `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AgentWatch | Prevent runaway LLM agent loops</title>
    <meta name="description" content="AgentWatch stops runaway LLM agent loops from burning budget before it starts. Session tracking, budget enforcement, and anomaly detection.">
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: { sans: ['Inter', 'sans-serif'] },
                    colors: {
                        dark: '#0B0D17',
                        surface: '#151828',
                        surfaceHover: '#1E2235',
                        brand: { 400: '#60A5FA', 500: '#3B82F6', 600: '#2563EB' }
                    }
                }
            }
        }
    </script>
    <style>
        body { background-color: #0B0D17; color: #FFFFFF; font-family: 'Inter', sans-serif; }
        .glass-panel {
            background: rgba(21, 24, 40, 0.6);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            border: 1px solid rgba(255, 255, 255, 0.08);
        }
        .text-gradient {
            background: linear-gradient(135deg, #60A5FA 0%, #A78BFA 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        /* Modal transitions */
        .modal { opacity: 0; pointer-events: none; transition: opacity 0.3s ease; }
        .modal.active { opacity: 1; pointer-events: auto; }
        .modal-content { transform: scale(0.95) translateY(10px); transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .modal.active .modal-content { transform: scale(1) translateY(0); }
    </style>
</head>
<body class="antialiased min-h-screen flex flex-col relative overflow-x-hidden">
    <!-- Background Glows -->
    <div class="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none"></div>
    <div class="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none"></div>

    <nav class="w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center relative z-10">
        <div class="text-2xl font-bold tracking-tight flex items-center gap-2">
            <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
            </div>
            AgentWatch
        </div>
        <a href="#pricing" class="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-sm font-medium transition-all hover:scale-105 active:scale-95">View Pricing</a>
    </nav>

    <main class="flex-grow w-full max-w-7xl mx-auto px-6 pt-20 pb-24 relative z-10">
        
        <!-- Hero Section -->
        <section class="text-center max-w-4xl mx-auto mb-32">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-8">
                <span class="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span> Edge Network Live
            </div>
            <h1 class="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
                Stop runaway LLM agents <br class="hidden md:block"/>from <span class="text-gradient">burning your budget.</span>
            </h1>
            <p class="text-xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
                Agent loops fail exponentially, not linearly. AgentWatch enforces strict server-side session budgets before the API calls are ever made.
            </p>
            <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a href="#pricing" class="w-full sm:w-auto px-8 py-4 rounded-full bg-gradient-to-r from-blue-600 to-blue-500 text-white font-semibold text-lg shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:-translate-y-0.5 transition-all">Start 48-Hour Audit</a>
            </div>
        </section>

        <!-- Benefits & How it Works -->
        <section class="grid md:grid-cols-2 gap-16 mb-32 items-center">
            <div class="space-y-12">
                <div>
                    <h2 class="text-3xl font-bold mb-6">Core Capabilities</h2>
                    <div class="space-y-8">
                        <div class="flex gap-4">
                            <div class="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
                                <svg class="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                            </div>
                            <div>
                                <h3 class="text-xl font-semibold mb-2">Session Tracking</h3>
                                <p class="text-gray-400 leading-relaxed">Global state tracked across your entire agent network via sub-1ms Cloudflare KV edge storage.</p>
                            </div>
                        </div>
                        <div class="flex gap-4">
                            <div class="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
                                <svg class="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                            </div>
                            <div>
                                <h3 class="text-xl font-semibold mb-2">Budget Enforcement</h3>
                                <p class="text-gray-400 leading-relaxed">Synchronous pre-call budget ceiling check. Drops the request instantly if the session exceeds limits.</p>
                            </div>
                        </div>
                        <div class="flex gap-4">
                            <div class="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
                                <svg class="w-6 h-6 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
                            </div>
                            <div>
                                <h3 class="text-xl font-semibold mb-2">Anomaly Detection</h3>
                                <p class="text-gray-400 leading-relaxed">Identifies the 1.4x consecutive context-growth signature of a stuck loop at iteration 10, not 100.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="glass-panel p-8 rounded-2xl relative">
                <div class="absolute -top-4 -right-4 w-24 h-24 bg-blue-500/20 blur-[40px] rounded-full"></div>
                <h2 class="text-2xl font-bold mb-6">How it Works</h2>
                <div class="relative pl-8 space-y-8 before:absolute before:inset-y-0 before:left-[11px] before:w-0.5 before:bg-white/10">
                    <div class="relative">
                        <div class="absolute -left-[37px] top-1 w-6 h-6 rounded-full bg-dark border-2 border-blue-500 flex items-center justify-center text-xs font-bold text-blue-400 z-10">1</div>
                        <h4 class="font-semibold text-lg mb-1">Install the SDK</h4>
                        <p class="text-gray-400 text-sm">Two lines of code. Drop-in replacement for standard OpenAI/Anthropic clients.</p>
                    </div>
                    <div class="relative">
                        <div class="absolute -left-[37px] top-1 w-6 h-6 rounded-full bg-dark border-2 border-purple-500 flex items-center justify-center text-xs font-bold text-purple-400 z-10">2</div>
                        <h4 class="font-semibold text-lg mb-1">Route Traffic</h4>
                        <p class="text-gray-400 text-sm">Traffic flows through our ultra-low latency Cloudflare proxy for real-time validation.</p>
                    </div>
                    <div class="relative">
                        <div class="absolute -left-[37px] top-1 w-6 h-6 rounded-full bg-dark border-2 border-indigo-500 flex items-center justify-center text-xs font-bold text-indigo-400 z-10">3</div>
                        <h4 class="font-semibold text-lg mb-1">Receive Reports</h4>
                        <p class="text-gray-400 text-sm">Get automated weekly SOC 2 CC6.1 compliance and vulnerability exports directly to your inbox.</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- Pricing -->
        <section id="pricing" class="mb-32">
            <div class="text-center mb-16">
                <h2 class="text-4xl font-bold mb-4">Transparent Pricing</h2>
                <p class="text-gray-400 text-lg">No hidden overages. Lock in founding member rates for life.</p>
            </div>
            <div class="grid md:grid-cols-3 gap-8">
                <!-- Starter -->
                <div class="glass-panel rounded-3xl p-8 flex flex-col hover:border-white/20 transition-all duration-300">
                    <h3 class="text-xl font-semibold mb-2">Starter</h3>
                    <div class="text-4xl font-bold mb-2">$299<span class="text-lg text-gray-500 font-normal">/mo</span></div>
                    <p class="text-sm text-gray-400 mb-8 pb-8 border-b border-white/10">Perfect for single-project agent deployments.</p>
                    <ul class="space-y-4 mb-8 flex-grow">
                        <li class="flex items-center gap-3 text-gray-300"><svg class="w-5 h-5 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> 1 Active Project</li>
                        <li class="flex items-center gap-3 text-gray-300"><svg class="w-5 h-5 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> Unlimited Sessions</li>
                        <li class="flex items-center gap-3 text-gray-300"><svg class="w-5 h-5 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> Weekly Reports</li>
                    </ul>
                    <button onclick="alert('Stripe Integration Pending')" class="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 font-semibold transition-colors">Select Starter</button>
                </div>
                
                <!-- Growth -->
                <div class="glass-panel rounded-3xl p-8 flex flex-col border-blue-500/40 relative shadow-2xl shadow-blue-500/10 transform md:-translate-y-4">
                    <div class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs font-bold uppercase tracking-widest py-1 px-4 rounded-full">Most Popular</div>
                    <h3 class="text-xl font-semibold mb-2">Growth</h3>
                    <div class="text-4xl font-bold mb-2">$699<span class="text-lg text-gray-500 font-normal">/mo</span></div>
                    <p class="text-sm text-gray-400 mb-8 pb-8 border-b border-white/10">For scaling startups with multi-agent swarms.</p>
                    <ul class="space-y-4 mb-8 flex-grow">
                        <li class="flex items-center gap-3 text-gray-300"><svg class="w-5 h-5 text-purple-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> 5 Active Projects</li>
                        <li class="flex items-center gap-3 text-gray-300"><svg class="w-5 h-5 text-purple-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> Unlimited Sessions</li>
                        <li class="flex items-center gap-3 text-gray-300"><svg class="w-5 h-5 text-purple-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> Advanced Anomaly Rules</li>
                    </ul>
                    <button onclick="alert('Stripe Integration Pending')" class="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 font-semibold transition-colors shadow-lg shadow-blue-600/30">Select Growth</button>
                </div>

                <!-- Scale -->
                <div class="glass-panel rounded-3xl p-8 flex flex-col hover:border-white/20 transition-all duration-300">
                    <h3 class="text-xl font-semibold mb-2">Scale</h3>
                    <div class="text-4xl font-bold mb-2">$1,499<span class="text-lg text-gray-500 font-normal">/mo</span></div>
                    <p class="text-sm text-gray-400 mb-8 pb-8 border-b border-white/10">Enterprise security and compliance reporting.</p>
                    <ul class="space-y-4 mb-8 flex-grow">
                        <li class="flex items-center gap-3 text-gray-300"><svg class="w-5 h-5 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> Unlimited Projects</li>
                        <li class="flex items-center gap-3 text-gray-300"><svg class="w-5 h-5 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> Priority Support</li>
                        <li class="flex items-center gap-3 text-gray-300"><svg class="w-5 h-5 text-blue-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> SOC 2 CC6.1 Audit Exports</li>
                    </ul>
                    <button onclick="alert('Stripe Integration Pending')" class="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 font-semibold transition-colors">Select Scale</button>
                </div>
            </div>
        </section>

    </main>

    <!-- Footer & Razorpay Compliance -->
    <footer class="w-full border-t border-white/10 bg-dark/80 backdrop-blur-md py-12 relative z-10 mt-auto">
        <div class="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
            <div class="text-gray-400 text-sm text-center md:text-left">
                <p class="font-semibold text-white mb-1">AgentWatch</p>
                <p>Contact: <a href="mailto:hello@agentwatch.dev" class="text-blue-400 hover:text-blue-300">hello@agentwatch.dev</a></p>
                <p class="mt-4">&copy; 2026 Mohil Sharma. All rights reserved.</p>
            </div>
            <div class="flex gap-6 text-sm text-gray-400">
                <button onclick="openModal('privacyModal')" class="hover:text-white transition-colors">Privacy Policy</button>
                <button onclick="openModal('termsModal')" class="hover:text-white transition-colors">Terms & Conditions</button>
                <button onclick="openModal('refundModal')" class="hover:text-white transition-colors">Refund/Cancellation</button>
            </div>
        </div>
    </footer>

    <!-- Modals (Razorpay Compliance) -->
    
    <!-- Privacy Modal -->
    <div id="privacyModal" class="modal fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" onclick="closeModal('privacyModal')"></div>
        <div class="modal-content relative bg-surface border border-white/10 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
            <div class="p-6 border-b border-white/10 flex justify-between items-center">
                <h2 class="text-2xl font-bold">Privacy Policy</h2>
                <button onclick="closeModal('privacyModal')" class="text-gray-400 hover:text-white"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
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
        <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" onclick="closeModal('termsModal')"></div>
        <div class="modal-content relative bg-surface border border-white/10 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
            <div class="p-6 border-b border-white/10 flex justify-between items-center">
                <h2 class="text-2xl font-bold">Terms & Conditions</h2>
                <button onclick="closeModal('termsModal')" class="text-gray-400 hover:text-white"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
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
        <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" onclick="closeModal('refundModal')"></div>
        <div class="modal-content relative bg-surface border border-white/10 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
            <div class="p-6 border-b border-white/10 flex justify-between items-center">
                <h2 class="text-2xl font-bold">Refund & Cancellation Policy</h2>
                <button onclick="closeModal('refundModal')" class="text-gray-400 hover:text-white"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
            </div>
            <div class="p-6 overflow-y-auto text-gray-300 prose prose-invert prose-sm">
                <p>Last updated: June 2026</p>
                <h3>1. Cancellations</h3>
                <p>You may cancel your monthly or annual subscription at any time via the Stripe Billing Portal. Your service will remain active until the end of your current billing cycle.</p>
                <h3>2. Refunds</h3>
                <p>Because AgentWatch provisions high-availability infrastructure globally, we do not offer pro-rated refunds for mid-cycle cancellations. If you experience critical technical failures directly attributed to our proxy within your first 14 days, please contact hello@agentwatch.dev for a manual refund review.</p>
            </div>
        </div>
    </div>

    <script>
        function openModal(id) {
            document.getElementById(id).classList.add('active');
            document.body.style.overflow = 'hidden';
        }
        function closeModal(id) {
            document.getElementById(id).classList.remove('active');
            document.body.style.overflow = '';
        }
        
        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.active').forEach(modal => {
                    closeModal(modal.id);
                });
            }
        });
    </script>
</body>
</html>`;
