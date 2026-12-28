import { useEffect, useRef } from 'react'

type Turnstile = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string
  reset: (widget: string) => void
  remove: (widget: string) => void
}
type TurnstileWindow = Window & { turnstile?: Turnstile }

const sitekey = import.meta.env.VITE_CLOUDFLARE_TURNSTILE_SITE_KEY as string | undefined
let loading: Promise<Turnstile> | undefined

function loadTurnstile() {
  const browser = window as TurnstileWindow
  if (browser.turnstile) return Promise.resolve(browser.turnstile)
  if (!loading) {
    loading = new Promise<Turnstile>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
      const fail = () => {
        script.remove()
        reject(new Error('Turnstile script unavailable'))
      }
      script.onload = () => (browser.turnstile ? resolve(browser.turnstile) : fail())
      script.onerror = fail
      document.head.appendChild(script)
    }).catch((error) => {
      loading = undefined
      throw error
    })
  }
  return loading
}

// Optional at build time: Vercel and local development keep their existing UI.
// On Cloudflare the Worker requires the server secret and a valid token.
export function useTurnstile(action = 'consultation') {
  const container = useRef<HTMLDivElement>(null)
  const token = useRef('')
  const widget = useRef<string | undefined>(undefined)

  useEffect(() => {
    if (!sitekey || !container.current) return
    const node = container.current
    let active = true
    let observer: IntersectionObserver | undefined
    const start = () => {
      observer?.disconnect()
      loadTurnstile()
        .then((api) => {
          if (!active) return
          widget.current = api.render(node, {
            sitekey,
            action,
            appearance: 'interaction-only',
            size: 'flexible',
            'response-field': false,
            callback: (value: string) => {
              token.current = value
            },
            'expired-callback': () => {
              token.current = ''
              if (widget.current) api.reset(widget.current)
            },
            'error-callback': () => {
              token.current = ''
            },
          })
        })
        .catch(() => {
          token.current = ''
        })
    }
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) start()
        },
        { rootMargin: '300px' },
      )
      observer.observe(node)
    } else start()
    return () => {
      active = false
      observer?.disconnect()
      if (widget.current) (window as TurnstileWindow).turnstile?.remove(widget.current)
      widget.current = undefined
      token.current = ''
    }
  }, [action])

  function reset() {
    token.current = ''
    if (widget.current) (window as TurnstileWindow).turnstile?.reset(widget.current)
  }
  return { enabled: Boolean(sitekey), container, token, reset }
}
