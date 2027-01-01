// Dashboard. Saare numbers C program se aate hain (simulation).

function update() {

setText('total', total);
setText('total2', total);
setText('online', online);
setText('offline', offline);
setText('warning', warning);
setText('critical', critical);
setText('dPower', (power.total / 1000).toFixed(2) + ' kW');
setText('dCooling', cooling.load + '%');
setText('dInlet', cooling.inlet + ' \u00B0C');
setText('dOutlet', cooling.outlet + ' \u00B0C');
setText('dChillers', cooling.working + ' / 3');
setText('dTraffic', last(sim.inbound));
setText('dUptime', sim.uptime.toFixed(2) + '%');

document.getElementById('dCoolState').className = 'badge resolved';
setText('dCoolState', 'Optimal');
setText('dPue', power.pue.toFixed(2));
setText('dRating', power.rating);
setText('dAccuracy', power.accuracy + '%');

if (cooling.load > 100 || cooling.working < 3) {
  setText('dCoolState', cooling.load > 100 ? 'Danger' : 'Check');
  document.getElementById('dCoolState').className = 'badge ' + (cooling.load > 100 ? 'critical' : 'warning');
}

// Health = theek chalne wale servers (Online + Warning)
const health = total ? Math.round((online + warning) * 100 / total) : 0;
setText('health', health + '%');
setText('healthText', health >= 90 ? 'Healthy' : 'Attention');

function ringColor(id, parts) {
  let start = 0;
  const list = [];
  parts.forEach(function (p) {
    const end = start + (total ? p[0] * 100 / total : 0);
    list.push(p[1] + ' ' + start + '% ' + end + '%');
    start = end;
  });
  document.getElementById(id).style.background = 'conic-gradient(' + list.join(',') + ')';
}

ringColor('healthRing', [[online + warning, theme.ok], [critical + offline, theme.bad]]);
ringColor('statusRing', [[online, theme.ok], [offline, theme.light], [warning, theme.warn], [critical, theme.critical]]);

// Recent Alerts: C program ke asli alarms
const box = document.getElementById('alerts');

box.innerHTML = '';

alarms.slice(0, 5).forEach(function (a) {
  const type = a.level === 'Critical' ? 'critical' : 'warning';
  const row = document.createElement('div');
  row.className = 'alert';
  row.innerHTML = '<i class="' + type + '" data-icon="alert"></i><div><span></span><small>' +
    (a.acked ? 'Seen' : 'New') + '</small></div><span class="badge ' + type + '">' + a.level + '</span>';
  row.querySelector('span').textContent = a.message + ' \u2013 ' + a.name;
  box.appendChild(row);
});
if (!alarms.length) box.textContent = 'Koi alarm nahi.';

showIcons();

// ===== Graphs =====
Chart.defaults.color = theme.text;
Chart.defaults.animation = chartAnimation;

function area(data, color) {
  return { data: data, borderColor: color, backgroundColor: color + '30', fill: true, tension: 0.4, pointRadius: 0, borderWidth: 2 };
}

function drawChart(id, labels, datasets, yAxis, showAxis) {
  chart(id, {
    type: 'line',
    data: { labels: labels, datasets: datasets },
    options: {
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { enabled: showAxis } },
      scales: {
        x: { display: showAxis, grid: { color: theme.grid }, ticks: { maxRotation: 0, maxTicksLimit: 6 } },
        y: Object.assign({ display: showAxis, grid: { color: theme.grid } }, yAxis)
      }
    }
  });
}

// Cards ke chhote graphs
[[sim.total, theme.accent], [sim.power, theme.accent], [sim.cooling, theme.accent], [sim.inbound, theme.accent]].forEach(function (c, i) {
  drawChart('spark' + (i + 1), timeLabels(c[0]), [area(c[0], c[1])], { min: 0 }, false);
});

drawPerformance();

drawChart('power', timeLabels(sim.power),
  [area(sim.power.map(function (w) { return w / 1000; }), theme.accent)],
  { min: 0, ticks: { callback: function (v) { return v + ' kW'; } } }, true);

}
update();

// Time buttons: sirf selected button badalta hai
document.querySelectorAll('.heading .filters button').forEach(function (button) {
  button.addEventListener('click', function () {
    document.querySelector('.heading .filters .selected').classList.remove('selected');
    button.classList.add('selected');
  });
});
