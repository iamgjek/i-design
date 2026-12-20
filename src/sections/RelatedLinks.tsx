import styles from './Guide.module.css'

type Link = { href: string; label: string }

export default function RelatedLinks({
  title = '相關連結',
  links,
}: {
  title?: string
  links: Link[]
}) {
  if (!links.length) return null
  return (
    <div className={`${styles.split} ${styles.related}`}>
      <h2>{title}</h2>
      <div>
        {links.map(({ href, label }) => (
          <a key={href} href={href}>
            <span>{label}</span>
            <span aria-hidden="true">{href.startsWith('https://') ? '↗' : '→'}</span>
          </a>
        ))}
      </div>
    </div>
  )
}
