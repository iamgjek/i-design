import { useEffect, useState, useRef, type TouchEvent, type RefObject } from 'react'

export function useMotion() {
  const [motion, setMotion] = useState({ ready: false, reduced: true, visible: true })
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    function update() {
      setMotion({ ready: true, reduced: media.matches, visible: !document.hidden })
    }
    update()
    media.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      media.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
  return motion
}

export function useInView(ref: RefObject<Element | null>, threshold: number) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio >= threshold),
      { threshold },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref, threshold])
  return visible
}

export function useSwipe(move: (delta: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null)
  return {
    onTouchStart(e: TouchEvent) {
      const t = e.touches[0]
      start.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null
    },
    onTouchCancel() {
      start.current = null
    },
    onTouchEnd(e: TouchEvent) {
      const from = start.current
      start.current = null
      if (!from) return
      const t = e.changedTouches[0]
      const d = t.clientX - from.x
      if (Math.abs(d) > 55 && Math.abs(d) > Math.abs(t.clientY - from.y) * 1.5) move(d > 0 ? -1 : 1)
    },
  }
}
