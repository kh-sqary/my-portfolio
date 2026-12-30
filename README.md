# my-portfolio

kh-sqary.vercel.app. Static site, no build step.

- `/dashboard` edits the projects. Only the kh-sqary account can enter, with a GitHub fine-grained token (this repository only, Contents: read and write).
- `content/projects.json` holds the projects in English and Arabic. `render.js` writes every page from it: `index.html`, `ar/`, `work/` and `sitemap.xml`. Edit the templates there, not in the HTML files.
