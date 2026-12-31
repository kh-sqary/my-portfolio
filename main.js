const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement, still = html.classList.contains('editing') || matchMedia('(prefers-reduced-motion: reduce)').matches, rtl = html.dir === 'rtl';
html.classList.add('js');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/* ---------- aura: quiet lights in the colours of the page ---------- */
const aura = (() => {
  // x, y, size, strength
  const POSES = {
    hero: [[0.88, 0.12, 0.30, 0.74], [0.30, -0.10, 0.2, 0.30], [1.04, 0.95, 0.2, 0.34]], title: [[0.5, 0.36, 0.34, 0.50], [0.05, 1.05, 0.24, 0.40], [1.0, 0.0, 0.24, 0.44]],
    edge: [[1.06, 0.12, 0.24, 0.52], [-0.08, 0.92, 0.22, 0.40], [0.5, 1.2, 0.2, 0.1]], 
    text: [[-0.04, 0.60, 0.26, 0.54], [1.04, 0.02, 0.2, 0.34], [0.8, 1.15, 0.2, 0.2]], steps: [[1.0, 0.5, 0.28, 0.62], [0.05, 1.08, 0.2, 0.30], [0.6, -0.12, 0.16, 0.1]],
    rest: [[1.08, 0.2, 0.22, 0.42], [-0.1, 0.8, 0.22, 0.42], [0.5, 1.3, 0.1, 0]], end: [[0.88, 0.42, 0.32, 0.74], [0.12, 1.12, 0.2, 0.36], [0.45, -0.08, 0.2, 0.2]]
  };
  const c = document.createElement('canvas'); c.id = 'aura'; c.setAttribute('aria-hidden', 'true');
  const gl = c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }), none = () => html.classList.add('no-aura');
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
  const secs = $$('[data-aura]'), homeCases = $$('.home .case'), base = col.map(x => [...x]); let want = POSES.hero, mx = 0.5, my = 0.5, ma = 0;
  const now = POSES[secs[0]?.dataset.aura || 'edge'].map(a => [...a]), ptr = [0.5, 0.5, 0.13, 0];
  const find = () => {
    const y = innerHeight * 0.55, hit = l => l.find(s => { const b = s.getBoundingClientRect(); return b.top <= y && b.bottom > y; }), s = hit(secs), k = hit(homeCases);
    if (s) want = POSES[s.dataset.aura] || POSES.edge;
    // on the home page the light borrows the colours of the brand in view
    [1, 2].forEach(i => { goal[i] = k ? rgb(k, i === 1 ? '--a1' : '--a2') : base[i]; });
  };
  addEventListener('scroll', find, { passive: true }); find();
  if (matchMedia('(hover: hover)').matches) { addEventListener('pointermove', e => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight; ma = 0.16; }, { passive: true }); html.addEventListener('pointerleave', () => { ma = 0; }); }
  const buf = new Float32Array(16), power = () => { const v = parseFloat(getComputedStyle(html).getPropertyValue('--aura')); return Number.isFinite(v) ? v : 1; }, P0 = power();
  function draw(ms) {
    const T = ms / 1000, tall = innerHeight > innerWidth ? 1.7 : 1, e = still ? 1 : 0.022;
    now.forEach((l, i) => { for (let k = 0; k < 4; k++) l[k] += (want[i][k] - l[k]) * e; buf.set([(rtl ? 1 - l[0] : l[0]) + 0.075 * Math.sin(T * 0.15 + i * 2.1), l[1] + 0.09 * Math.cos(T * 0.13 + i * 1.7), l[2] * tall * (1 + 0.1 * Math.sin(T * 0.2 + i)), l[3] * P0], i * 4); });
    ptr[0] += (mx - ptr[0]) * 0.03; ptr[1] += (my - ptr[1]) * 0.03; ptr[3] += (ma - ptr[3]) * 0.03; buf.set(ptr, 12); col.forEach((x, i) => { for (let k = 0; k < 3; k++) x[k] += (goal[i][k] - x[k]) * e; gl.uniform3fv(uc[i], x); });
    gl.uniform2f(ur, c.width, c.height); gl.uniform1f(ut, T); gl.uniform4fv(us, buf); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  if (still) { draw(0); addEventListener('scroll', () => requestAnimationFrame(() => draw(0)), { passive: true }); } else { let last = 0; const loop = ms => { requestAnimationFrame(loop); if (ms - last < 30) return; last = ms; draw(ms); }; requestAnimationFrame(loop); }
  c.addEventListener('webglcontextlost', () => { c.remove(); none(); });
})();

/* ---------- glass: in Chromium the rim also bends what is behind it ---------- */
if (navigator.userAgentData?.brands?.some(b => b.brand === 'Chromium') && !matchMedia('(prefers-reduced-transparency: reduce)').matches) {
  const G = parseFloat(getComputedStyle(html).getPropertyValue('--glass')) || 0, NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('style', 'position:absolute;width:0;height:0'); svg.setAttribute('aria-hidden', 'true'); document.body.append(svg);
  let dropURL; const drop = () => { if (dropURL) return dropURL; const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), d = x.createImageData(S, S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = (i + 0.5) / S * 2 - 1, v = (j + 0.5) / S * 2 - 1, r = Math.hypot(u, v), f = r < 1 ? 2.1 * (1 - r * r) ** 2 : 0, o = (j * S + i) * 4; d.data[o] = 128 - clamp(u * f, -1, 1) * 120; d.data[o + 1] = 128 - clamp(v * f, -1, 1) * 120; d.data[o + 2] = 128; d.data[o + 3] = 255; }
    x.putImageData(d, 0, 0); return (dropURL = c.toDataURL()); };
  const lens = (el, n) => {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight); if (!w || !h || (el._w === w && el._h === h)) return; el._w = w; el._h = h;
    const k = Math.min(1, 700 / w), W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k)), R = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2, w / 2) * k, rim = Math.min(26 * k, H / 2.2), c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), d = x.createImageData(W, H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const px = i + 0.5 - W / 2, py = j + 0.5 - H / 2, qx = Math.abs(px) - (W / 2 - R), qy = Math.abs(py) - (H / 2 - R), ax = Math.max(qx, 0), ay = Math.max(qy, 0), l = Math.hypot(ax, ay), dist = -(l + Math.min(Math.max(qx, qy), 0) - R); let nx = 0, ny = 0; if (l > 0) { nx = ax / l; ny = ay / l; } else if (qx > qy) nx = 1; else ny = 1; const f = Math.pow(clamp(1 - dist / rim), 2.2), o = (j * W + i) * 4; d.data[o] = 128 - Math.sign(px) * nx * f * 127; d.data[o + 1] = 128 - Math.sign(py) * ny * f * 127; d.data[o + 2] = 128; d.data[o + 3] = 255; }
    x.putImageData(d, 0, 0); const id = 'lens' + n, D = Math.round(clamp(h * 1.7, 90, 260)); document.getElementById(id)?.remove(); const f = document.createElementNS(NS, 'filter'); f.id = id; for (const [a, v] of Object.entries({ x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' })) f.setAttribute(a, v);
    f.innerHTML = `<feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="${56 * G}" xChannelSelector="R" yChannelSelector="G" result="g"/>${still || !matchMedia('(hover: hover)').matches ? '' : `<feFlood flood-color="rgb(128,128,128)" result="n"/><feImage class="drop" href="${drop()}" x="-999" y="0" width="${D}" height="${D}" preserveAspectRatio="none" result="b"/><feMerge result="k"><feMergeNode in="n"/><feMergeNode in="b"/></feMerge><feDisplacementMap in="g" in2="k" scale="${D * 0.5 * G}" xChannelSelector="R" yChannelSelector="G"/>`}`; svg.append(f); el._drop = $('.drop', f); el._d = D; el.style.backdropFilter = `blur(${5 * G}px) url(#${id}) saturate(170%)`;
  };
  const els = $$('.glass'), ro = new ResizeObserver(l => l.forEach(e => lens(e.target, els.indexOf(e.target)))); els.forEach(e => ro.observe(e));
}

/* ---------- glass follows the pointer: a light, a round lens and a small pull ---------- */
if (!still && matchMedia('(hover: hover)').matches) $$('.glass').forEach(el => {
  const pull = el.classList.contains('btn') ? 9 : 5; let x = 0, y = 0, tx = 0, ty = 0, a = 0, ta = 0, on = false;
  const step = () => {
    x += (tx - x) * 0.16; y += (ty - y) * 0.16; a += (ta - a) * 0.12; const w = el.offsetWidth, h = el.offsetHeight, s = el.style;
    s.setProperty('--mx', x.toFixed(1) + 'px'); s.setProperty('--my', y.toFixed(1) + 'px'); s.setProperty('--on', a.toFixed(3)); s.translate = `${((x / w - 0.5) * 2 * pull * a).toFixed(2)}px ${((y / h - 0.5) * 2 * pull * 0.7 * a).toFixed(2)}px`;
    if (el._drop) { el._drop.setAttribute('x', a < 0.03 ? -999 : Math.round(x - el._d / 2)); el._drop.setAttribute('y', Math.round(y - el._d / 2)); }
    if (on || a > 0.01) requestAnimationFrame(step); else { on = false; run = false; s.translate = ''; }
  }; let run = false;
  el.addEventListener('pointermove', e => { const b = el.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; if (!run) { x = tx; y = ty; } on = true; ta = 1; if (!run) { run = true; requestAnimationFrame(step); } });
  el.addEventListener('pointerleave', () => { on = false; ta = 0; });
});

/* ---------- pictures breathe a little with the scroll, down and up ---------- */
const moving = still ? [] : $$('.case-cover, .s-full, .s-film, .s-pair .clip, .s-stack .clip, .m-grid img').map(el => ({ el, pic: el.matches('.case-cover') ? $(':scope > img', el) : null, e: -1 }));
if (moving.length) {
  moving.forEach(m => m.el.classList.add('mv')); let busy = false;
  const move = () => { busy = false; const h = innerHeight; const R = moving.map(m => m.el.parentElement.getBoundingClientRect().top + m.el.offsetTop - (m.el.offsetParent === m.el.parentElement ? 0 : m.el.parentElement.offsetTop));
    moving.forEach((m, i) => { const top = R[i], H = m.el.offsetHeight; if (top > h * 1.2 || top + H < -h * 0.2) { if (top > h * 1.2 && m.e !== 0) set(m, 0); return; } const t = clamp((h - top) / Math.min(h * 0.6, H * 0.8)), e = 1 - (1 - t) ** 3; if (e !== m.e) set(m, e); if (m.pic) m.pic.style.transform = `scale(1.13) translateY(${(clamp((top + H / 2 - h / 2) / h, -1, 1) * -4).toFixed(2)}%)`; }); };
  const set = (m, e) => { m.e = e; m.el.style.transform = e >= 1 ? '' : `translateY(${((1 - e) * 56).toFixed(1)}px) scale(${(0.95 + 0.05 * e).toFixed(4)})`; m.el.style.opacity = e >= 1 ? '' : (0.25 + 0.75 * e).toFixed(3); };
  const ask = () => { if (!busy) { busy = true; requestAnimationFrame(move); } }; addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask); move();
}

/* ---------- the covers lean a little towards the pointer ---------- */
if (!still && matchMedia('(hover: hover)').matches) $$('.case-cover').forEach(el => {
  const pic = $(':scope > img', el) || $('.mini', el); let x = 0, y = 0, tx = 0, ty = 0, run = false;
  const step = () => { x += (tx - x) * 0.09; y += (ty - y) * 0.09; const a = Math.hypot(x, y), rest = a < 0.004 && !tx && !ty; el.style.rotate = rest ? '' : `${(-y / (a || 1)).toFixed(3)} ${(x / (a || 1)).toFixed(3)} 0 ${(a * 2.4).toFixed(2)}deg`; if (pic) pic.style.translate = rest ? '' : `${(x * -16).toFixed(1)}px ${(y * -7).toFixed(1)}px`; if (rest) run = false; else requestAnimationFrame(step); };
  el.addEventListener('pointermove', e => { const b = el.parentElement.getBoundingClientRect(); tx = clamp((e.clientX - b.left) / el.offsetWidth * 2 - 1, -1, 1); ty = clamp((e.clientY - b.top) / el.offsetHeight * 2 - 1, -1, 1); if (!run) { run = true; requestAnimationFrame(step); } });
  el.addEventListener('pointerleave', () => { tx = ty = 0; });
});

/* ---------- the logo of a project draws itself ---------- */
const drawEl = $('.draw');
if (drawEl && !still) {
  const pic = $('img', drawEl); drawEl.classList.add('wait');
  fetch(pic.src).then(r => r.ok && /svg/.test(r.headers.get('content-type') || '') ? r.text() : '').then(t => {
    const s = t && new DOMParser().parseFromString(t, 'image/svg+xml').documentElement; if (!s || s.nodeName !== 'svg' || !$('path', s)) return;
    $$('script, foreignObject', s).forEach(x => x.remove()); [s, ...$$('*', s)].forEach(n => [...n.attributes].forEach(a => { if (/^on/i.test(a.name)) n.removeAttribute(a.name); }));
    $$('path', s).forEach((p, i) => { p.setAttribute('pathLength', 1); p.removeAttribute('fill'); p.style.setProperty('--i', i); }); s.setAttribute('role', 'img'); s.setAttribute('aria-label', pic.alt); s.removeAttribute('width'); s.removeAttribute('height');
    drawEl.replaceChildren(document.importNode(s, true)); drawEl.classList.add('go');
  }).catch(() => {}).finally(() => drawEl.classList.remove('wait'));
}

/* ---------- words arrive one after the other, blocks follow quietly ---------- */
if (!still) {
  let n = 0;
  // Arabic words stay whole; a run of Latin inside Arabic stays together so its order is kept
  const words = el => { const t = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), l = []; while (t.nextNode()) l.push(t.currentNode); l.forEach(node => { const f = document.createDocumentFragment(), re = rtl ? /[A-Za-z0-9][A-Za-z0-9 .,&'’-]*[A-Za-z0-9.]|\S+/g : /\S+/g; let at = 0, k; const s = node.data; while ((k = re.exec(s))) { f.append(s.slice(at, k.index)); const w = document.createElement('span'); w.className = 'w'; w.style.setProperty('--n', n++); w.textContent = k[0]; f.append(w); at = k.index + k[0].length; } f.append(s.slice(at)); node.replaceWith(f); }); };
  // the closing dot travels with the last word
  const glue = el => $$('i', el).forEach(d => { const w = d.previousSibling?.nodeType === 1 ? d.previousElementSibling : null, last = w?.classList.contains('w') ? w : w && $$('.w', w).at(-1); if (last && d.textContent.trim() === '.') last.append(d); });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -9% 0px' });
  $$('.display, .thread-point dd, .m-text h2, .st-row h2, .logo-top h1').forEach(el => { n = 0; words(el); glue(el); el.classList.add('say-in'); io.observe(el); });
  const hero = $('.hero-title'); if (hero) {
    n = 0; const keep = $('.points', hero), spans = $$(':scope > span', keep), mark = document.createComment(''); keep.replaceWith(mark); words(hero); const base = n; mark.replaceWith(keep); spans.forEach((s, i) => { n = i ? 0 : base; words(s); glue(s); }); hero.classList.add('say-in');
    const go = () => { html.classList.add('ready'); hero.classList.add('in'); setTimeout(() => $$('.w', spans[0]).forEach((w, i) => w.style.setProperty('--n', i)), 2600); }; Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]).then(() => requestAnimationFrame(() => requestAnimationFrame(go)));
  }
  const groups = ['.hero-foot > *', '.thread > div:not(.thread-point)', '.steps li', '.honours div', '.facts > div', '.m-text p', '.contact .open, .contact .btn', '.aside', '.photo', '.credit > *', '.say', '.words li', '.cards li', '.scale li', '.proof li', '.st-nav a', '.st-top h1', '.logo-top p', '.foot > *'];
  groups.forEach(q => $$(q).forEach(el => { if (el.closest('.glass') && !el.closest('.facts, .foot')) return; const i = [...el.parentElement.children].indexOf(el); el.style.setProperty('--n', Math.min(i, 9)); el.classList.add('rise'); io.observe(el); }));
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
const lines = $$('.points > span'), from = $('.from');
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

/* ---------- logofolio: every logo gets the same optical weight ---------- */
const wall = $$('.logos img');
if (wall.length) {
  const fit = i => { const W = i.parentElement.clientWidth, H = i.parentElement.clientHeight, w = i.naturalWidth, h = i.naturalHeight; if (!w || !h) return; const mw = W * 0.6, mh = H * 0.46; i.style.setProperty('--w', Math.round(w * Math.min(mw / w, mh / h, Math.sqrt(mw * mh * 0.42 / (w * h)))) + 'px'); };
  wall.forEach(i => { if (i.complete) fit(i); i.addEventListener('load', () => fit(i)); }); addEventListener('resize', () => wall.forEach(fit));
}
