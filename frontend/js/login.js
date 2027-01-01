// Demo login. Ye asli security nahi hai, sirf project ke liye hai.
const DEMO_EMAIL = 'admin@cloudguard.com';
const DEMO_PASSWORD = 'admin123';

function get(id) { return document.getElementById(id); }


// Tareekh aur waqt
function showClock() {
  const now = new Date();
  get('date').textContent = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  get('time').textContent = now.toLocaleTimeString('en-GB');
}

get('eye').onclick = function () {
  const box = get('password');
  box.type = box.type === 'password' ? 'text' : 'password';
};

get('loginForm').onsubmit = function (event) {
  event.preventDefault();

  if (get('email').value.trim().toLowerCase() === DEMO_EMAIL && get('password').value === DEMO_PASSWORD) {
    // Sirf email yaad rakhte hain, password nahi
    if (get('remember').checked) localStorage.setItem('email', DEMO_EMAIL);
    else localStorage.removeItem('email');
    window.location.href = 'dashboard.html';
  } else {
    get('message').textContent = 'Email ya password ghalat hai.';
  }
};

function info(id, text) {
  get(id).onclick = function (event) {
    event.preventDefault();
    get('message').textContent = text;
  };
}
info('forgot', 'Administrator se password reset karwao.');
info('contact', 'Naye account ke liye Administrator se rabta karo.');
info('google', 'Google sign-in demo mein shamil nahi hai.');

get('email').value = localStorage.getItem('email') || '';
showIcons();
showClock();
setInterval(showClock, 1000);

if (isDark) get('themeButton').innerHTML = '<i data-icon="sun"></i>';
get('themeButton').onclick = toggleTheme;
showIcons();

// Heading aik aik harf karke likhi jati hai
let delay = 0.4;
const headline = get('headline');
headline.setAttribute('aria-label', 'Data Center Monitoring System');

Array.from(headline.childNodes).forEach(function (node) {
  if (node.nodeType !== Node.TEXT_NODE) return;   // <br> ko rehne do

  const piece = document.createDocumentFragment();
  Array.from(node.textContent).forEach(function (letter) {
    const span = document.createElement('span');
    span.className = 'letter';
    span.textContent = letter;
    span.style.animationDelay = delay + 's';
    delay += 0.08;
    piece.appendChild(span);
  });
  node.replaceWith(piece);
});

// Phir baqi lines aik ke baad aik
document.querySelectorAll('.reveal').forEach(function (el) {
  el.style.animationDelay = delay + 's';
  delay += 0.35;
});
