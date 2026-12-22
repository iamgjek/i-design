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

async function verifyTurnstile(token, env, url, ip) {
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
    if (!result.success) {
      const codes = result['error-codes'] || []
      if (codes.includes('invalid-input-secret')) return 502
      if (codes.includes('invalid-input-response')) return 422
      if (codes.includes('timeout-or-duplicate')) return 408
      return 403
    }
    return result.success === true &&
      result.hostname === url.hostname &&
      result.action === 'consultation'
      ? 200
      : 403
  } catch {
    return 503
  }
}

export async function sendEmail(request, env) {
  if (request.method !== 'POST') return reply(405, { Allow: 'POST' })
  const url = new URL(request.url)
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
    !env.CONTACT_RATE_LIMIT
  )
    return reply(503, { 'X-QA-Stage': 'configuration' })
  const ip = request.headers.get('cf-connecting-ip')
  if (!ip) return reply(403)
  try {
    // Cloudflare counts attempts per IP/location, even across warm instances.
    const { success } = await env.CONTACT_RATE_LIMIT.limit({ key: ip })
    if (!success) return reply(429, { 'Retry-After': '60' })
  } catch {
    return reply(503)
  }
  const { data, status } = await readJson(request)
  if (status) return reply(status)
  if (!data || typeof data !== 'object' || Array.isArray(data)) return reply(400)
  const { turnstileToken, ...fields } = data
  if (encoder.encode(JSON.stringify(fields)).length > 4096) return reply(413)
  const contact = parseContact(fields)
  if (!contact) return reply(400)
  const verified = await verifyTurnstile(turnstileToken, env, url, ip)
  if (verified !== 200) return reply(verified, {'X-QA-Stage':'verification-'+verified})
  return reply(await deliverContact(contact, env), {'X-QA-Stage':'delivery'})
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname === '/cf-qa-47/send') {
      const response = await sendEmail(request, env)
      return Response.json({status:response.status, stage:response.headers.get('X-QA-Stage') || 'request'}, {status:response.status,headers:{'Cache-Control':'no-store'}})
    }
    if (url.pathname === contactPath) return sendEmail(request, env)
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) return reply(404)
    // Matching assets are served without invoking this Worker. This fallback is
    // only needed when the platform delivers an unmatched request to the script.
    return env.ASSETS.fetch(request)
  },
}
