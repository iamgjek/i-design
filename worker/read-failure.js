import { applyPath } from '../shared/checkup-phase.js'
import { invitation } from './invitation.js'
import { escape, homepage, mailLayout } from '../shared/mail-layout.js'

// Only these fixed codes reach D1, diagnostic logs and the mail renderer.
const reasons = {
  timeout: [
    '讀取網頁逾時',
    '等待網頁回應的時間過長。請用無痕視窗開啟同一網址。若能正常瀏覽，稍後再申請即可。',
  ],
  network: [
    '連線未完成',
    '巡檢與網站之間的連線未建立或中途斷開。請確認網址拼寫，換個網路開啟網頁後再試。',
  ],
  busy: ['網站暫時限制請求', '網站要求降低請求頻率。請稍後再申請，避免連續送出。'],
  server: [
    '網站或上游服務暫時無法回應',
    '巡檢收到伺服器錯誤回應。請稍後用瀏覽器開啟網頁，若仍顯示錯誤，可請主機商協助查看紀錄。',
  ],
  access: [
    '網頁拒絕存取或要求驗證',
    '請用無痕視窗確認網頁是否需要登入或通過驗證。若只限制自動讀取，可改用網站自查表，無須關閉防護。',
  ],
  missing: [
    '找不到這個網頁',
    '網頁回傳 404 或 410。請確認頁面已發布，從網站複製目前可開啟的網址再申請。',
  ],
  redirect: [
    '巡檢無法跟隨轉址',
    '轉址超過兩次，或目的網址不符合巡檢限制。請直接使用瀏覽器最後開啟的公開 HTTPS 網址，移除查詢參數與頁面錨點。',
  ],
  size: [
    '網頁超過巡檢大小上限',
    '這次的 HTML 超過 512 KiB，巡檢已停止讀取。請改選內容較少的公開頁面，或使用網站自查表。',
  ],
  format: [
    '沒有可讀取的 HTML 網頁',
    '回應不是 HTML 或沒有內容。請填寫一般網頁網址，避開下載連結、圖片、PDF 和 API。',
  ],
  http: [
    '網頁未回傳可用的內容',
    '巡檢收到未成功的 HTTP 回應。請先確認網址能公開開啟，再使用該頁的直接連結申請。',
  ],
  parse: [
    '巡檢無法解析網頁',
    '巡檢已讀到內容，但未能完成 HTML 分析。如果網頁可正常瀏覽，請直接回覆這封信，讓我們協助確認。',
  ],
  service: [
    '巡檢服務未能完成讀取',
    '巡檢處理時發生異常，無法據此判斷網站狀態。請稍後再試，或回覆這封信讓我們協助確認。',
  ],
}

export class ReadFailure extends Error {
  constructor(code, retryAfter = 0) {
    super(code)
    this.code = Object.hasOwn(reasons, code) ? code : 'service'
    this.retryAfter = retryAfter
  }
}

function retryAfter(headers) {
  const value = headers.get('retry-after')?.trim()
  if (!value) return 0
  if (/^\d+$/.test(value)) return Number(value)
  const seconds = Math.ceil((Date.parse(value) - Date.now()) / 1000)
  return seconds > 0 ? seconds : 0
}

export function responseFailure(response) {
  const { status, headers } = response
  if (headers.has('cf-mitigated') || [401, 403, 407, 451].includes(status))
    return new ReadFailure('access')
  if (status === 404 || status === 410) return new ReadFailure('missing')
  if (status === 429) return new ReadFailure('busy', retryAfter(headers))
  if (status === 408 || status === 504 || status === 524)
    return new ReadFailure('timeout', retryAfter(headers))
  if ([500, 502, 503, 520, 521, 522, 523].includes(status))
    return new ReadFailure('server', retryAfter(headers))
  if (!response.ok) return new ReadFailure('http')
  if (!response.body || !/^text\/html(?:;|$)/i.test(headers.get('content-type') || ''))
    return new ReadFailure('format')
  if (Number(headers.get('content-length')) > 524288) return new ReadFailure('size')
}

export function readFailure(error) {
  if (error instanceof ReadFailure) return error
  if (error?.name === 'TimeoutError' || error?.name === 'AbortError')
    return new ReadFailure('timeout')
  return new ReadFailure('service')
}

export function retryDelay(failure, retries) {
  if (!['timeout', 'network', 'busy', 'server'].includes(failure.code) || retries >= 2) return 0
  const seconds = Math.max(retries === 0 ? 60 : 120, failure.retryAfter)
  // Never retry sooner than requested or hold a job indefinitely.
  return seconds <= 300 ? seconds : 0
}

export function unavailable(date, code, retries, hostname) {
  const [reason, advice] = Object.hasOwn(reasons, code) ? reasons[code] : reasons.service
  const title = '這次無法完成網站自動巡檢'
  const domain = hostname ? '受檢網域　' + hostname : ''
  const summary =
    (retries ? '已自動重試 ' + retries + ' 次。' : '') + '本次沒有產生報告，無法判定網站是否正常。'
  const manual = ['access', 'size', 'parse'].includes(code)
  const button = manual ? '查看網站自查表' : '重新申請巡檢'
  const href = homepage + (manual ? 'tools/website-checklist' : applyPath.slice(1))
  const { footer, text: invite } = invitation({ unavailable: true }, [button, href])
  return {
    subject: '【i-design】' + (hostname ? hostname + ' ' : '') + title + '｜' + reason,
    text: [title, domain, reason, summary, advice, invite].filter(Boolean).join('\n\n'),
    html: mailLayout({
      date,
      label: '網站自動巡檢',
      headline: title,
      content:
        (domain
          ? '<p style="margin:0 0 12px;font-size:16px;line-height:27px;overflow-wrap:anywhere;word-break:break-all">' +
            escape(domain) +
            '</p>'
          : '') +
        '<p style="margin:0 0 22px;font-size:16px;line-height:27px">' +
        escape(summary) +
        '</p>' +
        `<h2 style="font-size:19px;margin:0 0 8px">${escape(reason)}</h2><p style="margin:0 0 22px;line-height:26px">${escape(advice)}</p>`,
      footer,
    }),
  }
}
