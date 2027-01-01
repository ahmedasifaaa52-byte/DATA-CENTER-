// Network page ka "Security" tab. "security" data securitydata.js se aata hai (C program).

function drawSecurity() {
  if (!window.security) return;   // C program ne file abhi nahi banayi
  const level = security.score >= 80 ? 'ok' : security.score >= 50 ? 'warn' : 'bad';
  setText('secScore', security.score + ' / 100');
  document.getElementById('secScore').className = 'sec-' + level;
  setText('secFirewall', security.firewall ? 'ON' : 'OFF');
  document.getElementById('secFirewall').className = security.firewall ? 'sec-ok' : 'sec-bad';
  setText('secBlocked', security.blocked);
  setText('secPassed', security.passed);
  document.getElementById('secPassed').className = security.passed ? 'sec-bad' : '';

  // Sab se zaroori mashwara aik line mein
  const risky = security.ports.filter(function (p) { return p.open && p.risky; })
    .map(function (p) { return p.number + ' (' + p.service + ')'; });
  setText('secAdvice', !security.firewall ? 'Firewall band hai. Foran chalu karein.'
    : risky.length ? 'Khatre wale port khule hain: ' + risky.join(', ') + '. Zaroorat na ho to band karein.'
    : 'Firewall chalu hai aur koi khatre wala port khula nahi.');

  fill('secEvents', ['Time', 'Source IP', 'Attack', 'Port', 'Result'], security.events.map(function (e) {
    return [e.time, e.ip, e.type, e.port,
      e.blocked ? '<span class="state Online">Blocked</span>' : '<span class="state Critical">Passed</span>'];
  }));

  fill('secPorts', ['Port', 'Service', 'Status'], security.ports.map(function (p) {
    return [p.number, p.service, !p.open ? '<span class="state">Closed</span>'
      : p.risky ? '<span class="state Warning">Open, risky</span>' : '<span class="state Online">Open</span>'];
  }));
}

function fill(id, headings, rows) {
  document.getElementById(id).innerHTML = '<tr>' + headings.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' +
    rows.map(function (r) { return '<tr><td>' + r.join('</td><td>') + '</td></tr>'; }).join('');
}

// Overview / Security tabs (chuna hua tab address mein yaad rehta hai)
function openTab(name) {
  document.querySelectorAll('#netTabs button').forEach(function (button) {
    const on = button.dataset.tab === name;
    button.classList.toggle('selected', on);
    button.setAttribute('aria-selected', on);
    document.getElementById(button.dataset.tab).hidden = !on;
  });
}

document.querySelectorAll('#netTabs button').forEach(function (button) {
  button.onclick = function () {
    openTab(button.dataset.tab);
    history.replaceState(null, '', button.dataset.tab === 'netSecurity' ? '#security' : '#');
  };
});
openTab(location.hash === '#security' ? 'netSecurity' : 'netOverview');

// Har naye data par: pehle Overview (network.js), phir Security
const updateOverview = window.update;
window.update = function () {
  updateOverview();
  drawSecurity();
};
drawSecurity();
