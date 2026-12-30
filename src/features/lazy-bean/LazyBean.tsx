import styles from './LazyBean.module.css'
import { BeanIllustration } from './BeanIllustration'
import { useLazyBean } from './useLazyBean'
import { poses } from './poses'
export function LazyBean() {
  const { art, index, playing, move, swipe, tilt, toggle } = useLazyBean()
  const pose = poses[index]
  const label = playing ? '暫停' : '播放'
  return (
    <div className={styles.actor}>
      <button
        ref={art}
        className={index ? styles.art + ' ' + styles.alternate : styles.art}
        aria-label={'懶豆' + pose.pose + '。' + pose.message + ' 點一下換動作'}
        onClick={() => move(1)}
        onPointerMove={tilt}
        onPointerLeave={(e) => e.currentTarget.style.removeProperty('--tilt')}
        {...swipe}
      >
        <BeanIllustration />
        <img id="pose" src={pose.image} width="1024" height="1024" alt="" hidden={!index} />
        <span className={styles.beanName}>懶豆 Lazy Bean　✳︎　戳我</span>
        <span key={index} id="beanSays">
          {pose.message}
        </span>
      </button>
      <div className={styles.pager} data-testid="pager" role="group" aria-label="懶豆動作">
        <button id="backPose" onClick={() => move(-1)} aria-label="上一個動作" title="上一個動作">
          <svg viewBox={'0 0 24 24'} aria-hidden={'true'}>
            <path d={'M15 5l-7 7 7 7'}></path>
          </svg>
        </button>
        <span
          id="poseNo"
          role="img"
          aria-label={'第 ' + (index + 1) + ' 個動作，共 ' + poses.length + ' 個'}
        >
          {poses.map((item, i) => (
            <i
              key={item.pose}
              aria-current={i === index}
              className={i === index ? styles.current : undefined}
            />
          ))}
        </span>
        <button id="forwardPose" onClick={() => move(1)} aria-label="下一個動作" title="下一個動作">
          <svg viewBox={'0 0 24 24'} aria-hidden={'true'}>
            <path d={'M9 5l7 7-7 7'}></path>
          </svg>
        </button>
        <button id="cycle" onClick={toggle} aria-label={label} title={label}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {playing ? (
              <path d="M8 5v14M16 5v14" />
            ) : (
              <path fill="currentColor" d="M7 4l12 8-12 8Z" />
            )}
          </svg>
        </button>
      </div>
    </div>
  )
}
