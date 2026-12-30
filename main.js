const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, html = document.documentElement, rtl = html.dir === 'rtl';
html.classList.add('js');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/* ---------- aura: quiet lights in the colours of the page ---------- */
const aura = (() => {
  // x, y, size, strength
  const POSES = {
    hero: [[0.88, 0.12, 0.30, 0.74], [0.30, -0.10, 0.2, 0.30], [1.04, 0.95, 0.2, 0.34]], title: [[0.5, 0.36, 0.34, 0.50], [0.05, 1.05, 0.24, 0.40], [1.0, 0.0, 0.24, 0.44]],
    edge: [[1.06, 0.12, 0.24, 0.52], [-0.08, 0.92, 0.22, 0.40], [0.5, 1.2, 0.2, 0.1]], stage: [[0.04, 0.06, 0.2, 0.55], [1.1, 1.1, 0.16, 0.2], [0.5, 1.25, 0.16, 0]],
    text: [[-0.04, 0.60, 0.26, 0.54], [1.04, 0.02, 0.2, 0.34], [0.8, 1.15, 0.2, 0.2]], steps: [[1.0, 0.5, 0.28, 0.62], [0.05, 1.08, 0.2, 0.30], [0.6, -0.12, 0.16, 0.1]],
    rest: [[1.08, 0.2, 0.22, 0.42], [-0.1, 0.8, 0.22, 0.42], [0.5, 1.3, 0.1, 0]], end: [[0.88, 0.42, 0.32, 0.74], [0.12, 1.12, 0.2, 0.36], [0.45, -0.08, 0.2, 0.2]]
  };
  const c = document.createElement('canvas'); c.id = 'aura'; c.setAttribute('aria-hidden', 'true');
  const gl = c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }), none = () => { html.classList.add('no-aura'); return { pose() {} }; };
  if (!gl) return none();
  const FS = `precision highp float; uniform vec2 r; uniform float t; uniform vec4 s[4]; uniform vec3 c0, c1, c2;
    float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    void main(){ float k = r.y / r.x; vec2 p = vec2(gl_FragCoord.x / r.x, (1. - gl_FragCoord.y / r.y) * k), q = p;
      q += .055 * vec2(sin(5.2 * p.y + t * .2), cos(4.4 * p.x - t * .17)); q += .028 * vec2(sin(9.1 * q.y - t * .25 + 1.7), sin(8.3 * q.x + t * .22)); float f = 0.;
      for (int i = 0; i < 4; i++) { float n = float(i), a = -.5 + n * 1.1 + .35 * sin(t * .07 + n * 2.); vec2 d = q - vec2(s[i].x, s[i].y * k); d = vec2(d.x * cos(a) + d.y * sin(a), -d.x * sin(a) + d.y * cos(a)); d.y *= 1.9; float e = dot(d, d) / (s[i].z * s[i].z); f += s[i].w * (.62 * exp(-e) + .38 * exp(-e * .3)); }
      vec3 o = mix(c0, c1, smoothstep(0., .62, f)); o = mix(o, c2, smoothstep(.42, 1.15, f) * .85); gl_FragColor = vec4(o + (h(gl_FragCoord.xy) + h(gl_FragCoord.yx + 71.) - 1.) * (.013 + .055 * dot(o, vec3(.33))), 1.); }`;
  const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); return x; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return none();
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const la = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), ur = U('r'), ut = U('t'), us = U('s'), rgb = (el, n) => { const v = getComputedStyle(el).getPropertyValue(n).trim(); return [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16) / 255); };
  const col = ['--bg', '--a1', '--a2'].map(n => rgb(html, n)), goal = col.map(x => [...x]), uc = ['c0', 'c1', 'c2'].map(U);
  document.body.prepend(c);
  const size = () => { const w = innerWidth, h = innerHeight, k = Math.min(1, Math.sqrt(1.6e6 / (w * h))); c.width = Math.round(w * k); c.height = Math.round(h * k); gl.viewport(0, 0, c.width, c.height); }; size();
  let rw = innerWidth, rh = innerHeight; addEventListener('resize', () => { if (innerWidth !== rw || Math.abs(innerHeight - rh) > 130) { rw = innerWidth; rh = innerHeight; size(); if (still) draw(0); } });
  const secs = $$('[data-aura]'), homeCases = $$('.home .case'), base = col.map(x => [...x]); let want = POSES.hero, own = null, mx = 0.5, my = 0.5, ma = 0;
  const now = POSES[secs[0]?.dataset.aura || 'edge'].map(a => [...a]), ptr = [0.5, 0.5, 0.13, 0];
  const find = () => {
    const y = innerHeight * 0.55, hit = l => l.find(s => { const b = s.getBoundingClientRect(); return b.top <= y && b.bottom > y; }), s = hit(secs), k = hit(homeCases);
    if (s) want = s.dataset.aura === 'stage' && own ? own : POSES[s.dataset.aura] || POSES.edge;
    // on the home page the light borrows the colours of the brand in view
    [1, 2].forEach(i => { goal[i] = k ? rgb(k, i === 1 ? '--a1' : '--a2') : base[i]; });
  };
  addEventListener('scroll', find, { passive: true }); find();
  if (matchMedia('(hover: hover)').matches) { addEventListener('pointermove', e => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight; ma = 0.16; }, { passive: true }); html.addEventListener('pointerleave', () => { ma = 0; }); }
  const buf = new Float32Array(16);
  function draw(ms) {
    const T = ms / 1000, tall = innerHeight > innerWidth ? 1.7 : 1, e = still ? 1 : 0.022;
    now.forEach((l, i) => { for (let k = 0; k < 4; k++) l[k] += (want[i][k] - l[k]) * e; buf.set([(rtl ? 1 - l[0] : l[0]) + 0.075 * Math.sin(T * 0.15 + i * 2.1), l[1] + 0.09 * Math.cos(T * 0.13 + i * 1.7), l[2] * tall * (1 + 0.1 * Math.sin(T * 0.2 + i)), l[3]], i * 4); });
    ptr[0] += (mx - ptr[0]) * 0.03; ptr[1] += (my - ptr[1]) * 0.03; ptr[3] += (ma - ptr[3]) * 0.03; buf.set(ptr, 12); col.forEach((x, i) => { for (let k = 0; k < 3; k++) x[k] += (goal[i][k] - x[k]) * e; gl.uniform3fv(uc[i], x); });
    gl.uniform2f(ur, c.width, c.height); gl.uniform1f(ut, T); gl.uniform4fv(us, buf); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  if (still) { draw(0); addEventListener('scroll', () => requestAnimationFrame(() => draw(0)), { passive: true }); } else { let last = 0; const loop = ms => { requestAnimationFrame(loop); if (ms - last < 30) return; last = ms; draw(ms); }; requestAnimationFrame(loop); }
  c.addEventListener('webglcontextlost', () => { c.remove(); none(); });
  return { pose(x, y) { if (rtl) x = 1 - x; own = [[x, y, 0.2, 0.55], [1 - x, 1.2 - y, 0.16, 0.18], [0.5, 1.3, 0.1, 0]]; find(); } };
})();

/* ---------- glass: in Chromium the rim also bends what is behind it ---------- */
if (navigator.userAgentData?.brands?.some(b => b.brand === 'Chromium') && !matchMedia('(prefers-reduced-transparency: reduce)').matches) {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('style', 'position:absolute;width:0;height:0'); svg.setAttribute('aria-hidden', 'true'); document.body.append(svg);
  const lens = (el, n) => {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight); if (!w || !h || (el._w === w && el._h === h)) return; el._w = w; el._h = h;
    const k = Math.min(1, 700 / w), W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k)), R = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2, w / 2) * k, rim = Math.min(26 * k, H / 2.2), c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), d = x.createImageData(W, H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const px = i + 0.5 - W / 2, py = j + 0.5 - H / 2, qx = Math.abs(px) - (W / 2 - R), qy = Math.abs(py) - (H / 2 - R), ax = Math.max(qx, 0), ay = Math.max(qy, 0), l = Math.hypot(ax, ay), dist = -(l + Math.min(Math.max(qx, qy), 0) - R); let nx = 0, ny = 0; if (l > 0) { nx = ax / l; ny = ay / l; } else if (qx > qy) nx = 1; else ny = 1; const f = Math.pow(clamp(1 - dist / rim), 2.2), o = (j * W + i) * 4; d.data[o] = 128 - Math.sign(px) * nx * f * 127; d.data[o + 1] = 128 - Math.sign(py) * ny * f * 127; d.data[o + 2] = 128; d.data[o + 3] = 255; }
    x.putImageData(d, 0, 0); const id = 'lens' + n; document.getElementById(id)?.remove(); const f = document.createElementNS(NS, 'filter'); f.id = id; for (const [a, v] of Object.entries({ x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' })) f.setAttribute(a, v);
    f.innerHTML = `<feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="56" xChannelSelector="R" yChannelSelector="G"/>`; svg.append(f); el.style.backdropFilter = `blur(5px) url(#${id}) saturate(170%)`;
  };
  const els = $$('.nav, .foot, .plate, .facts, .stage-bar, .btn.glass'), ro = new ResizeObserver(l => l.forEach(e => lens(e.target, els.indexOf(e.target)))); els.forEach(e => ro.observe(e));
}

/* ---------- pictures appear once, softly ---------- */
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('[data-scene]').forEach(el => seen.observe(el));

/* ---------- films start by themselves when they come into view ---------- */
const films = $$('.s-film video, .s-film iframe');
if (films.length) {
  if (still) films.forEach(f => { if (f.dataset.src) f.src = f.dataset.src.replace(/(autoplay|background)=1/g, '$1=0'); else f.controls = true; });
  else {
    const near = new IntersectionObserver(es => es.forEach(e => { const f = e.target; if (f.tagName === 'IFRAME') { if (e.isIntersecting && !f.src) f.src = f.dataset.src; } else if (e.isIntersecting) { if (!f.dataset.off) f.play().catch(() => { f.controls = true; }); } else f.pause(); }), { rootMargin: '25% 0px' });
    films.forEach(f => { near.observe(f); if (f.tagName === 'VIDEO') f.addEventListener('click', () => { if (f.paused) { delete f.dataset.off; f.play(); } else { f.dataset.off = 1; f.pause(); } }); });
  }
}

/* ---------- home ---------- */
const lines = $$('.points span'), from = $('.from');
if (lines.length > 1 && !still) {
  let i = 0;
  setInterval(() => {
    if (document.hidden || scrollY > innerHeight) return;
    lines[i].classList.remove('on'); i = (i + 1) % lines.length; lines[i].classList.add('on'); from.style.opacity = 0;
    setTimeout(() => { from.textContent = ''; const t = lines[i].dataset.from; if (t) { const b = document.createElement('b'); b.textContent = t; from.append(from.dataset.label + ' ', b); from.style.opacity = 1; } }, 700);
  }, 5000);
}
const read = $('.read');
if (read && !still) {
  const words = read.textContent.trim().split(/\s+/).map(w => { const s = document.createElement('span'); s.textContent = w; return s; }); read.replaceChildren(...words.flatMap(s => [s, ' ']));
  const light = () => { const b = read.getBoundingClientRect(), k = (innerHeight * 0.85 - b.top) / (b.height + innerHeight * 0.3); words.forEach((s, i) => s.classList.toggle('lit-word', i / words.length < k)); }; addEventListener('scroll', light, { passive: true }); light();
}
const steps = $$('.steps li');
if (steps.length) { const mark = () => { const y = innerHeight * 0.52; let best = 0, d = 1e9; steps.forEach((s, i) => { const b = s.getBoundingClientRect(), k = Math.abs(b.top + b.height / 2 - y); if (k < d) { d = k; best = i; } }); steps.forEach((s, i) => s.classList.toggle('now', i === best)); }; addEventListener('scroll', mark, { passive: true }); mark(); }
$$('.mini').forEach(m => {
  const l = m.dataset.logos.split('|'), im = $$('img', m); let i = 0, a = 0; im[0].classList.add('on'); if (still) return;
  setInterval(async () => { const b = m.getBoundingClientRect(); if (document.hidden || b.bottom < 0 || b.top > innerHeight) return; i = (i + 1) % l.length; const n = im[1 - a]; n.src = l[i]; await n.decode().catch(() => {}); im[a].classList.remove('on'); n.classList.add('on'); a = 1 - a; }, 2800);
});

/* ---------- logofolio: one logo at a time ---------- */
const stage = $('.stage');
if (stage) {
  const items = $$('.tile'), marks = $$('.mark', stage), name = $('.name', stage), sector = $('.sector', stage), toggle = $('.toggle', stage);
  const lights = [[.04, .06], [.98, .34], [.52, 1], [.92, .02], [0, .62], [.68, 0], [.1, .98], [1, .84]];
  let at = 0, layer = 0, timer = 0, visible = false, playing = !still, token = 0;
  const fit = img => { const W = stage.clientWidth, H = stage.clientHeight, w = img.naturalWidth || 1000, h = img.naturalHeight || 400, mw = W < 700 ? W * 0.7 : Math.min(W * 0.4, H * 0.75), mh = Math.min(H * 0.34, mw * 0.75); img.style.setProperty('--w', Math.round(w * Math.min(mw / w, mh / h, Math.sqrt(mw * mh * 0.52 / (w * h)))) + 'px'); };
  const schedule = () => { clearTimeout(timer); if (playing && visible && !document.hidden) timer = setTimeout(() => show(at + 1), 4200); };
  async function show(i) {
    at = (i + items.length) % items.length; const b = items[at], mine = ++token, next = marks[1 - layer], img = next.firstElementChild;
    const pre = new Image(); pre.src = b.dataset.logo; await pre.decode().catch(() => {}); if (mine !== token) return; img.src = b.dataset.logo; img.alt = b.dataset.name; await img.decode().catch(() => {}); if (mine !== token) return;
    fit(img); marks[layer].classList.remove('on'); marks[layer].firstElementChild.alt = ''; next.classList.add('on'); layer = 1 - layer; aura.pose(...lights[at % lights.length]);
    name.textContent = b.dataset.name; sector.textContent = b.dataset.sector; items.forEach(o => o.setAttribute('aria-current', o === b)); new Image().src = items[(at + 1) % items.length].dataset.logo; schedule();
  }
  const play = on => { playing = on; toggle.textContent = on ? stage.dataset.pause : stage.dataset.play; schedule(); };
  toggle.onclick = () => play(!playing); $('.prev', stage).onclick = () => { play(false); show(at - 1); }; $('.next-logo', stage).onclick = () => { play(false); show(at + 1); };
  items.forEach((b, i) => { b.onclick = () => { play(false); show(i); stage.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); }; });
  let sx = 0, sy = 0; stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) { play(false); show(at + ((dx < 0) !== rtl ? 1 : -1)); } }, { passive: true });
  new IntersectionObserver(es => { visible = es[0].isIntersecting; schedule(); }, { threshold: 0.35 }).observe(stage); document.addEventListener('visibilitychange', schedule); addEventListener('resize', () => marks.forEach(m => fit(m.firstElementChild))); play(playing); show(0);
}
