import { useRef, useState, useEffect, type PointerEvent } from 'react'
import { useMotion, useInView, useSwipe } from '../../hooks/useMotion'
import { poses } from './poses'

export function useLazyBean() {
  const art = useRef<HTMLButtonElement>(null)
  const { ready, visible, reduced } = useMotion()
  const inView = useInView(art, 0)
  const [index, setIndex] = useState(0)
  const [override, setOverride] = useState<boolean | null>(null)
  const playing = override ?? (ready && !reduced)
  useEffect(() => {
    if (!playing || !inView || !visible) return
    const timer = window.setInterval(() => setIndex((p) => (p + 1) % poses.length), 5500)
    return () => window.clearInterval(timer)
  }, [playing, inView, visible])
  const move = (delta: number) => {
    setOverride(false)
    setIndex((p) => (p + delta + poses.length) % poses.length)
  }
  const swipe = useSwipe(move)
  function tilt(e: PointerEvent<HTMLButtonElement>) {
    if (reduced || e.pointerType === 'touch') return
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty(
      '--tilt',
      ((e.clientX - rect.left) / rect.width - 0.5) * 9 + 'deg',
    )
  }
  return { art, index, playing, move, swipe, tilt, toggle: () => setOverride(!playing) }
}
