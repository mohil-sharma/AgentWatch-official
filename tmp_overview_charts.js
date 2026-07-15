                let overviewCharts = {};
    function renderOverviewCharts() {
        // Model Distribution Donut Chart
        const ctxModel = document.getElementById('chartModelDistribution');
        if (ctxModel && !overviewCharts.model) {
            const ctx = ctxModel.getContext('2d');
            const grad1 = ctx.createLinearGradient(0, 0, 0, 300); grad1.addColorStop(0, '#58A6FF'); grad1.addColorStop(1, 'rgba(88,166,255,0.4)');
            const grad2 = ctx.createLinearGradient(0, 0, 0, 300); grad2.addColorStop(0, '#BC8CFF'); grad2.addColorStop(1, 'rgba(188,140,255,0.4)');
            const grad3 = ctx.createLinearGradient(0, 0, 0, 300); grad3.addColorStop(0, '#39D2C0'); grad3.addColorStop(1, 'rgba(57,210,192,0.4)');
            const grad4 = ctx.createLinearGradient(0, 0, 0, 300); grad4.addColorStop(0, '#D29922'); grad4.addColorStop(1, 'rgba(210,153,34,0.4)');
            const grad5 = ctx.createLinearGradient(0, 0, 0, 300); grad5.addColorStop(0, '#F85149'); grad5.addColorStop(1, 'rgba(248,81,73,0.4)');

            // Drop shadow plugin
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
        const ctxTeam = document.getElementById('chartSpendByTeam');
        if (ctxTeam && !overviewCharts.team) {
            const ctx = ctxTeam.getContext('2d');
            const barGrad1 = ctx.createLinearGradient(0, 0, 0, 300); barGrad1.addColorStop(0, '#58A6FF'); barGrad1.addColorStop(1, 'rgba(88,166,255,0.2)');
            const barGrad2 = ctx.createLinearGradient(0, 0, 0, 300); barGrad2.addColorStop(0, '#BC8CFF'); barGrad2.addColorStop(1, 'rgba(188,140,255,0.2)');
            const barGrad3 = ctx.createLinearGradient(0, 0, 0, 300); barGrad3.addColorStop(0, '#39D2C0'); barGrad3.addColorStop(1, 'rgba(57,210,192,0.2)');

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
