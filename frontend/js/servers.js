// Sirf Servers page ka code (common.js pehle chalta hai)

// C program sirf name, ip, cpu, memory, temperature aur status deta hai.
// Baaki cheezein dummy hain:
function addExtras() {
servers.forEach(function (s, i) {
  s.rack = 'R-0' + (Math.floor(i / 2) % 5 + 1);
  s.os = ['Windows Server 2022', 'Ubuntu 24.04', 'Red Hat 9'][i % 3];
  s.location = ['Karachi DC', 'Lahore DC'][i % 2];
  s.storage = sim.servers[i].storage;
  s.uptime = sim.servers[i].uptime;
});
}

let page = 1;
let pickedName = null;
let picked;
let gridView = false;

function get(id) { return document.getElementById(id); }

// User ka likha text HTML mein safe banana
function safe(text) {
  const d = document.createElement('div');
  d.textContent = text;
  return d.innerHTML;
}

function bar(value, color) {
  return '<span class="bar"><u><s class="' + color + '" style="width:' + value + '%"></s></u>' + value + '%</span>';
}

function badge(status) {
  return '<span class="state ' + status + '">' + status + '</span>';
}

// Cards (show ke saath dobara bharte hain)
function cards() {
setText('total', total);
setText('online', online);
setText('offline', offline);
setText('attention', warning + critical);
}

// Dropdowns bharna (file ke aakhir mein)
function fillSelect(id, key) {
  Array.from(new Set(servers.map(function (s) { return s[key]; }))).sort().forEach(function (value) {
    get(id).add(new Option(value));
  });
}

// Search aur filters ke baad bachne wale servers
function filtered() {
  const text = get('searchBox').value.toLowerCase();
  return servers.filter(function (s) {
    return (s.name + ' ' + s.ip).toLowerCase().includes(text) &&
      (!get('statusFilter').value || s.status === get('statusFilter').value) &&
      (!get('rackFilter').value || s.rack === get('rackFilter').value) &&
      (!get('osFilter').value || s.os === get('osFilter').value) &&
      (!get('locationFilter').value || s.location === get('locationFilter').value);
  });
}

// Table / Grid dikhana
function show() {
  const list = filtered();
  const size = Number(get('pageSize').value);
  const pageCount = Math.max(1, Math.ceil(list.length / size));
  if (page > pageCount) page = pageCount;
  const start = (page - 1) * size;
  const part = list.slice(start, start + size);

  const ticked = Array.from(document.querySelectorAll('#rows input:checked')).map(function (b) { return b.value; });

  get('rows').innerHTML = '';
  get('grid').innerHTML = '';
  get('checkAll').checked = part.length > 0 && part.every(function (s) { return ticked.includes(s.name); });

  part.forEach(function (s) {
    const row = document.createElement('tr');
    if (s === picked) row.className = 'picked';
    row.innerHTML = '<td><input type="checkbox"></td><td>' + safe(s.name) + '</td><td>' + safe(s.ip) +
      '</td><td>' + s.rack + '</td><td>' + badge(s.status) + '</td><td>' + bar(s.cpu, 'blue') +
      '</td><td>' + bar(s.memory, 'purple') + '</td><td>' + bar(s.storage, 'gray') +
      '</td><td>' + s.uptime + 'd</td><td class="' + (s.temperature >= settings.tempCritical ? 'hot' : '') + '">' +
      s.temperature + '&deg;C</td><td><button class="more">&#8943;</button></td>';
    row.onclick = function () { picked = s; pickedName = s.name; show(); showDetail(); };
    row.querySelector('input').onclick = function (e) { e.stopPropagation(); };
    row.querySelector('input').value = s.name;
    row.querySelector('input').checked = ticked.includes(s.name);
    get('rows').appendChild(row);

    const tile = document.createElement('div');
    tile.className = 'tile' + (s === picked ? ' picked' : '');
    tile.innerHTML = '<b>' + safe(s.name) + '</b><br>' + safe(s.ip) + '<br>' + badge(s.status) +
      '<br>CPU ' + s.cpu + '% &nbsp; RAM ' + s.memory + '%';
    tile.onclick = function () { picked = s; pickedName = s.name; show(); showDetail(); };
    get('grid').appendChild(tile);
  });

  get('table').style.display = gridView ? 'none' : '';
  get('grid').hidden = !gridView;

  setText('showing', 'Showing ' + (list.length ? start + 1 : 0) + ' - ' + (start + part.length) + ' of ' + list.length + ' servers');

  get('pages').innerHTML = '';
  for (let p = 1; p <= pageCount; p++) {
    const button = document.createElement('button');
    button.textContent = p;
    if (p === page) button.className = 'selected';
    button.onclick = function () { page = p; show(); };
    get('pages').appendChild(button);
  }
}

// Right side wala panel
function gauge(id, value, color) {
  get(id).style.background = 'conic-gradient(' + color + ' ' + value + '%, var(--line) 0)';
  get(id).querySelector('strong').textContent = value + '%';
}


function showDetail() {
  if (!picked) { get('detail').hidden = true; return; }
  const s = picked;
  const colors = { Online: theme.ok, Warning: theme.warn, Critical: theme.bad, Offline: theme.muted };

  setText('dName', s.name);
  get('dDot').style.background = colors[s.status];
  setText('dStatus', s.status);
  get('dStatus').className = 'badge ' + s.status;
  get('dInfo').innerHTML = [['IP Address', safe(s.ip)], ['Rack', s.rack], ['OS', s.os],
    ['Location', s.location], ['Uptime', s.uptime + ' Days'], ['Temperature', s.temperature + ' &deg;C']]
    .map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('');

  gauge('gCpu', s.cpu, theme.accent);
  gauge('gMemory', s.memory, theme.slate);
  gauge('gStorage', s.storage, theme.light);

  // Is server ki CPU history (C se)
  const history = sim.servers[servers.indexOf(s)].history;

  drawLine('cpuChart', history, theme.accent, true);
}

function drawLine(id, data, color, showAxis) {
  chart(id, {
    type: 'line',
    data: {
      labels: timeLabels(data),
      datasets: [{ data: data, borderColor: color, backgroundColor: color + '30', fill: true, tension: 0.4, pointRadius: 0, borderWidth: 2 }]
    },
    options: {
      animation: chartAnimation,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { enabled: showAxis } },
      scales: {
        x: { display: showAxis, ticks: { color: theme.muted, font: { size: 9 }, maxTicksLimit: 5 } },
        y: { display: showAxis, min: 0, max: showAxis ? 100 : undefined, ticks: { color: theme.muted, font: { size: 9 }, stepSize: 25 }, grid: { color: theme.grid } }
      }
    }
  });
}

// Buttons aur filters
['statusFilter', 'rackFilter', 'osFilter', 'locationFilter', 'searchBox', 'pageSize'].forEach(function (id) {
  get(id).addEventListener('input', function () { page = 1; show(); });
});

function setView(isGrid) {
  gridView = isGrid;
  get('gridBtn').className = isGrid ? 'selected' : '';
  get('tableBtn').className = isGrid ? '' : 'selected';
  show();
}
get('tableBtn').onclick = function () { setView(false); };
get('gridBtn').onclick = function () { setView(true); };

get('checkAll').onclick = function () {
  const checked = this.checked;
  document.querySelectorAll('#rows input').forEach(function (box) { box.checked = checked; });
};

get('refreshBtn').onclick = function () { location.reload(); };

get('addBtn').onclick = function () {
  alert('Naya server C program se add karo:\n1. cloudguard.exe chalao\n2. Option 2 (Add server)\n3. Yahan Refresh dabao');
};

// Export: selected (ya sare filtered) servers ki CSV file (Excel mein khulti hai)
get('exportBtn').onclick = function () {
  const names = Array.from(document.querySelectorAll('#rows input:checked')).map(function (b) { return b.value; });
  const list = filtered().filter(function (s) { return !names.length || names.includes(s.name); });
  let csv = 'Name,IP,Status,CPU,Memory,Temperature\n';
  list.forEach(function (s) {
    csv += [s.name, s.ip, s.status, s.cpu, s.memory, s.temperature].join(',') + '\n';
  });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  link.download = 'servers.csv';
  link.click();
};

// Naya data aane par (common.js har second bulata hai)
function update() {
  addExtras();
  picked = servers.find(function (s) { return s.name === pickedName; }) || servers[0];
  cards();
  show();
  showDetail();

  [[sim.total, theme.accent], [sim.online, theme.ok], [sim.offline, theme.bad], [sim.attention, theme.warn]].forEach(function (c, i) {
    drawLine('spark' + (i + 1), c[0], c[1], false);
  });
  showIcons();
}

addExtras();
fillSelect('rackFilter', 'rack');
fillSelect('osFilter', 'os');
fillSelect('locationFilter', 'location');
update();
