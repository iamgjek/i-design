import type { ReactNode } from 'react'
import styles from './PageHead.module.css'

import { breadcrumbs } from '../content/breadcrumbs'

export function Breadcrumb({ path }: { path: string }) {
  return (
    <div role="navigation" aria-label="麵包屑" className={styles.crumb}>
      {breadcrumbs(path).map(({ href, label }, index) => (
        <span key={href} className={styles.crumbItem}>
          {index > 0 && <span aria-hidden="true">/</span>}
          {href === path ? <span aria-current="page">{label}</span> : <a href={href}>{label}</a>}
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
 * 全站內頁頁首：Breadcrumb＋Eyebrow＋H1＋lead＋CTA，懶豆 ticket 由 aside 傳入。
 * narrow 為窄欄頁首，tool 在共用頁首右側保留小懶豆。
 */
export default function PageHead({
  path,
  eyebrow,
  title,
  titleId,
  lead,
  actions,
  aside,
  variant = 'cover',
  children,
}: {
  path: string
  eyebrow?: ReactNode
  title: ReactNode
  titleId?: string
  lead?: ReactNode
  actions?: ReactNode
  aside?: ReactNode
  variant?: 'cover' | 'narrow' | 'tool'
  children?: ReactNode
}) {
  return (
    <div data-page-head={variant} className={styles[variant]}>
      <div>
        <Breadcrumb path={path} />
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 id={titleId} className={styles.title}>
          {title}
        </h1>
        {lead && <p className={styles.lead}>{lead}</p>}
        {children}
        {actions && <CtaRow>{actions}</CtaRow>}
      </div>
      {variant === 'tool' ? (
        <img
          className={styles.mascot}
          src="/lazy-bean/wave.svg"
          width="1024"
          height="1024"
          alt=""
        />
      ) : (
        aside
      )}
    </div>
  )
}
