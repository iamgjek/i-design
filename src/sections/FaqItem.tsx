import type { ReactNode } from 'react'
import styles from './FaqItem.module.css'
export default function FaqItem({ question, children }: { question: string; children: ReactNode }) {
  return (
    <details className={styles.item}>
      <summary>{question}</summary>
      {children}
    </details>
  )
}
