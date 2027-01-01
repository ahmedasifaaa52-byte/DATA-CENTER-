// Light / Dark mode. Ye file <head> mein chalti hai taake page seedha sahi rang mein khule.
const isDark = localStorage.getItem('theme') === 'dark';
if (isDark) document.documentElement.classList.add('dark');

// Graphs ke rang (CSS wale rangon ke barabar)
const theme = isDark
  ? { accent: '#7c9cf5', slate: '#94a3b8', light: '#4b5563', ok: '#4ade80', warn: '#fbbf24',
      bad: '#f87171', critical: '#b91c1c', grid: '#2a2f3a', muted: '#9aa3b2', text: '#e5e7eb' }
  : { accent: '#1e3a8a', slate: '#64748b', light: '#a8b1c2', ok: '#15803d', warn: '#b45309',
      bad: '#b91c1c', critical: '#7f1d1d', grid: '#e5e7eb', muted: '#5b6475', text: '#374151' };

function toggleTheme() {
  localStorage.setItem('theme', isDark ? 'light' : 'dark');
  location.reload();
}

// Animation: sirf page khulte waqt aur graphs mein
const animate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (animate) document.documentElement.classList.add('animate');

const chartAnimation = animate ? { duration: 600, easing: 'easeOutQuart' } : false;
