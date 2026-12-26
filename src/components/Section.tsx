import type { ReactNode } from 'react'
import { Eyebrow } from './PageHead'
import styles from './Section.module.css'

/** 區塊容器：上下 padding 一律 --section-gap 對稱，相鄰區塊抵銷一倍不疊加。narrow 為工具頁 880 欄寬。 */
export function Section({ narrow, children }: { narrow?: boolean; children: ReactNode }) {
  return (
    <div data-section="" className={styles.section + (narrow ? ' ' + styles.narrow : '')}>
      {children}
    </div>
  )
}

/** 區塊標題：eyebrow（可選）＋標題。預設 h2 展示級 --heading-2；相關連結用 size="compact" 保留小字級，level 只決定文件層級。編輯型 --heading-editorial 只留文章／文件內文小節，不經此元件。 */
export function SectionHead({
  eyebrow,
  title,
  level = 2,
  size = 'display',
}: {
  eyebrow?: string
  title: ReactNode
  level?: 2 | 3
  size?: 'display' | 'compact'
}) {
  const Heading = level === 3 ? 'h3' : 'h2'
  return (
    <div className={styles.head}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Heading className={size === 'compact' ? styles.compact : undefined}>{title}</Heading>
    </div>
  )
}

export type ListLink = { href: string; label: string; onClick?: () => void }

/** 連結清單：延伸閱讀／工具互連共用，label 左、箭頭右、分隔線。 */
export function LinkList({ links }: { links: ListLink[] }) {
  if (!links.length) return null
  return (
    <div className={styles.links}>
      {links.map(({ href, label, onClick }) => (
        <a key={href} href={href} onClick={onClick}>
          <span>{label}</span>
          <span aria-hidden="true">{href.startsWith('https://') ? '↗' : '→'}</span>
        </a>
      ))}
    </div>
  )
}
