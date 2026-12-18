import { companyPages } from '../content/company'
import { caseStudies, insights, articles } from '../content/stories'
import { sourceName } from '../../shared/sources.js'
import { guides } from '../content/pages'

type EventName =
  | (typeof companyPages)[number]['event']
  | 'view_case'
  | 'view_insights'
  | 'view_article'
  | 'view_privacy'
  | 'assessment_start'
  | 'estimate_complete'
  | 'estimate_view'
  | 'view_service'
  | 'view_pricing'
  | 'click_consultation'
  | 'consultation_start'
  | 'generate_lead'
  | 'form_error'
  | 'click_email'
  | 'game_start'
  | 'game_complete'
type Reason = 'invalid' | 'rate_limited' | 'delivery'
declare global {
  interface Window {
    gtag?: (command: 'event', name: EventName, fields: Record<string, string>) => void
  }
}

// Only allow known page slugs and error categories, never form data or raw URLs.
export function track(name: EventName, reason?: Reason, placement?: 'floating' | 'estimate') {
  const normalized = location.pathname.replace(/(?:\.html|\/)$/, '') || '/'
  const page = sourceName(normalized) ? normalized : '/'
  try {
    window.gtag?.('event', name, {
      service_path: page,
      ...(placement ? { placement } : {}),
      ...(reason ? { reason } : {}),
    })
  } catch {
    // A blocked analytics library must not interrupt the contact or game flow.
  }
}

export function startAnalytics(path: string) {
  if (!window.gtag) return
  const info = companyPages.find((p) => p.path === path)
  if (path === '/privacy') track('view_privacy')
  else if (info) track(info.event)
  else if (caseStudies.some((s) => s.path === path)) track('view_case')
  else if (path === insights.path) track('view_insights')
  else if (articles.some((s) => s.path === path)) track('view_article')
  else if (path === '/pricing') track('view_pricing')
  else if (guides.some((g) => g.path === path)) track('view_service')
  else if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            track(entry.target.id === 'price' ? 'view_pricing' : 'view_service')
            observer.unobserve(entry.target)
          }
      },
      { rootMargin: '0px 0px -20% 0px' },
    )
    document.querySelectorAll('#price,#services').forEach((node) => observer.observe(node))
  }
  document.addEventListener(
    'click',
    (e) => {
      const link = e.target instanceof Element ? e.target.closest('a') : null
      const href = link?.getAttribute('href')
      if (href === '#contact')
        track(
          'click_consultation',
          undefined,
          link?.dataset.placement === 'floating'
            ? 'floating'
            : link?.dataset.placement === 'estimate'
              ? 'estimate'
              : undefined,
        )
      if (href?.startsWith('mailto:')) track('click_email')
    },
    true,
  )
}
