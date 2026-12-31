# my-portfolio

kh-sqary.vercel.app. Static site, no build step.

- `/dashboard` edits the projects. Only the kh-sqary account can enter, with a GitHub fine-grained token (this repository only, Contents: read and write).
- `content/site.json` holds the site's own texts, links, colours and section order; the dashboard's Edit site screen (`editor.js`) changes it.
- A project with a `strategy` also gets `work/<slug>-strategy.html` in both languages.
- `content/projects.json` holds the projects in English and Arabic. `render.js` writes every page from it: `index.html`, `ar/`, `work/` and `sitemap.xml`. Edit the templates there, not in the HTML files.
