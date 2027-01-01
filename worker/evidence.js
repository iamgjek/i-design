import { findings } from './report.js'
import { support } from '../shared/mail-layout.js'

// Independent of delivery data. Never spread a queue record or the raw scan into an export.
const limits = [
  ['實際送出表單與通知信送達', '未送出資料，未檢查收件匣'],
  ['完整導覽流程', '僅抽查連結，未逐一操作導覽'],
  ['搜尋引擎實際收錄', '未查詢 Search Console'],
  ['實機點擊與操作', '視窗模擬不代表實機操作，未點擊按鈕'],
  ['真實訪客體驗', '回應時間不代表完整載入或真實使用者體驗'],
  ['整體防護效果', '只檢查基本設定，無法判斷是否有個資外洩'],
]
const methods = [
  'HTML 與可用的瀏覽器觀察',
  '站內連結及頁內目標抽查',
  'HTML 與頁面標記',
  '瀏覽器視窗模擬',
  'HTTP 回應取樣',
  'HTTPS、資源與回應標頭',
]
const clean = (value) =>
  value
    .replace(/https?:\/\/[^\s，。]+/gi, (s) => s.split(/[?#]/)[0])
    .replace(/[^\s@]+@[^\s@]+/g, '[信箱已隱去]')
    .replace(/[\r\n\t]/g, ' ')
    .slice(0, 600)
export function evidence(result, startedAt, environment, rows) {
  const page = new URL(result.url)
  if (
    !['http:', 'https:'].includes(page.protocol) ||
    page.username ||
    page.password ||
    page.search ||
    page.hash ||
    !environment
  )
    throw Error('Invalid evidence source')
  const sections = (rows ?? findings(result)).map(([title, status, items, note], i) => {
    const id = String(i + 1).padStart(2, '0')
    const checks = items.map(([label, detail, state, href], j) => {
      const target = i === 1 && href ? new URL(href) : page
      const grade = ['未完成', '另行測試', '無法確認'].includes(state) ? 'D' : 'A'
      return {
        id: id + '-' + (j + 1),
        name: clean(label),
        status: state,
        grade,
        url: target.origin + target.pathname,
        detail: clean(detail),
      }
    })
    const [name, detail] = limits[i]
    checks.push({ id: id + '-limit', name, detail, status: '未驗證', grade: 'D', url: page.href })
    return { id, title, status, method: methods[i], note: clean(note), checks }
  })
  return {
    schema: 'i-design.checkup/v1',
    startedAt: new Date(startedAt).toISOString(),
    environment,
    page: page.href,
    scope: '單頁抽查',
    widths: (result.views || []).map((v) => v.width),
    responseMs: { samples: result.samples || [], median: result.elapsed ?? null },
    sections,
  }
}

export function attachEvidence(env, address, mail, result, queued, rows) {
  if (env.CHECKUP_INTERNAL_JSON !== 'true' || address.toLowerCase() !== support) return
  const data = evidence(result, queued * 1000, 'Cloudflare Worker / Browser Run', rows)
  const bytes = new TextEncoder().encode(JSON.stringify(data))
  mail.attachments = [{ filename: 'checkup.v1.json', content: bytes.toBase64?.() ?? encode(bytes) }]
}

function encode(bytes) {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 4096)
    binary += String.fromCharCode(...bytes.subarray(i, i + 4096))
  return btoa(binary)
}
