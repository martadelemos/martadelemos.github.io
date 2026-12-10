const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/* Cursor glow + specular highlight on glass: at most one update per frame, touching only the elements involved */
const glow = document.querySelector('.cursor-glow');
let lastEvt = null, queued = false;
addEventListener('pointermove', (e) => {
  lastEvt = e;
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    const ev = lastEvt;
    glow.style.transform = `translate3d(${ev.clientX - 210}px, ${ev.clientY - 210}px, 0)`;
    const g = ev.target.closest && ev.target.closest('.glass');
    if (g) {
      const r = g.getBoundingClientRect();
      g.style.setProperty('--hx', ((ev.clientX - r.left) / r.width) * 100 + '%');
      g.style.setProperty('--hy', ((ev.clientY - r.top) / r.height) * 100 + '%');
    }
  });
}, { passive: true });

/* 3D tilt on cards */
if (!reduceMotion) {
  document.querySelectorAll('.tilt').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

/* Pixel sprites drifting up */
const sprites = document.querySelector('.sprites');
const colors = ['#38f2ff', '#ff4fd8', '#b6ff3b', '#ffd23f', '#ffffff'];
for (let i = 0; i < 16 && !reduceMotion; i++) {
  const s = document.createElement('i');
  s.className = 'sprite';
  const c = colors[i % colors.length];
  const size = 3 + Math.floor(Math.random() * 3);
  s.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;background:${c};
    box-shadow:${size}px 0 ${c},-${size}px 0 ${c},0 ${size}px ${c},0 -${size}px ${c};
    animation-duration:${14 + Math.random() * 20}s;animation-delay:-${Math.random() * 30}s;opacity:${0.4 + Math.random() * 0.5}`;
  sprites.appendChild(s);
}

/* Typewriter cycling classes */
const typer = document.getElementById('typer');
const roles = ['UX/UI Designer', 'Web Designer', 'Prototyper', 'Accessibility Advocate', 'AI-assisted Designer'];
if (!reduceMotion) {
  let ri = 0, ci = roles[0].length, deleting = true;
  const tick = () => {
    const word = roles[ri];
    typer.textContent = word.slice(0, ci);
    if (deleting) {
      ci--;
      if (ci < 0) { deleting = false; ri = (ri + 1) % roles.length; ci = 0; }
    } else {
      ci++;
      if (ci > roles[ri].length) { deleting = true; setTimeout(tick, 1600); return; }
    }
    setTimeout(tick, deleting ? 45 : 90);
  };
  setTimeout(tick, 2200);
}

/* Reveal on scroll + fill bars */
document.querySelectorAll('.section .card, .quest, .trophy, .contact-card').forEach((el) => el.classList.add('reveal'));
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) {
      en.target.classList.add('in-view');
      if (en.target.classList.contains('quest') || en.target.classList.contains('trophy')) addScore(250);
      io.unobserve(en.target);
    }
  });
}, { threshold: 0.2 });
document.querySelectorAll('.reveal, .hero-card').forEach((el) => io.observe(el));

/* Score counter in the HUD */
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

/* Active nav link */
const links = [...document.querySelectorAll('.hud nav a')];
const navIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach((s) => navIO.observe(s));

/* "Continue?" countdown */
const countEl = document.getElementById('count');
let n = 9;
setInterval(() => { n = n === 0 ? 9 : n - 1; countEl.textContent = n; }, 1000);

/* Toast */
const toast = document.getElementById('toast');
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(showToast.t);
  showToast.t = setTimeout(() => toast.classList.remove('show'), 3200);
}

/* Konami code easter egg */
const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let pos = 0;
addEventListener('keydown', (e) => {
  pos = e.key === code[pos] ? pos + 1 : (e.key === code[0] ? 1 : 0);
  if (pos === code.length) {
    pos = 0;
    document.body.classList.toggle('cheat');
    addScore(9999);
    showToast(document.body.classList.contains('cheat') ? '★ CHEAT MODE ON · +9999 ★' : 'CHEAT MODE OFF');
  }
});

/* Placeholder project links */
document.querySelectorAll('.quest[href="#"]').forEach((q) => q.addEventListener('click', (e) => {
  e.preventDefault();
  showToast('Case study coming soon · LOADING…');
}));
