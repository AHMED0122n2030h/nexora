import * as THREE from 'three';

const LIME = 0xC6FF55, BLUE = 0x8293AC, NAVY = 0x101827, ICE = 0xF4F7FA;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });

/* ---------- helpers ---------- */
function createStage(canvas, { fov = 40, z = 9, alpha = true } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'high-performance' });
  } catch (e) { canvas.style.display = 'none'; return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
  camera.position.set(0, 0, z);
  const stage = { renderer, scene, camera, visible: false, tick: null, w: 1, h: 1 };
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    stage.w = Math.max(1, r.width); stage.h = Math.max(1, r.height);
    renderer.setSize(stage.w, stage.h, false);
    camera.aspect = stage.w / stage.h; camera.updateProjectionMatrix();
    stage.onResize && stage.onResize(stage.w, stage.h);
  };
  new ResizeObserver(resize).observe(canvas); resize();
  new IntersectionObserver(([e]) => { stage.visible = e.isIntersecting; }, { rootMargin: '100px' }).observe(canvas);
  const clock = new THREE.Clock();
  const loop = () => {
    requestAnimationFrame(loop);
    if (!stage.visible || document.hidden) return;
    const t = clock.getElapsedTime();
    stage.tick && stage.tick(t);
    renderer.render(scene, camera);
  };
  if (reduced) { stage.visible = true; setTimeout(() => { stage.tick && stage.tick(2); renderer.render(scene, camera); }, 50); }
  else loop();
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); canvas.style.display = 'none'; });
  return stage;
}

function lights(scene) {
  scene.add(new THREE.AmbientLight(0x8293AC, 0.7));
  const a = new THREE.PointLight(LIME, 60, 30); a.position.set(4, 3, 5); scene.add(a);
  const b = new THREE.PointLight(0x5a8cff, 40, 30); b.position.set(-5, -2, 4); scene.add(b);
  const d = new THREE.DirectionalLight(0xffffff, 1.2); d.position.set(-3, 5, 6); scene.add(d);
  return { a, b };
}

function panelTexture(kind, w = 512, h = 320) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const seeds = Array.from({ length: 24 }, (_, i) => 0.5 + 0.3 * Math.sin(i * 0.7) + 0.15 * Math.sin(i * 1.9 + kind.length));
  const draw = (t = 0) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(16,24,39,0.92)'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(130,147,172,.25)'; ctx.lineWidth = 2; ctx.strokeRect(1, 1, w - 2, h - 2);
    ctx.fillStyle = '#8293AC'; ctx.font = '500 22px "JetBrains Mono",monospace';
    const label = { line: 'REVENUE · 30D', bars: 'SPENDING', ring: 'BUDGET', stat: 'NET GROWTH' }[kind];
    ctx.fillText(label, 28, 44);
    if (kind === 'line') {
      ctx.beginPath();
      seeds.forEach((s, i) => { const x = 28 + i * (w - 56) / 23, y = h - 40 - (s + 0.08 * Math.sin(t * 1.5 + i * .5)) * (h - 130) - i * 3; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.strokeStyle = '#C6FF55'; ctx.lineWidth = 4; ctx.shadowColor = '#C6FF55'; ctx.shadowBlur = 12; ctx.stroke(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#F4F7FA'; ctx.font = '700 40px "Space Grotesk",sans-serif'; ctx.fillText('$84,210', 28, 92);
    } else if (kind === 'bars') {
      for (let i = 0; i < 12; i++) {
        const v = 0.3 + 0.55 * Math.abs(Math.sin(i * 1.3 + t * 0.8)); const bh = v * (h - 110);
        ctx.fillStyle = i % 4 === 0 ? '#C6FF55' : '#8293AC'; ctx.globalAlpha = i % 4 === 0 ? 1 : 0.55;
        ctx.fillRect(30 + i * 37, h - 28 - bh, 24, bh);
      }
      ctx.globalAlpha = 1;
    } else if (kind === 'ring') {
      const p = 0.62 + 0.1 * Math.sin(t);
      ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(130,147,172,.25)'; ctx.beginPath(); ctx.arc(w / 2, h / 2 + 22, 78, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#C6FF55'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(w / 2, h / 2 + 22, 78, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#F4F7FA'; ctx.font = '700 44px "Space Grotesk",sans-serif'; ctx.textAlign = 'center'; ctx.fillText(Math.round(p * 100) + '%', w / 2, h / 2 + 38); ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = '#C6FF55'; ctx.font = '700 96px "Space Grotesk",sans-serif'; ctx.fillText('+' + (12.4 + 0.3 * Math.sin(t)).toFixed(1) + '%', 28, 170);
      ctx.fillStyle = '#8293AC'; ctx.font = '500 22px "JetBrains Mono",monospace'; ctx.fillText('vs previous period', 28, 214);
      ctx.strokeStyle = '#C6FF55'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(28, 280); for (let i = 1; i <= 10; i++) ctx.lineTo(28 + i * 45, 280 - i * 4 - Math.sin(i + t) * 8); ctx.stroke();
    }
    tex.needsUpdate = true;
  };
  draw(2);
  return { tex, draw };
}

function glassCard(kind, w = 2.4, h = 1.5) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08),
    new THREE.MeshPhysicalMaterial({ color: NAVY, metalness: 0.3, roughness: 0.15, transmission: 0, transparent: true, opacity: 0.88, clearcoat: 1 }));
  const pt = panelTexture(kind);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.96, h * 0.94), new THREE.MeshBasicMaterial({ map: pt.tex, transparent: true, opacity: 0.98 }));
  face.position.z = 0.045;
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(body.geometry), new THREE.LineBasicMaterial({ color: LIME, transparent: true, opacity: 0.35 }));
  group.add(body, face, edge);
  group.userData.draw = pt.draw;
  return group;
}

function labelSprite(text, color = '#C6FF55') {
  const c = document.createElement('canvas'); c.width = 320; c.height = 96;
  const x = c.getContext('2d');
  x.fillStyle = 'rgba(8,11,18,.78)'; x.strokeStyle = 'rgba(198,255,85,.4)'; x.lineWidth = 3;
  x.beginPath(); x.roundRect(4, 4, 312, 88, 44); x.fill(); x.stroke();
  x.fillStyle = color; x.font = '700 44px "Space Grotesk",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 160, 50);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  s.scale.set(1.35, 0.4, 1);
  return s;
}

function coreObject() {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 1),
    new THREE.MeshStandardMaterial({ color: 0x3a4f7a, metalness: 0.9, roughness: 0.25, flatShading: true, emissive: 0x0a1a10, emissiveIntensity: 1 }));
  const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 1), new THREE.MeshBasicMaterial({ color: LIME, wireframe: true, transparent: true, opacity: 0.35 }));
  const inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.42), new THREE.MeshBasicMaterial({ color: LIME }));
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.012, 8, 120), new THREE.MeshBasicMaterial({ color: ICE, transparent: true, opacity: 0.6 }));
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.012, 8, 120), new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0.5 }));
  r1.rotation.x = 1.2; r2.rotation.set(0.4, 0.8, 0);
  g.add(core, wire, inner, r1, r2);
  g.userData = { core, wire, inner, r1, r2 };
  return g;
}

function connections(group, targets, center = new THREE.Vector3()) {
  const pulses = [];
  const lines = new THREE.Group();
  targets.forEach(t => {
    const geo = new THREE.BufferGeometry().setFromPoints([center, t.position]);
    const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: LIME, transparent: true, opacity: 0.28 }));
    l.userData.t = t; lines.add(l);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), new THREE.MeshBasicMaterial({ color: LIME }));
    p.userData = { t, o: Math.random() }; pulses.push(p); lines.add(p);
  });
  group.add(lines);
  return (t) => {
    lines.children.forEach(c => {
      if (c.isLine) { const pos = c.geometry.attributes.position; const tp = c.userData.t.position; pos.setXYZ(1, tp.x, tp.y, tp.z); pos.needsUpdate = true; }
    });
    pulses.forEach(p => { const k = (t * 0.35 + p.userData.o) % 1; p.position.copy(center).lerp(p.userData.t.position, k); p.scale.setScalar(Math.sin(k * Math.PI) + 0.2); });
  };
}

function stars(count = 400, spread = 18) {
  const geo = new THREE.BufferGeometry();
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i++) arr[i] = (Math.random() - 0.5) * spread;
  geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  return new THREE.Points(geo, new THREE.PointsMaterial({ color: BLUE, size: 0.025, transparent: true, opacity: 0.7 }));
}

/* ---------- HERO ---------- */
export function initHero(canvas) {
  const s = createStage(canvas, { z: 10 }); if (!s) return;
  lights(s.scene);
  const root = new THREE.Group(); s.scene.add(root);
  const core = coreObject(); root.add(core);
  root.add(stars(500, 22));
  const cards = [
    { k: 'line', p: [-3.1, 1.5, 0.6], r: [0.05, 0.4, 0.03] },
    { k: 'ring', p: [3.2, 1.9, -0.8], r: [-0.05, -0.45, -0.04], sz: [1.7, 1.5] },
    { k: 'bars', p: [3.0, -1.7, 1.0], r: [0.08, -0.35, 0.03] },
    { k: 'stat', p: [-2.9, -1.9, -0.4], r: [-0.04, 0.45, -0.03], sz: [2.2, 1.4] },
  ].map(c => { const g = glassCard(c.k, ...(c.sz || [2.4, 1.5])); g.position.set(...c.p); g.rotation.set(...c.r); g.userData.base = new THREE.Vector3(...c.p); g.userData.baseR = new THREE.Euler(...c.r); root.add(g); return g; });
  const tags = [['$128,430', 0, 2.6, 1], ['+12.4%', -1.4, -0.2, 1.8], ['-$38 saved', 1.6, 0.4, 2.2], ['AI · 3 insights', 0.3, -2.7, 1.2]].map(([t, x, y, z]) => { const sp = labelSprite(t); sp.position.set(x, y, z); sp.userData.base = sp.position.clone(); root.add(sp); return sp; });
  const upd = connections(root, [...cards, ...tags]);
  let frame = 0;
  s.onResize = (w, h) => {
    const wide = w > 820;
    const halfW = Math.tan(20*Math.PI/180)*10*(w/h); root.position.x = wide ? halfW*0.52 : 0; root.position.y = wide ? 0 : h > 0 ? 1.7 : 0;
    root.scale.setScalar(wide ? Math.min(0.85, w / 1900 + 0.1) : 0.52);
  };
  s.onResize(s.w, s.h);
  s.tick = (t) => {
    mouse.sx += (mouse.x - mouse.sx) * 0.05; mouse.sy += (mouse.y - mouse.sy) * 0.05;
    s.camera.position.x = mouse.sx * 1.1 + Math.sin(t * 0.15) * 0.4;
    s.camera.position.y = -mouse.sy * 0.7 + Math.cos(t * 0.2) * 0.2;
    s.camera.lookAt(root.position.x * 0.5, root.position.y * 0.5, 0);
    const u = core.userData;
    u.core.rotation.y = t * 0.3; u.core.rotation.x = t * 0.15;
    u.wire.rotation.y = -t * 0.2; u.inner.rotation.y = t * 1.2; u.inner.scale.setScalar(1 + Math.sin(t * 2) * 0.12);
    u.r1.rotation.z = t * 0.25; u.r2.rotation.z = -t * 0.18;
    cards.forEach((c, i) => {
      c.position.y = c.userData.base.y + Math.sin(t * 0.8 + i * 1.7) * 0.18;
      c.rotation.y = c.userData.baseR.y + mouse.sx * 0.12; c.rotation.x = c.userData.baseR.x - mouse.sy * 0.08;
      if (frame % 3 === 0) c.userData.draw(t + i);
    });
    tags.forEach((g, i) => { g.position.y = g.userData.base.y + Math.sin(t * 1.1 + i * 2) * 0.15; });
    upd(t); frame++;
    root.rotation.y = mouse.sx * 0.1;
  };
}

/* ---------- ECOSYSTEM (scroll + mouse) ---------- */
export function initEco(canvas) {
  const s = createStage(canvas, { z: 11, fov: 38 }); if (!s) return;
  const L = lights(s.scene);
  const root = new THREE.Group(); s.scene.add(root);
  root.add(stars(450, 26));
  const hub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.9), new THREE.MeshStandardMaterial({ color: 0x24324f, metalness: 1, roughness: 0.2, flatShading: true }));
  const hubWire = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15), new THREE.MeshBasicMaterial({ color: LIME, wireframe: true, transparent: true, opacity: .3 }));
  root.add(hub, hubWire);
  // metallic geometric structures
  const metal = new THREE.MeshStandardMaterial({ color: 0x9fb0c8, metalness: 1, roughness: 0.25 });
  const geos = [new THREE.OctahedronGeometry(0.45), new THREE.TetrahedronGeometry(0.5), new THREE.TorusKnotGeometry(0.3, 0.09, 80, 10), new THREE.BoxGeometry(0.6, 0.6, 0.6)];
  const nodes = [];
  geos.forEach((g, i) => {
    const m = new THREE.Mesh(g, metal); const a = i / geos.length * Math.PI * 2; const rad = 3.3;
    m.position.set(Math.cos(a) * rad, Math.sin(a * 2) * 1.2, Math.sin(a) * rad * 0.6); m.userData.a = a; m.userData.rad = rad;
    root.add(m); nodes.push(m);
  });
  // glass panels
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x3a5ea8, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.1, clearcoat: 1, side: THREE.DoubleSide });
  const panels = [];
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8 - i * 0.12, 1.1), glassMat);
    const a = i / 5 * Math.PI * 2 + 0.6; m.position.set(Math.cos(a) * 4.6, (i - 2) * 0.7, Math.sin(a) * 2.4 - 1);
    m.userData.a = a; m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: LIME, transparent: true, opacity: 0.45 })));
    root.add(m); panels.push(m);
  }
  const tags = [['Accounts', 0, 1], ['Cards', 1, 0.2], ['Budgets', 2, 0.6], ['Forecast', 3, 0.1]].map(([t, i]) => { const sp = labelSprite(t, '#F4F7FA'); sp.userData.i = i; root.add(sp); return sp; });
  const upd = connections(root, nodes);
  let scroll = 0;
  const onScroll = () => { const r = canvas.getBoundingClientRect(); scroll = 1 - (r.top + r.height / 2) / innerHeight; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  s.onResize = (w) => { root.position.x = w > 1000 ? 2.2 : 0; root.position.y = w > 1000 ? 0 : -1.4; root.scale.setScalar(w > 1000 ? 1 : 0.65); };
  s.onResize(s.w, s.h);
  s.tick = (t) => {
    mouse.sx += (mouse.x - mouse.sx) * 0.05; mouse.sy += (mouse.y - mouse.sy) * 0.05;
    root.rotation.y = scroll * 1.6 + mouse.sx * 0.4; root.rotation.x = mouse.sy * 0.25 - 0.12;
    hub.rotation.y = t * 0.4; hubWire.rotation.x = t * 0.2;
    nodes.forEach((m, i) => { const a = m.userData.a + t * 0.18; m.position.set(Math.cos(a) * m.userData.rad, Math.sin(a * 2 + i) * 1.2, Math.sin(a) * m.userData.rad * 0.6); m.rotation.x = t * 0.5; m.rotation.y = t * 0.4; });
    panels.forEach((p, i) => { p.position.y = (i - 2) * 0.7 + Math.sin(t + i) * 0.15; p.rotation.y = Math.atan2(p.position.x, p.position.z) * 0.4; });
    tags.forEach(sp => { const m = nodes[sp.userData.i]; sp.position.copy(m.position).add(new THREE.Vector3(0, 0.85, 0)); });
    L.a.position.x = 4 + Math.sin(t * .6) * 3;
    upd(t);
  };
}

/* ---------- SHIELD ---------- */
export function initShield(canvas) {
  const s = createStage(canvas, { z: 7.5, fov: 38 }); if (!s) return;
  lights(s.scene);
  const g = new THREE.Group(); s.scene.add(g);
  const sh = new THREE.Shape();
  sh.moveTo(0, 2); sh.bezierCurveTo(1.3, 1.8, 1.9, 1.7, 1.9, 1.7); sh.lineTo(1.9, 0.2); sh.bezierCurveTo(1.9, -1.2, 0.9, -2, 0, -2.5); sh.bezierCurveTo(-0.9, -2, -1.9, -1.2, -1.9, 0.2); sh.lineTo(-1.9, 1.7); sh.bezierCurveTo(-1.9, 1.7, -1.3, 1.8, 0, 2);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.35, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 4, curveSegments: 24 });
  geo.center();
  const body = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0x1a2a48, metalness: 0.9, roughness: 0.18, clearcoat: 1, transparent: true, opacity: 0.92 }));
  const wire = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), new THREE.LineBasicMaterial({ color: LIME, transparent: true, opacity: 0.8 }));
  const lock = new THREE.Group();
  const lb = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.2), new THREE.MeshStandardMaterial({ color: LIME, metalness: 0.5, roughness: 0.3, emissive: LIME, emissiveIntensity: 0.35 }));
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 12, 32, Math.PI), new THREE.MeshStandardMaterial({ color: LIME, metalness: 0.5, roughness: 0.3 }));
  arc.position.y = 0.35; lock.add(lb, arc); lock.position.z = 0.35;
  g.add(body, wire, lock);
  const rings = [2.8, 3.4].map((r, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.01, 6, 140), new THREE.MeshBasicMaterial({ color: i ? LIME : ICE, transparent: true, opacity: 0.4 })); m.rotation.x = 1.3 + i * .3; g.add(m); return m; });
  const dots = Array.from({ length: 36 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), new THREE.MeshBasicMaterial({ color: LIME })); m.userData = { a: Math.random() * 6.28, r: 2.4 + Math.random() * 1.4, y: (Math.random() - .5) * 3, s: .2 + Math.random() * .4 }; g.add(m); return m; });
  s.tick = (t) => {
    mouse.sx += (mouse.x - mouse.sx) * 0.06; mouse.sy += (mouse.y - mouse.sy) * 0.06;
    g.rotation.y = Math.sin(t * 0.5) * 0.35 + mouse.sx * 0.4; g.rotation.x = mouse.sy * 0.2;
    g.position.y = Math.sin(t) * 0.1;
    rings[0].rotation.z = t * 0.3; rings[1].rotation.z = -t * 0.2;
    lb.material.emissiveIntensity = 0.35 + Math.sin(t * 2.5) * 0.2;
    dots.forEach(d => { const a = d.userData.a + t * d.userData.s; d.position.set(Math.cos(a) * d.userData.r, d.userData.y, Math.sin(a) * d.userData.r); });
  };
}

/* ---------- CTA (animated financial graphics) ---------- */
export function initCta(canvas) {
  const s = createStage(canvas, { z: 12, fov: 45 }); if (!s) return;
  lights(s.scene);
  const bars = []; const group = new THREE.Group(); s.scene.add(group);
  const mat = new THREE.MeshStandardMaterial({ color: LIME, metalness: 0.4, roughness: 0.35, transparent: true, opacity: 0.85 });
  const dim = new THREE.MeshStandardMaterial({ color: 0x24324f, metalness: 0.6, roughness: 0.3, transparent: true, opacity: 0.8 });
  for (let i = 0; i < 28; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1, 0.34), i % 5 === 4 ? mat : dim);
    m.position.set((i - 13.5) * 0.62, -3.6, -2 + Math.sin(i) * 0.5); m.userData.i = i; group.add(m); bars.push(m);
  }
  const pts = Array.from({ length: 28 }, (_, i) => new THREE.Vector3((i - 13.5) * 0.62, 0, -1.6));
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: LIME }));
  group.add(line); group.add(stars(300, 26));
  s.tick = (t) => {
    mouse.sx += (mouse.x - mouse.sx) * 0.04;
    group.rotation.y = mouse.sx * 0.15; group.rotation.x = -0.25;
    const p = line.geometry.attributes.position;
    bars.forEach((b, i) => {
      const h = 1.2 + (Math.sin(i * 0.5 + t * 0.9) * 0.5 + 0.5) * 2.2 + i * 0.1;
      b.scale.y = h; b.position.y = -3.6 + h / 2;
      p.setXYZ(i, b.position.x, -3.6 + h + 0.3, -1.6);
    });
    p.needsUpdate = true;
  };
    }
