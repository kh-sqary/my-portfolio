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

// The aura. Four soft lights in one blue ramp, bent by slow waves, with film grain in the lit areas.
// Each section names a pose with data-aura, and the lights travel there as you scroll.
const aura = (() => {
  // x, y, size, strength for four lights. y is a share of the screen height.
  const POSES = {
    hero: [[0.84, 0.18, 0.30, 0.9], [0.36, -0.08, 0.2, 0.4], [1.04, 0.9, 0.19, 0.4]],
    edge: [[1.06, 0.10, 0.24, 0.66], [-0.08, 0.92, 0.22, 0.5], [0.5, 1.2, 0.2, 0.2]],
    stage: [[0.04, 0.06, 0.2, 0.62], [1.1, 1.1, 0.16, 0.24], [0.5, 1.25, 0.16, 0.1]],
    text: [[-0.04, 0.60, 0.27, 0.72], [1.04, 0.02, 0.2, 0.42], [0.8, 1.15, 0.2, 0.28]],
    steps: [[1.0, 0.5, 0.3, 0.84], [0.05, 1.08, 0.2, 0.36], [0.6, -0.12, 0.16, 0.2]],
    title: [[0.88, 0.06, 0.32, 0.92], [0.2, 1.05, 0.22, 0.4], [1.0, 0.8, 0.18, 0.3]],
    rest: [[1.08, 0.2, 0.18, 0.4], [-0.1, 0.8, 0.18, 0.4], [0.5, 1.3, 0.1, 0]],
    end: [[0.90, 0.42, 0.33, 0.92], [0.12, 1.12, 0.2, 0.42], [0.45, -0.08, 0.2, 0.32]]
  };
  const c = document.createElement('canvas'); c.id = 'aura'; c.setAttribute('aria-hidden', 'true');
  const gl = c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  const none = () => { document.documentElement.classList.add('no-aura'); return { pose() {} }; };
  if (!gl) return none();
  const FS = `precision highp float; uniform vec2 r; uniform float t, g; uniform vec4 s[4];
    float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    vec3 ramp(float f){
      vec3 a = vec3(7., 7., 9.), b = vec3(10., 16., 32.), c = vec3(18., 42., 100.), d = vec3(33., 82., 196.), e = vec3(42., 110., 245.), k = vec3(74., 134., 250.);
      vec3 o = mix(a, b, clamp(f / .12, 0., 1.)); o = mix(o, c, clamp((f - .12) / .2, 0., 1.)); o = mix(o, d, clamp((f - .32) / .26, 0., 1.));
      o = mix(o, e, clamp((f - .58) / .24, 0., 1.)); return mix(o, k, clamp((f - .82) / .18, 0., 1.)) / 255.; }
    void main(){
      float k = r.y / r.x; vec2 p = vec2(gl_FragCoord.x / r.x, (1. - gl_FragCoord.y / r.y) * k), q = p;
      q += .055 * vec2(sin(5.2 * p.y + t * .33), cos(4.4 * p.x - t * .27));
      q += .028 * vec2(sin(9.1 * q.y - t * .41 + 1.7), sin(8.3 * q.x + t * .36));
      float f = 0.;
      for (int i = 0; i < 4; i++) {
        float n = float(i), a = -.5 + n * 1.1 + .35 * sin(t * .11 + n * 2.); vec2 d = q - vec2(s[i].x, s[i].y * k);
        d = vec2(d.x * cos(a) + d.y * sin(a), -d.x * sin(a) + d.y * cos(a)); d.y *= 1.9;
        float e = dot(d, d) / (s[i].z * s[i].z); f += s[i].w * (.62 * exp(-e) + .38 * exp(-e * .3));
      }
      vec3 o = ramp(clamp(f, 0., 1.)); float m = dot(o, vec3(.33));
      float z = h(gl_FragCoord.xy + g) + h(gl_FragCoord.yx + g * 1.7) - 1.;
      gl_FragColor = vec4(o + z * (.022 + m * .16), 1.);
    }`;
  const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); return x; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return none();
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), ur = U('r'), ut = U('t'), ug = U('g'), us = U('s');
  document.body.prepend(c);
  const size = () => { const w = innerWidth, h = innerHeight, k = Math.min(1, Math.sqrt(1.5e6 / (w * h))); c.width = Math.round(w * k); c.height = Math.round(h * k); gl.viewport(0, 0, c.width, c.height); };
  size(); let rw = innerWidth, rh = innerHeight;
  addEventListener('resize', () => { if (innerWidth !== rw || Math.abs(innerHeight - rh) > 130) { rw = innerWidth; rh = innerHeight; size(); if (still) draw(0); } });
  const secs = [...document.querySelectorAll('[data-aura]')];
  let want = POSES.hero, own = null, mx = 0.5, my = 0.5, ma = 0;
  const now = POSES[secs[0]?.dataset.aura || 'hero'].map(a => [...a]), ptr = [0.5, 0.5, 0.13, 0];
  const find = () => { const y = innerHeight * 0.55; for (const s of secs) { const b = s.getBoundingClientRect(); if (b.top <= y && b.bottom > y) { want = s.dataset.aura === 'stage' && own ? own : POSES[s.dataset.aura] || POSES.edge; return; } } };
  addEventListener('scroll', find, { passive: true }); find();
  if (matchMedia('(hover: hover)').matches) { addEventListener('pointermove', e => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight; ma = 0.3; }, { passive: true }); document.documentElement.addEventListener('pointerleave', () => { ma = 0; }); }
  const buf = new Float32Array(16);
  function draw(ms) {
    const T = ms / 1000, tall = innerHeight > innerWidth ? 1.7 : 1, e = still ? 1 : 0.026;
    now.forEach((l, i) => { for (let k = 0; k < 4; k++) l[k] += (want[i][k] - l[k]) * e; buf.set([l[0] + 0.075 * Math.sin(T * 0.23 + i * 2.1), l[1] + 0.09 * Math.cos(T * 0.19 + i * 1.7), l[2] * tall * (1 + 0.1 * Math.sin(T * 0.31 + i)), l[3]], i * 4); });
    ptr[0] += (mx - ptr[0]) * 0.035; ptr[1] += (my - ptr[1]) * 0.035; ptr[3] += (ma - ptr[3]) * 0.03; buf.set(ptr, 12);
    gl.uniform2f(ur, c.width, c.height); gl.uniform1f(ut, T); gl.uniform1f(ug, still ? 0 : Math.floor(T * 12) % 97 * 7.3); gl.uniform4fv(us, buf); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  if (still) { draw(0); addEventListener('scroll', () => requestAnimationFrame(() => draw(0)), { passive: true }); }
  else { let last = 0; const loop = ms => { requestAnimationFrame(loop); if (ms - last < 30) return; last = ms; draw(ms); }; requestAnimationFrame(loop); }
  c.addEventListener('webglcontextlost', () => { c.remove(); none(); });
  return { pose(x, y, k = 1) { own = [[x, y, 0.2 * k, 0.62], [1 - x, 1.2 - y, 0.16, 0.2], [0.5, 1.3, 0.1, 0]]; find(); } };
})();
document.documentElement.classList.add('js');

// The hero line moves through the point of each project
const lines = [...document.querySelectorAll('.points span')], from = document.querySelector('.from');
if (lines.length > 1 && !still) {
  let i = 0;
  setInterval(() => {
    if (document.hidden || scrollY > innerHeight) return;
    lines[i].classList.remove('on'); i = (i + 1) % lines.length; lines[i].classList.add('on');
    from.style.opacity = 0;
    setTimeout(() => { from.textContent = ''; const t = lines[i].dataset.from; if (t) { const b = document.createElement('b'); b.textContent = t; from.append('The point behind ', b); from.style.opacity = 1; } }, 700);
  }, 3800);
}

// The introduction lights up word by word as it is read
const read = document.querySelector('.read');
if (read && !still) {
  const words = read.textContent.trim().split(/\s+/).map(w => { const s = document.createElement('span'); s.textContent = w; return s; });
  read.replaceChildren(...words.flatMap(s => [s, ' ']));
  const light = () => { const b = read.getBoundingClientRect(), k = (innerHeight * 0.85 - b.top) / (b.height + innerHeight * 0.3); words.forEach((s, i) => s.classList.toggle('lit-word', i / words.length < k)); };
  addEventListener('scroll', light, { passive: true }); light();
}
const steps = [...document.querySelectorAll('.steps li')];
if (steps.length) {
  const mark = () => { const y = innerHeight * 0.52; let best = 0, d = 1e9; steps.forEach((s, i) => { const b = s.getBoundingClientRect(), k = Math.abs(b.top + b.height / 2 - y); if (k < d) { d = k; best = i; } }); steps.forEach((s, i) => s.classList.toggle('now', i === best)); };
  addEventListener('scroll', mark, { passive: true }); mark();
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
    aura.pose(l[0] / 100, l[1] / 100, l[3]);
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
