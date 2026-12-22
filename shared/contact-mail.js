import { sourceName } from './sources.js'
import { contactText, validateContact } from './contact.js'

export function parseContact(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null
  const { source, ...fields } = data
  const label = source === undefined ? '未指定頁面' : sourceName(source)
  if (!label) return null
  const { value } = validateContact(fields)
  return value ? { value, label } : null
}

// Both hosting platforms use exactly the same subject, body and idempotency key.
export async function deliverContact({ value, label }, env) {
  const { RESEND_API_KEY: key, RESEND_TO_EMAIL: to, RESEND_FROM_EMAIL: from } = env
  if (!key || !to) return 503
  const payload = JSON.stringify({
    from: from || 'i-design <onboarding@resend.dev>',
    to: [to],
    subject: '【i-design】新諮詢｜' + label,
    ...(value.reply ? { reply_to: value.reply } : {}),
    text: '來源頁面：' + label + '\n\n' + contactText(value),
  })
  try {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(payload))
    const hex = Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join(
      '',
    )
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + key,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'contact/' + hex,
      },
      body: payload,
      signal: AbortSignal.timeout(8000),
      redirect: 'manual',
    })
    if (!response.ok) return response.status === 429 ? 429 : 502
    const result = await response.json()
    return typeof result?.id === 'string' && result.id ? 200 : 502
  } catch {
    return 502
  }
}
