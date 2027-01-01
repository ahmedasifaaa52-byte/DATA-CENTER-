// Reports page. "report" data reportdata.js se aata hai, jo C program banata hai.

function update() {

const color = report.score >= 80 ? theme.ok : report.score >= 50 ? theme.warn : theme.bad;
setText('score', report.score);
document.getElementById('scoreRing').style.background = 'conic-gradient(' + color + ' ' + report.score + '%, var(--line) 0)';
setText('date', new Date().toLocaleString());

document.getElementById('advice').innerHTML = '';
document.getElementById('summary').innerHTML = '';

report.advice.forEach(function (a) {
  const item = document.createElement('li');
  item.textContent = a[0] + ' \u2013 ' + a[1] + ': ' + a[2];
  document.getElementById('advice').appendChild(item);
});
if (!report.advice.length) setText('advice', 'Sab theek hai.');

report.rows.forEach(function (r) {
  const row = document.getElementById('summary').insertRow();
  row.insertCell().textContent = r[0];
  row.insertCell().textContent = r[1];
});

document.getElementById('refreshBtn').onclick = function () { location.reload(); };
document.getElementById('printBtn').onclick = function () { window.print(); };
showIcons();
}
update();
