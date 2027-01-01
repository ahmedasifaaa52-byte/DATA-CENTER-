// Settings & Configuration page.
// Note: ye sab demo (mock) data hai jo browser (localStorage) mein save hota hai.
// C program ke alarms is page se nahi badalte.

(function () {
  // icons.js mein jo icons nahi the (Lucide)
  icons.trash = '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>';
  icons.copy = '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>';
  icons.key = '<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>';

  // ===== Data =====
  const metrics = [
    { id: 'temp', name: 'Temperature', unit: '\u00B0C', min: 0, max: 60, step: 1 },
    { id: 'humidity', name: 'Humidity', unit: '%', min: 0, max: 100, step: 1 },
    { id: 'power', name: 'Power Load', unit: 'kW', min: 0, max: 20, step: 0.5 },
    { id: 'ups', name: 'UPS Battery Level', unit: '%', min: 0, max: 100, step: 1, low: true }  // kam hona khatra hai
  ];
  const racks = ['R-01', 'R-02', 'R-03', 'R-04', 'R-05'];
  const industry = { temp: [27, 32], humidity: [60, 70], power: [6, 8], ups: [40, 20] };   // [warning, critical]
  const roles = ['Super Admin', 'NOC Operator', 'Read-Only Auditor'];
  const targets = ['On-Call L1 Operator', 'On-Call L2 Engineer', 'Data Center Manager'];
  const tabs = [
    ['alerts', 'bell', 'Alert & Thresholds'], ['notify', 'mail', 'Notifications'], ['devices', 'server', 'Devices & Polling'],
    ['users', 'people', 'Users & Access'], ['api', 'key', 'API Keys & Audit']
  ];

  const seed = {
    thresholds: { global: { temp: [40, 45], humidity: [60, 70], power: [6, 8], ups: [40, 20] }, racks: {} },
    notify: {
      email: { on: true, to: 'noc@cloudguard.com' },
      sms: { on: false, to: '+92 300 0000000' },
      slack: { on: true, to: 'https://hooks.slack.com/services/DEMO' },
      webhook: { on: false, to: 'https://example.com/cloudguard/alerts' }
    },
    escalation: [{ level: 'Critical', minutes: 15, target: 'On-Call L2 Engineer' }],
    devices: [
      ['PDU-A1', 'PDU', '10.10.1.11', 'Modbus TCP', '15s', 'Online'],
      ['PDU-B1', 'PDU', '10.10.1.12', 'Modbus TCP', '15s', 'Warning'],
      ['CRAC-01', 'CRAC Unit', '10.10.2.21', 'Modbus TCP', '60s', 'Online'],
      ['DC-SRV-001', 'Server', '192.168.1.10', 'IPMI', '5s', 'Online'],
      ['DC-SRV-002', 'Server', '192.168.1.11', 'IPMI', '5s', 'Online'],
      ['ENV-R01', 'Env Sensor', '10.10.3.31', 'SNMPv3', '60s', 'Offline']
    ].map(function (d) { return { name: d[0], type: d[1], ip: d[2], protocol: d[3], interval: d[4], status: d[5] }; }),
    snmp: { user: 'cloudguard-monitor', auth: 'SHA-256', privacy: 'AES-128' },
    users: [
      { name: 'Ahmed Asif', email: 'admin@cloudguard.com', role: 'Super Admin' },
      { name: 'Sara Khan', email: 'sara@cloudguard.com', role: 'NOC Operator' },
      { name: 'Bilal Ahmed', email: 'bilal@cloudguard.com', role: 'NOC Operator' },
      { name: 'Hina Raza', email: 'hina@cloudguard.com', role: 'Read-Only Auditor' }
    ],
    security: { twoFactor: true, timeout: '30 minutes' },
    keys: [],
    audit: [
      { time: '28/12/2026, 10:15', user: 'Ahmed Asif', section: 'Alerts', change: 'Global Temperature critical', from: '48', to: '45' },
      { time: '29/12/2026, 16:40', user: 'Sara Khan', section: 'Notifications', change: 'SMS enabled', from: 'On', to: 'Off' }
    ]
  };

  const sections = { thresholds: 'Alerts', notify: 'Notifications', escalation: 'Notifications', devices: 'Devices', snmp: 'Devices', users: 'Users', security: 'Users', keys: 'API Keys' };

  function copy(x) { return JSON.parse(JSON.stringify(x)); }

  let saved = copy(seed);
  try { Object.assign(saved, JSON.parse(localStorage.getItem('cg_settings')) || {}); } catch (e) { /* kharab data ho to seed */ }
  let draft = copy(saved);
  let tab = 'alerts', scope = 'global', auditSection = '', auditText = '', snmpOpen = false;

  function store() { localStorage.setItem('cg_settings', JSON.stringify(saved)); }

  // ===== Chhote helpers =====
  function el(id) { return document.getElementById(id); }
  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function options(list, chosen) {
    return list.map(function (v) { return '<option' + (v === chosen ? ' selected' : '') + '>' + v + '</option>'; }).join('');
  }
  function toggle(path, on, label) {
    return '<label class="st-switch"><input type="checkbox" data-path="' + path + '"' + (on ? ' checked' : '') + '><span class="knob"></span><span>' + label + '</span></label>';
  }
  function card(title, help, body, action) {
    return '<section class="st-card"><div class="st-head"><div><h2>' + title + '</h2><p>' + help + '</p></div>' + (action || '') + '</div>' + body + '</section>';
  }
  function button(action, text, icon, extra, arg) {
    return '<button class="btn ' + (extra || '') + '" data-action="' + action + '"' + (arg !== undefined ? ' data-arg="' + esc(arg) + '"' : '') + '>' +
      (icon ? '<i data-icon="' + icon + '"></i>' : '') + text + '</button>';
  }
  function toast(text, isError) {
    const box = document.createElement('div');
    box.className = 'st-toast' + (isError ? ' error' : '');
    box.textContent = text;
    el('toasts').appendChild(box);
    while (el('toasts').children.length > 3) el('toasts').firstChild.remove();
    setTimeout(function () { box.remove(); }, 3500);
  }

  // ===== Dirty state aur audit log =====
  function isDirty() { return JSON.stringify(saved) !== JSON.stringify(draft); }
  function updateBar() { el('saveBar').hidden = !isDirty(); }

  function flatten(value, path, out) {
    if (value !== null && typeof value === 'object') {
      Object.keys(value).forEach(function (k) { flatten(value[k], path ? path + '.' + k : k, out); });
    } else {
      out[path] = typeof value === 'boolean' ? (value ? 'On' : 'Off') : String(value);
    }
    return out;
  }

  function describe(path) {
    const p = path.split('.');
    if (p[0] === 'thresholds') {
      const rack = p[1] === 'global' ? 'Global' : p[2];
      const id = p[p.length - 2];
      const m = metrics.find(function (x) { return x.id === id; });
      return rack + ' ' + m.name + (p[p.length - 1] === '0' ? ' warning' : ' critical');
    }
    if (p[0] === 'users') return (draft.users[p[1]] || saved.users[p[1]]).name + ' ' + p[2];
    if (p[0] === 'escalation') return 'Escalation rule ' + (Number(p[1]) + 1) + ' ' + p[2];
    return p.join(' ');
  }

  function addAudit(section, change, from, to) {
    saved.audit.push({ time: new Date().toLocaleString('en-GB'), user: 'Ahmed Asif', section: section, change: change, from: from, to: to });
    draft.audit = copy(saved.audit);
  }

  function save() {
    const n = draft.notify;
    if (n.email.on && !/^\S+@\S+\.\S+$/.test(n.email.to)) return toast('Email address sahi nahi hai.', true);
    if ((n.slack.on && !n.slack.to.startsWith('https://')) || (n.webhook.on && !n.webhook.to.startsWith('https://'))) {
      return toast('Slack aur Webhook URL https:// se shuru hona chahiye.', true);
    }

    const before = flatten(saved, '', {}), after = flatten(draft, '', {});
    Object.keys(Object.assign({}, before, after)).forEach(function (path) {
      const top = path.split('.')[0];
      if (top !== 'audit' && before[path] !== after[path]) {
        addAudit(sections[top], describe(path), before[path] || '\u2014', after[path] || '\u2014');
      }
    });
    saved = copy(draft);
    store();
    render();
    toast('Settings save ho gayin.');
  }

  // ===== Modal aur drawer =====
  function openDialog(html, drawer) {
    const box = el('overlay');
    box.className = 'st-overlay' + (drawer ? ' drawer' : '');
    box.innerHTML = '<div class="st-dialog" role="dialog" aria-modal="true">' + html + '</div>';
    box.hidden = false;
    showIcons();
    const first = box.querySelector('input, button');
    if (first) first.focus();
  }
  function closeDialog() { el('overlay').hidden = true; el('overlay').innerHTML = ''; }

  // Khatarnak kaam: naam type karne par hi button chalta hai
  function confirmByName(title, name, run) {
    openDialog('<h2>' + title + '</h2><p class="st-help">Ye wapas nahi hoga. Tasdeeq ke liye <b class="mono">' + esc(name) + '</b> likhein.</p>' +
      '<label class="st-field">Naam<input type="text" id="confirmName" autocomplete="off"></label>' +
      '<div class="st-actions"><button class="btn" id="cancelDialog">Cancel</button><button class="btn st-danger solid" id="confirmDialog" disabled>Delete</button></div>');
    el('confirmName').oninput = function () { el('confirmDialog').disabled = this.value !== name; };
    el('cancelDialog').onclick = closeDialog;
    el('confirmDialog').onclick = function () { closeDialog(); run(); };
  }

  // ===== Tab 1: Alerts =====
  function limits() {
    return (scope !== 'global' && draft.thresholds.racks[scope]) || draft.thresholds.global;
  }

  function trackColors(m, v) {
    const a = (v[0] - m.min) * 100 / (m.max - m.min), b = (v[1] - m.min) * 100 / (m.max - m.min);
    const parts = m.low
      ? ['var(--st-crit) 0 ' + b + '%', 'var(--st-warn) ' + b + '% ' + a + '%', '#334155 ' + a + '% 100%']
      : ['#334155 0 ' + a + '%', 'var(--st-warn) ' + a + '% ' + b + '%', 'var(--st-crit) ' + b + '% 100%'];
    return 'linear-gradient(to right,' + parts.join(',') + ')';
  }

  function alertsTab() {
    const locked = scope !== 'global' && !draft.thresholds.racks[scope];
    const off = locked ? ' disabled' : '';
    const values = limits();

    let rows = '<div class="st-fields"><label class="st-field" style="flex:0 1 240px">Kis ke liye<select id="scope"><option value="global">Global (sab racks)</option>' +
      racks.map(function (r) { return '<option value="' + r + '"' + (r === scope ? ' selected' : '') + '>Rack ' + r + '</option>'; }).join('') + '</select></label>';
    if (scope !== 'global') rows += '<div class="st-field" style="align-content:end">' +
      '<label class="st-switch"><input type="checkbox" id="override"' + (locked ? '' : ' checked') + '><span class="knob"></span><span>Is rack ki alag limits</span></label></div>';
    rows += '</div>';

    metrics.forEach(function (m) {
      const v = values[m.id];
      const range = ' min="' + m.min + '" max="' + m.max + '" step="' + m.step + '" data-metric="' + m.id + '"' + off;
      function stepper(i, cls, label) {
        return '<div class="st-stepper ' + cls + '">' + label + '<div>' +
          '<button data-step="-1" data-metric="' + m.id + '" data-i="' + i + '" aria-label="' + label + ' kam karo"' + off + '>&minus;</button>' +
          '<input type="number" class="mono" data-i="' + i + '" value="' + v[i] + '" aria-label="' + m.name + ' ' + label + '"' + range + '>' +
          '<button data-step="1" data-metric="' + m.id + '" data-i="' + i + '" aria-label="' + label + ' zyada karo"' + off + '>+</button></div></div>';
      }
      rows += '<div class="st-row st-metric" id="m-' + m.id + '"><div><b>' + m.name + '</b><small>' + m.unit + (m.low ? ', is se kam par alert' : '') + '</small></div>' +
        '<div class="st-dual"><div class="track" style="background:' + trackColors(m, v) + '"></div>' +
        '<input type="range" data-i="0" value="' + v[0] + '" aria-label="' + m.name + ' warning"' + range + '>' +
        '<input type="range" class="crit" data-i="1" value="' + v[1] + '" aria-label="' + m.name + ' critical"' + range + '></div>' +
        '<div class="st-steppers">' + stepper(0, 'warn', 'Warning') + stepper(1, 'crit', 'Critical') + '</div></div>';
    });

    return card('Alert & Threshold Rules', 'Amber = Warning, Red = Critical. Rack ki alag limit na ho to Global chalti hai.', rows,
      button('defaults', 'Reset to Industry Defaults', 'refresh'));
  }

  // Aik value badlo: had ke andar, aur warning/critical ki tarteeb barqarar
  function setLimit(id, i, value) {
    const m = metrics.find(function (x) { return x.id === id; });
    const v = limits()[id];
    let low = m.min, high = m.max;
    const otherIsUpper = (i === 0) !== !!m.low;   // doosra gola daayen taraf hai?
    if (otherIsUpper) high = v[1 - i] - m.step; else low = v[1 - i] + m.step;
    v[i] = Math.min(high, Math.max(low, Number(value) || 0));

    const row = el('m-' + id);
    row.querySelectorAll('input').forEach(function (input) { input.value = v[input.dataset.i]; });
    row.querySelector('.track').style.background = trackColors(m, v);
    updateBar();
  }

  // ===== Tab 2: Notifications =====
  function notifyTab() {
    const channels = [['email', 'Email', 'email', 'Bhejne ka address'], ['sms', 'SMS', 'tel', 'Phone number'],
      ['slack', 'Slack', 'url', 'Slack webhook URL'], ['webhook', 'Webhook', 'url', 'Webhook URL']];
    const list = channels.map(function (c) {
      const n = draft.notify[c[0]];
      return '<div class="st-row"><div class="st-fields" style="align-items:end"><div style="flex:0 0 120px;align-self:center">' + toggle('notify.' + c[0] + '.on', n.on, c[1]) + '</div>' +
        '<label class="st-field">' + c[3] + '<input type="' + c[2] + '" class="mono" data-path="notify.' + c[0] + '.to" value="' + esc(n.to) + '"></label>' +
        button('test', 'Send Test Alert', '', '', c[0]) + '</div></div>';
    }).join('');

    const rules = draft.escalation.map(function (r, i) {
      return '<div class="st-row st-fields" style="align-items:center"><span>Agar</span>' +
        '<select data-path="escalation.' + i + '.level" aria-label="Severity">' + options(['Critical', 'Warning'], r.level) + '</select>' +
        '<span>alert</span><input type="number" class="mono" style="width:80px" min="1" max="1440" data-path="escalation.' + i + '.minutes" value="' + r.minutes + '" aria-label="Minutes">' +
        '<span>minute tak acknowledge na ho, to bhejo</span>' +
        '<select data-path="escalation.' + i + '.target" aria-label="Kis ko">' + options(targets, r.target) + '</select>' +
        button('removeRule', '', 'trash', 'st-danger', i) + '</div>';
    }).join('');

    return card('Notification Channels', 'Alert kahan bhejna hai. Test alert sirf simulate hota hai.', list) +
      card('Escalation Policy', 'Jawab na mile to alert aage kis ke paas jaye.', rules || '<p class="st-help">Koi rule nahi.</p>', button('addRule', 'Add Rule', 'plus'));
  }

  // ===== Tab 3: Devices =====
  function devicesTab() {
    const rows = draft.devices.map(function (d, i) {
      return '<tr><td>' + esc(d.name) + '<div class="st-help">' + d.type + '</div></td><td class="mono">' + esc(d.ip) + '</td><td>' + d.protocol + '</td>' +
        '<td><select data-path="devices.' + i + '.interval" aria-label="Polling interval">' + options(['5s', '15s', '60s'], d.interval) + '</select></td>' +
        '<td><span class="st-badge ' + d.status + '">' + d.status + '</span></td><td><div class="st-actions">' +
        button('ping', 'Test Connection', '', 'st-small', i) + button('deleteDevice', '', 'trash', 'st-small st-danger', i) + '</div></td></tr>';
    }).join('');

    const snmp = '<details id="snmp"' + (snmpOpen ? ' open' : '') + '><summary>Advanced SNMPv3 security keys</summary><div class="st-fields">' +
      '<label class="st-field">Security user<input type="text" class="mono" data-path="snmp.user" value="' + esc(draft.snmp.user) + '"></label>' +
      '<label class="st-field">Authentication<select data-path="snmp.auth">' + options(['SHA-256', 'SHA-512'], draft.snmp.auth) + '</select></label>' +
      '<label class="st-field">Authentication key<input type="password" class="mono" value="demo-auth-key" readonly></label>' +
      '<label class="st-field">Encryption<select data-path="snmp.privacy">' + options(['AES-128', 'AES-256'], draft.snmp.privacy) + '</select></label>' +
      '<label class="st-field">Encryption key<input type="password" class="mono" value="demo-priv-key" readonly></label></div></details>';

    return card('Monitored Devices', 'PDU, CRAC, servers aur sensors. Status aur ping demo hain.',
      '<div class="st-table"><table><thead><tr><th>Device</th><th>IP Address</th><th>Protocol</th><th>Polling</th><th>Status</th><th></th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="6">Koi device nahi.</td></tr>') + '</tbody></table></div>', button('addDevice', 'Add Device', 'plus', 'primary')) +
      '<section class="st-card">' + snmp + '</section>';
  }

  function deviceDrawer() {
    openDialog('<h2>Add Device</h2>' +
      '<label class="st-field">Device name<input type="text" id="newName" maxlength="30" autocomplete="off"></label>' +
      '<label class="st-field">Type<select id="newType">' + options(['Server', 'PDU', 'CRAC Unit', 'Env Sensor'], 'Server') + '</select></label>' +
      '<label class="st-field">IP address<input type="text" id="newIp" class="mono" placeholder="10.10.1.20"></label>' +
      '<label class="st-field">Protocol<select id="newProtocol">' + options(['SNMPv3', 'Modbus TCP', 'IPMI'], 'SNMPv3') + '</select></label>' +
      '<label class="st-field">Polling interval<select id="newInterval">' + options(['5s', '15s', '60s'], '15s') + '</select></label>' +
      '<div class="st-actions"><button class="btn" id="cancelDialog">Cancel</button><button class="btn primary" id="confirmDialog">Add Device</button></div>', true);
    el('cancelDialog').onclick = closeDialog;
    el('confirmDialog').onclick = function () {
      const name = el('newName').value.trim(), ip = el('newIp').value.trim();
      const parts = ip.split('.');
      const goodIp = parts.length === 4 && parts.every(function (p) { return /^\d{1,3}$/.test(p) && Number(p) <= 255; });
      if (!name) return toast('Device ka naam likhein.', true);
      if (draft.devices.some(function (d) { return d.name === name; })) return toast('Ye naam pehle se hai.', true);
      if (!goodIp) return toast('IP address sahi nahi hai.', true);

      const device = { name: name, type: el('newType').value, ip: ip, protocol: el('newProtocol').value, interval: el('newInterval').value, status: 'Online' };
      draft.devices.push(device);
      saved.devices.push(copy(device));
      addAudit('Devices', 'Device added', '\u2014', name);
      store();
      closeDialog();
      render();
      toast(name + ' add ho gaya.');
    };
  }

  // ===== Tab 4: Users =====
  function usersTab() {
    const rows = draft.users.map(function (u, i) {
      return '<tr><td>' + u.name + '</td><td class="mono">' + u.email + '</td><td><select data-path="users.' + i + '.role" aria-label="Role">' + options(roles, u.role) + '</select></td></tr>';
    }).join('');

    return card('Team Members', 'Har member ka role (RBAC).', '<div class="st-table"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead><tbody>' + rows + '</tbody></table></div>') +
      card('Security', 'Sab users par lagu.', '<div class="st-row">' + toggle('security.twoFactor', draft.security.twoFactor, 'Two-Factor Authentication (2FA) lazmi') + '</div>' +
        '<div class="st-row"><label class="st-field" style="max-width:240px">Session timeout<select data-path="security.timeout">' +
        options(['15 minutes', '30 minutes', '1 hour', '8 hours'], draft.security.timeout) + '</select></label></div>');
  }

  // ===== Tab 5: API keys aur audit log =====
  function mask(token) { return token.slice(0, 8) + '\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022' + token.slice(-4); }

  function auditRows() {
    const text = auditText.toLowerCase();
    const list = saved.audit.filter(function (a) {
      return (!auditSection || a.section === auditSection) && (a.user + ' ' + a.change + ' ' + a.from + ' ' + a.to).toLowerCase().includes(text);
    }).reverse();
    return list.map(function (a) {
      return '<tr><td class="mono">' + a.time + '</td><td>' + a.user + '</td><td>' + a.section + '</td><td>' + esc(a.change) + '</td><td class="mono">' + esc(a.from) + ' &rarr; ' + esc(a.to) + '</td></tr>';
    }).join('') || '<tr><td colspan="5">Koi record nahi.</td></tr>';
  }

  function apiTab() {
    const keys = draft.keys.map(function (k, i) {
      return '<tr><td>' + esc(k.name) + '</td><td class="mono">' + mask(k.token) + '</td><td class="mono">' + k.created + '</td><td><div class="st-actions">' +
        button('copyKey', 'Copy', 'copy', 'st-small', i) + button('revokeKey', 'Revoke', '', 'st-small st-danger', i) + '</div></td></tr>';
    }).join('');

    return card('API Keys', 'Demo tokens. Ye kisi asli system par kaam nahi karte.',
      '<div class="st-fields" style="margin-bottom:16px"><input type="text" id="keyName" placeholder="Key ka naam, jaise grafana" maxlength="30" aria-label="Key ka naam">' + button('newKey', 'Generate Token', 'plus', 'primary') + '</div>' +
      '<div class="st-table"><table><thead><tr><th>Name</th><th>Token</th><th>Created</th><th></th></tr></thead><tbody>' + (keys || '<tr><td colspan="4">Abhi koi key nahi.</td></tr>') + '</tbody></table></div>') +
      card('Configuration Audit Log', 'Kis ne, kab, kya badla.',
        '<div class="st-fields" style="margin-bottom:16px"><select id="auditSection" aria-label="Section"><option value="">All sections</option>' +
        options(['Alerts', 'Notifications', 'Devices', 'Users', 'API Keys'], auditSection) + '</select><input type="text" id="auditText" placeholder="Search..." value="' + esc(auditText) + '" aria-label="Audit log search"></div>' +
        '<div class="st-table"><table><thead><tr><th>Timestamp</th><th>User</th><th>Section</th><th>Change</th><th>Old &rarr; New</th></tr></thead><tbody id="auditBody">' + auditRows() + '</tbody></table></div>');
  }

  // ===== Screen banana =====
  const views = { alerts: alertsTab, notify: notifyTab, devices: devicesTab, users: usersTab, api: apiTab };

  function render() {
    el('stNav').innerHTML = tabs.map(function (t) {
      return '<button role="tab" data-tab="' + t[0] + '" aria-selected="' + (t[0] === tab) + '" class="' + (t[0] === tab ? 'selected' : '') + '"><i data-icon="' + t[1] + '"></i>' + t[2] + '</button>';
    }).join('');
    el('stContent').innerHTML = views[tab]();
    showIcons();
    updateBar();
  }

  // ===== Buttons =====
  const actions = {
    defaults: function () {
      openDialog('<h2>Reset to Industry Defaults?</h2><p class="st-help">Global limits default ho jayengi aur rack wali alag limits hat jayengi. Save karne tak lagu nahi hoga.</p>' +
        '<div class="st-actions"><button class="btn" id="cancelDialog">Cancel</button><button class="btn primary" id="confirmDialog">Reset</button></div>');
      el('cancelDialog').onclick = closeDialog;
      el('confirmDialog').onclick = function () {
        draft.thresholds = { global: copy(industry), racks: {} };
        scope = 'global';
        closeDialog();
        render();
      };
    },
    test: function (channel) {
      const n = draft.notify[channel];
      if (!n.on) return toast('Pehle ye channel ON karein.', true);
      if (!n.to.trim()) return toast('Pehle address likhein.', true);
      toast('Test alert (simulated) bhej diya: ' + n.to);
    },
    addRule: function () { draft.escalation.push({ level: 'Critical', minutes: 30, target: targets[2] }); render(); },
    removeRule: function (i) { draft.escalation.splice(i, 1); render(); },
    addDevice: deviceDrawer,
    ping: function (i, btn) {
      const d = draft.devices[i];
      btn.disabled = true;
      btn.textContent = 'Testing...';
      setTimeout(function () {
        btn.disabled = false;
        btn.textContent = 'Test Connection';
        if (d.status === 'Offline') toast(d.name + ': koi jawab nahi (simulated).', true);
        else toast(d.name + ': reply ' + (2 + Math.floor(Math.random() * 30)) + ' ms (simulated).');
      }, 900);
    },
    deleteDevice: function (i) {
      const name = draft.devices[i].name;
      confirmByName('Delete device', name, function () {
        [draft, saved].forEach(function (s) { s.devices = s.devices.filter(function (d) { return d.name !== name; }); });
        addAudit('Devices', 'Device deleted', name, '\u2014');
        store();
        render();
        toast(name + ' delete ho gaya.');
      });
    },
    newKey: function () {
      const name = el('keyName').value.trim();
      if (!name) return toast('Key ka naam likhein.', true);
      if (draft.keys.some(function (k) { return k.name === name; })) return toast('Ye naam pehle se hai.', true);
      const bytes = crypto.getRandomValues(new Uint8Array(12));
      const token = 'cg_demo_' + Array.from(bytes).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      const key = { name: name, token: token, created: new Date().toLocaleString('en-GB') };
      draft.keys.push(key);
      saved.keys.push(copy(key));
      addAudit('API Keys', 'Token generated', '\u2014', name);
      store();
      render();
      toast('Token ban gaya. Copy button se copy karein.');
    },
    copyKey: function (i) {
      const failed = function () { toast('Copy nahi ho saka.', true); };
      if (!navigator.clipboard) return failed();
      navigator.clipboard.writeText(draft.keys[i].token).then(function () { toast('Token copy ho gaya.'); }, failed);
    },
    revokeKey: function (i) {
      const name = draft.keys[i].name;
      confirmByName('Revoke API key', name, function () {
        [draft, saved].forEach(function (s) { s.keys = s.keys.filter(function (k) { return k.name !== name; }); });
        addAudit('API Keys', 'Token revoked', name, '\u2014');
        store();
        render();
        toast(name + ' revoke ho gayi.');
      });
    }
  };

  el('stNav').addEventListener('click', function (e) {
    const b = e.target.closest('button');
    if (b) { tab = b.dataset.tab; render(); }
  });

  const content = el('stContent');

  content.addEventListener('click', function (e) {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.step) setLimit(b.dataset.metric, Number(b.dataset.i), limits()[b.dataset.metric][b.dataset.i] + Number(b.dataset.step) * metrics.find(function (m) { return m.id === b.dataset.metric; }).step);
    else if (b.dataset.action) actions[b.dataset.action](b.dataset.arg, b);
  });

  content.addEventListener('input', function (e) {
    const t = e.target;
    if (t.id === 'auditText') { auditText = t.value; el('auditBody').innerHTML = auditRows(); return; }
    if (t.type === 'range') return setLimit(t.dataset.metric, Number(t.dataset.i), t.value);
    if (!t.dataset.path) return;

    const keys = t.dataset.path.split('.');
    const last = keys.pop();
    const target = keys.reduce(function (o, k) { return o[k]; }, draft);
    target[last] = t.type === 'checkbox' ? t.checked : t.type === 'number' ? Math.max(1, Number(t.value) || 1) : t.value;
    updateBar();
  });

  content.addEventListener('change', function (e) {
    const t = e.target;
    if (t.id === 'scope') { scope = t.value; render(); }
    else if (t.id === 'auditSection') { auditSection = t.value; el('auditBody').innerHTML = auditRows(); }
    else if (t.id === 'override') {
      if (t.checked) draft.thresholds.racks[scope] = copy(draft.thresholds.global);
      else delete draft.thresholds.racks[scope];
      render();
    } else if (t.type === 'number' && t.dataset.metric) setLimit(t.dataset.metric, Number(t.dataset.i), t.value);
  });

  content.addEventListener('toggle', function (e) { if (e.target.id === 'snmp') snmpOpen = e.target.open; }, true);

  el('saveBtn').onclick = save;
  el('discardBtn').onclick = function () { draft = copy(saved); render(); toast('Changes discard ho gaye.'); };
  el('overlay').addEventListener('click', function (e) { if (e.target === this) closeDialog(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDialog(); });
  window.addEventListener('beforeunload', function (e) { if (isDirty()) e.preventDefault(); });

  render();
})();
