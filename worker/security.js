// Promote only after checking production violations with the same policy.
export const cspHeader = 'Content-Security-Policy'

export function policy(nonce) {
  return [
    "default-src 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    `script-src 'self' 'nonce-${nonce}' https://www.googletagmanager.com https://www.clarity.ms https://scripts.clarity.ms https://challenges.cloudflare.com`,
    "script-src-attr 'none'",
    "style-src 'self' https://fonts.googleapis.com",
    "style-src-attr 'unsafe-inline'",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https://www.google.com https://www.google.com.tw https://stats.g.doubleclick.net https://*.google-analytics.com https://*.googletagmanager.com https://*.clarity.ms https://c.bing.com",
    "connect-src 'self' https://analytics.google.com https://stats.g.doubleclick.net https://www.google.com https://www.google.com.tw https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.clarity.ms https://c.bing.com https://challenges.cloudflare.com",
    "frame-src 'self' https://challenges.cloudflare.com https://www.googletagmanager.com",
    "worker-src 'self'",
    'report-uri /api/csp-report',
  ].join('; ')
}

export function secure(response, api = false) {
  const out = new Response(response.body, response)
  out.headers.set('Strict-Transport-Security', 'max-age=31536000')
  out.headers.set('X-Content-Type-Options', 'nosniff')
  if (api)
    out.headers.set(
      cspHeader,
      "default-src 'none'; base-uri 'none'; frame-ancestors 'none'; report-uri /api/csp-report",
    )
  return out
}

export async function servePage(request, env) {
  // A cached 304 must not pair a new CSP nonce with stale HTML.
  const fresh = new Request(request)
  for (const name of ['if-none-match', 'if-modified-since', 'range', 'if-range'])
    fresh.headers.delete(name)
  const out = secure(await env.ASSETS.fetch(fresh))
  if (!out.headers.get('content-type')?.startsWith('text/html')) return out
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))))
  out.headers.set(cspHeader, policy(nonce))
  out.headers.set('Cache-Control', 'private, no-store')
  for (const name of ['etag', 'last-modified', 'content-length']) out.headers.delete(name)
  if (!out.body) return out
  const allow = {
    element(el) {
      el.setAttribute('nonce', nonce)
    },
  }
  return new HTMLRewriter()
    .on('head script#ga4', allow)
    .on('head script#clarity-tag', allow)
    .transform(out)
}
