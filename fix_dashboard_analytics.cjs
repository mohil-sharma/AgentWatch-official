const fs = require('fs');
let code = fs.readFileSync('src/dashboard.ts', 'utf8');

const jsToInsert = `

        // Cost by Agent fetch
        if (isEnt) {
            tryApi('/dashboard/agent-spend?days=' + days).then(agentData => {
                if (!agentData || agentData.error) return;
                var agents = [];
                var costs = [];
                for (var i = 0; i < agentData.length; i++) {
                    agents.push(agentData[i].agent);
                    costs.push(agentData[i].cost);
                }
                initOrUpdateChart('chartCostByAgent', 'bar', {
                    labels: agents.length ? agents : ['No Data'],
                    datasets: [{
                        label: 'Cost ($)',
                        data: costs.length ? costs : [0],
                        backgroundColor: 'rgba(167, 119, 227, 0.8)',
                        borderColor: '#A777E3',
                        borderWidth: 1,
                        borderRadius: 4
                    }]
                }, {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' } },
                        x: { grid: { display: false } }
                    }
                });
            });
        }
`;

code = code.replace(
    `            });
        });

    }

    function loadEnterprise() {`,
    `            });
        });` + jsToInsert + `
    }

    function loadEnterprise() {`
);

fs.writeFileSync('src/dashboard.ts', code);
console.log("Dashboard TS updated successfully.");
