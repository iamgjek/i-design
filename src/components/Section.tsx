import type { ReactNode } from 'react'
import { Eyebrow } from './PageHead'
import styles from './Section.module.css'

/** 區塊容器：上距一律 --section-gap，CTA 列與區塊標題間距全站統一，前一區塊不留底距疊加。narrow 為工具頁 880 欄寬。 */
export function Section({
  narrow,
  children,
}: {
  narrow?: boolean
  children: ReactNode
}) {
  return <div className={styles.section + (narrow ? ' ' + styles.narrow : '')}>{children}</div>
}

/** 區塊標題：eyebrow（可選）＋標題。預設 h2 展示級 --heading-2；工具頁區塊標題用 level={3}（h3 級 --heading-3，使用者定版）。編輯型 --heading-editorial 只留文章／文件內文小節，不經此元件。 */
export function SectionHead({
  eyebrow,
  title,
  level = 2,
}: {
  eyebrow?: string
  title: ReactNode
  level?: 2 | 3
}) {
  const Heading = level === 3 ? 'h3' : 'h2'
  return (
    <div className={styles.head}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Heading>{title}</Heading>
    </div>
  )
}

export type ListLink = { href: string; label: string }

/** 連結清單：延伸閱讀／工具互連共用，label 左、箭頭右、分隔線。 */
export function LinkList({ links }: { links: ListLink[] }) {
  if (!links.length) return null
  return (
    <div className={styles.links}>
      {links.map(({ href, label }) => (
        <a key={href} href={href}>
          <span>{label}</span>
          <span aria-hidden="true">{href.startsWith('https://') ? '↗' : '→'}</span>
        </a>
      ))}
    </div>
  )
}
