import { dirname } from 'node:path'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { render, paths, site, articleDates, llmsArticles } from '../dist-ssr/entry-server.js'

const template = await readFile('dist/index.html', 'utf8')
// Discover the route chunk and its CSS before the client starts hydration.
const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'))
function routeAssets(path) {
  const seen = new Set()
  const styles = new Set()
  function visit(key) {
    if (seen.has(key)) return
    seen.add(key)
    const chunk = manifest[key]
    for (const dependency of chunk.imports ?? []) visit(dependency)
    for (const css of chunk.css ?? []) styles.add(css)
  }
  visit(path === '/' ? 'src/app/Home.tsx' : 'src/app/Inner.tsx')
  const links = [
    ...[...seen].map((k) => ['modulepreload', manifest[k].file]),
    ...[...styles].map((file) => ['stylesheet', file]),
  ]
  return links
    .filter(([, file]) => !template.includes('"/' + file + '"'))
    .map(([rel, file]) => '<link rel="' + rel + '" crossorigin href="/' + file + '">')
    .join('\n')
}
const slot = '<div id="root"></div>'
if (!template.includes(slot) || !template.includes('<!--page-head-->'))
  throw new Error('Missing prerender slot')
for (const path of [...paths, '/404']) {
  const { head, markup } = render(path)
  const html = template
    .replace('<!--page-head-->', () => head)
    .replace('</head>', () => routeAssets(path) + '</head>')
    .replace(slot, () => '<div id="root">' + markup + '</div>')
  const file = path === '/' ? 'dist/index.html' : 'dist' + path + '.html'
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
}
const pages = JSON.parse(await readFile('scripts/pages.json', 'utf8'))
const urls = paths.map((path) => {
  const date = articleDates[path]?.modified ?? pages[path]?.date
  const lastmod = date ? '<lastmod>' + date + '</lastmod>' : ''
  return '  <url><loc>' + new URL(path, site).href + '</loc>' + lastmod + '</url>'
})
await writeFile(
  'dist/sitemap.xml',
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n'),
)
await writeFile(
  'dist/robots.txt',
  [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    'Sitemap: ' + site + 'sitemap.xml',
    '',
  ].join('\n'),
)

// llms.txt：手寫模板在 public/llms.txt，症狀文章清單依文章資料自動注入，避免漏列
const llmsMarker = '<!-- 自動產生：全部 /insights/ 文章（scripts/prerender.mjs 依文章資料注入，勿手寫） -->'
const llmsTemplate = await readFile('dist/llms.txt', 'utf8')
if (!llmsTemplate.includes(llmsMarker)) throw new Error('Missing llms.txt articles marker')
const articleLines = llmsArticles.map(({ path, title, description }) => {
  const symptom = description.split('。')[0]
  return '- [' + title + '](' + new URL(path, site).href + ')：' + symptom
})
await writeFile('dist/llms.txt', llmsTemplate.replace(llmsMarker, () => articleLines.join('\n')))
