import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export function fingerprint(html) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1]
  if (!main) throw Error('Missing main')
  // Preserve copy, link destinations and images. Ignore layout and bundle names.
  // The shared consultation form is outside the page-specific editorial content.
  const content = main.split('<section id="contact">')[0]
  const text = content
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const attrs = Array.from(content.matchAll(/ (?:href|src|alt|aria-label)="[^"]*"/g), (m) => m[0])
  const meta = html.match(
    /<title>[^<]*<\/title>|<meta [^>]*name="description"[^>]*>|<link [^>]*rel="canonical"[^>]*>/g,
  )
  const schema = Array.from(
    html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs),
    (m) => JSON.parse(m[1]),
  )
  return createHash('sha256')
    .update(JSON.stringify([text, attrs, meta, schema]))
    .digest('hex')
}
export function collect(dir, previous, date) {
  const xml = readFileSync(dir + '/sitemap.xml', 'utf8')
  return Object.fromEntries(
    Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => {
      const path = new URL(url).pathname
      const hash = fingerprint(
        readFileSync(dir + (path === '/' ? '/index' : path) + '.html', 'utf8'),
      )
      return [path, previous[path]?.hash === hash ? previous[path] : { hash, date }]
    }),
  )
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = 'scripts/pages.json'
  const previous = JSON.parse(readFileSync(file, 'utf8'))
  const next = collect(
    'dist',
    previous,
    new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Taipei' }),
  )
  if (process.argv.includes('--write')) writeFileSync(file, JSON.stringify(next, null, 2) + '\n')
  else if (JSON.stringify(next) !== JSON.stringify(previous))
    throw Error('Content changed. Run npm run seo:update and include scripts/pages.json.')
}
