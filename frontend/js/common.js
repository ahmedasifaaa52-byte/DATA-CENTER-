// Ye code har page par chalta hai. "servers" list data.js se aati hai.


function setText(id, value) {
  document.getElementById(id).textContent = value;
}

// Servers aur alarms ginna (naya data aane par dobara chalta hai)
var online, offline, warning, critical, total, problems;

function updateCommon() {
  online = offline = warning = critical = 0;

  for (let i = 0; i < servers.length; i++) {
    if (servers[i].status === 'Online') online++;
    else if (servers[i].status === 'Offline') offline++;
    else if (servers[i].status === 'Warning') warning++;
    else critical++;
  }

  total = servers.length;
  problems = offline + warning + critical;

  setText('alarmCount', alarms.length);
  setText('bellCount', alarms.length);
  setText('updated', new Date().toLocaleString());
  setText('systemText', problems ? problems + ' Server Issues' : 'All Systems Online');
  document.querySelector('.system-box b').style.color = problems ? theme.warn : '';
  document.querySelector('.system-box .dot').className = 'dot ' + (problems ? 'orange' : 'green');
}
updateCommon();

// ===== Logout menu (upar right wale naam ya teer par click) =====
const logoutMenu = document.createElement('a');
logoutMenu.href = 'index.html';
logoutMenu.className = 'logout-menu';
logoutMenu.innerHTML = '<i data-icon="logout"></i>Logout';
logoutMenu.hidden = true;
document.querySelector('.topbar').appendChild(logoutMenu);

document.querySelectorAll('.topbar .avatar, .topbar .user, .topbar .arrow').forEach(function (el) {
  el.style.cursor = 'pointer';
  el.addEventListener('click', function (event) {
    event.stopPropagation();
    logoutMenu.hidden = !logoutMenu.hidden;
  });
});

// Bahar click karne se menu band
document.addEventListener('click', function () {
  logoutMenu.hidden = true;
});

// ===== Live data: har second data files dobara parho, page reload nahi =====
let liveOn = localStorage.getItem('live') !== 'off';
const liveButton = document.createElement('button');
document.querySelector('.topbar').insertBefore(liveButton, document.querySelector('.bell'));

function showLive() {
  liveButton.className = 'btn live-button' + (liveOn ? ' on' : '');
  liveButton.textContent = liveOn ? 'Live: ON' : 'Live: OFF';
}
showLive();

liveButton.onclick = function () {
  liveOn = !liveOn;
  localStorage.setItem('live', liveOn ? 'on' : 'off');
  showLive();
};

// Mouse dabaya hua ho to screen mat badlo (warna click miss ho jata hai)
let pressing = false;
document.addEventListener('pointerdown', function () { pressing = true; });
document.addEventListener('pointerup', function () { setTimeout(function () { pressing = false; }, 50); });
document.addEventListener('pointercancel', function () { pressing = false; });

// Sara data aik text mein, taake pata chale kuch badla ya nahi
function snapshot() {
  return JSON.stringify([window.servers, window.sim, window.alarms, window.power, window.cooling,
    window.devices, window.volumes, window.tasks, window.security, window.report, window.settings]);
}
let shown = null;

function fetchData() {
  if (shown === null) shown = snapshot();
  const files = Array.from(document.querySelectorAll('script[src$="data.js"]'))
    .map(function (s) { return s.getAttribute('src'); });
  let left = files.length;

  files.forEach(function (file) {
    const script = document.createElement('script');
    script.src = file + '?t=' + Date.now();
    script.onload = script.onerror = function () {
      script.remove();
      if (--left === 0) refreshPage();
    };
    document.body.appendChild(script);
  });
}

function refreshPage() {
  const now = snapshot();

  if (now !== shown && !pressing) {
    shown = now;
    updateCommon();
    if (window.update) window.update();
  }
}

setInterval(function () { if (liveOn && !document.hidden) fetchData(); }, 1000);

// Shuru ki animation aik dafa, phir band (warna har update par dobara chalegi)
setTimeout(function () { document.documentElement.classList.remove('animate'); }, 1200);

// Graph banana. Pehle se bana ho to sirf data badlo (smooth)
const charts = {};
function chart(id, config) {
  const old = charts[id];

  if (!old) {
    charts[id] = new Chart(document.getElementById(id), config);
    return;
  }
  old.data.labels = config.data.labels;
  config.data.datasets.forEach(function (d, i) { old.data.datasets[i].data = d.data; });
  old.update();
}

// Graph ke labels: har point 1 second purana
function timeLabels(list) {
  return list.map(function (v, i) {
    const ago = list.length - 1 - i;
    return ago ? '-' + ago + 's' : 'Now';
  });
}

// Aakhri value, aur pichli se kitna farq
function last(list) { return list[list.length - 1]; }

// ===== Light / Dark button =====
const themeButton = document.createElement('button');
themeButton.className = 'btn theme-button';
themeButton.title = isDark ? 'Light mode' : 'Dark mode';
themeButton.innerHTML = '<i data-icon="' + (isDark ? 'sun' : 'moon') + '"></i>';
themeButton.onclick = toggleTheme;
document.querySelector('.topbar').insertBefore(themeButton, document.querySelector('.bell'));

// ===== Mobile menu (chhoti screen par sidebar chhup jata hai) =====
const menuButton = document.createElement('button');
menuButton.className = 'btn menu-button';
menuButton.title = 'Menu';
menuButton.innerHTML = '<i data-icon="menu"></i>';
document.querySelector('.topbar').prepend(menuButton);

const backdrop = document.createElement('div');
backdrop.className = 'backdrop';
document.body.appendChild(backdrop);

menuButton.onclick = function () { document.body.classList.toggle('menu-open'); };
backdrop.onclick = function () { document.body.classList.remove('menu-open'); };
document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape') document.body.classList.remove('menu-open');
});
