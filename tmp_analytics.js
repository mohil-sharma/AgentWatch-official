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

        tryApi('/dashboard/analytics/advanced?days=' + days).then(data => {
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
                labels: ['Default'],
                datasets: [{
                    label: 'Cost ($)',
                    data: [totalCost],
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
        });
    }

    function loadShadowAI(days) {
