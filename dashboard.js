import { pages, use, projectPage, moduleHTML, embedSrc, esc } from './render.js';
import { siteEditor } from './editor.js';

// Published projects live in this repository. Each publish is one commit, and Vercel rebuilds the site from it.
// Drafts stay in this browser only, because the repository is public.
const OWNER = 'kh-sqary', REPO = OWNER + '/my-portfolio', BRANCH = 'main', API = `https://api.github.com/repos/${REPO}`;
const app = document.getElementById('app');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
let token = '', projects = [], site = null, updated = 0, drafts = [], tab = 'published';

/* ---------- small helpers ---------- */
let toastTimer;
function toast(text, link) {
  const t = $('#toast'); t.textContent = text;
  if (link) { const a = document.createElement('a'); a.href = link; a.target = '_blank'; a.textContent = 'View'; t.append(a); }
  t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), link ? 9000 : 4500);
}
const uid = () => Math.random().toString(36).slice(2, 10);
const slugify = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
const urls = new Map();
const src = m => { if (!m.blob) return m.src; if (!urls.has(m.blob)) urls.set(m.blob, URL.createObjectURL(m.blob)); return urls.get(m.blob); };
const small = m => m.blob ? src(m) : (m.set?.[0]?.[1] || m.src);

function ask({ title, text = '', input, ok = 'OK', danger = false }) {
  return new Promise(done => {
    const d = document.createElement('dialog'); d.className = 'small';
    d.innerHTML = `<form class="ask"><h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ''}${input ? `<input type="text" placeholder="${esc(input)}" aria-label="${esc(title)}" />` : ''}<div class="row"><button type="button" class="quiet">Cancel</button><button class="${danger ? 'quiet red' : 'btn-primary'}">${esc(ok)}</button></div></form>`;
    let result = null;
    $('form', d).onsubmit = e => { e.preventDefault(); result = input ? $('input', d).value.trim() : true; d.close(); };
    $('.quiet', d).onclick = () => { result = null; d.close(); };
    d.onclose = () => { d.remove(); done(result); };
    document.body.append(d); d.showModal();
  });
}

/* ---------- drafts, kept in this browser ---------- */
const idb = new Promise((ok, no) => { const r = indexedDB.open('kh-dashboard', 1); r.onupgradeneeded = () => r.result.createObjectStore('drafts', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const store = async (mode, fn) => { const db = await idb; return new Promise((ok, no) => { const t = db.transaction('drafts', mode), q = fn(t.objectStore('drafts')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); };
const allDrafts = () => store('readonly', s => s.getAll()).then(l => l.filter(d => d.kind !== 'site').sort((a, b) => b.saved - a.saved));
const saveDraft = d => { d.saved = Date.now(); return store('readwrite', s => s.put(d)); };
const dropDraft = id => store('readwrite', s => s.delete(id));

/* ---------- GitHub ---------- */
class GitHubError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
async function gh(path, { method = 'GET', body, raw } = {}) {
  let r;
  try {
    r = await fetch(API + path, { method, cache: 'no-store', headers: { Authorization: `Bearer ${token}`, Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, body: body && JSON.stringify(body) });
  } catch { throw new GitHubError(0, 'No connection to GitHub. Check your internet and try again.'); }
  if (!r.ok) {
    const say = { 401: 'GitHub did not accept the key. It may have expired.', 403: 'This key cannot write to the repository, or GitHub is limiting requests. Check its Contents permission.', 404: 'The key cannot see the repository. Choose my-portfolio when you create it.' };
    throw new GitHubError(r.status, say[r.status] || `GitHub answered with error ${r.status}.`);
  }
  return raw ? r.text() : r.json();
}
const head = async () => (await gh(`/git/ref/heads/${BRANCH}`)).object.sha;
const readFile = (path, sha) => gh(`/contents/${path}?ref=${sha}`, { raw: true });
const b64 = blob => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.onerror = () => no(f.error); f.readAsDataURL(blob); });
async function pull(sha) { sha ||= await head(); const [a, b] = await Promise.all([readFile('content/projects.json', sha), readFile('content/site.json', sha)]); const j = JSON.parse(a); return { list: j.projects, site: JSON.parse(b), updated: j.updated }; }
const load = async () => { const r = await pull(); projects = r.list; site = r.site; updated = r.updated; use(site); };

// change(list) edits the project list. Everything the change touches goes out as a single commit.
async function commit(message, change, media = [], removed = null) {
  for (let attempt = 0; ; attempt++) {
    const sha = await head();
    const [now, base] = await Promise.all([pull(sha), gh(`/git/commits/${sha}`)]);
    change(now.list, now);
    const { list } = now, stamp = Date.now(), text = (path, content) => ({ path, mode: '100644', type: 'blob', content });
    const tree = [
      ...media.map(m => ({ path: m.path, mode: '100644', type: 'blob', sha: m.sha })),
      text('content/projects.json', JSON.stringify({ updated: stamp, projects: list }, null, 1)), text('content/site.json', JSON.stringify(now.site, null, 1)),
      ...pages(list, now.site).map(([path, content]) => text(path, content))
    ];
    const gone = list.filter(p => !p.strategy).flatMap(p => [`work/${p.slug}-strategy.html`, `ar/work/${p.slug}-strategy.html`]);
    {
      const all = await gh(`/git/trees/${base.tree.sha}?recursive=1`);
      for (const f of all.tree) if (f.type === 'blob' && (gone.includes(f.path) || removed && ([`work/${removed}.html`, `ar/work/${removed}.html`, `work/${removed}-strategy.html`, `ar/work/${removed}-strategy.html`].includes(f.path) || f.path.startsWith(`content/media/${removed}/`)))) tree.push({ path: f.path, mode: '100644', type: 'blob', sha: null });
    }
    const t = await gh('/git/trees', { method: 'POST', body: { base_tree: base.tree.sha, tree } });
    const c = await gh('/git/commits', { method: 'POST', body: { message, tree: t.sha, parents: [sha] } });
    try { await gh(`/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: { sha: c.sha } }); }
    catch (e) { if ((e.status === 422 || e.status === 409) && attempt < 2) continue; throw e; }
    projects = list; site = now.site; updated = stamp; return stamp;
  }
}
async function watchLive(stamp, link) {
  for (let i = 0; i < 40; i++) {
    await new Promise(r => setTimeout(r, 5000));
    try { const j = await (await fetch('/content/projects.json?t=' + Date.now(), { cache: 'no-store' })).json(); if (j.updated >= stamp) return toast('Live on your site.', link); } catch { /* try again */ }
  }
  toast('Saved to GitHub, but the site has not updated yet. Check Vercel.');
}

/* ---------- images ---------- */
async function resize(bmp, width) {
  const w = Math.min(width, bmp.width), h = Math.round(bmp.height * w / bmp.width), c = document.createElement('canvas');
  c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(bmp, 0, 0, w, h);
  let blob = await new Promise(r => c.toBlob(r, 'image/webp', 0.86));
  if (blob.type !== 'image/webp') blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.88)); // Safari cannot write WebP
  return { blob, w, h };
}
async function readImage(file) {
  const bmp = await createImageBitmap(file).catch(() => { throw new Error(`${file.name} could not be read as an image.`); });
  const alt = '';
  if (file.type === 'image/gif') {
    if (file.size > 25e6) throw new Error(`${file.name} is over 25 MB. Export a lighter GIF, or add it as a video.`);
    return { type: 'image', blob: file, w: bmp.width, h: bmp.height, alt };
  }
  const big = await resize(bmp, 2400), sm = bmp.width > 1300 ? await resize(bmp, 1200) : null;
  return { type: 'image', blob: big.blob, small: sm?.blob, w: big.w, h: big.h, alt };
}
const pickFiles = (accept, multiple = true) => new Promise(done => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = multiple; i.onchange = () => done([...i.files]); i.oncancel = () => done([]); i.click(); });
async function imagesFrom(files) {
  const out = [];
  for (const [i, f] of files.entries()) { toast(`Preparing image ${i + 1} of ${files.length}`); try { out.push(await readImage(f)); } catch (e) { toast(e.message); await new Promise(r => setTimeout(r, 2500)); } }
  return out;
}

/* ---------- uploads ---------- */
// Sends every new file once and returns a function that swaps the local files for their addresses
async function upload(items, slug, say = () => {}) {
  const EXT = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/svg+xml': 'svg', 'image/png': 'png', 'video/mp4': 'mp4', 'video/webm': 'webm' }, media = [], done = new Map(), files = items.flatMap(m => m?.items || [m]).filter(m => m?.blob), total = new Set(files.map(f => f.blob)).size;
  const send = async (blob, name) => { const path = `content/media/${slug}/${name}.${EXT[blob.type] || 'bin'}`; const { sha } = await gh('/git/blobs', { method: 'POST', body: { content: await b64(blob), encoding: 'base64' } }); media.push({ path, sha }); return '/' + path; };
  for (const f of files) { if (done.has(f.blob)) continue; say(`Uploading ${done.size + 1} of ${total}`); const id = uid(), u = await send(f.blob, id); done.set(f.blob, { src: u, set: f.small ? [[1200, await send(f.small, id + '-1200')], [f.w, u]] : [] }); }
  const clean = m => { if (m?.items) return { ...m, items: m.items.map(clean) }; if (!m?.blob) return m; const { blob, small, set, ...r } = m, x = done.get(blob); return { ...r, src: x.src, ...(x.set.length ? { set: x.set } : {}) }; };
  return { media, clean, send };
}

/* ---------- the visual site editor ---------- */
function openEditor() {
  siteEditor({
    app, toast, ask, pickFiles, imagesFrom, embedSrc, back: () => home(), updated: () => updated,
    fresh: () => structuredClone({ ...site, projects }),
    store: { get: id => store('readonly', s => s.get(id)), put: x => store('readwrite', s => s.put(x)), del: dropDraft },
    async publish(W, base, say) {
      say('Checking'); if ((await pull()).updated !== base) throw new Error('The site was published from somewhere else since you opened it. Go back and open the editor again.');
      const media = [], list = []; for (const p of W.projects) { const u = await upload([p.cover, ...(p.logos || []), ...(p.strategy?.blocks || []).flatMap(b => (b.items || []).map(i => i.pic)), ...(p.modules || [])], p.slug, say); media.push(...u.media); list.push({ ...p, cover: u.clean(p.cover), ...(p.logos ? { logos: p.logos.map(u.clean) } : {}), ...(p.strategy ? { strategy: { ...p.strategy, blocks: p.strategy.blocks.map(b => b.items ? { ...b, items: b.items.map(i => i.pic ? { ...i, pic: u.clean(i.pic) } : i) } : b) } } : {}), modules: (p.modules || []).map(u.clean) }); }
      const u = await upload([W.photo], 'site', say); media.push(...u.media); const { projects: _, ...rest } = W; rest.photo = u.clean(W.photo) || null; say('Publishing');
      const stamp = await commit('Edit the site', (l, now) => { l.splice(0, l.length, ...list); now.site = rest; }, media); toast('Published. The site updates in about a minute.'); watchLive(stamp, '/');
    }
  });
}

/* ---------- sign in ---------- */
const KEY = 'kh-dashboard-key';
const saved = { get() { try { return localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || ''; } catch { return ''; } }, set(v, keep) { try { (keep ? localStorage : sessionStorage).setItem(KEY, v); } catch { /* stays for this visit */ } }, clear() { try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch { /* nothing saved */ } } };
// GitHub says whose key this is. Any account other than the owner is turned away.
async function onlyOwner() {
  let r; try { r = await fetch('https://api.github.com/user', { cache: 'no-store', headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' } }); } catch { throw new GitHubError(0, 'No connection to GitHub. Check your internet and try again.'); }
  if (!r.ok || (await r.json()).login?.toLowerCase() !== OWNER) throw new GitHubError(401, 'This key does not open the dashboard.');
}
function gate(message = '') {
  app.innerHTML = `<section class="gate lit"><img class="light" src="/image/light-long.webp" alt="" />
    <form><h1>Private<i style="font-style:normal;color:var(--blue)">.</i></h1>
      <label class="field"><span>Owner key</span><input type="password" id="key" autocomplete="off" required /></label>
      <label class="check"><input type="checkbox" id="keep" /> Remember on this device</label>
      <p class="err" role="alert">${esc(message)}</p><button class="btn-primary">Enter</button></form></section>`;
  $('form').onsubmit = async e => {
    e.preventDefault(); const b = $('.btn-primary'); b.disabled = true; $('.err').textContent = ''; token = $('#key').value.trim();
    try { await onlyOwner(); const r = await gh(''); if (!r.permissions?.push) throw new GitHubError(403, 'This key can read the site but not edit it. Set Contents to Read and write.'); saved.set(token, $('#keep').checked); await home(true); }
    catch (x) { token = ''; $('.err').textContent = x.message; b.disabled = false; }
  };
}

/* ---------- project list ---------- */
async function home(refresh) {
  if (refresh) await load();
  drafts = await allDrafts().catch(() => []);
  const shown = tab === 'drafts' ? drafts : projects.filter(p => tab === 'hidden' ? p.hidden : !p.hidden);
  const n = { published: projects.filter(p => !p.hidden).length, drafts: drafts.length, hidden: projects.filter(p => p.hidden).length };
  app.innerHTML = `<header class="bar"><a class="nav-logo" href="/"><img class="site-logo" src="/image/logo.png" alt="Khaled Shaaban, website" /></a><div class="grow"></div><a class="quiet hide-s" href="/" target="_blank">View site</a><button class="quiet" id="out">Sign out</button><button class="quiet" id="edit-site">Edit site</button><button class="btn-primary" id="new">New project</button></header>
    <main class="list"><div class="tabs" role="tablist">${[['published', 'Published'], ['drafts', 'Drafts'], ['hidden', 'Hidden']].map(([k, l]) => `<button role="tab" data-tab="${k}" aria-selected="${tab === k}">${l} ${n[k]}</button>`).join('')}</div>
      <div class="cards">${tab === 'published' ? '<button class="new" id="new2">Create a project</button>' : ''}${shown.map(p => card(p)).join('')}</div>
      ${!shown.length && tab !== 'published' ? `<p class="wait">${tab === 'drafts' ? 'No drafts. Drafts are kept in this browser only.' : 'Nothing is hidden.'}</p>` : ''}</main>`;
  $$('.card .thumb img').forEach(i => { const p = shown[+i.dataset.i]; const c = coverOf(p); if (c) i.src = small(c); else i.remove(); });
  $$('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; home(); });
  $('#edit-site').onclick = openEditor;
  $('#out').onclick = () => { saved.clear(); token = ''; gate(); };
  for (const b of $$('#new, #new2')) b.onclick = () => editor({ id: uid(), title: '', modules: [], home: true, year: String(new Date().getFullYear()) });
  $$('.card').forEach(el => {
    const p = shown[+el.dataset.i];
    $$('[data-act]', el).forEach(b => b.onclick = () => act(b.dataset.act, p));
    if (tab === 'published') sortable(el, '.cards', '.card', (from, to) => reorder(shown[from], shown[to]));
  });
  function card(p) {
    const i = shown.indexOf(p), a = tab === 'drafts' ? [['edit', 'Edit'], ['discard', 'Delete']] : [['edit', 'Edit'], ...(p.hidden ? [] : [['view', 'View']]), ['hide', p.hidden ? 'Show on site' : 'Hide'], ['delete', 'Delete']];
    return `<article class="card" data-i="${i}"><button class="thumb" data-act="edit" aria-label="Edit ${esc(p.title || 'Untitled')}"><img data-i="${i}" alt="" /></button><h2 dir="auto">${esc(p.title || 'Untitled')}</h2><p>${esc(p.sector || '')}</p><div class="card-acts">${a.map(([k, l]) => `<button class="quiet${/del|disc/.test(k + l) ? ' red' : ''}" data-act="${k}">${l}</button>`).join('')}</div></article>`;
  }
}
const coverOf = p => p.cover || (p.modules || []).flatMap(m => m.type === 'image' ? [m] : m.type === 'grid' ? m.items : [])[0];
async function act(k, p) {
  if (k === 'view') return window.open('/work/' + p.slug, '_blank', 'noopener');
  if (k === 'edit') { const d = drafts.find(d => d.id === (p.slug || p.id)) || drafts.find(d => d.id === p.id && !p.slug); return editor(d || structuredClone({ ...p, id: p.slug })); }
  if (k === 'discard') { if (await ask({ title: 'Delete this draft?', text: 'It is only in this browser, so it cannot be recovered.', ok: 'Delete draft', danger: true })) { await dropDraft(p.id); home(); } return; }
  if (k === 'hide') return run(p.hidden ? 'Showing it on the site' : 'Hiding it from the site', () => commit(`${p.hidden ? 'Show' : 'Hide'} ${p.title}`, l => { const x = l.find(x => x.slug === p.slug); if (x) x.hidden = !p.hidden; }));
  if (k === 'delete' && await ask({ title: `Delete ${p.title}?`, text: 'The project page and the images you uploaded for it leave the site.', ok: 'Delete project', danger: true }))
    return run('Deleting', () => commit(`Delete ${p.title}`, l => { const i = l.findIndex(x => x.slug === p.slug); if (i >= 0) l.splice(i, 1); }, [], p.slug));
}
async function run(label, fn) { toast(label); try { const u = await fn(); await home(); toast('Saved. The site updates in about a minute.'); watchLive(u); } catch (e) { toast(e.message); } }
const reorder = (a, b) => run('Saving the new order', () => commit('Reorder projects', l => { const f = l.findIndex(x => x.slug === a.slug), [x] = l.splice(f, 1), t = l.findIndex(x => x.slug === b.slug); l.splice(f <= t ? t + 1 : t, 0, x); }));

function sortable(el, box, item, drop, handle) {
  if (!handle) el.draggable = true;
  else { handle.onpointerdown = () => { el.draggable = true; }; handle.onpointerup = () => { el.draggable = false; }; }
  el.addEventListener('dragstart', e => { el.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/x-move', '1'); });
  el.addEventListener('dragend', () => { if (handle) el.draggable = false; $$(item).forEach(x => x.classList.remove('drag', 'over')); });
  el.addEventListener('dragover', e => { if ($(item + '.drag')) { e.preventDefault(); $$(item).forEach(x => x.classList.toggle('over', x === el && !x.classList.contains('drag'))); } });
  el.addEventListener('drop', e => { const d = $(item + '.drag'); if (!d) return; e.preventDefault(); e.stopPropagation(); if (d !== el) drop(+d.dataset.i, +el.dataset.i); });
}

/* ---------- editor ---------- */
const ICON = {
  image: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="1.5"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5.5-4.5 3.5 3 3-2.5 4.500 4"/></svg>',
  grid: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="8" height="16"/><rect x="14" y="4" width="7" height="7"/><rect x="14" y="14" width="7" height="6"/></svg>',
  text: '<svg viewBox="0 0 24 24"><path d="M5 7V5h14v2M12 5v14M9 19h6"/></svg>',
  video: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m10 9 5 3-5 3z"/></svg>',
  palette: '<svg viewBox="0 0 24 24"><path d="M4 4h4v16H4zM10 4h4v16h-4zM16 4h4v16h-4z"/></svg>',
  embed: '<svg viewBox="0 0 24 24"><path d="m8 7-5 5 5 5M16 7l5 5-5 5"/></svg>'
};
const toolbox = () => `<div class="tools">${[['image', 'Image'], ['grid', 'Photo grid'], ['text', 'Text'], ['video', 'Video file'], ['embed', 'Embed'], ['palette', 'Colours']].map(([k, l]) => `<button type="button" data-add="${k}">${ICON[k]}${l}</button>`).join('')}</div>`;

function editor(p) {
  let timer, dirty = false;
  const touch = () => { dirty = true; clearTimeout(timer); timer = setTimeout(async () => { try { await saveDraft(p); const s = $('#state'); if (s) s.textContent = 'Draft saved in this browser'; } catch { toast('The draft could not be saved. This browser may be out of space.'); } }, 700); };
  app.innerHTML = `<header class="bar"><button class="quiet" id="back">Back</button><div class="grow"><b dir="auto" id="name"></b><small id="state" style="color:var(--gray)">${p.slug ? 'Published project' : 'New project'}</small></div><button class="quiet hide-s" id="preview">Preview</button><button class="btn-primary" id="go">Continue</button></header>
    <div class="edit"><section class="canvas" aria-label="Project content"><div class="sheet"></div></section><aside class="side"><div><h2>Add content</h2>${toolbox()}</div><div><h2>Edit project</h2><button class="quiet" id="settings" style="margin-left:-1.1rem">Cover, strategy and details</button></div><p>You can also drop images anywhere on the page. They are resized for the web before upload.</p></aside></div>`;
  $('#name').textContent = p.title || 'Untitled';
  $('#back').onclick = async () => { clearTimeout(timer); if (dirty) await saveDraft(p).catch(() => {}); if (dirty) tab = 'drafts'; home(); };
  $('#go').onclick = $('#settings').onclick = () => settings(p, touch, () => { clearTimeout(timer); });
  $('#preview').onclick = () => preview(p);
  const sheet = $('.sheet'), canvas = $('.canvas');
  const add = (list) => { p.modules.push(...list); if (!p.cover && coverOf(p)) p.cover = imageOnly(coverOf(p)); touch(); draw(); sheet.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'center' }); };

  async function insert(kind) {
    if (kind === 'image') { const l = await imagesFrom(await pickFiles('image/*')); if (l.length) { add(l); toast(l.length === 1 ? 'Image added.' : `${l.length} images added.`); } }
    if (kind === 'grid') { const f = await pickFiles('image/*'); if (!f.length) return; const l = await imagesFrom(f); if (l.length < 2) return toast('A photo grid needs two images or more.'); add([{ type: 'grid', items: l }]); toast('Photo grid added.'); }
    if (kind === 'text') { add([{ type: 'text', title: '', body: '' }]); $('.mod:last-child input')?.focus(); }
    if (kind === 'palette') add([{ type: 'palette', colors: [{ hex: '#2A6EF5', name: 'Main', name_ar: 'الأساسي', w: 2 }, { hex: '#070709', name: 'Dark', name_ar: 'الداكن', w: 1 }] }]);
    if (kind === 'video') { const [f] = await pickFiles('video/mp4,video/webm', false); if (!f) return; if (f.size > 30e6) return toast('Keep video files under 30 MB. For longer films, use Embed with Vimeo or YouTube.'); add([{ type: 'video', blob: f }]); }
    if (kind === 'embed') { const u = await ask({ title: 'Paste a Vimeo or YouTube link', input: 'https://vimeo.com/', ok: 'Add film' }); if (!u) return; if (!embedSrc(u)) return toast('That link is not from Vimeo or YouTube.'); add([{ type: 'embed', url: u }]); }
  }
  function draw() {
    if (!p.modules.length) { sheet.innerHTML = `<div class="empty"><h2>Start building your project</h2>${toolbox()}</div>`; }
    else {
      sheet.innerHTML = p.modules.map((m, i) => `<div class="mod" data-i="${i}"><div class="mod-tools"><button class="grab" data-do="drag" title="Drag to reorder">Drag</button><button data-do="up"${i ? '' : ' disabled'}>Up</button><button data-do="down"${i < p.modules.length - 1 ? '' : ' disabled'}>Down</button>${m.type === 'image' ? `<select class="look" aria-label="Layout">${[['', 'Full width'], ['pair', 'Side by side'], ['stack', 'One large, two small'], ['reel', 'Sideways gallery']].map(([v, l]) => `<option value="${v}"${(m.look || '') === v ? ' selected' : ''}>${l}</option>`).join('')}</select><button data-do="replace">Replace</button>` : ''}<button data-do="remove">Remove</button></div><div class="body"></div></div>`).join('');
      $$('.mod', sheet).forEach((el, i) => {
        const m = p.modules[i], body = $('.body', el);
        if (m.type === 'text') {
          body.className = 'mod-text two'; body.innerHTML = [['title', 'body', 'ltr', 'Heading', 'Write here. Leave an empty line to start a new paragraph.'], ['title_ar', 'body_ar', 'rtl', 'العنوان', 'اكتب هنا. اترك سطرًا فارغًا لبداية فقرة جديدة.']].map(([a, b, dir, x, y]) => `<div class="field"><input type="text" dir="${dir}" data-f="${a}" placeholder="${x}" aria-label="${x}" /><textarea dir="${dir}" rows="5" data-f="${b}" placeholder="${y}" aria-label="${y}"></textarea></div>`).join('');
          $$('[data-f]', body).forEach(x => { x.value = m[x.dataset.f] || ''; const grow = () => { if (x.rows) { x.style.height = 'auto'; x.style.height = x.scrollHeight + 4 + 'px'; } }; x.oninput = () => { m[x.dataset.f] = x.value; grow(); touch(); }; requestAnimationFrame(grow); });
        } else if (m.type === 'palette') {
          body.className = 'mod-text'; body.innerHTML = '<div class="field"><span>Colours, one per line: code, English name, Arabic name</span><textarea rows="5" dir="ltr"></textarea></div><div class="chips"></div>'; const x = $('textarea', body), chips = () => $('.chips', body).replaceChildren(...m.colors.map(c => { const s = document.createElement('i'); s.style.background = c.hex; return s; }));
          x.value = m.colors.map(c => [c.hex, c.name, c.name_ar].filter(Boolean).join(', ')).join('\n'); chips();
          x.oninput = () => { m.colors = x.value.split('\n').map(l => l.split(/[,،]/).map(s => s.trim())).filter(a => /^#[0-9a-f]{6}$/i.test(a[0])).map(([hex, name = '', name_ar = ''], i) => ({ hex, name, name_ar, w: i ? 1.5 : 2.5 })); chips(); touch(); };
        } else if (m.type === 'image') {
          const im = new Image(); im.src = src(m); im.alt = m.alt || ''; im.loading = 'lazy'; im.width = m.w; im.height = m.h;
          const alt = document.createElement('input'); alt.type = 'text'; alt.className = 'alt'; alt.dir = 'auto'; alt.placeholder = 'Describe this image'; alt.value = m.alt || ''; alt.setAttribute('aria-label', 'Image description'); alt.oninput = () => { m.alt = alt.value; touch(); };
          body.append(im, alt);
        } else if (m.type === 'grid') body.innerHTML = moduleHTML({ ...m, items: m.items.map(x => ({ ...x, src: x.blob ? '' : x.src, set: [] })) });
        else if (m.type === 'video') { const v = document.createElement('video'); v.src = src(m); v.controls = true; body.append(v); }
        else body.innerHTML = moduleHTML(m, p.title);
        if (m.type === 'grid') $$('img', body).forEach((im, k) => { im.src = src(m.items[k]); });
        const look = $('.look', el); if (look) look.onchange = () => { if (look.value) m.look = look.value; else delete m.look; touch(); };
        $$('iframe[data-src]', body).forEach(f => { f.src = f.dataset.src.replace(/(autoplay|background)=1/g, '$1=0'); });
        const move = to => { p.modules.splice(to, 0, p.modules.splice(i, 1)[0]); touch(); draw(); };
        $$('[data-do]', el).forEach(b => b.onclick = async () => {
          const k = b.dataset.do;
          if (k === 'up') move(i - 1); if (k === 'down') move(i + 1);
          if (k === 'remove') { const [gone] = p.modules.splice(i, 1); touch(); draw(); toast('Removed.'); const t = $('#toast'), u = document.createElement('button'); u.textContent = 'Undo'; u.style.cssText = 'margin-left:.7rem;color:#1c55cc;font-weight:700'; u.onclick = () => { p.modules.splice(i, 0, gone); touch(); draw(); t.classList.remove('on'); }; t.append(u); }
          if (k === 'replace') { const [n] = await imagesFrom(await pickFiles('image/*', false)); if (n) { n.alt = m.alt; if (m.look) n.look = m.look; p.modules[i] = n; touch(); draw(); toast('Image replaced.'); } }
        });
        sortable(el, '.sheet', '.mod', (from, to) => { p.modules.splice(to, 0, p.modules.splice(from, 1)[0]); touch(); draw(); }, $('.grab', el));
      });
    }
    bindAdd(sheet);
  }
  const bindAdd = r => $$('[data-add]', r).forEach(b => b.onclick = () => insert(b.dataset.add));
  bindAdd($('.side')); draw();
  canvas.ondragover = e => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); canvas.classList.add('drop'); } };
  canvas.ondragleave = e => { if (!canvas.contains(e.relatedTarget)) canvas.classList.remove('drop'); };
  canvas.ondrop = async e => { canvas.classList.remove('drop'); const f = [...e.dataTransfer.files].filter(f => f.type.startsWith('image/')); if (!f.length) return; e.preventDefault(); const l = await imagesFrom(f); if (l.length) { add(l); toast(`${l.length} added.`); } };
}
const imageOnly = m => { const { type, ...r } = m; return r; };

function preview(p) {
  const v = m => m.items ? { ...m, items: m.items.map(v) } : m.blob ? { ...m, src: '#', set: [] } : m;
  const flat = p.modules.flatMap(m => m.items || (m.type === 'image' || m.type === 'video' ? [m] : []));
  const d = document.createElement('dialog'); d.style.cssText = 'width:100vw;height:100vh;max-width:none;max-height:none;border:0;border-radius:0;background:#070709';
  const html = projectPage({ ...p, logo: p.logoBlob ? URL.createObjectURL(p.logoBlob) : p.logo, slug: p.slug || 'preview', title: p.title || 'Untitled', cover: v(p.cover || { src: '/image/og-image.jpg', w: 1200, h: 630 }), modules: p.modules.map(v) }, projects);
  const doc = new DOMParser().parseFromString(html, 'text/html'); d.style.cssText += doc.documentElement.style.cssText + ';background:var(--bg);color:var(--ink)'; d.append(...doc.querySelector('main').children);
  if (p.logoBlob) $$('.draw img', d).forEach(x => { x.src = URL.createObjectURL(p.logoBlob); });
  $$('.modules img, .modules video', d).forEach((el, i) => { if (flat[i]?.blob) el.src = src(flat[i]); if (el.tagName === 'VIDEO') el.controls = true; });
  $$('iframe[data-src]', d).forEach(f => { f.src = f.dataset.src; });
  $$('a', d).forEach(a => a.removeAttribute('href'));
  const x = document.createElement('button'); x.className = 'btn-primary'; x.textContent = 'Close preview'; x.style.cssText = 'position:fixed;top:1rem;right:1.4rem;z-index:5'; x.onclick = () => d.close(); d.append(x);
  d.onclose = () => d.remove(); document.body.append(d); d.classList.add('project-page'); d.showModal(); d.scrollTop = 0;
}

/* ---------- settings and publishing ---------- */
function settings(p, touch, stopTimer) {
  const d = document.createElement('dialog');
  const F = (k, l, hint, area, ph = '') => `<label class="field"><span>${l}</span>${area ? `<textarea dir="auto" rows="${area}" data-k="${k}" placeholder="${esc(ph)}"></textarea>` : `<input type="text" dir="auto" data-k="${k}" placeholder="${esc(ph)}" />`}${hint ? `<small>${hint}</small>` : ''}</label>`;
  const B = (k, l, hint, area) => `<div class="two">${F(k, l, hint, area)}${F(k + '_ar', { title: 'اسم المشروع', problem: 'المشكلة', point: 'النقطة', form: 'الشكل', sector: 'المجال', place: 'المكان', scope: 'نطاق العمل', summary: 'وصف قصير', credit: 'شكر وتقدير' }[k], '', area)}</div>`;
  d.innerHTML = `<div class="set"><div class="cover"><b>Cover</b><div class="thumb"><img alt="" /></div><button class="quiet" id="up">Upload a cover</button><div class="pick"></div></div>
    <div class="set-main">${B('title', 'Project title', '')}${B('problem', 'The problem', 'What was wrong in the market before this brand?', 2)}${B('point', 'The point', 'The one idea everything leads back to. Three or four words, it appears large on the site.')}${B('form', 'The form', 'How the design carries that idea.', 2)}
      ${B('sector', 'Sector', '')}${B('place', 'Place', '')}${B('scope', 'Scope', '')}<div class="two">${F('year', 'Year', '')}${F('link', 'Behance link', '')}</div>
      ${B('summary', 'Short description', 'Shown in Google and when the link is shared.', 2)}${B('credit', 'Credits and recognition', '', 2)}
      <div class="field"><span>Brand look</span><div class="swatches">${[['bg', 'Background', '#070709'], ['mid', 'Light 1', '#10306f'], ['hi', 'Light 2', '#2560d8'], ['accent', 'Accent', '#2a6ef5'], ['ink', 'Text', '#ffffff']].map(([k, l, v]) => `<label><input type="color" data-t="${k}" value="${esc(p.theme?.[k] || v)}" />${l}</label>`).join('')}</div><small>The page and its moving light take these colours.</small></div>
      <div class="field"><span>Logo at the top of the page</span><button type="button" class="quiet" id="logo">${p.logo || p.logoBlob ? 'Replace logo' : 'Upload SVG or PNG'}</button><small>A white SVG looks best.</small></div>
      <label class="check"><input type="checkbox" id="onhome" /> Show on the home page</label></div></div>
    <div class="set-foot"><p class="err" role="alert"></p><button class="quiet" id="close">Keep editing</button><button class="btn-primary" id="pub">${p.slug ? 'Publish changes' : 'Publish'}</button></div>`;
  document.body.append(d); d.showModal(); d.onclose = () => d.remove();
  $$('[data-k]', d).forEach(i => { i.value = p[i.dataset.k] || ''; i.oninput = () => { p[i.dataset.k] = i.value; if (i.dataset.k === 'title') $('#name').textContent = i.value || 'Untitled'; touch(); }; });
  $$('[data-t]', d).forEach(i => { i.onchange = i.oninput = () => { p.theme = { ...p.theme, [i.dataset.t]: i.value }; touch(); }; });
  $('#logo', d).onclick = async () => { const [f] = await pickFiles('image/svg+xml,image/png', false); if (f) { p.logoBlob = f; $('#logo', d).textContent = 'Logo ready'; touch(); } };
  $('#onhome', d).checked = p.home !== false; $('#onhome', d).onchange = e => { p.home = e.target.checked; touch(); };
  const pics = p.modules.flatMap(m => m.type === 'image' ? [m] : m.items || []);
  const same = (a, b) => a && b && (a.blob ? a.blob === b.blob : a.src === b.src);
  const drawCover = () => { const im = $('.cover .thumb img', d); im.hidden = !p.cover; if (p.cover) im.src = small(p.cover); $('.pick', d).replaceChildren(...pics.map((m, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Use image ${i + 1} as the cover`); b.setAttribute('aria-pressed', !!same(m, p.cover)); const im = new Image(); im.loading = 'lazy'; im.alt = ''; im.src = small(m); b.append(im); b.onclick = () => { p.cover = imageOnly(m); touch(); drawCover(); }; return b; })); };
  drawCover();
  $('#up', d).onclick = async () => { const [n] = await imagesFrom(await pickFiles('image/*', false)); if (n) { p.cover = imageOnly(n); touch(); drawCover(); } };
  $('#close', d).onclick = () => d.close();
  $('#pub', d).onclick = async () => {
    const err = $('.err', d), b = $('#pub', d); err.textContent = '';
    if (!p.title?.trim()) { err.textContent = 'Give the project a title.'; return; }
    if (!p.cover) { err.textContent = 'Choose a cover image.'; return; }
    const slug = p.slug || slugify(p.title) || 'project-' + uid();
    b.disabled = true; $('#close', d).disabled = true; stopTimer();
    try {
      if (!p.slug && (await pull()).list.some(x => x.slug === slug)) throw new Error('Another project already uses this title. Change the title a little.');
      const { media, clean, send } = await upload([p.cover, ...p.modules], slug, s => { b.textContent = s; });
      const { id, saved: _s, logoBlob, ...rest } = p; if (logoBlob) rest.logo = await send(logoBlob, 'logo-' + uid()); const out = { ...rest, slug, title: p.title.trim(), cover: clean(p.cover), modules: p.modules.map(clean) };
      b.textContent = 'Publishing';
      const u = await commit(`${p.slug ? 'Update' : 'Publish'} ${out.title}`, l => { const i = l.findIndex(x => x.slug === slug); if (i >= 0) l[i] = { ...out, hidden: l[i].hidden }; else l.unshift(out); }, media);
      await dropDraft(id).catch(() => {}); d.close(); tab = 'published'; await home(); toast('Published. The site updates in about a minute.'); watchLive(u, '/work/' + slug);
    } catch (e) { err.textContent = e.message + ' Your draft is safe.'; await saveDraft(p).catch(() => {}); b.disabled = false; $('#close', d).disabled = false; b.textContent = 'Try again'; }
  };
}

token = saved.get();
if (token) onlyOwner().then(() => home(true)).catch(e => { if ([401, 403, 404].includes(e.status)) { saved.clear(); token = ''; } gate(e.message); }); else gate();
