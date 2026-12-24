import type { ReactNode } from 'react'
import styles from './FaqItem.module.css'
export default function FaqItem({ question, children }: { question: string; children: ReactNode }) {
  return (
    <details className={styles.item}>
      <summary>
        <h3>{question}</h3>
      </summary>
      <div className={styles.answer}>{children}</div>
    </details>
  )
}
