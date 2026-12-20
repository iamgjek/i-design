import test from 'node:test'
import assert from 'node:assert/strict'
import { gameReducer, initial } from '../src/features/coffee-game/gameReducer.ts'
import { scenes } from '../src/features/coffee-game/scenes.ts'

test('demonstration never earns stamps, pause cancels ticks', () => {
  let state = gameReducer(initial, { type: 'startDemo' })
  for (let i = 0; i < 10; i++) state = gameReducer(state, { type: 'tick' })
  assert.equal(state.scene, 0)
  assert.deepEqual(state.earned, [])
  const paused = gameReducer(state, { type: 'toggle' })
  assert.equal(gameReducer(paused, { type: 'tick' }), paused)
})
test('wrong answer, replay, manual stamps and reset', () => {
  let state = initial
  for (const scene of [0, 1, 1, 2]) {
    state = gameReducer(state, { type: 'go', scene })
    state = gameReducer(state, { type: 'answer', choice: 1 - scenes[scene].correct })
    assert.equal(state.phase, 'question')
    state = gameReducer(state, { type: 'answer', choice: scenes[scene].correct })
  }
  assert.deepEqual(state.earned, [0, 1, 2])
  assert.equal(gameReducer(state, { type: 'reset' }), initial)
})
