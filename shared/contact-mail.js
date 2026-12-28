import { mailLayout, escape, homepage } from './mail-layout.js'
import { sourceName } from './sources.js'
import { contactText, validateContact } from './contact.js'

export function parseContact(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null
  const { source, ...fields } = data
  const label = source === undefined ? '未指定頁面' : sourceName(source)
  if (!label) return null
  const { value } = validateContact(fields)
  return value ? { value, label, source } : null
}

// Both hosting platforms use exactly the same subject, body and idempotency key.
export function contactMessage({ value, label, source }) {
  const signup =
    source === '/tools/website-checkup' && value.nickname === '自動巡檢候補' && !!value.reply
  const kind = signup ? '巡檢上線通知登記' : '新諮詢'
  const details = signup ? '收件信箱：' + value.reply : contactText(value)
  const footer = signup
    ? {
        title: '上線時通知這位用戶',
        description: '請將這個信箱加入候補名單，寄送前先確認是否重複登記。',
        button: '查看預熱頁',
        href: homepage + 'tools/website-checkup#checkup',
        helpHtml: '用戶只申請了一次上線通知，請勿加入行銷名單。',
        note: '這是給 i-design 客服的登記紀錄。',
      }
    : {
        title: value.reply ? '回覆這筆諮詢' : '用 LINE 聯絡對方',
        description: value.reply
          ? '直接回覆這封信，就能接續討論需求並保留往來紀錄。'
          : '請用上方的 LINE ID 搜尋對方，先確認需求與方便聯絡的時間。',
        button: value.reply ? '寫信給對方' : '查看詢問來源',
        href: value.reply
          ? 'mailto:' + encodeURIComponent(value.reply).replace('%40', '@')
          : new URL(source || '/', homepage).href,
        helpHtml: '回覆前，先確認對方希望解決的問題與完成時間。',
        note: '這是給 i-design 客服的詢問通知，請妥善保管聯絡資料。',
      }
  return {
    subject: '【i-design】' + kind + '｜' + label,
    text: '來源頁面：' + label + '\n\n' + details,
    html: mailLayout({
      label: kind + '　／　' + label,
      headline: signup ? '有人想收到巡檢上線通知' : '收到一筆新的詢問',
      content: `<p style="font-size:16px;line-height:27px;margin:0 0 22px;overflow-wrap:anywhere;word-break:break-word">${escape(details).replaceAll('\n', '<br>')}</p>`,
      footer,
    }),
  }
}

export async function deliverContact(contact, env) {
  const { RESEND_API_KEY: key, RESEND_TO_EMAIL: to, RESEND_FROM_EMAIL: from } = env
  if (!key || !to) return 503
  const payload = JSON.stringify({
    from: from || 'i-design <onboarding@resend.dev>',
    to: [to],
    ...contactMessage(contact),
    ...(contact.value.reply ? { reply_to: contact.value.reply } : {}),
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
