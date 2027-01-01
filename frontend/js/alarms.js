// Alarms page. "alarms" list alarmdata.js se aati hai, jo C program banata hai.

let level = 'All';

function update() {

function count(test) { return alarms.filter(test).length; }

setText('aTotal', alarms.length);
setText('aCritical', count(function (a) { return a.level === 'Critical'; }));
setText('aWarning', count(function (a) { return a.level === 'Warning'; }));
setText('aSeen', count(function (a) { return a.acked; }));

// Message ke saath CPU % ya temperature
function problem(a) {
  if (!a.value) return a.message;
  let unit = '% CPU';
  if (a.message === 'High Temperature') unit = '\u00B0C';
  if (a.message.startsWith('Storage')) unit = '% bhara';
  if (a.message.startsWith('Power')) unit = ' W';
  if (a.message === 'Cooling Overload') unit = '% load';
  return a.message + ' (' + a.value + unit + ')';
}

// Tab aur search ke mutabiq list
function filtered() {
  const text = document.getElementById('searchBox').value.toLowerCase();
  return alarms.filter(function (a) {
    return (level === 'All' || a.level === level) &&
      (a.name + ' ' + a.message).toLowerCase().includes(text);
  });
}

function show() {
  const body = document.getElementById('rows');
  body.innerHTML = '';

  filtered().forEach(function (a) {
    const status = a.acked ? 'Seen' : 'New';
    const row = body.insertRow();
    row.innerHTML = '<td><span class="state ' + a.level + '">' + a.level + '</span></td><td></td><td></td><td></td>' +
      '<td><span class="state ' + status + '">' + status + '</span></td>';
    row.cells[1].textContent = a.name;
    row.cells[2].textContent = problem(a);
    row.cells[3].textContent = a.advice;
  });

  if (!body.rows.length) body.insertRow().innerHTML = '<td colspan="5">Koi alarm nahi.</td>';
}

document.querySelectorAll('#tabs button').forEach(function (button) {
  button.onclick = function () {
    level = button.textContent;
    document.querySelector('#tabs .selected').classList.remove('selected');
    button.classList.add('selected');
    show();
  };
});

document.getElementById('searchBox').oninput = show;
document.getElementById('refreshBtn').onclick = function () { location.reload(); };

document.getElementById('exportBtn').onclick = function () {
  let csv = 'Level,Device,Problem,Advice,Status\n';
  filtered().forEach(function (a) {
    csv += [a.level, a.name, problem(a), a.advice, a.acked ? 'Seen' : 'New'].join(',') + '\n';
  });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  link.download = 'alarms.csv';
  link.click();
};

showIcons();
show();
}
update();
