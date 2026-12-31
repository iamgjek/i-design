import test from 'node:test'
import assert from 'node:assert/strict'
import { attachEvidence, evidence } from '../worker/evidence.js'

const raw = {
  url: 'https://example.org/',
  flags: { email: true },
  missing: [],
  links: [{ path: '/contact', status: '無法確認' }],
  meta: { title: 'test@example.org', canonical: 'https://example.org/?private=1' },
  address: 'private@example.com',
  token: 'never-export',
  elapsed: null,
}
test('snapshot limits remain explicit and no mail or queue data is serialized', () => {
  const d = evidence(raw, 0, 'test')
  assert.equal(d.sections.length, 6)
  for (const s of d.sections) assert.ok(s.checks.some((c) => c.grade === 'D'))
  assert.equal(d.sections[1].checks[0].grade, 'D')
  assert.equal(d.sections[1].checks[0].url, 'https://example.org/contact')
  assert.equal(
    d.sections[3].checks.every((c) => c.grade === 'D'),
    true,
  )
  assert.doesNotMatch(JSON.stringify(d), /@|never-export|private=1/)
  assert.throws(() => evidence({ ...raw, url: 'https://example.org/?secret' }, 0, 'test'))
})
test('only explicitly enabled internal delivery gets JSON, never customer plus BCC', () => {
  const mail = {},
    enabled = { CHECKUP_INTERNAL_JSON: 'true' }
  attachEvidence({}, 'service@i-design.app', mail, raw, 1)
  attachEvidence(enabled, 'customer@example.org', mail, raw, 1)
  assert.deepEqual(mail, {})
  attachEvidence(enabled, 'service@i-design.app', mail, raw, 1)
  const parsed = JSON.parse(Buffer.from(mail.attachments[0].content, 'base64'))
  assert.equal(parsed.schema, 'i-design.checkup/v1')
  assert.equal(parsed.sections[0].title, '訪客聯絡方式')
})
