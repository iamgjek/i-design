import { useState } from 'react'
import styles from './MotionToggle.module.css'

export default function MotionToggle({ name }: { name: string }) {
  const [paused, setPaused] = useState(false)
  const label = (paused ? '繼續播放' : '暫停') + name
  return (
    <button
      type="button"
      className={styles.toggle}
      aria-label={label}
      title={label}
      data-paused={paused}
      onClick={() => setPaused(!paused)}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d={paused ? 'M6 3v18l15-9z' : 'M5 4h5v16H5zM14 4h5v16h-5z'} />
      </svg>
    </button>
  )
}
