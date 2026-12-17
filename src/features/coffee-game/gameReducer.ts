import { scenes } from './scenes.ts'

export const finalScene = scenes.length - 1
export type State = {
  scene: number
  auto: boolean
  phase: 'question' | 'highlight' | 'solved'
  wrong: number | null
  earned: number[]
  manualWin: boolean
}
export type Action =
  | { type: 'go'; scene: number }
  | { type: 'answer'; choice: number }
  | { type: 'tick' | 'reset' | 'toggle' | 'reduce' | 'startDemo' }

export const initial: State = {
  scene: 0,
  auto: false,
  phase: 'question',
  wrong: null,
  earned: [],
  manualWin: false,
}
function go(state: State, index: number, auto = false): State {
  return { ...initial, earned: state.earned, scene: (index + scenes.length) % scenes.length, auto }
}
export function gameReducer(state: State, action: Action): State {
  const { scene, earned, phase } = state
  switch (action.type) {
    case 'reset':
      return initial
    case 'go':
      return go(state, action.scene)
    case 'toggle':
      return { ...state, auto: !state.auto }
    case 'reduce':
      return { ...state, auto: false }
    case 'startDemo':
      return state === initial ? { ...state, auto: true } : state
    case 'answer': {
      if (scene === finalScene || phase === 'solved') return state
      const manual = go(state, scene)
      if (action.choice !== scenes[scene].correct) return { ...manual, wrong: action.choice }
      return {
        ...manual,
        phase: 'solved',
        manualWin: true,
        earned: earned.includes(scene) ? earned : [...earned, scene],
      }
    }
    case 'tick':
      if (!state.auto) return state
      if (scene === finalScene || phase === 'solved') return go(state, scene + 1, true)
      return { ...state, wrong: null, phase: phase === 'question' ? 'highlight' : 'solved' }
  }
}
