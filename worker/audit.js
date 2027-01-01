import { ReadFailure, readFailure, responseFailure } from './read-failure.js'

function connectionFailure(error) {
  throw new ReadFailure(
    ['TimeoutError', 'AbortError'].includes(error?.name) ? 'timeout' : 'network',
  )
}

export function publicPage(value) {
  if (typeof value !== 'string' || value.length > 300 || /[\s?#@\\]/.test(value)) return
  try {
    const url = new URL(value.includes('://') ? value : 'https://' + value)
    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.port ||
      !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(url.hostname) ||
      /\.(?:local|localhost|internal|home|test|invalid|onion|arpa)$/.test(url.hostname)
    )
      return
    return url
  } catch {
    return
  }
}

export function site(url) {
  return url.hostname.replace(/^www\./, '')
}

// One event per HTTP hop, including failed fetches that never returned headers.
// Only fixed labels and numbers enter diagnostics, never the target or exception.
async function requestPage(page, signal, kind, index, events, consume) {
  const method = kind === 'link' ? 'HEAD' : 'GET'
  let url = page
  for (let hop = 0; hop <= 2; hop++) {
    const start = Date.now()
    const event = { kind, index, hop, status: null, stage: 'fetch', failure: null }
    try {
      const response = await fetch(url.href, {
        method,
        redirect: 'manual',
        signal,
        headers: {
          Accept: 'text/html',
          // Some sites return 500 without a User-Agent. Identify the checker on every hop.
          'User-Agent': 'i-design-Checkup/1.0 (+https://www.i-design.app/tools/website-audit)',
        },
      }).catch(connectionFailure)
      event.status = response.status
      event.stage = 'headers'
      if (response.status >= 500) {
        const server = response.headers.get('server')?.toLowerCase()
        event.server = server?.match(/^(cloudflare|apache|nginx)\b/)?.[1] ?? 'unknown'
      }
      if (
        response.headers.has('cf-mitigated') ||
        ![301, 302, 303, 307, 308].includes(response.status)
      ) {
        const result = await consume(response, url, event)
        if (!event.failure) event.stage = 'complete'
        return result
      }
      event.stage = 'redirect'
      await response.body?.cancel().catch(() => {})
      const location = response.headers.get('location')
      const next =
        location && URL.canParse(location, url) && publicPage(new URL(location, url).href)
      if (
        hop === 2 ||
        !next ||
        site(next) !== site(page) ||
        (kind === 'contact' && next.origin !== page.origin) ||
        (url.protocol === 'https:' && next.protocol === 'http:')
      )
        throw new ReadFailure('redirect')
      url = next
    } catch (error) {
      event.failure = readFailure(error).code
      throw error
    } finally {
      event.ms = Math.max(0, Date.now() - start)
      events.push(event)
    }
  }
}

// Store presence only. Never fetch contact links or put addresses in the report.
export function contactKind(href) {
  const value = href?.trim()
  if (!value || value.length > 2048) return
  if (/^mailto:[^@\s?#]+@[^@\s?#]+\.[a-z]{2,63}(?:\?|$)/i.test(value)) return 'email'
  if (/^tel:\+?[\d(). -]+(?:;ext=\d+)?$/i.test(value) && value.replace(/\D/g, '').length >= 6)
    return 'phone'
  if (
    /^https:\/\/(?:lin\.ee\/[\w-]+|line\.me\/(?:R\/)?(?:ti\/p|oaMessage)\/[^/?#\s]+)(?:[/?#]|$)/i.test(
      value,
    )
  )
    return 'line'
}

function isContactPage(url) {
  try {
    return /(?:^|[/_-])(?:contact(?:[-_]?(?:me|us))?|booking|inquiry|quote|聯絡(?:我們|我)?|聯繫(?:我們|我)?|預約(?:諮詢)?|諮詢)(?:[./_-]|$)/i.test(
      decodeURIComponent(url.pathname),
    )
  } catch {
    return false
  }
}

async function inspect(response, url, event, probeResult) {
  event.stage = 'parse'
  const headers = response.headers
  const flags = {
    noindex: /\b(noindex|none)\b/i.test(headers.get('x-robots-tag') || ''),
    reportOnly:
      !headers.has('content-security-policy') && headers.has('content-security-policy-report-only'),
  }
  const meta = {}
  const links = new Set()
  const seen = new Set()
  let contact, current
  let anchorText = ''
  const finishAnchor = () => {
    if (
      current &&
      !contact &&
      /^(?:contact(?: me| us)?|聯絡(?:我們|我)?|聯繫(?:我們|我)?|預約諮詢)$/i.test(
        anchorText.trim(),
      )
    )
      contact = current
    current = undefined
  }
  let title = ''
  const parser = new HTMLRewriter()
  if (!probeResult) watchEmail(parser, flags)
  else if (probeResult.emailText) flags.emailText = true
  parser
    .on('meta[name]', {
      element(el) {
        if (
          /^(robots|googlebot)$/i.test(el.getAttribute('name')) &&
          /\b(noindex|none)\b/i.test(el.getAttribute('content') || '')
        )
          flags.noindex = true
      },
    })
    .on('title', {
      text(chunk) {
        title += chunk.text.slice(0, 200 - title.length)
      },
    })
    .on('a[href]', {
      text(chunk) {
        if (current) anchorText += chunk.text.slice(0, 80 - anchorText.length)
      },
      element(el) {
        finishAnchor()
        const href = el.getAttribute('href')
        const kind = href?.includes(':') && contactKind(href)
        if (kind) flags[kind] = true
        if (kind) return
        if (!href || href.length > 300 || /[?#@]/.test(href) || seen.has(href) || seen.size >= 64)
          return
        seen.add(href)
        try {
          const next = new URL(href, url)
          if (
            !next.username &&
            !next.password &&
            next.href.length <= 300 &&
            next.origin === url.origin &&
            next.pathname !== url.pathname &&
            !/^\/(?:api|logout|signout|delete)(?:\/|$)/i.test(next.pathname)
          ) {
            if (!contact && isContactPage(next)) contact = next
            if (!contact) {
              current = next
              anchorText = el.getAttribute('aria-label')?.slice(0, 80) || ''
            }
            if (links.size < 24) links.add(next.pathname)
          }
        } catch {
          /* Skip malformed links. */
        }
      },
    })
  for (const [selector, key, attr] of [
    ['h1', 'h1'],
    ['meta[name="description"]', 'description', 'content'],
    ['link[rel="canonical"]', 'canonical', 'href'],
    ['[src^="http:"],link[href^="http:"]', 'mixed'],
  ])
    parser.on(selector, {
      element(el) {
        if (!attr) {
          flags[key] = true
          return
        }
        const value = el.getAttribute(attr)?.trim()
        if (!value || flags[key]) return
        flags[key] = true
        if (key === 'description') meta.description = value.slice(0, 320)
        if (key === 'canonical') {
          try {
            const canonical = new URL(value, url)
            if (publicPage(canonical.href)) meta.canonical = canonical.href
          } catch {
            /* Invalid canonical. */
          }
        }
      },
    })
  await rewrite(response, parser, event)
  finishAnchor()
  meta.title = title.trim()
  flags.title = !!meta.title
  if (contact) links.add(contact.pathname)
  return { flags, candidates: [...links], meta, contactTarget: contact?.href }
}

// Rank each path once in the sampling tick. Never retain query strings or anchor labels.
function selectTargets(base) {
  const origin = new URL(base.url).origin
  const preferred = [],
    services = [],
    rest = []
  for (const path of base.candidates) {
    const href = origin + path
    if (href === base.contactTarget) continue
    if (/contact|booking|quote|inquiry/i.test(path)) preferred.push(href)
    else if (/service|pricing|product/i.test(path)) services.push(href)
    else rest.push(href)
  }
  if (base.contactTarget) preferred.unshift(base.contactTarget)
  base.targets = preferred.concat(services, rest).slice(0, 5)
  delete base.candidates
}

// Reuse the original GET and stop each extra request after its headers.
export async function responseTimes(
  page,
  finalUrl,
  first,
  now = Date.now,
  retries = 0,
  events = [],
) {
  const samples = Array.isArray(first) ? [...first] : [first]
  const signal = AbortSignal.timeout(6500)
  for (let i = 0; i < 2 - retries && !signal.aborted; i++) {
    const start = now()
    try {
      const stop = await requestPage(
        page,
        signal,
        'sample',
        retries + i + 2,
        events,
        async (response, url, event) => {
          const duration = now() - start
          await response.body?.cancel()
          if (!response.ok || response.headers.has('cf-mitigated')) {
            event.failure = responseFailure(response).code
            return response.status === 429 || response.headers.has('cf-mitigated')
          }
          if (url.href !== finalUrl.href) event.failure = 'redirect'
          else if (!response.headers.get('content-type')?.includes('text/html'))
            event.failure = 'format'
          else samples.push(duration)
          return false
        },
      )
      if (stop) break
    } catch {
      // Preserve the first page's other findings if a later sample fails.
    }
  }
  const sorted = [...samples].sort((a, b) => a - b)
  const elapsed =
    sorted.length === 3 ? sorted[1] : sorted.length === 2 ? (sorted[0] + sorted[1]) / 2 : null
  return { samples, elapsed }
}

// The first GET validates the entry and measures TTFB. Parse the next GET
// without parking HTML in D1. All redirects still start from the original URL.
export async function probe(page, events) {
  const start = Date.now()
  return requestPage(
    page,
    AbortSignal.timeout(6500),
    'page',
    1,
    events,
    async (response, url, event) => {
      const first = Date.now() - start
      const failure = responseFailure(response)
      if (failure) {
        await response.body?.cancel().catch(() => {})
        throw failure
      }
      const flags = {}
      await rewrite(response, new HTMLRewriter(), event, flags)
      return { final: url.href, first, emailText: flags.emailText }
    },
  )
}

export async function parsePage(page, retries, events, probeResult) {
  const start = Date.now()
  const { response, url, elapsed, flags, candidates, meta, contactTarget } = await requestPage(
    page,
    AbortSignal.timeout(6500),
    'page',
    retries + 1,
    events,
    async (response, url, event) => {
      const elapsed = Date.now() - start
      const failure = responseFailure(response)
      if (failure) {
        await response.body?.cancel().catch(() => {})
        throw failure
      }
      if (probeResult && probeResult.final !== url.href) {
        await response.body?.cancel().catch(() => {})
        throw new ReadFailure('redirect')
      }
      return { response, url, elapsed, ...(await inspect(response, url, event, probeResult)) }
    },
  )
  const missing = [
    'Strict-Transport-Security',
    'Content-Security-Policy',
    'X-Content-Type-Options',
  ].filter((key) => {
    const value = response.headers.get(key)?.trim()
    if (key === 'X-Content-Type-Options') return !/^nosniff$/i.test(value || '')
    if (key === 'Strict-Transport-Security')
      return !/^(?:.*;\s*)?max-age\s*=\s*0*[1-9]\d*\s*(?:;|$)/i.test(value || '')
    return !value
  })
  return {
    url: url.href,
    entry: page.href,
    meta,
    samples: probeResult ? [probeResult.first, elapsed] : [elapsed],
    flags,
    links: [],
    contactTarget,
    candidates,
    missing,
  }
}

export async function samplePage(page, base, used, events) {
  selectTargets(base)
  Object.assign(
    base,
    await responseTimes(page, new URL(base.url), base.samples, Date.now, used - 1, events),
  )
  return base
}

// Single-call entry for local tools.
export async function audit(page, retries = 0, events = []) {
  return samplePage(page, await parsePage(page, retries, events), retries + 1, events)
}

export async function checkLinks(base, events = [], offset = 0) {
  const targets = base.targets
    .map(publicPage)
    .filter((t) => t && t.origin === new URL(base.url).origin)
    .slice(0, 5)
  const deep = ['email', 'emailText', 'phone', 'line'].some((k) => base.flags?.[k])
    ? null
    : targets.find((t) => t.href === base.contactTarget)
  const links = await Promise.all(
    targets.map(async (target, index) => {
      let status = '無法確認'
      try {
        const read = target === deep
        const contact = await requestPage(
          target,
          AbortSignal.timeout(3500),
          read ? 'contact' : 'link',
          offset + index + 1,
          events,
          async (response, url, event) => {
            if (response.ok) status = '正常'
            if ([404, 410].includes(response.status)) status = '找不到頁面'
            if (!response.ok || response.headers.has('cf-mitigated') || read) {
              const failure = responseFailure(response)
              if (failure || url.href === base.url) {
                event.failure = failure?.code ?? 'redirect'
                await response.body?.cancel()
              } else {
                const { flags } = await inspect(response, url, event)
                const channels = ['email', 'emailText', 'phone', 'line'].filter((k) => flags[k])
                return { path: url.pathname, channels }
              }
            }
          },
        )
        if (contact) return { path: target.pathname, status, contact }
      } catch {
        /* An unavailable check is not evidence of a broken link. */
      }
      return { path: target.pathname, status, ...(target === deep ? { contactFailed: true } : {}) }
    }),
  )
  return links
}

function watchEmail(parser, flags, selector = 'body') {
  let skipText = 0
  let tail = ''
  parser.on(selector, {
    text(chunk) {
      if (skipText || flags.emailText) return
      const value = tail + chunk.text
      if (
        value.includes('@') &&
        /[a-z0-9._%+-]{1,64}@[a-z0-9.-]{1,190}\.[a-z]{2,63}\b/i.test(value)
      )
        flags.emailText = true
      tail = chunk.lastInTextNode ? '' : value.slice(-320)
    },
  })
  // Only scripts and styles inside the selected text can contribute chunks.
  // Template and noscript can also be ancestors of the selected text.
  const ignored = ['template', 'noscript']
  for (const scope of selector.split(',')) ignored.push(scope + ' script', scope + ' style')
  parser.on(ignored.join(','), {
    element(el) {
      skipText++
      el.onEndTag(() => {
        skipText--
      })
    },
  })
}
// Only narrow the text callbacks when every @ has an obvious enclosing tag.
// The native parser still decides whether it is body text, never an attribute.
function emailSelector(html) {
  const tags = new Set()
  let pos = -1,
    count = 0
  while ((pos = html.indexOf('@', pos + 1)) !== -1) {
    if (++count > 32) return 'body'
    const start = html.lastIndexOf('<', pos)
    if (start < 0 || pos - start > 512) return 'body'
    const fragment = html.slice(start, pos)
    if (!fragment.includes('>')) continue
    const tag = /^<([a-z][a-z0-9-]{0,30})(?=[\s>])/i.exec(fragment)?.[1]?.toLowerCase()
    if (
      !tag ||
      tag === 'body' ||
      /^(br|img|input|hr|link|source|meta|wbr|area|embed|track|param|base|col)$/.test(tag)
    )
      return 'body'
    if (['script', 'style', 'template', 'noscript'].includes(tag)) continue
    tags.add('body ' + tag)
    if (tags.size > 4) return 'body'
  }
  return [...tags].join(',')
}

async function rewrite(response, parser, event, emailFlags) {
  event.stage = 'body'
  const reader = response.body.getReader()
  const chunks = []
  let count = 0
  for (;;) {
    const { value, done } = await reader.read().catch(connectionFailure)
    if (done) break
    count += value.length
    if (count > 524288) {
      await reader.cancel().catch(() => {})
      throw new ReadFailure('size')
    }
    chunks.push(value)
  }
  if (!count) throw new ReadFailure('format')
  try {
    event.stage = 'parse'
    const body = chunks.length === 1 ? chunks[0] : new Blob(chunks)
    if (emailFlags) {
      const selector = emailSelector(await new Response(body).text())
      if (!selector) return
      watchEmail(parser, emailFlags, selector)
    }
    await parser.transform(new Response(body)).arrayBuffer()
  } catch {
    throw new ReadFailure('parse')
  }
}
