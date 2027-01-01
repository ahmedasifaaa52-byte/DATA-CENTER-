// Power page. "power" data powerdata.js se aata hai, jo C program banata hai.

function update() {

function kw(watts) { return (watts / 1000).toFixed(2) + ' kW'; }

setText('pTotal', kw(power.total));
setText('pEnergy', power.energy + ' kWh');
setText('pBill', 'Rs ' + power.bill);
setText('pCo2', power.co2 + ' kg');
setText('pIt', kw(power.it));
setText('pCooling', kw(power.cooling));
setText('pOthers', kw(power.others));

// Limit se upar hai ya nahi
const over = power.total > power.limit;
setText('limitBadge', (over ? 'Limit se zyada' : 'Normal') + ' (Limit ' + kw(power.limit) + ')');
document.getElementById('limitBadge').className = 'badge ' + (over ? 'critical' : 'resolved');

// Donut
const itShare = power.total ? Math.round(power.it * 100 / power.total) : 0;
const coolShare = power.total ? Math.round(power.cooling * 100 / power.total) : 0;
setText('itShare', itShare + '%');
document.getElementById('shareRing').style.background = 'conic-gradient(var(--accent) 0 ' + itShare +
  '%, var(--slate) 0 ' + (itShare + coolShare) + '%, var(--light) 0)';

// Har server ki bijli
const highest = Math.max.apply(null, power.servers.map(function (s) { return s.watts; }).concat(1));

document.getElementById('serverList').innerHTML = '';

power.servers.forEach(function (s) {
  const row = document.createElement('div');
  row.className = 'power-row';
  row.innerHTML = '<b></b><u><s class="blue" style="width:' + (s.watts * 100 / highest) + '%"></s></u><span>' + s.watts + ' W</span>';
  row.querySelector('b').textContent = s.name;
  document.getElementById('serverList').appendChild(row);
});

document.getElementById('refreshBtn').onclick = function () { location.reload(); };

showIcons();

// Power ki history (C se)
const demand = sim.power.map(function (w) { return w / 1000; });

chart('trend', {
  type: 'line',
  data: {
    labels: timeLabels(sim.power),
    datasets: [
      { label: 'Total Power (kW)', data: demand, borderColor: theme.accent, backgroundColor: theme.accent + '30', fill: true, tension: 0.4, pointRadius: 0, borderWidth: 2 },
      { label: 'Limit (kW)', data: demand.map(function () { return power.limit / 1000; }), borderColor: theme.bad, borderDash: [6, 6], pointRadius: 0, borderWidth: 2 }
    ]
  },
  options: {
    animation: chartAnimation,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: theme.text } } },
    scales: {
      x: { grid: { color: theme.grid }, ticks: { color: theme.muted } },
      y: { min: 0, grid: { color: theme.grid }, ticks: { color: theme.muted } }
    }
  }
});
}
update();
