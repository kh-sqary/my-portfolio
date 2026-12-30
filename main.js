const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Navigation steps aside going down the page and returns going up
const nav = document.querySelector('.nav');
if (nav) {
  let last = scrollY;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 40);
    if (Math.abs(y - last) > 6 || y < 40) { nav.classList.toggle('away', y > last && y > 200); last = y; }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// The point leans very slightly toward the pointer, and a small dot follows it
const cursor = document.getElementById('cursor');
const point = document.querySelector('.point');
if (!still && matchMedia('(hover: hover)').matches && (cursor || point)) {
  let tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty, px = 0, py = 0, raf = 0;
  const step = () => {
    x += (tx - x) * 0.22; y += (ty - y) * 0.22;
    const gx = (tx / innerWidth - 0.5) * 34, gy = (ty / innerHeight - 0.5) * 26;
    px += (gx - px) * 0.035; py += (gy - py) * 0.035;
    if (cursor) cursor.style.transform = `translate3d(${x + 12}px, ${y + 14}px, 0)`;
    if (point) { point.style.setProperty('--px', px + 'px'); point.style.setProperty('--py', py + 'px'); }
    const moving = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(gx - px) + Math.abs(gy - py) > 0.2;
    raf = moving ? requestAnimationFrame(step) : 0;
  };
  addEventListener('pointermove', e => {
    if (!e.movementX && !e.movementY) return;
    tx = e.clientX; ty = e.clientY;
    if (cursor) cursor.classList.add('on');
    if (!raf) raf = requestAnimationFrame(step);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => cursor && cursor.classList.remove('on'));
}

// Logofolio: one logo at a time, one soft light that moves with it.
// To add a logo, add a button to the list in index.html. Nothing changes here.
const stage = document.querySelector('.stage');
if (stage) {
  const items = [...document.querySelectorAll('.folio-index button')];
  const marks = [...stage.querySelectorAll('.mark')];
  const num = stage.querySelector('.num'), name = stage.querySelector('.name'), sector = stage.querySelector('.sector');
  const toggle = stage.querySelector('.toggle');
  // light for each logo in turn: x %, y %, rotation, scale
  const lights = [[4, 6, 30, 1], [98, 34, 80, 0.9], [52, 100, 6, 1.1], [92, 2, -20, 1], [0, 62, 70, 0.95], [68, 0, 10, 1.1], [10, 98, -28, 1.05], [100, 84, -30, 1]];
  let at = 0, layer = 0, timer = 0, visible = false, playing = !still, token = 0;

  const fit = img => {
    const W = stage.clientWidth, H = stage.clientHeight, w = img.naturalWidth || 1000, h = img.naturalHeight || 400;
    const mw = W < 700 ? W * 0.7 : Math.min(W * 0.4, H * 0.75), mh = Math.min(H * 0.34, mw * 0.75);
    const s = Math.min(mw / w, mh / h, Math.sqrt(mw * mh * 0.52 / (w * h)));
    img.style.setProperty('--w', Math.round(w * s) + 'px');
  };
  const load = src => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); };

  async function show(i) {
    at = (i + items.length) % items.length;
    const b = items[at], mine = ++token;
    await load(b.dataset.logo);
    if (mine !== token) return;
    const next = marks[1 - layer], img = next.firstElementChild;
    img.src = b.dataset.logo; img.alt = b.textContent + ' logo';
    await img.decode().catch(() => {});
    if (mine !== token) return;
    fit(img);
    marks[layer].classList.remove('on'); marks[layer].firstElementChild.alt = '';
    next.classList.add('on'); layer = 1 - layer;
    const l = lights[at % lights.length];
    stage.style.setProperty('--lx', stage.clientWidth * l[0] / 100 + 'px');
    stage.style.setProperty('--ly', stage.clientHeight * l[1] / 100 + 'px');
    stage.style.setProperty('--lr', l[2] + 'deg'); stage.style.setProperty('--ls', l[3]);
    num.textContent = String(at + 1).padStart(2, '0');
    name.textContent = b.textContent; sector.textContent = b.dataset.sector;
    items.forEach(o => o.setAttribute('aria-current', o === b));
    load(items[(at + 1) % items.length].dataset.logo);
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    if (playing && visible && !document.hidden) timer = setTimeout(() => show(at + 1), 4200);
  }
  function play(on) { playing = on; toggle.textContent = on ? 'Pause' : 'Play'; schedule(); }

  toggle.addEventListener('click', () => play(!playing));
  stage.querySelector('.prev').addEventListener('click', () => { play(false); show(at - 1); });
  stage.querySelector('.next').addEventListener('click', () => { play(false); show(at + 1); });
  items.forEach((b, i) => b.addEventListener('click', () => {
    play(false); show(i);
    stage.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  }));
  let sx = null, sy = 0;
  stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) { play(false); show(at + (dx < 0 ? 1 : -1)); }
  }, { passive: true });
  new IntersectionObserver(es => { visible = es[0].isIntersecting; schedule(); }, { threshold: 0.35 }).observe(stage);
  document.addEventListener('visibilitychange', schedule);
  addEventListener('resize', () => marks.forEach(m => fit(m.firstElementChild)));
  play(playing);
  show(0);
}
