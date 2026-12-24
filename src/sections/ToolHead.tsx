import type { ReactNode } from 'react'
import { toolPages } from '../content/hubs'
import { LinkList, Section, SectionHead } from '../components/Section'
import css from './ToolHead.module.css'

/* 免費工具五頁共用頁首：breadcrumb → eyebrow → H1 → lead，懶豆小圖右側對齊標題區塊 */
export function ToolHead({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string
  title: string
  subtitle: string
  children?: ReactNode
}) {
  return (
    <div className={css.pageHead}>
      <div className={css.pageHeadText}>
        {children}
        <span className={css.eyebrow}>{eyebrow}</span>
        <h1 className={css.pageTitle}>{title}</h1>
        <p className={css.pageSubtitle}>{subtitle}</p>
      </div>
      <img className={css.pageMascot} src="/lazy-bean/wave.svg" alt="" />
    </div>
  )
}

/* 工具互連放頁尾，不跟主 CTA 競爭 */
export function OtherTools({ current }: { current: string }) {
  const others = toolPages.filter((item) => item.path !== current)
  return (
    <Section narrow>
      <SectionHead title="其他免費工具" variant="editorial" />
      <LinkList links={others.map((item) => ({ href: item.path, label: item.name }))} />
    </Section>
  )
}
