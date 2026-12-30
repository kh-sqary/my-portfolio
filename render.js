// Shared templates. The dashboard uses this file to write the pages when a project is published.
export const SITE = 'https://kh-sqary.vercel.app';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const url = s => { try { const u = new URL(s, SITE); return /^https?:$/.test(u.protocol) ? esc(s) : ''; } catch { return ''; } };
const paras = s => String(s ?? '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => `<p dir="auto">${esc(p).replace(/\n/g, '<br />')}</p>`).join('');
const dot = '<i>.</i>';
const stop = s => esc(String(s ?? '').replace(/\.\s*$/, '')) + dot;

export function img(m, { sizes = '100vw', eager = false, cls = '' } = {}) {
  const set = (m.set || []).map(([w, u]) => `${url(u)} ${+w}w`).join(', ');
  return `<img${cls ? ` class="${cls}"` : ''} src="${url(m.src)}"${set ? ` srcset="${set}" sizes="${sizes}"` : ''} width="${+m.w || 1600}" height="${+m.h || 900}" alt="${esc(m.alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" />`;
}

// Accepts a YouTube or Vimeo page link, or an embed link
export function embedSrc(s) {
  let m = /(?:youtube\.com\/(?:watch\?.*?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(s || '');
  if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}`;
  m = /vimeo\.com\/(?:video\/)?(\d+)(?:\/([0-9a-f]+)|.*?[?&]h=([0-9a-f]+))?/.exec(s || '');
  if (m) return `https://player.vimeo.com/video/${m[1]}?dnt=1${m[2] || m[3] ? `&h=${m[2] || m[3]}` : ''}`;
  return '';
}

export function moduleHTML(m, title = '') {
  if (m.type === 'image') return `<figure class="m-img">${img(m)}</figure>`;
  if (m.type === 'grid') return `<div class="m-grid c${Math.min(3, m.items.length)}">${m.items.map(i => img(i, { sizes: '50vw' })).join('')}</div>`;
  if (m.type === 'text') return `<div class="m-text">${m.title ? `<h2 dir="auto">${esc(m.title)}</h2>` : ''}<div>${paras(m.body)}</div></div>`;
  if (m.type === 'video') return `<figure class="m-img"><video src="${url(m.src)}" controls playsinline preload="metadata"></video></figure>`;
  if (m.type === 'embed') { const s = embedSrc(m.url); return s ? `<div class="m-embed"><iframe src="${esc(s)}" title="${esc(m.title || title + ' film')}" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div>` : ''; }
  return '';
}

export const strategy = p => (p.problem || p.point || p.form) ? `<dl class="thread">
          ${p.problem ? `<div><dt>The problem</dt><dd dir="auto">${esc(p.problem)}</dd></div>` : ''}
          ${p.point ? `<div class="thread-point"><dt>The point</dt><dd dir="auto">${stop(p.point)}</dd></div>` : ''}
          ${p.form ? `<div><dt>The form</dt><dd dir="auto">${esc(p.form)}</dd></div>` : ''}
        </dl>` : '';

const live = list => list.filter(p => !p.hidden);

export const cases = list => live(list).filter(p => p.home !== false).map(p => `
        <article class="case">
          <a class="case-cover" href="/work/${esc(p.slug)}">${img({ ...p.cover, alt: p.cover.alt || p.title })}</a>
          <div class="case-head">
            <h3><a href="/work/${esc(p.slug)}">${esc(p.title)}</a></h3>
            <p>${[p.sector, p.place, p.year].filter(Boolean).map(esc).join(', ')}</p>
          </div>
        ${strategy(p)}
        </article>`).join('\n');

export const header = `<header class="nav">
    <a href="/" class="nav-logo"><img src="/image/logo.png" alt="Khaled Shaaban, home" class="site-logo" /></a>
    <nav aria-label="Main">
      <ul>
        <li><a href="/#work">Work</a></li>
        <li><a href="/#about">About</a></li>
        <li><a href="/#contact">Contact</a></li>
      </ul>
    </nav>
  </header>`;

export function projectPage(p, list) {
  const L = live(list), at = L.findIndex(x => x.slug === p.slug), next = L.length > 1 ? L[(at + 1) % L.length] : null;
  const desc = p.summary || p.problem || p.title, page = `${SITE}/work/${p.slug}`;
  const og = new URL((p.cover.set || []).find(([w]) => w >= 1000)?.[1] || p.cover.src, SITE).href;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(p.title)}, ${esc(p.sector || 'brand identity')} by Khaled Shaaban</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${esc(page)}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${esc(p.title)} by Khaled Shaaban" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${esc(page)}" />
  <meta property="og:image" content="${esc(og)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="theme-color" content="#070709" />
  <link rel="preload" href="/fonts/TerminaTest-Heavy.otf" as="font" type="font/otf" crossorigin />
  <link rel="stylesheet" href="/style.css" />
  <link rel="icon" type="image/png" href="/image/Favicon.png" />
</head>
<body>
  ${header}
  <main id="top" class="project-page">
    <section class="project-top" data-aura="title">
      <h1 class="display" dir="auto">${stop(p.title)}</h1>
      <dl class="facts">
        ${[['Sector', p.sector], ['Place', p.place], ['Year', p.year], ['Scope', p.scope]].filter(x => x[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}
      </dl>
    </section>
    <figure class="m-img">${img({ ...p.cover, alt: p.cover.alt || p.title }, { eager: true })}</figure>
    <section class="project-thread" data-aura="text">
      ${strategy(p)}
    </section>
    <div class="modules" data-aura="rest">
      ${(p.modules || []).map(m => moduleHTML(m, p.title)).join('\n      ')}
    </div>
    ${p.credit || p.link ? `<div class="credit">${paras(p.credit)}${url(p.link) && p.link ? `<a class="text-link" href="${url(p.link)}" target="_blank" rel="noopener">See it on Behance</a>` : ''}</div>` : ''}
    ${next && next.slug !== p.slug ? `<a class="next" data-aura="end" href="/work/${esc(next.slug)}"><span>Next project</span><b class="display">${stop(next.title)}</b></a>` : ''}
    <div class="contact-foot project-foot">
      <span>Khaled Shaaban, Strategic Brand Designer</span>
      <nav aria-label="Social">
        <a href="https://wa.me/201108617189" target="_blank" rel="noopener">WhatsApp</a>
        <a href="https://www.behance.net/khsqary2" target="_blank" rel="noopener">Behance</a>
        <a href="https://www.instagram.com/khsqary2" target="_blank" rel="noopener">Instagram</a>
      </nav>
    </div>
  </main>
  <script src="/main.js"></script>
</body>
</html>
`;
}

// The hero line ends with the point of each project in turn
const low = s => { const t = String(s).replace(/\.\s*$/, ''); return t.charAt(0).toLowerCase() + t.slice(1); };
export const points = list => ['<span class="on">a point<i>.</i></span>', ...live(list).filter(p => p.point && p.home !== false).slice(0, 6).map(p => `<span data-from="${esc(p.title)}" aria-hidden="true">${esc(low(p.point))}<i>.</i></span>`)].join('');

function fill(html, name, inner) {
  const A = `<!-- ${name}:start -->`, Z = `<!-- ${name}:end -->`, a = html.indexOf(A), z = html.indexOf(Z);
  if (a < 0 || z < a) throw new Error('index.html has lost its ' + name + ' markers');
  return html.slice(0, a + A.length) + inner + html.slice(z);
}
export const homePage = (html, list) => fill(fill(html, 'projects', cases(list) + '\n        '), 'points', points(list));
export const sitemap = list => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', ...live(list).map(p => '/work/' + p.slug)].map(u => `  <url><loc>${esc(SITE + u)}</loc></url>`).join('\n')}
</urlset>
`;
