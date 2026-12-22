// @ts-check
/** @typedef {{ nickname:string, reply:string, lineId?:string, checklist?:string, message:string, issue?:string, website?:string, device?:string, tool?:string }} Contact */
export const websiteIssues = [
  '網站部署上線',
  '網站搬家與遷移',
  '網站資安與防護',
  '表單收不到信',
  '手機跑版',
  'Google 搜不到',
  '網站帳號不在自己手上',
  'AI 網站卡關救援',
  '從零建站',
]
export const workIssues = [
  '詢價不漏接',
  '重複填表',
  '整理訂單',
  '製作報表',
  '回覆客戶',
  '流程自動化',
  '實用小工具',
  '客製管理系統',
]
export const choices = {
  issue: [...websiteIssues, ...workIssues, '其他需求'],
  device: ['手機', '電腦', '兩者都有', '不確定'],
  tool: ['Excel', 'LINE', 'Google 試算表', '其他或多種工具'],
}
export const limits = {
  nickname: 40,
  reply: 120,
  lineId: 40,
  checklist: 300,
  message: 400,
  issue: 32,
  website: 300,
  device: 12,
  tool: 24,
}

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
  /** @type {Contact} */
  const value = { nickname: '', reply: '', message: '' }
  for (const key of /** @type {(keyof Contact)[]} */ (Object.keys(limits))) {
    const max = limits[key]
    const raw = /** @type {Record<string,unknown>} */ (data)[key]
    if (key !== 'nickname' && (raw === '' || raw === undefined)) continue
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
  if (!value.message && !value.issue) return { error: '請選擇問題，或寫一句需求。' }
  for (const k of /** @type {(keyof typeof choices)[]} */ (Object.keys(choices))) {
    const selected = value[k]
    if (selected && !choices[k].includes(selected)) return { error: '請重新選擇選項。' }
  }
  if (workIssues.includes(value.issue || '') ? value.device : value.tool)
    return { error: '請確認需求與選項。' }
  if (value.website) {
    try {
      const website = /^https?:\/\//i.test(value.website)
        ? value.website
        : 'https://' + value.website
      const url = new URL(website)
      if (
        website.length > limits.website ||
        !/^https?:\/\/[^/]/i.test(website) ||
        /[\\?#\s]/.test(website) ||
        !url.hostname.includes('.') ||
        url.hostname
          .split('.')
          .some((label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label)) ||
        url.username ||
        url.password
      )
        throw new Error()
      value.website = website
    } catch {
      return { error: '請輸入公開網址，例如 www.example.com，並移除帳密、查詢參數與片段。' }
    }
  }
  if (value.lineId) {
    if (value.reply || !/^[a-z0-9._-]+$/i.test(value.lineId))
      return { error: '請只填一種聯絡方式，LINE ID 請使用英數字、點、底線或減號。' }
    return { value }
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
export function contactText({
  nickname,
  reply,
  lineId,
  checklist,
  message,
  issue,
  website,
  device,
  tool,
}) {
  const info = [
    issue && '需求：' + issue,
    website && '公開網址：' + website,
    device && '裝置：' + device,
    tool && '工具：' + tool,
    checklist,
    message,
  ]
    .filter(Boolean)
    .join('\n')
  return `你好，i-design\n我是 ${nickname}\n${lineId ? 'LINE ID：' + lineId : '回覆信箱：' + reply}\n\n${info}`
}
