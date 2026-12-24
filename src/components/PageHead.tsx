import type { ReactNode } from 'react'
import styles from './PageHead.module.css'

export type Crumb = { label: ReactNode; href?: string }

/** 全站 breadcrumb：items 陣列，最後一項不給 href 即為目前頁 */
export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <div className={styles.crumb}>
      {items.map((item, index) => (
        <span key={index} className={styles.crumbItem}>
          {index > 0 && <span aria-hidden="true">/</span>}
          {item.href ? <a href={item.href}>{item.label}</a> : <span>{item.label}</span>}
        </span>
      ))}
    </div>
  )
}

/** 眉標：13px Space Grotesk 700（--text-eyebrow），全站統一 */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <small className={styles.eyebrow}>{children}</small>
}

/** CTA 列：主按鈕＋文字連結，間距全站統一 */
export function CtaRow({ children }: { children: ReactNode }) {
  return <div className={styles.actions}>{children}</div>
}

/**
 * 全站內頁頁首：Breadcrumb＋Eyebrow＋H1（--heading-1）＋lead＋CTA，懶豆 ticket 由 aside 傳入。
 * variant="narrow" 為無 aside 的窄欄頁首（工具 hub 等）；工具頁自查 ToolHead 待 phase40 merge 後整合。
 */
export default function PageHead({
  crumbs,
  eyebrow,
  title,
  titleId,
  lead,
  actions,
  aside,
  variant = 'cover',
  children,
}: {
  crumbs: Crumb[]
  eyebrow?: ReactNode
  title: ReactNode
  titleId?: string
  lead?: ReactNode
  actions?: ReactNode
  aside?: ReactNode
  variant?: 'cover' | 'narrow'
  children?: ReactNode
}) {
  return (
    <div className={variant === 'narrow' ? styles.headNarrow : styles.cover}>
      <div>
        <Breadcrumb items={crumbs} />
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 id={titleId} className={styles.title}>
          {title}
        </h1>
        {lead && <p className={styles.lead}>{lead}</p>}
        {children}
        {actions && <CtaRow>{actions}</CtaRow>}
      </div>
      {aside}
    </div>
  )
}
