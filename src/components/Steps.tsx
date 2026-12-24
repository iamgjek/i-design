import type { ReactNode } from 'react'
import styles from './Steps.module.css'

export type StepItem = { title: ReactNode; body: ReactNode }

/**
 * 步驟清單三型：
 * split＝編號 marker（Space Grotesk）＋h3＋p，Guide／案例頁
 * plain＝純文字 li，深底卡片內（Contact）
 * inline＝橫向編號 span＋標題 b（About 合作怎麼開始）
 */
export default function StepsList(
  props:
    | { variant: 'split'; items: StepItem[] }
    | { variant: 'plain'; items: ReactNode[] }
    | { variant: 'inline'; title: ReactNode; items: ReactNode[] },
) {
  if (props.variant === 'inline') {
    return (
      <div className={styles.inline}>
        <b>{props.title}</b>
        {props.items.map((item, index) => (
          <span key={index}>{item}</span>
        ))}
      </div>
    )
  }
  if (props.variant === 'plain') {
    return (
      <ol className={styles.plain}>
        {props.items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ol>
    )
  }
  return (
    <ol className={styles.split}>
      {props.items.map((item, index) => (
        <li key={index}>
          <h3>{item.title}</h3>
          <p>{item.body}</p>
        </li>
      ))}
    </ol>
  )
}
