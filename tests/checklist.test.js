import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildReport,
  checkItems,
  emptyState,
  formSummary,
  reportText,
  sampleState,
} from '../src/content/checklist.ts'

test('partial reports exclude unanswered items and their notes from both exports', () => {
  const state = emptyState()
  state['form-mail'].status = 'ok'
  state['google-index'].note = '尚未確認的備註'
  const report = buildReport(state, ['form-mail'])
  assert.equal(report.missing, 7)
  assert.equal(report.unknown.length, 0)
  assert.deepEqual(report.priority, [])
  assert.deepEqual(report.later, [])
  for (const text of [formSummary(state, report), reportText(state, '2026-12-26', report)]) {
    assert.match(text, /未填 7 項/)
    assert.doesNotMatch(text, /尚未確認的備註/)
  }
  const updated = buildReport(state, ['form-mail', 'google-index'])
  assert.equal(updated.unknown.length, 1)
  assert.match(formSummary(state, updated), /尚未確認的備註/)
})

test('sample prioritizes confirmed issues before untested checks', () => {
  const report = buildReport(sampleState, Object.keys(sampleState))
  assert.deepEqual([report.bad.length, report.unknown.length, report.ok.length], [2, 3, 3])
  assert.deepEqual(
    report.priority.map((item) => item.id),
    ['form-mail', 'google-index', 'domain-host'],
  )
})

test('deferred checklist items are short list labels', () => {
  for (const item of checkItems) {
    if (item.dont) assert.doesNotMatch(item.dont.text, /。$/)
  }
})
