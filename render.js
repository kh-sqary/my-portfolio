// Shared templates for the whole site, in both languages.
// The dashboard uses this file to write every page when a project is published.
export const SITE = 'https://kh-sqary.vercel.app';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const url = s => { if (EDIT && /^blob:/.test(s || '')) return esc(s); try { const u = new URL(s, SITE); return /^https?:$/.test(u.protocol) ? esc(s) : ''; } catch { return ''; } };
const hex = (s, d) => /^#[0-9a-f]{6}$/i.test(s || '') ? s : d;
const tr = (o, k, lang) => (lang === 'ar' ? o?.[k + '_ar'] || o?.[k] : o?.[k]) || '';
const paras = (s, path) => EDIT && path ? `<p dir="auto" data-edit="${esc(path)}">${br(s || '')}</p>` : String(s ?? '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => `<p dir="auto">${esc(p).replace(/\n/g, '<br />')}</p>`).join('');
const bare = s => String(s ?? '').replace(/\.\s*$/, '');
const dotted = h => h + '<i>.</i>';
const live = list => list.filter(p => !p.hidden);
const root = lang => lang === 'ar' ? '/ar' : '';

// All texts, links and colours live in content/site.json. Call use(site) before rendering.
let T, EDIT = false;
export const use = (site, editing = false) => { T = site; EDIT = editing; };
// In the visual editor every text carries its address, so a click can edit it
const br = s => esc(s).replace(/\n/g, '<br />');
const ed = (path, s) => EDIT ? `<span data-edit="${esc(path)}">${br(s)}</span>` : br(s);
const block = path => EDIT ? ` data-block="${esc(path)}"` : '';
const at = (p, k, lang) => `projects.${p.slug}.${k}${lang === 'ar' ? '_ar' : ''}`;
const pt = (p, k, lang) => EDIT ? ed(at(p, k, lang), tr(p, k, lang)) : br(tr(p, k, lang));

/* ---------- pieces ---------- */
export function img(m, { sizes = '100vw', eager = false, lang = 'en', alt, path } = {}) {
  const set = (m.set || []).map(([w, u]) => `${url(u)} ${+w}w`).join(', ');
  return `<img${EDIT && path ? ` data-img="${esc(path)}"` : ''} src="${url(m.src)}"${set ? ` srcset="${set}" sizes="${sizes}"` : ''} width="${+m.w || 1600}" height="${+m.h || 900}" alt="${esc(tr(m, 'alt', lang) || alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" />`;
}

// Accepts a YouTube or Vimeo page link, or an embed link. Films start by themselves, muted, and loop.
export function embedSrc(s) {
  let m = /(?:youtube\.com\/(?:watch\?.*?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(s || '');
  if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&mute=1&loop=1&playlist=${m[1]}&controls=0&playsinline=1&rel=0`;
  m = /vimeo\.com\/(?:video\/)?(\d+)(?:\/([0-9a-f]+)|.*?[?&]h=([0-9a-f]+))?/.exec(s || '');
  if (m) return `https://player.vimeo.com/video/${m[1]}?${m[2] || m[3] ? `h=${m[2] || m[3]}&` : ''}autoplay=1&muted=1&loop=1&autopause=0&background=1&title=0&byline=0&portrait=0&dnt=1`;
  return '';
}

export function moduleHTML(m, title = '', lang = 'en', path = '') {
  const O = { lang, alt: title, path }, B = path ? block(path) : '', f = k => path ? `${path}.${k}${lang === 'ar' ? '_ar' : ''}` : '';
  if (m.type === 'image') return `<figure class="s-full" data-scene="full"${B}>${img(m, O)}</figure>`;
  if (m.type === 'grid') return `<div class="m-grid c${Math.min(3, m.items.length)}" data-scene="grid"${B}>${m.items.map((i, n) => img(i, { ...O, path: path && `${path}.items.${n}`, sizes: '50vw' })).join('')}</div>`;
  if (m.type === 'text') { const h = tr(m, 'title', lang); return `<div class="m-text"${B}>${h || (EDIT && path) ? `<h2 dir="auto">${path ? ed(f('title'), h) : br(h)}</h2>` : ''}<div>${paras(tr(m, 'body', lang), f('body'))}</div></div>`; }
  if (m.type === 'video') return `<figure class="s-film" data-scene="full"${B}><video src="${url(m.src)}"${m.poster ? ` poster="${url(m.poster)}"` : ''} muted loop playsinline preload="none" aria-label="${esc(tr(m, 'title', lang) || title)}"></video></figure>`;
  if (m.type === 'embed') { const s = embedSrc(m.url); return s ? `<figure class="s-film" data-scene="full"${B}><iframe data-src="${esc(s)}" title="${esc(tr(m, 'title', lang) || title)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></figure>` : ''; }
  if (m.type === 'palette') return `<div class="s-palette" data-scene="palette"${B}>${m.colors.map(c => `<div style="--c:${hex(c.hex, '#888888')};--w:${+c.w || 1}"${lum(hex(c.hex, '#888888')) > 0.42 ? ' class="on-light"' : ''}><b>${esc(tr(c, 'name', lang))}</b><span dir="ltr">${esc(c.hex.toUpperCase())}</span></div>`).join('')}</div>`;
  return '';
}
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); return 0.3 * r + 0.59 * g + 0.11 * b; };
const wrap = (cls, l, O, sizes) => `<div class="${cls}" data-scene="set"${cls === 's-reel' ? ` tabindex="0" role="group" aria-label="${esc(O.alt)}"` : ''}>${l.map(([m, path]) => `<div class="clip"${path ? block(path) : ''}>${img(m, { ...O, path, sizes })}</div>`).join('')}</div>`;

// The presentation keeps the order it was given, full width, as on Behance.
// Only pictures that were marked with a "look" in the dashboard are set together.
export function compose(p, title, lang) {
  const mods = p.modules || [], out = [], O = { lang, alt: title }; let i = 0;
  while (i < mods.length) {
    const m = mods[i], path = n => `projects.${p.slug}.modules.${n}`;
    if (m.type !== 'image' || !['pair', 'stack', 'reel'].includes(m.look)) { out.push(moduleHTML(m, title, lang, path(i))); i++; continue; }
    const l = []; while (i < mods.length && mods[i].type === 'image' && mods[i].look === m.look) { l.push([mods[i], path(i)]); i++; }
    if (m.look === 'pair') while (l.length) out.push(wrap('s-pair', l.splice(0, 2), O, '50vw')); else out.push(wrap(m.look === 'reel' ? 's-reel' : 's-stack', l, O, '70vw'));
  }
  return out.join('\n      ');
}

const row = (p, k, lang, big) => p[k] || p[k + '_ar'] ? `<div${big ? ' class="thread-point"' : ''}><dt>${ed(`${lang}.${k}`, T[lang][k])}</dt><dd dir="auto">${big ? dotted(EDIT ? pt(p, k, lang) : br(bare(tr(p, k, lang)))) : pt(p, k, lang)}</dd></div>` : '';
const thread = (p, lang) => p.problem || p.point || p.form ? `<dl class="thread">${row(p, 'problem', lang)}${row(p, 'point', lang, true)}${row(p, 'form', lang)}</dl>` : '';
// Both names, the page language first
const names = (p, lang) => { const a = lang === 'ar' ? 'title_ar' : 'title', b = lang === 'ar' ? 'title' : 'title_ar', x = p[a] || p.title, y = p[b]; return `<span>${p.slug ? ed(`projects.${p.slug}.${a}`, x) : br(x)}</span>${y && y !== x ? ` <span class="twin" lang="${lang === 'ar' ? 'en' : 'ar'}" dir="auto">${ed(`projects.${p.slug}.${b}`, y)}</span>` : ''}`; };
const theme = p => { const t = p.theme || {}; return `--a1:${hex(t.mid, '#10306f')};--a2:${hex(t.hi, '#2560d8')};--accent:${hex(t.accent, '#2A6EF5')}`; };

/* ---------- page shell ---------- */
const LINKS = [['whatsapp', 'WhatsApp'], ['behance', 'Behance'], ['instagram', 'Instagram'], ['facebook', 'Facebook'], ['linkedin', 'LinkedIn']];
const wa = () => url(T.links.whatsapp ? 'https://wa.me/' + String(T.links.whatsapp).replace(/\D/g, '') : '#');
const socials = () => LINKS.filter(([k]) => T.links[k]).map(([k, l]) => `<a href="${k === 'whatsapp' ? wa() : url(T.links[k])}" target="_blank" rel="noopener">${l}</a>`).join('') + (T.links.email ? `<a href="mailto:${esc(T.links.email)}" dir="ltr">${esc(T.links.email)}</a>` : '');
const num = (v, d, a, b) => { const n = +v; return Number.isFinite(n) && v !== '' && v != null ? Math.min(b, Math.max(a, n)) : d; };
const look = p => { const k = T.look || {}, t = { ...k, ...(p?.theme || {}) }, g = num(k.glass, 0.4, 0, 1); return `--bg:${hex(t.bg, '#070709')};--a1:${hex(t.mid, '#10306f')};--a2:${hex(t.hi, '#2560d8')};--accent:${hex(t.accent, '#2A6EF5')};--ink:${hex(t.ink, '#ffffff')};--aura:${num(k.aura, 1, 0, 1.6)};--glass-a:${(0.86 - 0.5 * g).toFixed(2)};--glass-b:${Math.round(4 + 14 * g)}px;--scale:${num(k.scale, 1, 0.7, 1.3)}`; };

function shell({ lang, path, title, desc, image, style = '', cls = '', main, ld = '' }) {
  const t = T[lang], here = SITE + root(lang) + path, H = root(lang) || '/';
  const other = (lang === 'ar' ? '' : '/ar') + path || '/';
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"${EDIT ? ' class="editing"' : ''} style="${style}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${esc(here || SITE)}" />
  <link rel="alternate" hreflang="en" href="${esc(SITE + path)}" />
  <link rel="alternate" hreflang="ar" href="${esc(SITE + '/ar' + path)}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${esc(here)}" />
  <meta property="og:image" content="${esc(new URL(image || '/image/og-image.jpg', SITE).href)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="theme-color" content="#070709" />
  <link rel="preload" href="/fonts/${lang === 'ar' ? 'MoshrefNaskh.woff2' : 'TerminaTest-Heavy.otf'}" as="font" type="font/${lang === 'ar' ? 'woff2' : 'otf'}" crossorigin />
  <link rel="stylesheet" href="/style.css" />
  <link rel="icon" type="image/png" href="/image/Favicon.png" />${ld}
</head>
<body${cls ? ` class="${cls}"` : ''}>
  <header class="nav glass">
    <a href="${H}" class="nav-logo"><img src="/image/logo.png" alt="${esc(t.name)}, ${esc(t.home)}" class="site-logo" width="1393" height="542" /></a>
    <nav aria-label="Main">
      <a href="${H}#work">${ed(lang + '.work', t.work)}</a>
      <a href="${H}#about">${ed(lang + '.about', t.about)}</a>
      <a href="${H}#contact">${ed(lang + '.contact', t.contact)}</a>
    </nav>
    <a class="lang" href="${esc(other)}" hreflang="${lang === 'ar' ? 'en' : 'ar'}" lang="${lang === 'ar' ? 'en' : 'ar'}" aria-label="${t.otherLabel}">${t.other}</a>
  </header>
  <main id="top">
${main}
  </main>
  <footer class="foot glass">
    <div><img src="/image/logo.png" alt="" class="site-logo" width="1393" height="542" /><p>${ed(lang + '.name', t.name)}<br />${ed(lang + '.role', t.role)}</p></div>
    <nav aria-label="Social">
      ${socials()}
    </nav>
  </footer>
  <script src="/main.js"></script>
</body>
</html>
`;
}

/* ---------- home ---------- */
const low = s => { const x = bare(s); return x.charAt(0).toLowerCase() + x.slice(1); };
const caseHTML = (p, lang) => `
        <article class="case" style="${theme(p)}">
          <a class="case-cover" data-scene="full" href="${root(lang)}/work/${esc(p.slug)}" aria-label="${esc(tr(p, 'title', lang))}, ${esc(T[lang].open)}">${p.logos ? `<div class="mini" data-logos="${esc(p.logos.slice(0, 12).map(l => l.src).join('|'))}"><img src="${url(p.logos[0].src)}" alt="" /><img src="${url(p.logos[0].src)}" alt="" /></div>` : img(p.cover, { lang, alt: tr(p, 'title', lang), path: `projects.${p.slug}.cover` })}</a>
          <div class="case-head"><h3><a href="${root(lang)}/work/${esc(p.slug)}">${names(p, lang)}</a></h3><p>${['sector', 'place', 'year'].filter(k => p[k]).map(k => k === 'year' ? ed(`projects.${p.slug}.year`, p.year) : pt(p, k, lang)).join(lang === 'ar' ? '، ' : ', ')}</p></div>
          ${thread(p, lang)}
        </article>`;

const SECTIONS = {
  work: (t, lang, L) => `
    <section id="work" class="work" data-aura="edge"@@>
      <h2 class="display">${dotted(ed(lang + '.selected', t.selected))}</h2>
      <div class="cases">${L.map(p => caseHTML(p, lang)).join('\n')}
      </div>
    </section>`,
  about: (t, lang) => `
    <section id="about" class="about" data-aura="text"@@>
      <h2 class="display">${dotted(ed(lang + '.me', t.me))}</h2>
      <div class="about-grid">${T.photo?.src ? `<div class="photo">${img(T.photo, { lang, alt: t.name, path: 'photo', sizes: '30vw' })}</div>` : ''}<p class="read">${ed(lang + '.read', t.read)}</p><p class="aside">${ed(lang + '.aside', t.aside)}</p></div>
    </section>`,
  approach: (t, lang) => `
    <section id="approach" class="approach" data-aura="steps"@@>
      <h2 class="display">${dotted(ed(lang + '.how', t.how))}</h2>
      <ol class="steps">${t.steps.map(([a, b], i) => `
        <li${block(lang + '.steps.' + i)}><h3>${ed(`${lang}.steps.${i}.0`, a)}</h3><p>${ed(`${lang}.steps.${i}.1`, b)}</p></li>`).join('')}
      </ol>
      <dl class="honours">${t.honours.map(([a, b], i) => `<div${block(lang + '.honours.' + i)}><dt>${ed(`${lang}.honours.${i}.0`, a)}</dt><dd>${ed(`${lang}.honours.${i}.1`, b)}</dd></div>`).join('')}</dl>
    </section>`,
  contact: (t, lang) => `
    <section id="contact" class="contact" data-aura="end"@@>
      <h2 class="display">${ed(lang + '.got', t.got)}</h2>
      <p class="open">${ed(lang + '.tell', t.tell)}</p>
      <a href="${wa()}" target="_blank" rel="noopener" class="btn">${ed(lang + '.discuss', t.discuss)}</a>
    </section>`
};
export const SECTION_IDS = Object.keys(SECTIONS);

export function homePage(list, lang) {
  const t = T[lang], L = live(list).filter(p => p.home !== false), pts = L.filter(p => p.point).slice(0, 6);
  const ld = `
  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: T.en.name, alternateName: T.ar.name, jobTitle: T.en.role, url: SITE, sameAs: ['behance', 'instagram', 'facebook', 'linkedin'].map(k => T.links[k]).filter(Boolean).concat('https://worldbranddesign.com/portfolio/khsqary2') }).replace(/</g, '\\u003c')}</script>`;
  const main = `
    <section class="hero" data-aura="hero">
      <h2 class="hero-title">${ed(lang + '.line.0', t.line[0])}<br />${ed(lang + '.line.1', t.line[1])}<br /><span class="points"><span class="on">${dotted(ed(lang + '.first', t.first))}</span>${EDIT ? '' : pts.map(p => `<span data-from="${esc(tr(p, 'title', lang))}" aria-hidden="true">${dotted(esc(lang === 'ar' ? bare(tr(p, 'point', lang)) : low(p.point)))}</span>`).join('')}</span></h2>
      <div class="hero-foot">
        <div><h1>${ed(lang + '.name', t.name)}${lang === 'ar' ? '، ' : ', '}${ed(lang + '.role', t.role)}</h1><p>${ed(lang + '.intro', t.intro)}</p></div>
        <p class="from" data-label="${esc(t.behind)}" aria-hidden="true"></p>
        <a href="#work" class="btn">${ed(lang + '.see', t.see)}</a>
      </div>
    </section>
${(T.sections || SECTION_IDS.map(id => ({ id }))).map((s, i) => SECTIONS[s.id] && (!s.hidden || EDIT) ? SECTIONS[s.id](t, lang, L).replace('@@>', () => `${block('sections.' + i)}${s.hidden ? ' data-off' : ''}>`) : '').join('\n')}`;
  return shell({ lang, path: '', title: t.title || `${t.name}${lang === 'ar' ? '، ' : ', '}${t.role}`, desc: t.desc, main, ld, cls: 'home', style: look() });
}

/* ---------- project ---------- */
function logoRoom(p, lang) {
  const t = T[lang], groups = [...new Set(p.logos.map(l => l.group))];
  return `
    <section class="stage" data-aura="stage" data-play="${t.play}" data-pause="${t.pause}">
      <div class="mark on"><img src="${url(p.logos[0].src)}" alt="${esc(tr(p.logos[0], 'name', lang))}" /></div>
      <div class="mark"><img src="${url(p.logos[0].src)}" alt="" /></div>
      <h1 class="stage-title">${names(p, lang)}</h1>
      <div class="stage-bar">
        <div><b class="name">${esc(tr(p.logos[0], 'name', lang))}</b><span class="sector">${esc(tr(p.logos[0], 'sector', lang))}</span></div>
        <div class="stage-ctl"><button type="button" class="prev">${esc(t.back)}</button><button type="button" class="toggle">${esc(t.pause)}</button><button type="button" class="next-logo">${esc(t.forward)}</button></div>
      </div>
    </section>
    <section class="project-thread" data-aura="text">${thread(p, lang)}</section>
    <section class="wall" data-aura="edge">${groups.map(g => { const l = p.logos.filter(x => x.group === g); return `
      <h2>${esc(tr(l[0], 'group', lang))}</h2>
      <div class="tiles">${l.map(x => `<button type="button" class="tile" data-logo="${url(x.src)}" data-name="${esc(tr(x, 'name', lang))}" data-sector="${esc(tr(x, 'sector', lang))}"><img src="${url(x.src)}" alt="" loading="lazy" /><span>${esc(tr(x, 'name', lang))}</span></button>`).join('')}</div>`; }).join('')}
    </section>`;
}
export function projectPage(p, list, lang = 'en') {
  const t = T[lang], L = live(list), here = L.findIndex(x => x.slug === p.slug), next = L.length > 1 ? L[(here + 1) % L.length] : null;
  const title = tr(p, 'title', lang), sep = lang === 'ar' ? '، ' : ', ', facts = ['sector', 'place', 'year', 'scope'].filter(k => p[k]);
  const top = p.logos ? logoRoom(p, lang) : `
    <section class="project-top" data-aura="title">
      ${p.logo ? `<div class="draw" data-scene="logo"><img src="${url(p.logo)}" alt="${esc(title)}" /></div>` : ''}
      <h1${p.logo ? ' class="under"' : ' class="huge"'}>${names(p, lang)}</h1>
      <dl class="facts">${facts.map(k => `<div><dt>${ed(`${lang}.${k}`, t[k])}</dt><dd dir="auto">${k === 'year' ? ed(`projects.${p.slug}.year`, p.year) : pt(p, k, lang)}</dd></div>`).join('')}</dl>
    </section>
    <section class="project-thread" data-aura="text">${thread(p, lang)}</section>`;
  const main = `${top}
    <div class="modules" data-aura="rest">
      ${compose(p, title, lang)}
    </div>
    ${p.credit || p.link ? `<div class="credit" data-aura="text">${p.credit ? paras(tr(p, 'credit', lang), at(p, 'credit', lang)) : ''}${p.link && url(p.link) ? `<a class="btn" href="${url(p.link)}" target="_blank" rel="noopener">${ed(lang + '.behance', t.behance)}</a>` : ''}</div>` : ''}
    ${next && next.slug !== p.slug ? `<a class="next" data-aura="end" href="${root(lang)}/work/${esc(next.slug)}"><span>${ed(lang + '.next', t.next)}</span><b class="display">${names(next, lang)}</b></a>` : ''}`;
  const og = (p.cover?.set || []).find(([w]) => w >= 1000)?.[1] || p.cover?.src;
  return shell({ lang, path: '/work/' + p.slug, title: [title, tr(p, 'sector', lang)].filter(Boolean).join(sep) + sep + t.name, desc: tr(p, 'summary', lang) || tr(p, 'problem', lang) || title, image: EDIT ? '' : og, style: look(p), cls: 'project', main });
}

/* ---------- everything a publish writes ---------- */
export const pages = (list, site) => { use(site); return [
  ['index.html', homePage(list, 'en')], ['ar/index.html', homePage(list, 'ar')],
  ...list.flatMap(p => [[`work/${p.slug}.html`, projectPage(p, list, 'en')], [`ar/work/${p.slug}.html`, projectPage(p, list, 'ar')]]),
  ['sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', '/ar', ...live(list).flatMap(p => ['/work/' + p.slug, '/ar/work/' + p.slug])].map(u => `  <url><loc>${esc(SITE + u)}</loc></url>`).join('\n')}
</urlset>
`]]; };
