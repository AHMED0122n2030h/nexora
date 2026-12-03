import { initAnimations } from './animations.js';
import { initDashboard } from './dashboard.js';
import { initHero, initEco, initShield, initCta } from './scene3d.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 3D scenes (each fails soft if WebGL is unavailable) */
const safe = (fn, id) => { const c = document.getElementById(id); if (c) { try { fn(c); } catch (e) { console.warn(id, e); c.style.display = 'none'; } } };
safe(initHero, 'heroCanvas'); safe(initEco, 'ecoCanvas'); safe(initShield, 'shieldCanvas'); safe(initCta, 'ctaCanvas');

initAnimations();
initDashboard();

/* mobile menu */
const burger = $('#burger'), menu = $('#mobileMenu');
function setMenu(open) {
  burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menu.hidden = !open; document.body.style.overflow = open ? 'hidden' : '';
  if (open) $('a', menu).focus();
}
burger.addEventListener('click', () => setMenu(menu.hidden));
$$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('resize', () => { if (innerWidth > 820 && !menu.hidden) setMenu(false); });

/* active nav link on scroll */
const links = $$('.nav-links a');
const map = { platform: 'platform', solutions: 'solutions', insights: 'insights', pricing: 'pricing' };
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
Object.keys(map).forEach(id => { const el = document.getElementById(id); el && io.observe(el); });

/* security accordion */
$$('.sec-item').forEach(b => b.addEventListener('click', () => {
  const open = b.getAttribute('aria-expanded') === 'true';
  $$('.sec-item').forEach(x => x.setAttribute('aria-expanded', 'false'));
  b.setAttribute('aria-expanded', String(!open));
}));

/* pricing billing toggle */
const sw = $('#billSwitch');
const YEAR_DISCOUNT = 0.8;
function setBilling(yearly) {
  sw.setAttribute('aria-checked', String(yearly));
  $('#lblMonthly').classList.toggle('on', !yearly); $('#lblYearly').classList.toggle('on', yearly);
  $$('.plan .amt').forEach(el => {
    const base = +el.dataset.price, to = yearly ? Math.round(base * YEAR_DISCOUNT) : base;
    const from = +el.textContent || base;
    if (reduced || !window.gsap) el.textContent = to;
    else { const o = { v: from }; window.gsap.to(o, { v: to, duration: 0.6, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v); } }); }
  });
  $$('[data-per]').forEach(el => { el.textContent = yearly ? 'per month, billed yearly' : 'per month'; });
}
sw.addEventListener('click', () => setBilling(sw.getAttribute('aria-checked') !== 'true'));
$('#lblMonthly').addEventListener('click', () => setBilling(false));
$('#lblYearly').addEventListener('click', () => setBilling(true));

/* testimonial slider */
(() => {
  const slides = $$('.slide'), dots = $('#dotsT'); let i = 0, timer;
  slides.forEach((_, n) => { const d = document.createElement('button'); d.setAttribute('aria-label', 'Show testimonial ' + (n + 1)); d.addEventListener('click', () => go(n, true)); dots.appendChild(d); });
  function go(n, user) {
    n = (n + slides.length) % slides.length;
    slides[i].classList.remove('active'); slides[i].classList.add('out');
    const prev = slides[i]; setTimeout(() => prev.classList.remove('out'), 600);
    i = n; slides[i].classList.add('active');
    $$('button', dots).forEach((d, k) => { d.classList.toggle('on', k === i); d.setAttribute('aria-current', k === i); });
    if (user) restart();
  }
  const restart = () => { clearInterval(timer); if (!reduced) timer = setInterval(() => go(i + 1), 7000); };
  $('#prevT').addEventListener('click', () => go(i - 1, true));
  $('#nextT').addEventListener('click', () => go(i + 1, true));
  const sl = $('#slider');
  sl.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(i + 1, true); if (e.key === 'ArrowLeft') go(i - 1, true); });
  let sx = 0; sl.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  sl.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) go(i + (d < 0 ? 1 : -1), true); });
  go(0); restart();
})();

/* newsletter validation */
(() => {
  const f = $('#newsForm'), inp = $('#newsEmail'), msg = $('#newsMsg');
  const ok = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  f.addEventListener('submit', e => {
    e.preventDefault(); const v = inp.value.trim();
    if (!v) { inp.setAttribute('aria-invalid', 'true'); msg.className = 'news-msg mono err'; msg.textContent = 'Please enter your email address.'; inp.focus(); return; }
    if (!ok(v)) { inp.setAttribute('aria-invalid', 'true'); msg.className = 'news-msg mono err'; msg.textContent = 'That email address looks invalid.'; inp.focus(); return; }
    inp.removeAttribute('aria-invalid'); msg.className = 'news-msg mono ok'; msg.textContent = 'Subscribed. (Demo only, nothing was sent.)'; f.reset();
  });
  inp.addEventListener('input', () => { inp.removeAttribute('aria-invalid'); msg.textContent = ''; });
})();

/* modal: sign in, overview, legal, plan choice */
(() => {
  const m = $('#modal'), body = $('#modalBody'); let last;
  const views = {
    signin: () => `<h3 id="modalTitle">Welcome back</h3><p>Demo sign in. No account is created and nothing is stored.</p>
      <form id="siForm" novalidate><input type="email" id="siEmail" placeholder="Email" autocomplete="email" aria-label="Email"><input type="password" id="siPass" placeholder="Password (min 8 characters)" autocomplete="current-password" aria-label="Password"><p class="news-msg mono" id="siMsg" role="status"></p><button class="btn btn-lime" type="submit"><span>Continue</span></button></form>`,
    overview: () => `<h3 id="modalTitle">NEXORA in 30 seconds</h3><p>Connect accounts, let NEXORA organize the activity, then act on clear insights.</p>
      <div class="ov-demo"><div><b>1</b>Connect</div><div><b>2</b>Understand</div><div><b>3</b>Optimize</div></div><a class="btn btn-lime" href="#platform" data-close><span>See the live dashboard</span></a>`,
    legal: () => `<h3 id="modalTitle">Legal</h3><p>NEXORA is a fictional product created for a design and engineering demonstration. There is no real service, company, data processing or contract behind this page.</p><button class="btn btn-ghost" data-close><span>Close</span></button>`,
  };
  function open(name, trigger, extra) {
    last = trigger || document.activeElement;
    body.innerHTML = extra || views[name](); m.hidden = false; document.body.style.overflow = 'hidden';
    (body.querySelector('input,a,button') || $('.modal-x')).focus();
    if (window.gsap && !reduced) window.gsap.from('.modal-box', { y: 30, opacity: 0, duration: 0.5, ease: 'expo.out' });
    const f = $('#siForm', body);
    if (f) f.addEventListener('submit', e => {
      e.preventDefault(); const em = $('#siEmail').value.trim(), pw = $('#siPass').value, msg = $('#siMsg');
      msg.className = 'news-msg mono err';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { msg.textContent = 'Enter a valid email.'; return; }
      if (pw.length < 8) { msg.textContent = 'Password must be at least 8 characters.'; return; }
      msg.className = 'news-msg mono ok'; msg.textContent = 'Demo only: you would be signed in now.';
    });
  }
  function close() { m.hidden = true; document.body.style.overflow = ''; last && last.focus && last.focus(); }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-open-modal]');
    if (t) { e.preventDefault(); if (!menu.hidden) setMenu(false); open(t.dataset.openModal, t); return; }
    const p = e.target.closest('[data-plan]');
    if (p) { e.preventDefault(); const plan = p.dataset.plan; open('', p, `<h3 id="modalTitle">${plan} selected</h3><p>This is a fictional demo, so no payment is taken. Sign in to continue the flow.</p><button class="btn btn-lime" data-open-modal="signin"><span>Continue</span></button>`); return; }
    if (e.target.closest('[data-close]')) close();
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!m.hidden) close(); else if (!menu.hidden) setMenu(false); }
    if (e.key === 'Tab' && !m.hidden) {
      const f = $$('button,a,input', m).filter(x => !x.disabled && x.offsetParent !== null); if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
})();
