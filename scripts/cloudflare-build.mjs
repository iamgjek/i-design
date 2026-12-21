// Build a separate deployment directory, never change Vercel's dist.
import { cp, rm, writeFile, readFile, access } from 'node:fs/promises'
import { basename } from 'node:path'

// A preview always stays noindex. Production requires an explicitly reviewed config and build.
const preview = !process.argv.includes('--production')
const output = preview ? 'dist-cloudflare' : 'dist-cloudflare-production'
if (!preview && !process.env.VITE_CLOUDFLARE_TURNSTILE_SITE_KEY)
  throw new Error('Set VITE_CLOUDFLARE_TURNSTILE_SITE_KEY before preparing production.')
await rm(output, { recursive: true, force: true })
await cp('dist', output, {
  recursive: true,
  filter: (file) => !basename(file).startsWith('.') || basename(file) === '.well-known',
})

const sitemap = await readFile(output + '/sitemap.xml', 'utf8')
const paths = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => {
  const parsed = new URL(url)
  if (parsed.origin !== 'https://www.i-design.app') throw Error('Unexpected canonical domain')
  return parsed.pathname
})
if (!paths.length) throw Error('Empty sitemap')
const rules = new Map([['/index.html', '/ 308']])
for (const path of paths) {
  await access(output + (path === '/' ? '/index' : path) + '.html')
  if (path !== '/') {
    rules.set(path + '.html', path + ' 308')
    rules.set(path + '/', path + ' 308')
  }
}
const { redirects } = JSON.parse(await readFile('vercel.json', 'utf8'))
for (const { source, destination, statusCode, permanent } of redirects) {
  const status = statusCode ?? (permanent ? 308 : 307)
  for (const from of [source, source + '/', source + '.html'])
    rules.set(from, destination + ' ' + status)
}
// _redirects executes in Static Assets, so aliases don't consume Worker invocations.
await writeFile(
  output + '/_redirects',
  [...rules].map(([from, to]) => from + ' ' + to).join('\n') + '\n',
)
await writeFile(
  output + '/_headers',
  (preview ? '/*\n  X-Robots-Tag: noindex, nofollow\n\n' : '/*\n  X-I-Design-Origin: cloudflare-production\n\n/404.html\n  X-Robots-Tag: noindex\n\n') +
    '/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n',
)
console.log(
  'Cloudflare ' +
    (preview ? 'standby (noindex)' : 'production assets') +
    ': ' +
    paths.length +
    ' canonical pages',
)

if (!preview) await writeFile(output+'/cf-qa-47.html', `<!doctype html><html lang="zh-TW"><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>i-design 表單驗收</title>
<h1>正式寄信驗收</h1><form><div class="cf-turnstile" data-sitekey="${process.env.VITE_CLOUDFLARE_TURNSTILE_SITE_KEY}" data-action="consultation" data-callback="ready"></div>
<button disabled>寄出 QA 信</button></form><p id="result">等待驗證</p>
<script>
const btn=document.querySelector('button'), out=document.querySelector('p')
function ready(){btn.disabled=false;out.textContent='驗證完成'}
document.querySelector('form').onsubmit=async e=>{
e.preventDefault();btn.disabled=true;out.textContent='測試中'
try {
const r=await fetch('/cf-qa-47/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({source:'/',nickname:'Ian QA',reply:'service@i-design.app',message:'IDCF-QA-20261221-47 正式站 Cloudflare Turnstile 與 Resend 寄信驗收，測試信件，無需回覆。',turnstileToken:turnstile.getResponse()})})
out.textContent=r.status+' '+(r.headers.get('content-type')?.includes('json')?(await r.json()).stage:'non-json')
} catch {out.textContent='network error'}
}
</script><script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script></html>`)
