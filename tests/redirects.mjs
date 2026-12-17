// Exercise the public edge directly. Never follow an unexpected Location.
import assert from 'node:assert/strict'
import test from 'node:test'

const site = 'https://www.i-design.app'
const query = '?utm_source=redirect-check&ref=old'

async function check(url, status, target) {
  const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15000) })
  await response.body?.cancel()
  assert.equal(response.status, status, url)
  const location = response.headers.get('location')
  if (target) {
    assert.ok(location, url)
    assert.equal(new URL(location, url).href, target, url)
  } else assert.equal(location, null, url)
}

for (const [from, to] of [
  ['http://i-design.app/', 'https://i-design.app/'],
  ['http://www.i-design.app/', site + '/'],
  ['https://i-design.app/', site + '/'],
  ['https://i-design.app/about' + query, site + '/about' + query],
  [site + '/index.html', site + '/'],
  [site + '/about/', site + '/about'],
  [site + '/about.html', site + '/about'],
  [site + '/portfolio', site + '/about'],
  [site + '/portfolio' + query, site + '/about' + query],
]) {
  test(from, () => check(from, 308, to))
}
for (const path of ['/', '/about', '/about' + query, '/sitemap.xml']) {
  test('canonical ' + path, () => check(site + path, 200))
}
test('unknown paths stay missing', () => check(site + '/missing/redirect-check', 404))
