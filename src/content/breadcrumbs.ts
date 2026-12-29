import { sampleReport, websiteAudit } from './hubs'
import { sourceName } from '../../shared/sources.js'

// Public navigation labels may differ from the short labels in contact notifications.
const labels: Record<string, string> = {
  '/about': '關於我',
  [websiteAudit]: '網站自動巡檢',
  [sampleReport.path]: sampleReport.name,
}

export function breadcrumbs(path: string) {
  const parts = path.split('/').filter(Boolean)
  const paths = ['/', ...parts.map((_, i) => '/' + parts.slice(0, i + 1).join('/'))]
  return paths.map((href) => {
    const label = labels[href] ?? sourceName(href)
    if (!label) throw new Error('Missing breadcrumb label for ' + href)
    return { href, label }
  })
}
