// Cooling page. "cooling" data coolingdata.js se aata hai, jo C program banata hai.
let picked = null;

function update() {

setText('cLoad', cooling.load + '%');
setText('cInlet', cooling.inlet + ' \u00B0C');
setText('cOutlet', cooling.outlet + ' \u00B0C');
setText('cChillers', cooling.working + ' / 3');

// Chillers ki list (chalne wale ka fan ghoomta hai)
['units', 'scenarios', 'heat'].forEach(function (id) { document.getElementById(id).innerHTML = ''; });
cooling.chillers.forEach(function (on, i) {
  const row = document.createElement('div');
  row.className = 'unit ' + (on ? 'on' : 'off');
  row.innerHTML = '<i data-icon="fan"></i><b>Chiller-' + (i + 1) + '</b><span class="state ' +
    (on ? 'Online">Online' : 'Critical">Offline') + '</span>';
  // list har second dobara banti hai, is liye fan wahin se ghoomta rahe jahan tha
  row.querySelector('i').style.setProperty('--spin-start', -(Date.now() % 1200) + 'ms');
  document.getElementById('units').appendChild(row);
});

// What-If Simulator (user ne jo button chuna, wohi rahe)
function showScenario(s) {
  const box = document.getElementById('countdown');
  const danger = s.minutes >= 0;

  box.innerHTML = '<i data-icon="' + (danger ? 'alert' : 'check') + '"></i>' + (danger ? '~' + s.minutes + ' minute' : 'Safe');
  showIcons();
  box.className = 'countdown ' + (danger ? 'Critical' : 'Online');

  setText('simText', danger
    ? s.working + ' chiller ke saath room itni dair mein overheat hoga. Bachne ke liye ye servers band karo:'
    : s.working + ' chiller ke saath load ' + s.load + '% hai. Koi server band karne ki zaroorat nahi.');

  const plan = document.getElementById('plan');
  plan.innerHTML = '';
  s.shutdown.forEach(function (name) {
    const tag = document.createElement('span');
    tag.textContent = name;
    plan.appendChild(tag);
  });
}

cooling.scenarios.forEach(function (s) {
  const button = document.createElement('button');
  button.textContent = s.working + ' Chiller';
  button.onclick = function () {
    const old = document.querySelector('#scenarios .selected');
    if (old) old.classList.remove('selected');
    button.classList.add('selected');
    picked = s.working;
    showScenario(s);
  };
  document.getElementById('scenarios').appendChild(button);
  if (s.working === (picked === null ? cooling.working : picked)) {
    button.classList.add('selected');
    showScenario(s);
  }
});

// Heat map
cooling.temps.forEach(function (s) {
  const tile = document.createElement('div');
  tile.className = !s.online ? 'off' : s.temp >= settings.tempCritical ? 'hot' : s.temp >= settings.tempWarning ? 'warm' : 'cool';
  tile.innerHTML = '<b>' + (s.online ? s.temp + '\u00B0' : 'OFF') + '</b><span></span>';
  tile.querySelector('span').textContent = s.name;
  document.getElementById('heat').appendChild(tile);
});

document.getElementById('refreshBtn').onclick = function () { location.reload(); };

showIcons();
}
update();
