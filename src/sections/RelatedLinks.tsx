import { LinkList, Section, SectionHead, type ListLink } from '../components/Section'

export default function RelatedLinks({
  title = '相關連結',
  links,
}: {
  title?: string
  links: ListLink[]
}) {
  if (!links.length) return null
  return (
    <Section>
      <SectionHead size="compact" title={title} />
      <LinkList links={links} />
    </Section>
  )
}
