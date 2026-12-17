// @ts-check
/** @typedef {{ nickname:string, reply:string, message:string }} Contact */
export const limits = { nickname: 40, reply: 120, message: 400 }

/**
 * @param {unknown} data
 * @returns {{ value: Contact, error?: never } | { error: string, value?: never }}
 */
export function validateContact(data) {
  if (
    !data ||
    typeof data !== 'object' ||
    Array.isArray(data) ||
    Object.keys(data).some((key) => !Object.hasOwn(limits, key))
  ) {
    return { error: '表單格式不正確。' }
  }
  const value = { nickname: '', reply: '', message: '' }
  for (const key of /** @type {(keyof Contact)[]} */ (Object.keys(limits))) {
    const max = limits[key]
    const raw = /** @type {Record<string,unknown>} */ (data)[key]
    if (
      typeof raw !== 'string' ||
      raw.length > max ||
      !raw.replace(/[\s\p{Cf}]/gu, '') ||
      // oxlint-disable-next-line no-control-regex -- explicitly reject mail control characters
      /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\p{Cs}]/u.test(
        raw,
      ) ||
      (key !== 'message' && /[\r\n\t\u2028\u2029]/.test(raw))
    ) {
      return { error: '請確認每個欄位都已填寫，且沒有超長或無效字元。' }
    }
    value[key] = raw.trim()
  }
  const [local, domain, extra] = value.reply.split('@')
  if (
    extra !== undefined ||
    !domain ||
    !local ||
    local.length > 64 ||
    !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local) ||
    local.startsWith('.') ||
    local.endsWith('.') ||
    local.includes('..') ||
    !domain.includes('.') ||
    domain.split('.').some((label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))
  ) {
    return { error: '請輸入完整的回覆信箱，例如 hello@example.com。' }
  }
  return { value }
}

/** @param {Contact} contact */
export function contactText({ nickname, reply, message }) {
  return `你好，i-design\n我是 ${nickname}\n回覆信箱：${reply}\n\n${message}`
}
