// Network page. "devices" list netdata.js se aati hai, jo C program banata hai.
// Graphs, interfaces aur purane alarms dummy hain.

let svg = '';

function update() {

const offlineDevices = devices.filter(function (d) { return !d.online; });
setText("netTotal", devices.length);
setText("netHealthy", (devices.length ? ((devices.length - offlineDevices.length) * 100 / devices.length).toFixed(1) : 0) + "%");
setText("netIssues", offlineDevices.length);

function stateOf(d) {
  return d.online ? '<span class="state Online">Online</span>' : '<span class="state Critical">Offline</span>';
}

// Device offline ho to naqshe mein laal dot
function colorOf(name) {
  const d = devices.find(function (x) { return x.name === name; });
  return !d || d.online ? "var(--ok)" : "var(--bad)";
}


const interfaces = sim.ports.map(function (use, i) { return ['Gi0/' + (i + 1), use]; });

// Network alarms: C ke alarms mein se sirf network devices wale
const netAlarms = alarms.filter(function (a) {
  return devices.some(function (d) { return d.name === a.name; });
}).map(function (a) {
  return [a.acked ? "Seen" : "Now", a.name, a.message, a.level, a.level];
}).slice(0, 5);

function makeTable(id, headings, rows) {
  let html = '<tr>' + headings.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>';
  rows.forEach(function (r) {
    html += '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
  });
  document.getElementById(id).innerHTML = html;
}

const deviceRows = devices.map(function (d) {
  return [d.name, d.ip, d.type, stateOf(d), d.uptime + 'd'];
});
const deviceHeadings = ['Device Name', 'IP Address', 'Type', 'Status', 'Uptime'];
makeTable('devices', deviceHeadings, deviceRows.slice(0, 5));
makeTable('allDevices', deviceHeadings, deviceRows);

makeTable('interfaces', ['Interface', 'Utilization', 'Status'], interfaces.map(function (i) {
  return [i[0], '<span class="bar"><u style="width:100px"><s class="blue" style="width:' + i[1] + '%"></s></u>' + i[1] + '%</span>',
    '<span class="Online">Up</span>'];
}));


makeTable('netAlarms', ['Time', 'Device', 'Message', 'Severity'], netAlarms.map(function (a) {
  return [a[0], a[1], a[2], '<span class="state ' + a[4] + '">' + a[3] + '</span>'];
}));

// ===== Topology drawing (SVG) =====
svg = '';

function wire(d) { svg += '<path class="wire" d="' + d + '"/>'; }
function label(x, y, text, anchor) {
  svg += '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '">' + text + '</text>';
}
function box(x, y, w, h, color) {
  svg += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + color + '"/>';
}
function dot(x, y, name) { svg += '<circle cx="' + x + '" cy="' + y + '" r="6" fill="' + colorOf(name) + '"/>'; }

// Internet (cloud) aur Firewall
svg += '<path class="wire" d="M462 46a15 15 0 0 1 2-30a20 20 0 0 1 36 4a13 13 0 0 1 0 26z"/>';
label(520, 36, 'Internet');
wire('M480 46V72');
box(460, 74, 40, 28, theme.accent);
wire('M460 83h40M460 92h40M473 74v9M487 83v9M473 92v10');
dot(512, 90, 'FW-01');
label(526, 84, 'Firewall');
label(526, 99, '(FW-01)');

// Do core switches
wire('M480 102V118M240 140V118H720V140');
[240, 720].forEach(function (x, i) {
  box(x - 25, 142, 50, 22, theme.accent);
  dot(x + 34, 156, 'Core-SW-0' + (i + 1));
  label(x + 48, 150, 'Core Switch');
  label(x + 48, 166, '(CS-0' + (i + 1) + ')');
});

// Har core ke neeche 3 access switch aur servers
wire('M240 164V195M80 215V195H400V215M240 195V215');
wire('M720 164V195M560 215V195H880V215M720 195V215');
[80, 240, 400, 560, 720, 880].forEach(function (x, i) {
  box(x - 18, 216, 36, 16, theme.accent);
  dot(x - 52, 250, 'AS-0' + (i + 1));
  label(x - 40, 250, 'Access Switch');
  label(x - 40, 265, '(AS-0' + (i + 1) + ')');
  wire('M' + x + ' 274V294');
  [-30, 2].forEach(function (dx) {
    box(x + dx, 296, 28, 46, theme.grid);
    wire('M' + (x + dx + 5) + ' 308h18M' + (x + dx + 5) + ' 320h18M' + (x + dx + 5) + ' 332h18');
  });
  label(x, 364, 'Servers', 'middle');
});

// Legend
[[theme.ok, 'Online'], [theme.warn, 'Warning'], [theme.bad, 'Offline']].forEach(function (l, i) {
  svg += '<circle cx="872" cy="' + (30 + i * 22) + '" r="6" fill="' + l[0] + '"/>';
  label(886, 34 + i * 22, l[1]);
});

document.getElementById('topology').innerHTML = svg;

document.getElementById('mapView').innerHTML = ['Karachi DC', 'Lahore DC'].map(function (site) {
  return '<div class="site"><h3>' + site + '</h3><p class="Online">Connected</p></div>';
}).join('');

// Topology / Map / List buttons
const viewIds = ['topologyView', 'mapView', 'listView'];
document.querySelectorAll('#views button').forEach(function (button, i) {
  button.onclick = function () {
    viewIds.forEach(function (id, j) { document.getElementById(id).hidden = i !== j; });
    document.querySelector('#views .selected').classList.remove('selected');
    button.classList.add('selected');
  };
});

document.getElementById('fullBtn').onclick = function () {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.getElementById('topologyCard').requestFullscreen();
};

// Time buttons: sirf selected button badalta hai
document.querySelectorAll('.heading .filters button').forEach(function (button) {
  button.onclick = function () {
    document.querySelector('.heading .selected').classList.remove('selected');
    button.classList.add('selected');
  };
});

showIcons();

// ===== Graphs (C ki simulation) =====
setText('netBandwidth', last(sim.inbound));
Chart.defaults.color = theme.muted;
Chart.defaults.animation = chartAnimation;

function area(data, color) {
  return { data: data, borderColor: color, backgroundColor: color + '30', fill: true, tension: 0.4, pointRadius: 0, borderWidth: 2 };
}

function draw(id, type, labels, datasets, yAxis, showAxis) {
  chart(id, {
    type: type,
    data: { labels: labels, datasets: datasets },
    options: {
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { display: showAxis, grid: { color: theme.grid }, ticks: { maxRotation: 0, maxTicksLimit: 6 } },
        y: Object.assign({ display: showAxis, grid: { color: theme.grid } }, yAxis)
      }
    }
  });
}

[[sim.online, theme.ok], [sim.attention, theme.bad], [sim.inbound, theme.accent]].forEach(function (c, i) {
  draw('spark' + (i + 1), 'line', timeLabels(c[0]), [area(c[0], c[1])], { min: 0 }, false);
});

draw('traffic', 'line', timeLabels(sim.inbound), [area(sim.inbound, theme.accent), area(sim.outbound, theme.slate)],
  { min: 0, suggestedMax: 20, ticks: { callback: function (v) { return v + ' Gbps'; } } }, true);

draw('packets', 'bar', timeLabels(sim.packetsIn),
  [{ data: sim.packetsIn, backgroundColor: theme.accent }, { data: sim.packetsOut, backgroundColor: theme.slate }],
  { min: 0, max: 150, ticks: { stepSize: 50, callback: function (v) { return v + 'M'; } } }, true);
}
update();
