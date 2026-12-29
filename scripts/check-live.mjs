import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const hash = (value) => createHash('sha256').update(value).digest('hex')
async function verify(op, attempt = 0) {
  const key = process.env.PRODUCTION_CHECK_TOKEN
  assert.ok(key, 'Missing production check token')
  const r = await fetch('https://idesign-production-checks.iamgjek.workers.dev/' + op, {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(35000),
    headers: { Authorization: 'Bearer ' + key },
  })
  const result = await r.json().catch(() => ({}))
  if (op === 'redirects' && r.status === 202 && result.pending && attempt < 16) {
    await new Promise((resolve) => setTimeout(resolve, 12000))
    return verify(op, attempt + 1)
  }
  assert.ok(
    r.ok && result.ok === true,
    op + ' HTTP ' + r.status + ' ' + (result.code || '') + ' ' + (result.status || ''),
  )
  return result
}
export async function discovery() {
  const result = await verify('discovery')
  assert.equal(
    result.digest,
    hash(readFileSync('dist/sitemap.xml', 'utf8').trim()),
    `Published sitemap differs from build (received ${result.count} URLs, digest ${result.digest})`,
  )
  return result.count
}
async function full() {
  const paths = Object.keys(JSON.parse(readFileSync('scripts/pages.json', 'utf8'))).sort()
  assert.equal(await discovery(), paths.length)
  const nonces = new Set()
  let next = 0
  async function batch() {
    while (next < paths.length) {
      const i = next++
      const result = await verify('page-' + i)
      assert.equal(result.pathHash, hash(paths[i]))
      assert.ok(
        result.nonceHash && !nonces.has(result.nonceHash),
        'Page CSP nonce missing or repeated',
      )
      nonces.add(result.nonceHash)
    }
  }
  await Promise.all([batch(), batch(), batch(), batch()])
  await verify('routes')
  console.log(
    'Verified',
    nonces.size,
    'production pages, CSP, hidden pilot, redirects, 404 and API safeguards',
  )
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes('--redirects')) {
    await verify('redirects')
    console.log('Production redirects passed')
  } else await full()
}
