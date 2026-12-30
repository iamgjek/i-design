import { secure, servePage } from './security.js'
import { checkup, cleanup, capacity } from './checkup.js'
import { processNext } from './queue.js'
import { deliverContact, parseContact } from '../shared/contact-mail.js'

const maxBytes = 8192
const contactPath = '/api/send-email'
const encoder = new TextEncoder()

function reply(status, extra = {}) {
  return Response.json(
    { success: status === 200 },
    { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', ...extra } },
  )
}

async function readJson(request) {
  if (Number(request.headers.get('content-length')) > maxBytes) return { status: 413 }
  if (!request.body) return { status: 400 }
  const reader = request.body.getReader()
  const buffer = new Uint8Array(maxBytes)
  let size = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      if (size + value.length > maxBytes) {
        await reader.cancel()
        return { status: 413 }
      }
      buffer.set(value, size)
      size += value.length
    }
    return {
      data: JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, size))),
    }
  } catch {
    return { status: 400 }
  } finally {
    reader.releaseLock()
  }
}

async function verifyTurnstile(token, env, url, ip, action) {
  if (typeof token !== 'string' || !token || token.length > 2048) return 400
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: env.TURNSTILE_SECRET_KEY, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(4000),
      redirect: 'manual',
    })
    if (!response.ok) return 503
    const result = await response.json()
    return result.success === true && result.hostname === url.hostname && result.action === action
      ? 200
      : 403
  } catch {
    return 503
  }
}

export async function sendEmail(request, env) {
  if (request.method !== 'POST') return reply(405, { Allow: 'POST' })
  const url = new URL(request.url)
  const isCheckup = url.pathname === '/api/checkup'
  const limiter = isCheckup ? env.CHECKUP_RATE_LIMIT : env.CONTACT_RATE_LIMIT
  if (isCheckup && (!env.CHECKUP_DB || !env.BROWSER || env.CHECKUP_ENABLED === 'false'))
    return reply(503)
  const type = request.headers.get('content-type') || ''
  if (!/^application\/json(?:\s*;|$)/i.test(type)) return reply(415)
  const site = request.headers.get('sec-fetch-site')
  if (request.headers.get('origin') !== url.origin || (site && site !== 'same-origin'))
    return reply(403)
  // Fail closed. Standby is deployed before the real contact workflow is enabled.
  if (
    env.CONTACT_ENABLED !== 'true' ||
    !env.RESEND_API_KEY ||
    !env.RESEND_TO_EMAIL ||
    !env.RESEND_FROM_EMAIL ||
    !env.TURNSTILE_SECRET_KEY ||
    !limiter
  )
    return reply(503)
  const ip = request.headers.get('cf-connecting-ip')
  if (!ip) return reply(403)
  try {
    // Cloudflare counts attempts per IP/location, even across warm instances.
    const { success } = await limiter.limit({ key: ip })
    if (!success) return reply(429, { 'Retry-After': '60' })
  } catch {
    return reply(503)
  }
  const { data, status } = await readJson(request)
  if (status) return reply(status)
  if (!data || typeof data !== 'object' || Array.isArray(data)) return reply(400)
  const { turnstileToken, ...fields } = data
  if (encoder.encode(JSON.stringify(fields)).length > 4096) return reply(413)
  const contact = isCheckup ? null : parseContact(fields)
  if (!isCheckup && !contact) return reply(400)
  const verified = await verifyTurnstile(
    turnstileToken,
    env,
    url,
    ip,
    isCheckup ? 'checkup' : 'consultation',
  )
  if (verified !== 200) return reply(verified)
  if (isCheckup) {
    try {
      const result = await checkup(env, fields, ip, url.origin)
      if (result === 'daily_limit') {
        return reply(429, { 'X-Checkup-Limit': 'daily' })
      }
      if (typeof result === 'string') return reply(409, { 'X-Checkup-State': result })
      return reply(result)
    } catch {
      return reply(503)
    }
  }
  return reply(await deliverContact(contact, env))
}

export default {
  async scheduled(event, env) {
    if (!env.CHECKUP_DB) return
    if (Math.floor(event.scheduledTime / 60000) % 15 === 0) await cleanup(env.CHECKUP_DB)
    await processNext(env)
  },
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname === '/api' || url.pathname.startsWith('/api/'))
      return secure(await api(request, env, url), true)
    return servePage(request, env)
  },
}

async function api(request, env, url) {
  if (url.pathname === '/api/csp-report' && request.method === 'POST') {
    // Never log the report body, page URL, query strings or user input.
    if (
      request.headers.get('content-type')?.split(';')[0] === 'application/csp-report' &&
      request.headers.get('sec-fetch-site') === 'same-origin'
    ) {
      const { data } = await readJson(request)
      const report = data?.['csp-report']
      const directive = report?.['effective-directive']
      if (typeof directive === 'string' && /^[a-z-]{1,40}$/.test(directive)) {
        const blocked = report['blocked-uri']
        console.warn(
          'CSP',
          directive,
          ['inline', 'eval', 'data', 'blob'].includes(blocked) ? blocked : 'resource',
        )
      }
    }
    return new Response(null, { status: 204 })
  }
  if (url.pathname === '/api/checkup/status' && request.method === 'GET' && env.CHECKUP_DB) {
    if (request.headers.get('sec-fetch-site') !== 'same-origin') return reply(403)
    const ip = request.headers.get('cf-connecting-ip')
    if (!ip || !(await env.CHECKUP_RATE_LIMIT.limit({ key: 'status:' + ip })).success)
      return reply(429)
    return Response.json(await capacity(env.CHECKUP_DB), {
      headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
    })
  }
  if (url.pathname === contactPath || url.pathname === '/api/checkup')
    return sendEmail(request, env)
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) return reply(404)
}
