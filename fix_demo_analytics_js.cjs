const fs = require('fs');

let demoCode = fs.readFileSync('src/demo.ts', 'utf8');

const jsToInsert = `

            // Cost by Agent (Mock Data)
            var ctxAgent = document.getElementById('chartCostByAgent');
            if (ctxAgent) {
                new Chart(ctxAgent, {
                    type: 'bar',
                    data: {
                        labels: ['marketing-agent', 'support-bot', 'sales-assistant', 'dev-helper', 'data-scraper'],
                        datasets: [{
                            label: 'Cost ($)',
                            data: [12.45, 8.30, 5.20, 2.15, 0.90],
                            backgroundColor: 'rgba(167, 119, 227, 0.8)',
                            borderColor: '#A777E3',
                            borderWidth: 1,
                            borderRadius: 4
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: {
                            y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' } },
                            x: { grid: { display: false } }
                        }
                    }
                });
            }

            // Provider Dependency Map (Mock Data)
            var depTbody = document.getElementById('dependencyMapTableBody');
            if (depTbody) {
                var depMap = [
                    { team: 'marketing', provider: 'openai', model: 'gpt-4o', requests: 1240, cost: 14.50 },
                    { team: 'support', provider: 'anthropic', model: 'claude-3-5-sonnet-20240620', requests: 850, cost: 8.20 },
                    { team: 'engineering', provider: 'openai', model: 'gpt-3.5-turbo', requests: 4200, cost: 5.10 },
                    { team: 'sales', provider: 'gemini', model: 'gemini-1.5-pro', requests: 310, cost: 1.20 }
                ];
                depTbody.innerHTML = depMap.map(function(d) {
                    var pClass = 'provider-' + d.provider;
                    return '<tr>' +
                        '<td><div class="font-semibold" style="color:var(--text)">' + d.team + '</div></td>' +
                        '<td><span class="provider-badge ' + pClass + '">' + d.provider + '</span></td>' +
                        '<td><div class="font-mono text-[11px]" style="color:var(--text-dim)">' + d.model + '</div></td>' +
                        '<td style="text-align:right"><div class="font-mono">' + d.requests.toLocaleString() + '</div></td>' +
                        '<td style="text-align:right"><div class="font-mono font-semibold" style="color:var(--text)">$' + d.cost.toFixed(4) + '</div></td>' +
                    '</tr>';
                }).join('');
            }
`;

demoCode = demoCode.replace(
    `            document.getElementById('costPerSession').textContent = '$0.2909';`,
    `            document.getElementById('costPerSession').textContent = '$0.2909';` + jsToInsert
);

fs.writeFileSync('src/demo.ts', demoCode);
console.log("Mock JS inserted successfully in demo.ts.");
