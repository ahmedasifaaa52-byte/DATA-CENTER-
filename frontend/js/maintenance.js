// Maintenance page. "tasks" list maintenancedata.js se aati hai, jo C program banata hai.

function update() {

['Scheduled', 'In Progress', 'Overdue', 'Done'].forEach(function (status, i) {
  setText('m' + (i + 1), tasks.filter(function (t) { return t.status === status; }).length);
});

document.getElementById('rows').innerHTML = '';

tasks.forEach(function (t) {
  const row = document.getElementById('rows').insertRow();
  [t.device, t.work, t.date, t.tech].forEach(function (value) {
    row.insertCell().textContent = value;
  });
  row.insertCell().innerHTML = '<span class="state ' + t.status.replace(' ', '') + '">' + t.status + '</span>';
  row.insertCell().textContent = t.mode ? 'ON (alarm band)' : '-';
});

document.getElementById('refreshBtn').onclick = function () { location.reload(); };
showIcons();
}
update();
