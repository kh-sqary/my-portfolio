// Shared templates for the whole site, in both languages.
// The dashboard uses this file to write every page when a project is published.
export const SITE = 'https://kh-sqary.vercel.app';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const url = s => { try { const u = new URL(s, SITE); return /^https?:$/.test(u.protocol) ? esc(s) : ''; } catch { return ''; } };
const hex = (s, d) => /^#[0-9a-f]{6}$/i.test(s || '') ? s : d;
const tr = (o, k, lang) => (lang === 'ar' ? o?.[k + '_ar'] || o?.[k] : o?.[k]) || '';
const paras = s => String(s ?? '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => `<p dir="auto">${esc(p).replace(/\n/g, '<br />')}</p>`).join('');
const bare = s => String(s ?? '').replace(/\.\s*$/, '');
const stop = s => esc(bare(s)) + '<i>.</i>';
const live = list => list.filter(p => !p.hidden);
const root = lang => lang === 'ar' ? '/ar' : '';

const T = {
  en: {
    work: 'Work', about: 'About', contact: 'Contact', home: 'home', role: 'Strategic Brand Designer', name: 'Khaled Shaaban',
    desc: 'Khaled Shaaban is a strategic brand designer. He finds the one idea a brand can stand on, then builds the Arabic, Latin or bilingual identity around it.',
    problem: 'The problem', point: 'The point', form: 'The form', sector: 'Sector', place: 'Place', year: 'Year', scope: 'Scope',
    behance: 'See it on Behance', next: 'Next project', open: 'Open the project', by: 'by', selected: 'Selected work', back: 'Back', pause: 'Pause', play: 'Play', forward: 'Next', behind: 'The point behind',
    line: ['Every identity', 'begins from'], first: 'a point', intro: 'I look for the one idea a brand can stand on. Then I build the identity around it, in Arabic, Latin or both.', see: 'See the work',
    me: "I'm Khaled. Strategy finds the point, design draws it",
    read: "I'm a strategic brand designer from Giza, Egypt, and I'm obsessed with the craft of identity. Before I draw anything, I ask what the market is missing, what this brand can honestly own, and what people should feel the moment they see it. The answer becomes one point. Then I design backwards from it, until every letter, colour and layout leads back there.",
    aside: 'Most of my work lives between two scripts. I draw the Arabic and the Latin as one voice, so neither looks like a translation of the other.',
    how: 'From a question to a brand',
    steps: [['Research', 'The market, the competitors and the people. I look for the gap nobody is speaking to.'], ['Strategy', 'Positioning, essence, personality and voice, reduced until one idea is left.'], ['Direction', 'A stylescape and two or three logo routes, each with its own reason to exist.'], ['Identity', 'Logo, colour, type and graphic language, built as one system in both scripts.'], ['Rollout', 'Packaging, signage, social and guidelines, so the brand stays itself in every hand.']],
    honours: [['Ateeq', 'Selected, World Brand Design Society'], ['Ateeq', 'Third place, mntblu'], ['Borj', 'Published, World Brand Design Society']],
    got: 'Got a brand<br />in mind?', tell: 'Tell me what it has to change. I am available for freelance and full time work.', discuss: 'Discuss your brand', other: 'عربي', otherLabel: 'النسخة العربية'
  },
  ar: {
    work: 'الأعمال', about: 'عني', contact: 'تواصل', home: 'الرئيسية', role: 'مصمم علامات استراتيجي', name: 'خالد شعبان',
    desc: 'خالد شعبان، مصمم علامات استراتيجي. يجد الفكرة الواحدة التي تقف عليها العلامة، ثم يبني حولها هوية عربية أو لاتينية أو ثنائية اللغة.',
    problem: 'المشكلة', point: 'النقطة', form: 'الشكل', sector: 'المجال', place: 'المكان', year: 'السنة', scope: 'نطاق العمل',
    behance: 'شاهده على بيهانس', next: 'المشروع التالي', open: 'افتح المشروع', by: 'تصميم', selected: 'أعمال مختارة', back: 'السابق', pause: 'إيقاف', play: 'تشغيل', forward: 'التالي', behind: 'النقطة وراء',
    line: ['كل هوية', 'تبدأ من'], first: 'نقطة', intro: 'أبحث عن الفكرة الواحدة التي تستطيع العلامة أن تقف عليها، ثم أبني الهوية حولها، بالعربي أو باللاتيني أو بهما معًا.', see: 'شاهد الأعمال',
    me: 'أنا خالد. الاستراتيجية تجد النقطة، والتصميم يرسمها',
    read: 'مصمم علامات استراتيجي من الجيزة، مصر، ومهووس بصنعة الهوية. قبل أن أرسم أي شيء، أسأل: ما الذي ينقص السوق؟ وما الذي تملكه هذه العلامة بصدق؟ وبماذا يجب أن يشعر الناس لحظة رؤيتها؟ الإجابة تصبح نقطة واحدة، ومنها أصمم رجوعًا، حتى يعود إليها كل حرف ولون وتكوين.',
    aside: 'أغلب شغلي يعيش بين خطّين. أرسم العربي واللاتيني بصوت واحد، فلا يبدو أحدهما ترجمة للآخر.',
    how: 'من سؤال إلى علامة',
    steps: [['البحث', 'السوق والمنافسون والناس. أبحث عن الفراغ الذي لا يخاطبه أحد.'], ['الاستراتيجية', 'التموضع والجوهر والشخصية والصوت، حتى تبقى فكرة واحدة.'], ['الاتجاه', 'لوحة أسلوب واتجاهان أو ثلاثة للشعار، ولكل منها سبب لوجوده.'], ['الهوية', 'الشعار واللون والخط واللغة البصرية، نظام واحد بالخطّين.'], ['التطبيق', 'التغليف واللافتات والسوشيال ودليل الاستخدام، لتبقى العلامة نفسها في كل يد.']],
    honours: [['عتيق', 'مختار، World Brand Design Society'], ['عتيق', 'المركز الثالث، mntblu'], ['برج', 'منشور، World Brand Design Society']],
    got: 'عندك علامة<br />في بالك؟', tell: 'احكِ لي ما الذي يجب أن تغيّره. متاح للعمل الحر وللدوام الكامل.', discuss: 'لنتحدث عن علامتك', other: 'English', otherLabel: 'English version'
  }
};

/* ---------- pieces ---------- */
export function img(m, { sizes = '100vw', eager = false, lang = 'en', alt } = {}) {
  const set = (m.set || []).map(([w, u]) => `${url(u)} ${+w}w`).join(', ');
  return `<img src="${url(m.src)}"${set ? ` srcset="${set}" sizes="${sizes}"` : ''} width="${+m.w || 1600}" height="${+m.h || 900}" alt="${esc(tr(m, 'alt', lang) || alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" />`;
}

// Accepts a YouTube or Vimeo page link, or an embed link. Films start by themselves, muted, and loop.
export function embedSrc(s) {
  let m = /(?:youtube\.com\/(?:watch\?.*?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(s || '');
  if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&mute=1&loop=1&playlist=${m[1]}&controls=0&playsinline=1&rel=0`;
  m = /vimeo\.com\/(?:video\/)?(\d+)(?:\/([0-9a-f]+)|.*?[?&]h=([0-9a-f]+))?/.exec(s || '');
  if (m) return `https://player.vimeo.com/video/${m[1]}?${m[2] || m[3] ? `h=${m[2] || m[3]}&` : ''}autoplay=1&muted=1&loop=1&autopause=0&background=1&title=0&byline=0&portrait=0&dnt=1`;
  return '';
}

export function moduleHTML(m, title = '', lang = 'en') {
  const O = { lang, alt: title };
  if (m.type === 'image') return `<figure class="s-full" data-scene="full"><div class="clip">${img(m, O)}</div></figure>`;
  if (m.type === 'grid') return m.items.length === 2 ? pair(m.items, O) : `<div class="m-grid c${Math.min(3, m.items.length)}">${m.items.map(i => img(i, { ...O, sizes: '50vw' })).join('')}</div>`;
  if (m.type === 'text') return `<div class="m-text">${tr(m, 'title', lang) ? `<h2 dir="auto">${esc(tr(m, 'title', lang))}</h2>` : ''}<div>${paras(tr(m, 'body', lang))}</div></div>`;
  if (m.type === 'video') return `<figure class="s-film" data-scene="full"><div class="clip"><video src="${url(m.src)}"${m.poster ? ` poster="${url(m.poster)}"` : ''} muted loop playsinline preload="none" aria-label="${esc(tr(m, 'title', lang) || title)}"></video></div></figure>`;
  if (m.type === 'embed') { const s = embedSrc(m.url); return s ? `<figure class="s-film" data-scene="full"><div class="clip"><iframe data-src="${esc(s)}" title="${esc(tr(m, 'title', lang) || title)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div></figure>` : ''; }
  if (m.type === 'palette') return `<div class="s-palette" data-scene="palette">${m.colors.map(c => `<div style="--c:${hex(c.hex, '#888888')};--w:${+c.w || 1}"${lum(hex(c.hex, '#888888')) > 0.42 ? ' class="on-light"' : ''}><b>${esc(tr(c, 'name', lang))}</b><span dir="ltr">${esc(c.hex.toUpperCase())}</span></div>`).join('')}</div>`;
  return '';
}
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); return 0.3 * r + 0.59 * g + 0.11 * b; };
const pair = (l, O) => `<div class="s-pair" data-scene="pair">${l.map(i => `<div class="clip">${img(i, { ...O, sizes: '55vw' })}</div>`).join('')}</div>`;
const zoom = (m, O) => `<figure class="s-zoom" data-scene="zoom"><div class="pin"><div class="clip">${img(m, O)}</div></div></figure>`;
const reel = (l, O) => `<div class="s-reel" data-scene="reel"><div class="pin"><div class="track">${l.map(i => `<div class="clip">${img(i, { ...O, sizes: '70vw' })}</div>`).join('')}</div></div></div>`;
const stack = (l, O) => `<div class="s-stack" data-scene="stack">${l.map((i, n) => `<div class="layer" style="--n:${n}"><div class="clip">${img(i, O)}</div></div>`).join('')}</div>`;

// Images side by side in the editor become a scene. "look" picks one, otherwise the run decides for itself.
export function compose(mods, title, lang) {
  const O = { lang, alt: title }, out = []; let i = 0, run = 0;
  while (i < mods.length) {
    const m = mods[i];
    if (m.type !== 'image') { out.push(moduleHTML(m, title, lang)); i++; continue; }
    let j = i; while (j < mods.length && mods[j].type === 'image' && (mods[j].look || '') === (m.look || '')) j++;
    let l = mods.slice(i, j); i = j;
    const put = (k, g) => out.push(k === 'zoom' ? g.map(x => zoom(x, O)).join('') : k === 'reel' && g.length > 1 ? reel(g, O) : k === 'stack' && g.length > 1 ? stack(g, O) : k === 'pair' && g.length > 1 ? pair(g, O) : g.map(x => moduleHTML(x, title, lang)).join(''));
    if (m.look === 'pair') { while (l.length) put('pair', l.splice(0, 2)); continue; }
    if (m.look) { put(m.look, l); continue; }
    while (l.length) { const k = ['zoom', 'pair', 'stack', 'full', 'reel'][run++ % 5], n = { zoom: 1, pair: 2, stack: 3, full: 1, reel: 5 }[k]; put(k, l.splice(0, n)); }
  }
  return out.join('\n      ');
}

const thread = (p, lang) => (p.problem || p.point || p.form) ? `<dl class="thread">
          ${p.problem ? `<div><dt>${T[lang].problem}</dt><dd dir="auto">${esc(tr(p, 'problem', lang))}</dd></div>` : ''}
          ${p.point ? `<div class="thread-point"><dt>${T[lang].point}</dt><dd dir="auto">${stop(tr(p, 'point', lang))}</dd></div>` : ''}
          ${p.form ? `<div><dt>${T[lang].form}</dt><dd dir="auto">${esc(tr(p, 'form', lang))}</dd></div>` : ''}
        </dl>` : '';
// Both names, the page language first
const names = (p, lang) => { const a = lang === 'ar' ? p.title_ar || p.title : p.title, b = lang === 'ar' ? p.title : p.title_ar; return `<span>${esc(a)}</span>${b && b !== a ? ` <span class="twin" lang="${lang === 'ar' ? 'en' : 'ar'}" dir="auto">${esc(b)}</span>` : ''}`; };
const theme = p => { const t = p.theme || {}; return `--bg:${hex(t.bg, '#070709')};--a1:${hex(t.mid, '#10306f')};--a2:${hex(t.hi, '#2560d8')};--accent:${hex(t.accent, '#2A6EF5')};--ink:${hex(t.ink, '#ffffff')}`; };
const MOTIONS = ['rhomb', 'shade', 'slats', 'star', 'open'];
const motion = p => MOTIONS.includes(p.theme?.motion) ? p.theme.motion : 'open';

/* ---------- page shell ---------- */
function shell({ lang, path, title, desc, image, style = '', cls = '', main, ld = '' }) {
  const t = T[lang], here = SITE + root(lang) + path, H = root(lang) || '/';
  const other = (lang === 'ar' ? '' : '/ar') + path || '/';
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"${style ? ` style="${style}"` : ''}>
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
  <link rel="preload" href="/fonts/${lang === 'ar' ? 'Alexandria-Arabic.woff2' : 'TerminaTest-Heavy.otf'}" as="font" type="font/${lang === 'ar' ? 'woff2' : 'otf'}" crossorigin />
  <link rel="stylesheet" href="/style.css" />
  <link rel="icon" type="image/png" href="/image/Favicon.png" />${ld}
</head>
<body${cls ? ` class="${cls}"` : ''}>
  <header class="nav glass">
    <a href="${H}" class="nav-logo"><img src="/image/logo.png" alt="${t.name}, ${t.home}" class="site-logo" width="1393" height="542" /></a>
    <nav aria-label="Main">
      <a href="${H}#work">${t.work}</a>
      <a href="${H}#about">${t.about}</a>
      <a href="${H}#contact">${t.contact}</a>
    </nav>
    <a class="lang" href="${esc(other)}" hreflang="${lang === 'ar' ? 'en' : 'ar'}" lang="${lang === 'ar' ? 'en' : 'ar'}" aria-label="${t.otherLabel}">${t.other}</a>
  </header>
  <main id="top">
${main}
  </main>
  <footer class="foot glass">
    <div><img src="/image/logo.png" alt="" class="site-logo" width="1393" height="542" /><p>${t.name}<br />${t.role}</p></div>
    <nav aria-label="Social">
      <a href="https://wa.me/201108617189" target="_blank" rel="noopener">WhatsApp</a>
      <a href="https://www.behance.net/khsqary2" target="_blank" rel="noopener">Behance</a>
      <a href="https://www.instagram.com/khsqary2" target="_blank" rel="noopener">Instagram</a>
      <a href="https://facebook.com/khsqary2" target="_blank" rel="noopener">Facebook</a>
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
        <article class="case" style="${theme(p)}" data-motion="${motion(p)}">
          <a class="case-cover" data-scene="full" href="${root(lang)}/work/${esc(p.slug)}" aria-label="${esc(tr(p, 'title', lang))}, ${T[lang].open}">
            <div class="clip">${p.logos ? `<div class="mini" data-logos="${esc(p.logos.slice(0, 12).map(l => l.src).join('|'))}"><img src="${url(p.logos[0].src)}" alt="" /><img src="${url(p.logos[0].src)}" alt="" /></div>` : img(p.cover, { lang, alt: tr(p, 'title', lang) })}</div>
            <div class="plate glass"><h3>${names(p, lang)}</h3><p>${[tr(p, 'sector', lang), tr(p, 'place', lang), p.year].filter(Boolean).map(esc).join(lang === 'ar' ? '، ' : ', ')}</p></div>
          </a>
          ${thread(p, lang)}
        </article>`;

export function homePage(list, lang) {
  const t = T[lang], L = live(list).filter(p => p.home !== false), pts = L.filter(p => p.point).slice(0, 6);
  const ld = `
  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: 'Khaled Shaaban', alternateName: 'خالد شعبان', jobTitle: 'Strategic Brand Designer', url: SITE, sameAs: ['https://www.behance.net/khsqary2', 'https://www.instagram.com/khsqary2', 'https://worldbranddesign.com/portfolio/khsqary2'] })}</script>`;
  const main = `
    <section class="hero" data-aura="hero">
      <h2 class="hero-title">${t.line[0]}<br />${t.line[1]}<br /><span class="points"><span class="on">${t.first}<i>.</i></span>${pts.map(p => `<span data-from="${esc(tr(p, 'title', lang))}" aria-hidden="true">${esc(lang === 'ar' ? bare(tr(p, 'point', lang)) : low(p.point))}<i>.</i></span>`).join('')}</span></h2>
      <div class="hero-foot">
        <div><h1>${t.name}${lang === 'ar' ? '، ' : ', '}${t.role}</h1><p>${t.intro}</p></div>
        <p class="from" data-label="${t.behind}" aria-hidden="true"></p>
        <a href="#work" class="btn glass">${t.see}</a>
      </div>
    </section>

    <section id="work" class="work" data-aura="edge">
      <h2 class="display">${t.selected}<i>.</i></h2>
      <div class="cases">${L.map(p => caseHTML(p, lang)).join('\n')}
      </div>
    </section>

    <section id="about" class="about" data-aura="text">
      <h2 class="display">${t.me}<i>.</i></h2>
      <div class="about-grid"><p class="read">${t.read}</p><p class="aside">${t.aside}</p></div>
    </section>

    <section class="approach" data-aura="steps">
      <h2 class="display">${t.how}<i>.</i></h2>
      <ol class="steps">${t.steps.map(([a, b]) => `
        <li><h3>${a}</h3><p>${b}</p></li>`).join('')}
      </ol>
      <dl class="honours">${t.honours.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
    </section>

    <section id="contact" class="contact" data-aura="end">
      <h2 class="display">${t.got}</h2>
      <p class="open">${t.tell}</p>
      <a href="https://wa.me/201108617189" target="_blank" rel="noopener" class="btn glass big">${t.discuss}</a>
    </section>`;
  return shell({ lang, path: '', title: `${t.name}${lang === 'ar' ? '، ' : ', '}${t.role}`, desc: t.desc, main, ld, cls: 'home' });
}

/* ---------- project ---------- */
function logoRoom(p, lang) {
  const t = T[lang], groups = [...new Set(p.logos.map(l => l.group))];
  return `
    <section class="stage" data-aura="stage" data-play="${t.play}" data-pause="${t.pause}">
      <div class="mark on"><img src="${url(p.logos[0].src)}" alt="${esc(tr(p.logos[0], 'name', lang))}" /></div>
      <div class="mark"><img src="${url(p.logos[0].src)}" alt="" /></div>
      <h1 class="stage-title">${names(p, lang)}</h1>
      <div class="stage-bar glass">
        <div><b class="name">${esc(tr(p.logos[0], 'name', lang))}</b><span class="sector">${esc(tr(p.logos[0], 'sector', lang))}</span></div>
        <div class="stage-ctl"><button type="button" class="prev">${t.back}</button><button type="button" class="toggle">${t.pause}</button><button type="button" class="next-logo">${t.forward}</button></div>
      </div>
    </section>
    <section class="project-thread" data-aura="text">${thread(p, lang)}</section>
    <section class="wall" data-aura="edge">${groups.map(g => { const l = p.logos.filter(x => x.group === g); return `
      <h2>${esc(tr(l[0], 'group', lang))}</h2>
      <div class="tiles">${l.map(x => `<button type="button" class="tile glass" data-logo="${url(x.src)}" data-name="${esc(tr(x, 'name', lang))}" data-sector="${esc(tr(x, 'sector', lang))}"><img src="${url(x.src)}" alt="" loading="lazy" /><span>${esc(tr(x, 'name', lang))}</span></button>`).join('')}</div>`; }).join('')}
    </section>`;
}
export function projectPage(p, list, lang = 'en') {
  const t = T[lang], L = live(list), at = L.findIndex(x => x.slug === p.slug), next = L.length > 1 ? L[(at + 1) % L.length] : null;
  const title = tr(p, 'title', lang), facts = [[t.sector, tr(p, 'sector', lang)], [t.place, tr(p, 'place', lang)], [t.year, p.year], [t.scope, tr(p, 'scope', lang)]].filter(x => x[1]);
  const top = p.logos ? logoRoom(p, lang) : `
    <section class="project-top" data-aura="title">
      ${p.logo ? `<div class="draw" data-svg="${url(p.logo)}"><img src="${url(p.logo)}" alt="${esc(title)}" /></div>` : ''}
      <h1${p.logo ? ' class="under"' : ' class="huge"'}>${names(p, lang)}</h1>
      <dl class="facts glass">${facts.map(([a, b]) => `<div><dt>${a}</dt><dd dir="auto">${esc(b)}</dd></div>`).join('')}</dl>
    </section>
    ${zoom({ ...p.cover }, { lang, alt: title })}
    <section class="project-thread" data-aura="text">${thread(p, lang)}</section>`;
  const main = `${top}
    <div class="modules" data-aura="rest">
      ${compose(p.modules || [], title, lang)}
    </div>
    ${p.credit || p.link ? `<div class="credit" data-aura="text">${paras(tr(p, 'credit', lang))}${p.link && url(p.link) ? `<a class="btn glass" href="${url(p.link)}" target="_blank" rel="noopener">${t.behance}</a>` : ''}</div>` : ''}
    ${next && next.slug !== p.slug ? `<a class="next" data-aura="end" href="${root(lang)}/work/${esc(next.slug)}"><span>${t.next}</span><b class="display">${names(next, lang)}</b></a>` : ''}`;
  const og = (p.cover?.set || []).find(([w]) => w >= 1000)?.[1] || p.cover?.src;
  return shell({ lang, path: '/work/' + p.slug, title: `${title}${lang === 'ar' ? '، ' : ', '}${tr(p, 'sector', lang)} ${lang === 'ar' ? 'من تصميم خالد شعبان' : 'by Khaled Shaaban'}`, desc: tr(p, 'summary', lang) || tr(p, 'problem', lang) || title, image: og, style: theme(p), cls: `project m-${motion(p)}`, main });
}

/* ---------- everything a publish writes ---------- */
export const pages = list => [
  ['index.html', homePage(list, 'en')], ['ar/index.html', homePage(list, 'ar')],
  ...list.flatMap(p => [[`work/${p.slug}.html`, projectPage(p, list, 'en')], [`ar/work/${p.slug}.html`, projectPage(p, list, 'ar')]]),
  ['sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', '/ar', ...live(list).flatMap(p => ['/work/' + p.slug, '/ar/work/' + p.slug])].map(u => `  <url><loc>${esc(SITE + u)}</loc></url>`).join('\n')}
</urlset>
`]];
