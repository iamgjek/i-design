import { LinkList, SectionHead, type ListLink } from '../components/Section'
import styles from './Guide.module.css'

export default function RelatedLinks({
  title = '相關連結',
  links,
}: {
  title?: string
  links: ListLink[]
}) {
  if (!links.length) return null
  return (
    <div className={`${styles.split} ${styles.related}`}>
      <SectionHead title={title} />
      <LinkList links={links} />
    </div>
  )
}
