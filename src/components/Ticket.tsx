import type { ReactNode } from 'react'
import { Eyebrow } from './PageHead'
import styles from './Ticket.module.css'

/** 懶豆 ticket 卡：Eyebrow＋懶豆圖（260×230）＋底部內容（strong 標語或自訂 children） */
export default function TicketCard({
  eyebrow,
  src,
  alt = '',
  as: Tag = 'div',
  ariaLabel,
  children,
}: {
  eyebrow: ReactNode
  src: string
  alt?: string
  as?: 'div' | 'aside'
  ariaLabel?: string
  children: ReactNode
}) {
  return (
    <Tag data-ticket="" className={styles.ticket} aria-label={ariaLabel}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <img src={src} alt={alt} width="260" height="230" />
      {children}
    </Tag>
  )
}
