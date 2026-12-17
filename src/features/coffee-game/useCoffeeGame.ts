import { useEffect, useReducer, useRef } from 'react'
import { useInView, useMotion, useSwipe } from '../../hooks/useMotion'
import { finalScene, gameReducer, initial } from './gameReducer'

export function useCoffeeGame() {
  const [state, dispatch] = useReducer(gameReducer, initial)
  const board = useRef<HTMLDivElement>(null)
  const inView = useInView(board, 0.45)
  const { ready, visible, reduced } = useMotion()
  useEffect(() => {
    if (ready) dispatch({ type: reduced ? 'reduce' : 'startDemo' })
  }, [ready, reduced])
  useEffect(() => {
    if (!inView || !visible || !state.auto) return
    const delay =
      state.scene === finalScene
        ? 8500
        : { question: 5200, highlight: 1400, solved: 3900 }[state.phase]
    const timer = window.setTimeout(() => dispatch({ type: 'tick' }), delay)
    return () => window.clearTimeout(timer)
  }, [state, inView, visible])
  const go = (scene: number) => dispatch({ type: 'go', scene })
  const swipe = useSwipe((delta) => go(state.scene + delta))
  return { state, dispatch, go, board, swipe }
}
