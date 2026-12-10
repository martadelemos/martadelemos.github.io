const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const PT = root.lang === "pt";
const TXT = PT
  ? { lives: "★ 30 VIDAS DESBLOQUEADAS ★", soon: "ESTUDO DE CASO EM BREVE…" }
  : { lives: "★ 30 LIVES UNLOCKED ★", soon: "CASE STUDY LOADING… SOON" };

/* ---------- Colour modes: Earth (browns) / Mono (black & white) / Vice (sunset) ---------- */
const THEMES = [
  { id: "earth", name: PT ? "Terra" : "Earth", toast: PT ? "MODO: TERRA" : "MODE: EARTH BROWN" },
  { id: "mono", name: "Mono", toast: PT ? "MODO: MONO" : "MODE: MONO" },
  { id: "vice", name: "Vice", toast: PT ? "MODO: VICE SUNSET" : "MODE: VICE SUNSET" },
];
const themeName = document.querySelector('.theme-name');
function currentTheme() { return root.dataset.theme || 'earth'; }
function setTheme(id) {
  const t = THEMES.find((x) => x.id === id) || THEMES[0];
  if (t.id === 'earth') delete root.dataset.theme; else root.dataset.theme = t.id;
  themeName.textContent = t.name;
  try { localStorage.setItem('theme', t.id); } catch (e) {}
}
function toggleTheme() {
  const i = THEMES.findIndex((x) => x.id === currentTheme());
  const next = THEMES[(i + 1) % THEMES.length];
  setTheme(next.id);
  showToast(next.toast);
}
setTheme(currentTheme());
document.querySelector('.theme-toggle').addEventListener('click', toggleTheme);

/* ---------- Handheld: title screen -> stage menu ---------- */
const screen = document.getElementById('screen');
const titleState = screen.querySelector('.state-title');
const menuState = screen.querySelector('.state-menu');
const items = [...menuState.querySelectorAll('.menu a')];
let mode = 'title';
let sel = 0;
let heroVisible = true;

const cheatState = screen.querySelector('.state-cheat');
function showState(name) {
  mode = name;
  titleState.classList.toggle('is-active', name === 'title');
  menuState.classList.toggle('is-active', name === 'menu');
  cheatState.classList.toggle('is-active', name === 'cheat');
}
function showMenu() {
  showState('menu');
  select(sel);
}
function showTitle() {
  clearInterval(fillHearts.t);
  showState('title');
}
function select(i) {
  sel = (i + items.length) % items.length;
  items.forEach((a, n) => a.classList.toggle('is-selected', n === sel));
}
function go() {
  addScore(100);
  document.querySelector(items[sel].getAttribute('href')).scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
}
function press(key) {
  if (key === 'select') return toggleTheme();
  if (mode === 'cheat') {
    if (key === 'b' || key === 'a' || key === 'start') showTitle();
    return;
  }
  if (mode === 'title') {
    if (key === 'start' || key === 'a') showMenu();
    return;
  }
  if (key === 'up' || key === 'left') select(sel - 1);
  else if (key === 'down' || key === 'right') select(sel + 1);
  else if (key === 'a' || key === 'start') go();
  else if (key === 'b') showTitle();
}

screen.addEventListener('click', (e) => {
  if (mode === 'title') { e.preventDefault(); showMenu(); }
  else if (mode === 'cheat') showTitle();
});
items.forEach((a, n) => {
  a.addEventListener('mouseenter', () => select(n));
  a.addEventListener('click', () => addScore(100));
});

// on-device buttons
document.querySelectorAll('[data-key]').forEach((b) => {
  b.addEventListener('click', () => {
    if (feedCode(b.dataset.key)) return;
    press(b.dataset.key);
  });
});

// keyboard: only drives the handheld while it is on screen
const keyMap = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Enter: 'start', z: 'a', x: 'b', Backspace: 'b', Escape: 'b' };
const codeKeys = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', a: 'a', A: 'a', z: 'a', b: 'b', B: 'b', x: 'b' };
new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; }, { threshold: 0.5 }).observe(screen);
addEventListener('keydown', (e) => {
  if (codeKeys[e.key] && !(e.target.closest && e.target.closest('input, textarea')) && feedCode(codeKeys[e.key])) { e.preventDefault(); return; }
  const k = keyMap[e.key];
  if (!k || !heroVisible) return;
  if (k === 'start' && document.activeElement && document.activeElement.closest('.nav, footer, .section')) return;
  if (mode !== 'title' || k === 'start') {
    e.preventDefault();
    const btn = document.querySelector(`[data-key="${k}"]`);
    if (btn) { btn.classList.add('pressed'); setTimeout(() => btn.classList.remove('pressed'), 120); }
    press(k);
  }
});

/* ---------- Reveal on scroll + skill meters ---------- */
document.querySelectorAll('.panel').forEach((el) => el.classList.add('reveal'));
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in-view');
    addScore(250);
    io.unobserve(en.target);
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

/* ---------- Score ---------- */
let score = 0;
const scoreEl = document.getElementById('score');
function addScore(n) {
  const target = score + n;
  const step = () => {
    score = Math.min(target, score + 10);
    scoreEl.textContent = String(score).padStart(6, '0');
    if (score < target) requestAnimationFrame(step);
  };
  step();
}

/* ---------- Active nav link ---------- */
const links = [...document.querySelectorAll('.nav nav a')];
const navIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach((s) => navIO.observe(s));

/* ---------- "Continue?" countdown ---------- */
const countEl = document.getElementById('count');
let n = 9;
setInterval(() => { n = n === 0 ? 9 : n - 1; countEl.textContent = n; }, 1000);

/* ---------- Toast ---------- */
const toast = document.getElementById('toast');
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(showToast.t);
  showToast.t = setTimeout(() => toast.classList.remove('show'), 2400);
}

/* ---------- Konami code: keyboard or the console's own buttons ---------- */
const code = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a'];
let pos = 0;
function feedCode(k) {
  if (k === code[pos]) pos++;
  else pos = k === 'up' ? (pos === 2 ? 2 : 1) : 0; // "up up up…" keeps the start of the code
  if (pos < code.length) return false;
  pos = 0;
  cheat();
  return true;
}

const hearts = cheatState.querySelector('.hearts');
const livesEl = cheatState.querySelector('.lives-n');
for (let i = 0; i < 30; i++) hearts.appendChild(document.createElement('i'));
function fillHearts() {
  const cells = [...hearts.children];
  clearInterval(fillHearts.t);
  cells.forEach((c) => c.classList.remove('on'));
  livesEl.textContent = '00';
  if (reduceMotion) {
    cells.forEach((c) => c.classList.add('on'));
    livesEl.textContent = '30';
    return;
  }
  let i = 0;
  fillHearts.t = setInterval(() => {
    cells[i].classList.add('on');
    livesEl.textContent = String(++i).padStart(2, '0');
    if (i === cells.length) clearInterval(fillHearts.t);
  }, 70);
}

function cheat() {
  if (!heroVisible) screen.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  showState('cheat');
  screen.classList.remove('flash'); void screen.offsetWidth; screen.classList.add('flash');
  setTimeout(fillHearts, reduceMotion ? 0 : 750);
  addScore(9999);
  showToast(TXT.lives);
}

/* ---------- Placeholder project links ---------- */
document.querySelectorAll('.quest[href="#"]').forEach((q) => q.addEventListener('click', (e) => {
  e.preventDefault();
  showToast(TXT.soon);
}));
