// Exercise the public edge directly. Never follow an unexpected Location.
import assert from 'node:assert/strict'
import test from 'node:test'

import { redirects } from '../scripts/redirect-cases.mjs'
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

for (const [from, status, target] of redirects) test(from, () => check(from, status, target))
