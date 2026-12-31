import { use, homePage, projectPage, strategyPage, newStrategy, esc } from './render.js';

// The visual editor. It shows the real page in a frame; every text, picture and block carries its address
// (data-edit, data-img, data-block), so a click changes the same value the site is written from.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

const FRAME_CSS = `
  [data-edit] { cursor: text; border-radius: 3px; outline: 1px dashed transparent; outline-offset: 4px; min-width: 1em; display: inline-block; max-width: 100%; }
  p[data-edit] { display: block; min-height: 1.6em; white-space: pre-wrap; }
  [data-edit]:hover { outline-color: rgba(120, 165, 255, 0.9); } [data-edit]:focus { outline: 2px solid #5a90ff; }
  [data-edit]:empty::before { content: 'Text'; opacity: 0.4; }
  [data-img] { cursor: pointer; } [data-img]:hover { outline: 3px solid #5a90ff; outline-offset: -3px; }
  #kh-tools { position: absolute; z-index: 9999; display: flex; flex-wrap: wrap; gap: 2px; padding: 4px; border-radius: 10px; background: #14161d; border: 1px solid #3b4254; font: 500 13px/1.2 'Termina Test', sans-serif; direction: ltr; }
  #kh-tools button { color: #fff; padding: 9px 11px; border-radius: 7px; } #kh-tools button:hover { background: #2b3142; } #kh-tools button:disabled { opacity: 0.35; }
  .nav { position: absolute !important; } video { pointer-events: none; } iframe { pointer-events: none; }`;

export function siteEditor(ctx) {
  const { app, toast, ask, pickFiles, imagesFrom, embedSrc, store, publish, back } = ctx;
  let W = null, lang = 'en', page = 'home', width = 'desktop', dirty = false, undo = [], timer, base = ctx.updated();
  const P = slug => W.projects.find(p => p.slug === slug), slug = () => page.split('#')[0], strat = () => page.endsWith('#strategy');

  /* ---------- addresses ---------- */
  const walk = path => { const k = path.split('.'); let o = W; if (k[0] === 'projects') { o = P(k[1]); k.splice(0, 2); } while (k.length > 1) o = o[k.shift()]; return [o, k[0]]; };
  const get = path => { const [o, k] = walk(path); return o?.[k]; };
  const set = (path, v) => { const [o, k] = walk(path); o[k] = v; };
  const keep = () => { undo.push(structuredClone(W)); if (undo.length > 40) undo.shift(); $('#undo').disabled = false; };
  const touch = () => { dirty = true; $('#state').textContent = 'Saving'; clearTimeout(timer); timer = setTimeout(async () => { try { await store.put({ id: 'site', kind: 'site', data: W, base, saved: Date.now() }); const s = $('#state'); if (s) s.textContent = 'Saved in this browser, not published yet'; } catch { toast('Could not save in this browser. It may be out of space.'); } }, 600); };
  // An added logo is shown in white whatever its own colour is
  const LOGO = 'image/svg+xml,image/png,image/webp', logo = f => revive({ blob: f, white: true });
  const revive = m => { if (m?.blob) m.src = URL.createObjectURL(m.blob); return m; };
  const pictures = () => W.projects.flatMap(p => [p.cover, ...(p.logos || []), ...(p.strategy?.blocks || []).flatMap(b => (b.items || []).map(i => i.pic)), ...(p.modules || []).flatMap(m => m.items || [m])]).concat(W.photo || []).filter(Boolean);

  /* ---------- shell ---------- */
  app.innerHTML = `<header class="bar ed-bar"><button class="quiet" id="back">Back</button>
      <select id="page" aria-label="Page"></select>
      <div class="seg" role="group" aria-label="Language"><button data-lang="en">English</button><button data-lang="ar">عربي</button></div>
      <div class="seg hide-s" role="group" aria-label="Screen"><button data-w="desktop">Computer</button><button data-w="tablet">Tablet</button><button data-w="phone">Phone</button></div>
      <small class="grow" id="state"></small><button class="quiet" id="undo" disabled>Undo</button><button class="quiet" id="opts">Settings</button><button class="btn-primary" id="pub">Publish</button></header>
    <div class="ed"><div class="ed-stage"><iframe id="frame" title="Your website"></iframe></div><aside class="ed-side" id="side" hidden></aside></div>`;
  const frame = $('#frame'), D = () => frame.contentDocument;

  function chrome() {
    $('#page').innerHTML = `<option value="home">Home page</option>${W.projects.map(p => `<option value="${esc(p.slug)}">${esc(p.title)}</option>${p.strategy ? `<option value="${esc(p.slug)}#strategy">${esc(p.title)}, strategy</option>` : ''}`).join('')}`; $('#page').value = page;
    $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang)); $$('[data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === width)); frame.dataset.w = width;
  }
  function draw(top) {
    const y = top ? 0 : frame.contentWindow?.scrollY || 0; chrome(); use(W, true);
    const h = page === 'home' ? homePage(W.projects, lang) : strat() ? strategyPage(P(slug()), lang) : projectPage(P(slug()), W.projects, lang); use(W);
    frame.onload = () => { wire(); frame.contentWindow.scrollTo({ top: y, behavior: 'instant' }); }; frame.srcdoc = h;
  }

  /* ---------- inside the page ---------- */
  function wire() {
    const d = D(), st = d.createElement('style'); st.textContent = FRAME_CSS; d.head.append(st);
    d.addEventListener('click', e => { if (e.target.closest('a, button') && !e.target.closest('#kh-tools')) e.preventDefault(); }, true);
    $$('[data-edit]', d).forEach(el => {
      el.contentEditable = 'plaintext-only'; if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true'; el.spellcheck = false; let before;
      el.addEventListener('focus', () => { before = structuredClone(W); });
      el.addEventListener('paste', e => { e.preventDefault(); d.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
      el.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') el.blur(); if (e.key === 'Enter' && el.tagName !== 'P' && !/\.(got|read|aside|intro|tell)$/.test(el.dataset.edit)) { e.preventDefault(); el.blur(); } });
      el.addEventListener('input', () => { if (before) { undo.push(before); before = null; $('#undo').disabled = false; } set(el.dataset.edit, el.innerText.replace(/\u00a0/g, ' ').replace(/\n+$/, '')); touch(); });
      el.addEventListener('blur', () => $$(`[data-edit="${CSS.escape(el.dataset.edit)}"]`, d).forEach(x => { if (x !== el) x.innerText = get(el.dataset.edit); }));
    });
    $$('[data-img]', d).forEach(el => el.addEventListener('click', async e => {
      e.preventDefault(); e.stopPropagation();
      if (/\.logos\.\d+$/.test(el.dataset.img)) { const [f] = await pickFiles(LOGO, false); if (!f) return; keep(); set(el.dataset.img, { ...get(el.dataset.img), ...logo(f) }); touch(); draw(); return toast('Logo replaced.'); }
      const [n] = await imagesFrom(await pickFiles('image/*', false)); if (!n) return;
      keep(); const old = get(el.dataset.img) || {}; revive(n); n.alt = old.alt || ''; if (old.alt_ar) n.alt_ar = old.alt_ar; if (old.look) n.look = old.look; if (!old.type) delete n.type; set(el.dataset.img, n); touch(); draw(); toast('Image replaced.');
    }));
    $$('[data-scale]', d).forEach(el => el.addEventListener('click', e => { const b = el.getBoundingClientRect(), k = (e.clientX - b.left) / b.width; keep(); set(el.dataset.scale, Math.round(((lang === 'ar' ? 1 - k : k) * 6 - 3) * 4) / 4); touch(); draw(); }));
    let tools, on;
    const hide = () => { tools?.remove(); tools = on = null; };
    d.addEventListener('mouseover', e => { if (e.target.closest?.('#kh-tools')) return; const b = e.target.closest?.('[data-block]'); if (b === on) return; hide(); if (b) show(b); });
    d.addEventListener('touchstart', e => { const b = e.target.closest?.('[data-block]'); if (b && b !== on && !e.target.closest('#kh-tools')) { hide(); show(b); } }, { passive: true });
    function show(b) {
      on = b; const path = b.dataset.block, k = path.split('.'), i = +k.pop(), listPath = k.join('.'), list = get(listPath), kind = k[0] === 'sections' ? 'section' : k.at(-1) === 'logos' ? 'logo' : k.includes('strategy') ? (k.at(-1) === 'blocks' ? 'strategy' : 'item') : k[0] === 'projects' ? 'module' : 'item';
      const A = [['up', 'Up', i === 0], ['down', 'Down', i === list.length - 1]];
      if (kind === 'section') A.push(['off', list[i].hidden ? 'Show' : 'Hide']); if (k.at(-1) === 'dots') A.push(['link', list[i].url ? 'Change link' : 'Add link']);
      if (kind === 'item') A.push(['copy', 'Add another'], ['del', 'Delete', list.length === 1]);
      if (kind === 'logo') A.push(['logo', 'Add logos'], ['del', 'Remove', list.length === 1]);
      if (kind === 'strategy') A.push(['s-part', 'Add chapter'], ['s-text', 'Add text'], ['s-big', 'Add big line'], ['s-words', 'Add words'], ['s-cards', 'Add people'], ['s-scale', 'Add scale'], ['del', 'Delete', list.length === 1]);
      if (kind === 'module') A.push(['image', 'Add images'], ['text', 'Add text'], ['film', 'Add film'], ['del', 'Delete']);
      tools = d.createElement('div'); tools.id = 'kh-tools'; tools.contentEditable = 'false';
      for (const [a, l, off] of A) { const x = d.createElement('button'); x.type = 'button'; x.textContent = l; x.disabled = !!off; x.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); act(a, kind, listPath, i); }; tools.append(x); }
      const r = b.getBoundingClientRect(), w = d.defaultView; d.body.append(tools); tools.style.top = Math.max(r.top + w.scrollY + 8, w.scrollY + 76) + 'px'; tools.style.left = Math.max(8, Math.min(r.left + 8, w.innerWidth - tools.offsetWidth - 8)) + 'px';
    }
  }
  async function act(a, kind, listPath, i) {
    // steps and honours exist in both languages, so they move together
    const twins = kind === 'item' && /^(en|ar)\./.test(listPath) ? ['en', 'ar'].map(l => get(l + listPath.slice(2))) : [get(listPath)];
    const go = fn => { keep(); fn(); touch(); draw(); };
    if (a === 'up' || a === 'down') return go(() => twins.forEach(l => l.splice(i + (a === 'up' ? -1 : 1), 0, l.splice(i, 1)[0])));
    if (a === 'off') return go(() => { twins[0][i].hidden = !twins[0][i].hidden; });
    if (a === 'copy') return go(() => twins.forEach(l => l.splice(i + 1, 0, structuredClone(l[i]))));
    if (a === 'del') { go(() => twins.forEach(l => l.splice(i, 1))); return toast('Deleted. Undo brings it back.'); }
    const l = twins[0];
    if (a === 'link') { const u = await ask({ title: 'Paste the website address', input: 'https://', ok: 'Save' }); if (u) go(() => { l[i].url = /^https?:\/\//.test(u) ? u : 'https://' + u; }); return; }
    if (a === 'logo') { const n = await pickFiles(LOGO); if (n.length) { go(() => l.splice(i + 1, 0, ...n.map(f => ({ ...logo(f), name: f.name.replace(/\.\w+$/, ''), name_ar: '', sector: '', group: l[i].group, group_ar: l[i].group_ar })))); toast('Added. Click a name to change it.'); } }
    if (a.startsWith('s-')) go(() => { const b = newStrategy().blocks.find(x => x.type === a.slice(2)); l.splice(i + 1, 0, b); });
    if (a === 'image') { const n = await imagesFrom(await pickFiles('image/*')); if (n.length) go(() => l.splice(i + 1, 0, ...n.map(revive))); }
    if (a === 'text') go(() => l.splice(i + 1, 0, { type: 'text', title: 'Heading', body: 'Write here.', title_ar: 'عنوان', body_ar: 'اكتب هنا.' }));
    if (a === 'film') { const u = await ask({ title: 'Paste a Vimeo or YouTube link', input: 'https://vimeo.com/', ok: 'Add film' }); if (!u) return; if (!embedSrc(u)) return toast('That link is not from Vimeo or YouTube.'); go(() => l.splice(i + 1, 0, { type: 'embed', url: u })); }
  }

  /* ---------- settings ---------- */
  function side() {
    const pr = page === 'home' ? null : P(slug()), L = pr ? (pr.theme ||= {}) : W.look, el = $('#side');
    const color = (k, l) => `<label><input type="color" data-c="${k}" value="${esc(L[k] || W.look[k])}" />${l}</label>`, range = (k, l, a, b) => `<label class="field"><span>${l}</span><input type="range" data-r="${k}" min="${a}" max="${b}" step="0.05" value="${W.look[k] ?? 1}" /></label>`, text = (p, l, dir = 'ltr') => `<label class="field"><span>${l}</span><input type="text" dir="${dir}" data-p="${p}" /></label>`;
    el.innerHTML = `<h2>${pr ? esc(pr.title) + ' colours' : 'Site colours'}</h2><div class="swatches">${color('bg', 'Background')}${color('mid', 'Light 1')}${color('hi', 'Light 2')}${color('accent', 'Accent')}${color('ink', 'Text')}</div>
      ${pr && !pr.logos ? `<h2>Strategy page</h2><div>${pr.strategy ? '<button class="quiet" id="gostrat">Open it</button><button class="quiet red" id="nostrat">Remove</button>' : '<button class="quiet" id="addstrat">Add a strategy page</button>'}</div>` : ''}
      ${pr ? '' : `<h2>Look</h2>${range('aura', 'Aura strength', 0, 1.6)}${range('glass', 'Glass strength', 0, 1)}${range('scale', 'Heading size', 0.7, 1.3)}
      <h2>Your photo in About</h2><div><button class="quiet" id="photo">${W.photo ? 'Replace photo' : 'Add photo'}</button>${W.photo ? '<button class="quiet red" id="nophoto">Remove</button>' : ''}</div>
      <h2>Links</h2>${text('links.whatsapp', 'WhatsApp number, with country code')}${text('links.behance', 'Behance')}${text('links.instagram', 'Instagram')}${text('links.facebook', 'Facebook')}${text('links.linkedin', 'LinkedIn')}${text('links.email', 'Email')}
      <h2>Google and sharing</h2>${text('en.desc', 'Description, English')}${text('ar.desc', 'الوصف بالعربي', 'rtl')}`}`;
    $$('[data-c]', el).forEach(x => { x.onfocus = keep; x.oninput = () => { L[x.dataset.c] = x.value; touch(); }; x.onchange = () => draw(); });
    $$('[data-r]', el).forEach(x => { x.onpointerdown = keep; x.oninput = () => { W.look[x.dataset.r] = +x.value; touch(); }; x.onchange = () => draw(); });
    $$('[data-p]', el).forEach(x => { x.value = get(x.dataset.p) || ''; x.onfocus = keep; x.oninput = () => { set(x.dataset.p, x.value.trim()); touch(); }; x.onchange = () => draw(); });
    if ($('#addstrat')) $('#addstrat').onclick = () => { keep(); pr.strategy = newStrategy(); page = slug() + '#strategy'; touch(); draw(true); side(); };
    if ($('#gostrat')) $('#gostrat').onclick = () => { page = slug() + '#strategy'; draw(true); };
    if ($('#nostrat')) $('#nostrat').onclick = () => { keep(); delete pr.strategy; page = slug(); touch(); draw(true); side(); toast('Strategy page removed. Undo brings it back.'); };
    if ($('#photo')) $('#photo').onclick = async () => { const [n] = await imagesFrom(await pickFiles('image/*', false)); if (n) { keep(); delete n.type; W.photo = revive(n); touch(); draw(); side(); } };
    if ($('#nophoto')) $('#nophoto').onclick = () => { keep(); W.photo = null; touch(); draw(); side(); };
  }

  /* ---------- controls ---------- */
  $('#page').onchange = e => { page = e.target.value; draw(true); if (!$('#side').hidden) side(); };
  $$('[data-lang]').forEach(b => b.onclick = () => { lang = b.dataset.lang; draw(); }); $$('[data-w]').forEach(b => b.onclick = () => { width = b.dataset.w; chrome(); });
  $('#opts').onclick = () => { const s = $('#side'); s.hidden = !s.hidden; if (!s.hidden) side(); };
  $('#undo').onclick = () => { if (!undo.length) return; W = undo.pop(); pictures().forEach(revive); if (strat() && !P(slug())?.strategy) page = slug(); touch(); draw(); $('#undo').disabled = !undo.length; if (!$('#side').hidden) side(); };
  $('#back').onclick = async () => { clearTimeout(timer); if (dirty) await store.put({ id: 'site', kind: 'site', data: W, base, saved: Date.now() }).catch(() => {}); back(); };
  $('#pub').onclick = async () => {
    const b = $('#pub'); b.disabled = true; clearTimeout(timer);
    try { await publish(W, base, s => { b.textContent = s; }); await store.del('site'); dirty = false; undo = []; base = ctx.updated(); W = ctx.fresh(); $('#undo').disabled = true; $('#state').textContent = 'Published'; draw(); }
    catch (e) { await store.put({ id: 'site', kind: 'site', data: W, base, saved: Date.now() }).catch(() => {}); toast(e.message + ' Your edits are safe.'); }
    b.disabled = false; b.textContent = 'Publish';
  };
  (async () => {
    const s = await store.get('site').catch(() => null); W = ctx.fresh();
    if (s && s.base === base) { W = s.data; dirty = true; $('#state').textContent = 'Unpublished edits restored'; }
    else if (s) { const r = await ask({ title: 'Open your unpublished edits?', text: 'The site has been published again since you made them. Publishing them now would replace that newer version.', ok: 'Open my edits' }); if (r) { W = s.data; dirty = true; base = ctx.updated(); } else await store.del('site'); }
    pictures().forEach(revive); draw(true);
  })();
}
