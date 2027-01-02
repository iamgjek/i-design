import { companyPages } from '../content/company'
import { caseStudies, insights, articles } from '../content/stories'
import { sourceName } from '../../shared/sources.js'
import { hubs, checklist } from '../content/hubs'
import { guides } from '../content/pages'
import { startGuide } from '../content/start'

type EventName =
  | (typeof companyPages)[number]['event']
  | 'checkup_consult_click'
  | 'checkup_consult_submit'
  | 'website_check_view'
  | 'checkup_prelaunch_view'
  | 'checkup_live_view'
  | 'checkup_live_visible'
  | 'checkup_live_click'
  | 'checkup_signup_start'
  | 'checkup_apply_start'
  | 'checkup_visible'
  | 'checkup_click'
  | 'checkup_signup'
  | 'checkup_verification_sent'
  | 'checkup_queued'
  | 'checkup_error'
  | 'website_check_start'
  | 'website_check_complete'
  | 'website_check_finish'
  | 'website_check_sample_view'
  | 'website_check_sample_visible'
  | 'website_check_report_view'
  | 'automation_calculate'
  | 'tool_to_service'
  | 'select_service_category'
  | 'ai_referral'
  | 'view_case'
  | 'view_insights'
  | 'view_article'
  | 'view_terms'
  | 'view_privacy'
  | 'assessment_start'
  | 'estimate_complete'
  | 'estimate_view'
  | 'view_start'
  | 'view_service'
  | 'view_pricing'
  | 'click_consultation'
  | 'consultation_start'
  | 'generate_lead'
  | 'form_error'
  | 'click_email'
  | 'line_click'
  | 'game_service_click'
  | 'hero_rescue_click'
  | 'hero_checklist_click'
  | 'website_check_share'
  | 'website_check_status'
  | 'website_check_copy'
  | 'website_check_download'
  | 'game_start'
  | 'game_complete'
type Reason =
  | 'full'
  | 'expired'
  | 'unreachable'
  | 'verification'
  | 'network'
  | 'invalid'
  | 'rate_limited'
  | 'delivery'
declare global {
  interface Window {
    startCleanConfirmationAnalytics?: () => void
    clarity?: (command: 'event' | 'set', name: string, value?: string) => void
    gtag?: (command: 'event', name: EventName, fields: Record<string, string | number>) => void
  }
}

const platforms = new Map([
  ['chatgpt.com', 'chatgpt'],
  ['chat.openai.com', 'chatgpt'],
  ['perplexity.ai', 'perplexity'],
  ['copilot.microsoft.com', 'copilot'],
  ['gemini.google.com', 'gemini'],
  ['claude.ai', 'claude'],
  ['grok.com', 'grok'],
])
let aiSource = ''
let entry = ''

// Keep only a recognized label during same-tab navigation. A new external
// referral or unrecognized campaign must not inherit the previous attribution.
function referral() {
  const key = 'idesign.ai'
  const campaign = new URLSearchParams(location.search).get('utm_source')?.toLowerCase()
  const ref = document.referrer ? new URL(document.referrer) : null
  const host = (campaign || ref?.hostname || '').replace(/^www\./, '')
  const label = platforms.get(host) || [...platforms.values()].find((v) => v === host) || ''
  try {
    if (!campaign && ref?.origin === location.origin) {
      const saved = sessionStorage.getItem(key)
      return [...platforms.values()].find((v) => v === saved) || ''
    }
    if (label) sessionStorage.setItem(key, label)
    else sessionStorage.removeItem(key)
  } catch {
    /* Storage may be disabled. */
  }
  return label
}

function clarity(command: 'set' | 'event', name: string, value?: string) {
  try {
    if (command === 'set') window.clarity?.('set', name, value)
    else window.clarity?.('event', name)
  } catch {
    /* Independent of GA4 and form delivery. */
  }
}

// The same URL can host either form. The shared error event is overridden
// by auditError for the live form, including confirmation and retry visits.
const prelaunchEvents = new Set<EventName>([
  'checkup_visible',
  'checkup_click',
  'checkup_prelaunch_view',
  'checkup_signup_start',
  'checkup_signup',
  'checkup_error',
])

export function auditError(reason: Reason) {
  track('checkup_error', reason, undefined, undefined, undefined, { checkup_phase: 'live' })
}

// Only allow known page slugs and error categories, never form data or raw URLs.
export function track(
  name: EventName,
  reason?: Reason,
  placement?: 'floating' | 'estimate' | 'footer' | 'contact' | 'service' | 'checklist',
  category?: 'website' | 'automation',
  unchecked?: number,
  detail?: Record<string, string | number>,
) {
  const normalized = location.pathname.replace(/(?:\.html|\/)$/, '') || '/'
  const page = sourceName(normalized) ? normalized : '/'
  if (name === 'click_consultation') entry = placement || 'inline'
  const origin = ['consultation_start', 'generate_lead', 'form_error'].includes(name) ? entry : ''
  clarity('event', name)
  if (name === 'click_consultation') clarity('set', 'consultation_entry', entry)
  if (reason) clarity('set', 'form_error_reason', reason)
  try {
    window.gtag?.('event', name, {
      service_path: page,
      ...(name.startsWith('checkup_') && {
        checkup_phase: prelaunchEvents.has(name) ? 'prelaunch' : 'live',
      }),
      ...(unchecked !== undefined ? { unchecked_count: unchecked } : {}),
      ...(category ? { service_category: category } : {}),
      ...(aiSource ? { ai_source: aiSource } : {}),
      ...(origin ? { consultation_entry: origin } : {}),
      ...(placement ? { placement } : {}),
      ...detail,
      ...(reason ? { reason } : {}),
    })
  } catch {
    // A blocked analytics library must not interrupt the contact or game flow.
  }
  if (name === 'generate_lead') {
    if (new URLSearchParams(location.search).get('from') === 'checkup')
      track('checkup_consult_submit')
    entry = ''
  }
}

export function startAnalytics(path: string) {
  if (!window.gtag && !window.clarity) return
  if (
    path === '/' &&
    new URLSearchParams(location.search).get('from') === 'checkup' &&
    location.hash === '#contact'
  )
    track('checkup_consult_click')
  aiSource = referral()
  if (path === checklist) track('website_check_view')
  if (aiSource) {
    clarity('set', 'ai_source', aiSource)
    if (
      !document.referrer ||
      new URL(document.referrer).origin !== location.origin ||
      new URLSearchParams(location.search).has('utm_source')
    )
      track('ai_referral')
  }
  const info = companyPages.find((p) => p.path === path)
  if (path === '/privacy') track('view_privacy')
  else if (path === '/terms') track('view_terms')
  else if (info) track(info.event)
  else if (caseStudies.some((s) => s.path === path)) track('view_case')
  else if (path === insights.path) track('view_insights')
  else if (articles.some((s) => s.path === path)) track('view_article')
  else if (path === startGuide.path) track('view_start')
  else if (path === '/pricing') track('view_pricing')
  else if (path === '/tools/website-checklist/sample') {
    track('view_service')
    track('website_check_sample_view')
  } else if (hubs.some((h) => h.path === path) || guides.some((g) => g.path === path))
    track('view_service')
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
      if (href?.startsWith('https://line.me/'))
        track(
          'line_click',
          undefined,
          link?.dataset.placement === 'floating'
            ? 'floating'
            : link?.closest('footer')
              ? 'footer'
              : link?.closest('#contact')
                ? 'contact'
                : path === '/tools/website-checklist'
                  ? 'checklist'
                  : 'service',
        )
      if (link?.closest('.hero') && href === '/tools/website-checklist')
        track('hero_checklist_click')
      if (link?.closest('.hero') && href === '#contact') track('hero_rescue_click')
      if (link?.closest('#work') && (href === '/ai-website-rescue' || href === '/ai-automation'))
        track(
          'game_service_click',
          undefined,
          undefined,
          href === '/ai-automation' ? 'automation' : 'website',
        )
      if (href === '#contact')
        track(
          'click_consultation',
          undefined,
          link?.dataset.placement === 'floating'
            ? 'floating'
            : link?.dataset.placement === 'estimate'
              ? 'estimate'
              : link?.dataset.placement === 'checklist'
                ? 'checklist'
                : undefined,
        )
      if (href?.startsWith('mailto:')) track('click_email')
    },
    true,
  )
}
