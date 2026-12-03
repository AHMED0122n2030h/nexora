const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initAnimations() {
  const { gsap, ScrollTrigger } = window;
  document.documentElement.classList.add('js');
  if (!gsap || !ScrollTrigger) { document.documentElement.classList.remove('js'); return; }
  gsap.registerPlugin(ScrollTrigger);

  const nav = document.getElementById('nav');
  const bar = document.querySelector('.progress i');
  ScrollTrigger.create({ start: 10, end: 'max', onUpdate: s => { nav.classList.toggle('scrolled', scrollY > 30); bar.style.transform = `scaleX(${s.progress})`; } });
  nav.classList.toggle('scrolled', scrollY > 30);

  if (reduced) {
    document.querySelectorAll('.step').forEach(s => s.classList.add('on'));
    document.getElementById('tlFill').style.transform = 'scaleY(1)';
    return;
  }

  /* cinematic hero entrance */
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.from('.nav', { y: -60, opacity: 0, duration: 1 })
    .from('.hero .eyebrow', { y: 20, opacity: 0, duration: 0.8 }, 0.2)
    .from('.hero .split', { yPercent: 115, rotate: 2, duration: 1.3, stagger: 0.14 }, 0.3)
    .from('.hero .lead', { y: 30, opacity: 0, duration: 1 }, 0.9)
    .from('.hero .cta-row .btn', { y: 24, opacity: 0, stagger: 0.1, duration: 0.9 }, 1.05)
    .from('.hero .tagline, .hero-meta', { opacity: 0, duration: 1 }, 1.4)
    .from('#heroCanvas', { opacity: 0, scale: 1.08, duration: 2 }, 0);

  /* hero parallax out */
  gsap.to('.hero-copy', { yPercent: 18, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* scroll reveals */
  gsap.utils.toArray('.reveal').forEach((el, i) => {
    gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', delay: (i % 3) * 0.08, scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
  });

  /* big headings: staggered words */
  gsap.utils.toArray('.h2').forEach(h => {
    gsap.from(h, { clipPath: 'inset(0 0 100% 0)', yPercent: 20, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
  });
  gsap.from('.mega.small', { opacity: 0, y: 60, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.cta-final', start: 'top 60%', once: true } });

  /* dashboard enter */
  gsap.from('.dash', { rotateX: 10, y: 80, opacity: 0, transformPerspective: 1400, transformOrigin: '50% 100%', duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.dash', start: 'top 90%', once: true } });
  gsap.from('.kpi', { y: 24, opacity: 0, stagger: 0.08, duration: 0.8, scrollTrigger: { trigger: '.kpis', start: 'top 88%', once: true } });

  /* predictive line draw */
  const fore = document.querySelector('.p-hist');
  if (fore) { const len = fore.getTotalLength ? fore.getTotalLength() : 400; gsap.fromTo('.p-hist', { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 2, ease: 'power2.out', scrollTrigger: { trigger: '.m-predict', start: 'top 80%', once: true } }); }

  /* showcase 3D CSS stack follows scroll */
  gsap.to('.stack3d', { y: -60, ease: 'none', scrollTrigger: { trigger: '.showcase', start: 'top bottom', end: 'bottom top', scrub: 1 } });
  gsap.to('.layer.l1', { x: -20, scrollTrigger: { trigger: '.showcase', scrub: 1, start: 'top bottom', end: 'bottom top' } });
  gsap.to('.layer.l3', { x: 30, scrollTrigger: { trigger: '.showcase', scrub: 1, start: 'top bottom', end: 'bottom top' } });
  const stack = document.getElementById('stack3d');
  addEventListener('pointermove', e => {
    const x = (e.clientX / innerWidth - .5) * 14, y = (e.clientY / innerHeight - .5) * -10;
    gsap.to(stack, { rotationY: x, rotationX: y, duration: 0.8, ease: 'power2.out', transformPerspective: 900 });
  }, { passive: true });

  /* timeline progress */
  const steps = gsap.utils.toArray('.step');
  gsap.fromTo('#tlFill', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#timeline', start: 'top 60%', end: 'bottom 70%', scrub: 0.6 } });
  steps.forEach(s => ScrollTrigger.create({ trigger: s, start: 'top 62%', onEnter: () => s.classList.add('on'), onLeaveBack: () => s.classList.remove('on') }));

  /* pricing cards stagger */
  gsap.from('.plan', { y: 70, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.plans', start: 'top 85%', once: true } });

  /* section transitions: subtle background shift */
  gsap.to('.security', { backgroundPosition: '0 40%', scrollTrigger: { trigger: '.security', scrub: true } });

  /* magnetic buttons + custom cursor (fine pointers only) */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.documentElement.classList.add('has-cursor');
    const cur = document.querySelector('.cursor');
    const dot = cur.querySelector('.cursor-dot'), ring = cur.querySelector('.cursor-ring');
    const dx = gsap.quickTo(dot, 'x', { duration: 0.1 }), dy = gsap.quickTo(dot, 'y', { duration: 0.1 });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
    addEventListener('pointermove', e => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
    document.addEventListener('pointerover', e => { cur.classList.toggle('hover', !!e.target.closest('a,button,input,.module,.plan,.kpi')); });
    document.querySelectorAll('.magnetic').forEach(b => {
      const mx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'elastic.out(1,.5)' }), my = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'elastic.out(1,.5)' });
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.3); my((e.clientY - r.top - r.height / 2) * 0.4); });
      b.addEventListener('pointerleave', () => { mx(0); my(0); });
    });
  }
}
