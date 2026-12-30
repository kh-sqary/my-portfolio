# my-portfolio

kh-sqary.vercel.app. Static site, no build step.

- `/dashboard` edits the projects. Only the kh-sqary account can enter, with a GitHub fine-grained token (this repository only, Contents: read and write).
- `content/projects.json` holds the projects. `render.js` turns it into `work/*.html`, the project section of `index.html` and `sitemap.xml`.
- Do not remove the `projects` and `points` comment markers in `index.html`.
