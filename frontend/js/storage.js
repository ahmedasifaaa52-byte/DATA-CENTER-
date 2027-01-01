// Storage page. "volumes" list storagedata.js se aati hai, jo C program banata hai.

function update() {

let totalTB = 0, usedTB = 0;
document.getElementById('volumeList').innerHTML = '';

for (let i = 0; i < volumes.length; i++) {
  totalTB += volumes[i].total;
  usedTB += volumes[i].used;
}

const percent = totalTB ? Math.round(usedTB * 100 / totalTB) : 0;

setText('sTotal', totalTB + ' TB');
setText('sUsed', usedTB + ' TB (' + percent + '%)');
setText('sFree', (totalTB - usedTB) + ' TB');

// Har volume ki line
const colors = { Healthy: 'green', Warning: 'orange', Critical: 'red' };

volumes.forEach(function (v) {
  const row = document.createElement('div');
  row.className = 'volume';
  row.innerHTML = '<div><b></b><span class="state ' + v.status + '">' + v.status + '</span></div>' +
    '<u><s class="' + colors[v.status] + '" style="width:' + v.percent + '%"></s></u>' +
    '<small>' + v.used + ' TB / ' + v.total + ' TB (' + v.percent + '%)</small>';
  row.querySelector('b').textContent = v.name;
  document.getElementById('volumeList').appendChild(row);
});

document.getElementById('refreshBtn').onclick = function () { location.reload(); };

showIcons();

// Storage percentage ki history (C se)
chart('usage', {
  type: 'line',
  data: {
    labels: timeLabels(sim.storage),
    datasets: [{ data: sim.storage, borderColor: theme.accent,
      backgroundColor: theme.accent + '30', fill: true, tension: 0.4, pointRadius: 0, borderWidth: 2 }]
  },
  options: {
    animation: chartAnimation,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: theme.grid }, ticks: { color: theme.muted } },
      y: { min: 0, max: 100, grid: { color: theme.grid }, ticks: { color: theme.muted, callback: function (v) { return v + '%'; } } }
    }
  }
});
}
update();
