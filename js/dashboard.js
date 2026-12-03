/* Interactive financial dashboard. All data is fictional and deterministic. */
const fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CATS = [
  { n: 'Housing', c: '#C6FF55', w: 0.32 }, { n: 'Food & Dining', c: '#8293AC', w: 0.17 },
  { n: 'Transport', c: '#5a8cff', w: 0.11 }, { n: 'Software', c: '#F4F7FA', w: 0.14 },
  { n: 'Health', c: '#4b5d7e', w: 0.09 }, { n: 'Other', c: '#2b3a57', w: 0.17 },
];
const TX = [
  ['Stripe payout', 'SP', 4820, 'in', 'Revenue'], ['Cloud hosting', 'CH', -312, 'out', 'Software'], ['Studio rent', 'SR', -1450, 'out', 'Housing'],
  ['Client invoice #1042', 'CI', 2300, 'in', 'Revenue'], ['Metro card', 'MC', -45, 'out', 'Transport'], ['Design tools', 'DT', -96, 'out', 'Software'],
  ['Client invoice #1051', 'CI', 3150, 'in', 'Revenue'], ['Grocery market', 'GM', -128, 'out', 'Food'], ['Team lunch', 'TL', -86, 'out', 'Food'],
  ['Subscription refund', 'SF', 38, 'in', 'Refund'], ['Wellness club', 'WC', -60, 'out', 'Health'], ['Consulting retainer', 'CR', 5200, 'in', 'Revenue'],
];
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function buildData(days) {
  const r = rng(days * 97 + 13);
  const step = days === 7 ? 1 : days === 30 ? 1 : 3;
  const labels = [], rev = [], exp = [];
  const end = new Date(2026, 11, 3);
  for (let d = days - 1; d >= 0; d -= step) {
    const dt = new Date(end); dt.setDate(end.getDate() - d);
    labels.push(dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    const trend = 1 + (days - d) / days * 0.18;
    const k = step;
    rev.push(Math.round((2400 + r() * 1800) * trend * k * 0.75));
    exp.push(Math.round((1500 + r() * 900) * k * 0.75));
  }
  const sumR = rev.reduce((a, b) => a + b, 0), sumE = exp.reduce((a, b) => a + b, 0);
  const monthly = Math.round(sumR / days * 30);
  const spend = Math.round(sumE / days * 30);
  return {
    labels, rev, exp,
    balance: 96000 + Math.round(sumR - sumE) + days * 40,
    monthly, spend,
    growth: ((sumR - sumE) / sumE * 100),
    deltas: { b: (days / 30 * 3.2 + 1.1), r: (4 + days / 30 * 2.3), e: -(1.2 + days / 90 * 3.1), g: (0.8 + days / 30 * 0.6) },
    txs: TX.slice(0, days === 7 ? 5 : days === 30 ? 8 : 12),
  };
}

function countTo(el, to, format) {
  const from = el._v || 0; el._v = to;
  if (reduced) { el.textContent = format(to); return; }
  const o = { v: from };
  window.gsap.to(o, { v: to, duration: 0.9, ease: 'power3.out', onUpdate: () => { el.textContent = format(o.v); } });
}

export function initDashboard() {
  const Chart = window.Chart; if (!Chart) return;
  Chart.defaults.color = '#8293AC'; Chart.defaults.font.family = "'JetBrains Mono',monospace"; Chart.defaults.font.size = 11;
  const $ = id => document.getElementById(id);
  const perfCtx = $('perfChart').getContext('2d');
  const grad = perfCtx.createLinearGradient(0, 0, 0, 300); grad.addColorStop(0, 'rgba(198,255,85,.35)'); grad.addColorStop(1, 'rgba(198,255,85,0)');
  const perf = new Chart(perfCtx, {
    type: 'line',
    data: { labels: [], datasets: [
      { label: 'Revenue', data: [], borderColor: '#C6FF55', backgroundColor: grad, fill: true, tension: .4, borderWidth: 2.5, pointRadius: 0, pointHoverRadius: 5 },
      { label: 'Expenses', data: [], borderColor: '#8293AC', tension: .4, borderWidth: 2, pointRadius: 0, borderDash: [5, 5], pointHoverRadius: 5 }] },
    options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
      animation: reduced ? false : { duration: 800, easing: 'easeOutQuart' },
      plugins: { legend: { display: false }, tooltip: { backgroundColor: '#101827', borderColor: 'rgba(130,147,172,.3)', borderWidth: 1, padding: 12, callbacks: { label: c => ` ${c.dataset.label}: ${fmt.format(c.parsed.y)}` } } },
      scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 7 } }, y: { grid: { color: 'rgba(130,147,172,.12)' }, ticks: { callback: v => '$' + (v / 1000).toFixed(1) + 'k' } } } },
  });
  const cat = new Chart($('catChart').getContext('2d'), {
    type: 'doughnut',
    data: { labels: CATS.map(c => c.n), datasets: [{ data: [], backgroundColor: CATS.map(c => c.c), borderColor: '#0b1120', borderWidth: 3, hoverOffset: 6 }] },
    options: { responsive: true, maintainAspectRatio: false, cutout: '72%', animation: reduced ? false : { duration: 800 }, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ` ${c.label}: ${fmt.format(c.parsed)}` } } } },
  });
  const seg = $('rangeSeg'), thumb = seg.querySelector('.seg-thumb'), tabs = [...seg.querySelectorAll('[role=tab]')];

  function moveThumb() {
    const t = tabs.find(b => b.getAttribute('aria-selected') === 'true');
    thumb.style.width = t.offsetWidth + 'px'; thumb.style.transform = `translateX(${t.offsetLeft - 4}px)`;
  }
  function render(days) {
    const d = buildData(days);
    perf.data.labels = d.labels; perf.data.datasets[0].data = d.rev; perf.data.datasets[1].data = d.exp; perf.update();
    const catVals = CATS.map(c => Math.round(d.spend * c.w)); cat.data.datasets[0].data = catVals; cat.update();
    countTo($('kBalance'), d.balance, v => fmt.format(v));
    countTo($('kRevenue'), d.monthly, v => fmt.format(v));
    countTo($('kExpenses'), d.spend, v => fmt.format(v));
    countTo($('kGrowth'), d.growth, v => (v >= 0 ? '+' : '') + v.toFixed(1) + '%');
    countTo($('catTotal'), d.spend, v => fmt.format(v));
    const dl = (el, v, suffix) => { el.textContent = (v >= 0 ? '▲ ' : '▼ ') + Math.abs(v).toFixed(1) + '% ' + suffix; el.classList.toggle('neg', v < 0 && el.id !== 'dExpenses'); };
    dl($('dBalance'), d.deltas.b, `vs prev ${days}d`); dl($('dRevenue'), d.deltas.r, `vs prev ${days}d`); dl($('dExpenses'), d.deltas.e, `vs prev ${days}d`); dl($('dGrowth'), d.deltas.g, `vs prev ${days}d`);
    $('catList').innerHTML = CATS.map((c, i) => `<li><span><i style="background:${c.c}"></i>${c.n}</span><span>${fmt.format(catVals[i])}</span></li>`).join('');
    $('txCount').textContent = `${d.txs.length} in last ${days}d`;
    $('txList').innerHTML = d.txs.map(t => `<li><span class="ic">${t[1]}</span><span class="meta">${t[0]}<small>${t[4]}</small></span><span class="amt ${t[3]}">${t[2] > 0 ? '+' : '−'}${fmt.format(Math.abs(t[2]))}</span><span class="st">${t[3] === 'in' ? 'RECEIVED' : 'SETTLED'}</span></li>`).join('');
    if (!reduced && window.gsap) window.gsap.from('#txList li', { opacity: 0, y: 12, stagger: 0.04, duration: 0.4, clearProps: 'all' });
  }
  function select(btn) {
    tabs.forEach(b => b.setAttribute('aria-selected', String(b === btn)));
    moveThumb(); render(+btn.dataset.range);
  }
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => select(b));
    b.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); select(n); }
    });
  });
  addEventListener('resize', moveThumb);
  document.fonts && document.fonts.ready.then(moveThumb);
  moveThumb(); render(30);

  /* live feed in Real-Time Monitoring module */
  const feed = $('liveFeed'); let n = 0;
  const add = () => {
    const t = TX[(n++ * 5) % TX.length];
    const li = document.createElement('li'); li.className = t[3];
    li.innerHTML = `<span>${t[0]}</span><b>${t[2] > 0 ? '+' : '−'}${fmt.format(Math.abs(t[2]))}</b>`;
    feed.appendChild(li); while (feed.children.length > 4) feed.firstChild.remove();
  };
  for (let i = 0; i < 3; i++) add();
  if (!reduced) setInterval(() => { if (!document.hidden) add(); }, 2200);
}
