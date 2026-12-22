// Exercise the public edge directly. Never follow an unexpected Location.
import assert from 'node:assert/strict'
import test from 'node:test'

const site = 'https://www.i-design.app'
const query = '?utm_source=redirect-check&ref=old'

async function check(url, status, target) {
  const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15000) })
  await response.body?.cancel()
  assert.equal(response.status, status, url + ' returned ' + response.status)
  const location = response.headers.get('location')
  if (target) {
    assert.ok(location, url)
    const destination = new URL(location, url).href
    assert.ok([target].flat().includes(destination), url + ' redirected to ' + destination)
    console.log(url, status, destination)
  } else assert.equal(location, null, url)
}

for (const [from, to] of [
  ['http://i-design.app/', ['https://i-design.app/', site + '/']],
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

test('old self-check guide sends visitors to the checklist', () => check(site + '/ai-website-checkup', 301, site + '/tools/website-checklist'))
test('contact reaches the home consultation form', () => check(site + '/contact', 301, site + '/#contact'))
