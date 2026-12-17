import { readFile, writeFile } from 'node:fs/promises'
import { render } from '../dist-ssr/entry-server.js'

const file = 'dist/index.html'
const template = await readFile(file, 'utf8')
const slot = '<div id="root"></div>'
if (!template.includes(slot)) throw new Error('Missing SSR mount point')
const markup = render()
const site = new URL(template.match(/<link[^>]*href="(https:[^"]+)"[^>]*rel="canonical"/)[1])
const html = template.replace(slot, () => '<div id="root">' + markup + '</div>')
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${site.href}</loc></url>
</urlset>
`
const robots = `User-agent: *
Allow: /
Disallow: /api/
Sitemap: ${site.href}sitemap.xml
`
await Promise.all([
  writeFile(file, html),
  writeFile('dist/sitemap.xml', sitemap),
  writeFile('dist/robots.txt', robots),
])
