import { useEffect, useRef, useState } from 'react'
import { support } from '../../shared/mail-layout.js'
import { emailField, preventImplicitSubmit, websiteField } from '../components/Form'
import { track, auditError } from '../app/analytics'
import { applyPath } from '../../shared/checkup-phase.js'
import { useTurnstile } from '../features/contact/useTurnstile'
import css from './Checkup.module.css'

const progress = new Map([
  [
    'queued',
    ['巡檢正在排隊', '已收到你的申請。若暫時無法讀取，系統最多會自動重試兩次，無須重新申請。'],
  ],
  ['processing', ['巡檢處理中', '正在檢查網站或準備寄信，完成後會以 Email 通知你。']],
  ['sent', ['巡檢報告已寄出', '請查看收件匣及垃圾郵件匣。若仍找不到，請聯絡客服。']],
  ['used', ['驗證連結已使用', '請先查看信箱，若未收到報告請聯絡客服。']],
  ['failed', ['巡檢未能完成', '請先查看信箱中的巡檢通知與處理建議。若沒有收到信，請稍後再申請。']],
])

export function WebsiteAudit() {
  const turnstile = useTurnstile('checkup')
  const [confirm, setConfirm] = useState('')
  const [status, setStatus] = useState('')
  const [pending, setPending] = useState(false)
  const [outcome, setOutcome] = useState('')
  const [sent, setSent] = useState(false)
  const [limit, setLimit] = useState<'open' | 'daily' | 'closed'>('open')
  const [isSupport, setIsSupport] = useState(false)
  const full = limit === 'closed' || (limit === 'daily' && !isSupport)
  const started = useRef(false)
  const invalid = useRef(false)
  const form = useRef<HTMLFormElement>(null)
  const limitMessage = '今天的免費巡檢名額已滿，請明天再來。'
  useEffect(() => {
    const token = location.hash.match(/^#confirm=([a-f0-9-]{36})$/)?.[1]
    if (token) {
      history.replaceState(null, '', location.pathname)
      setConfirm(token)
      // Only the cleaned URL may start GA. Keep Clarity off for this visit.
      try {
        window.startCleanConfirmationAnalytics?.()
      } catch {
        // A blocked tag must never prevent confirmation.
      }
      form.current?.scrollIntoView({ block: 'center' })
    } else {
      track('checkup_live_view')
      const controller = new AbortController()
      fetch('/api/checkup/status', { signal: controller.signal })
        .then((r) => r.json())
        .then((data) => {
          if (data.full === true && !controller.signal.aborted) {
            auditError('full')
            setLimit(data.allowExempt === true ? 'daily' : 'closed')
          }
        })
        .catch(() => {})
      return () => controller.abort()
    }
  }, [])
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || sent || full || outcome) return
    if (!turnstile.token.current) {
      auditError('verification')
      setStatus('安全驗證尚未完成，請稍候再試。')
      return
    }
    const fields = confirm ? { confirm } : Object.fromEntries(new FormData(event.currentTarget))
    setPending(true)
    setStatus(confirm ? '正在確認巡檢申請。' : '正在寄出驗證信。')
    try {
      const response = await fetch('/api/checkup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, turnstileToken: turnstile.token.current }),
        signal: AbortSignal.timeout(30000),
      })
      if (response.ok && (await response.json()).success === true) {
        setSent(true)
        setStatus(
          confirm
            ? '已加入巡檢隊伍，可以關閉頁面。若暫時無法讀取，最多會自動重試兩次。完成後會寄出報告或未完成通知。'
            : '請在 15 分鐘內開啟驗證信，確認後才會開始巡檢。',
        )
        track(confirm ? 'checkup_queued' : 'checkup_verification_sent')
        return
      }
      if (response.status === 429 && response.headers.get('X-Checkup-Limit') === 'daily') {
        auditError('full')
        setLimit('closed')
        setStatus('')
        return
      }
      if (confirm && response.status === 409) {
        const state = response.headers.get('X-Checkup-State') || 'used'
        setOutcome(progress.has(state) ? state : 'used')
        return
      }
      if (confirm && response.status === 410) setOutcome('expired')
      const messages: Record<number, string> = {
        400: '請輸入有效信箱和公開網址，移除網址參數、帳密及頁面錨點。',
        410: '驗證連結已過期或無效。請先查看信箱，若尚未確認，請重新申請。',
        422: '無法讀取這個網頁，請確認網站可公開開啟，並重新申請。',
        429: '申請次數過多，請先查看信箱或稍後再試。',
      }
      setStatus(messages[response.status] || '目前無法完成，請檢查信箱或稍後重新申請。')
      auditError(
        response.status === 410
          ? 'expired'
          : response.status === 429
            ? 'rate_limited'
            : response.status === 422
              ? 'unreachable'
              : response.status === 400
                ? 'invalid'
                : 'delivery',
      )
    } catch {
      setStatus('連線逾時，請先檢查信箱再重試。')
      auditError('network')
    } finally {
      setPending(false)
      turnstile.reset()
    }
  }
  if (outcome) {
    const [title, message] = progress.get(outcome) || ['驗證連結已失效', status]
    const retry = outcome === 'expired' || outcome === 'failed'
    return (
      <div className={css.wrap + ' ' + css.auditWrap}>
        <div id="audit" className={css.audit} role={retry ? 'alert' : 'status'}>
          <h2>{title}</h2>
          <p>{message}</p>
          {retry && (
            <a className={css.reapply} href={applyPath}>
              重新申請免費巡檢 →
            </a>
          )}
        </div>
      </div>
    )
  }
  return (
    <div className={css.wrap + ' ' + css.auditWrap}>
      <form
        className={css.audit}
        id="audit"
        ref={form}
        onInput={(e) => {
          if (
            !confirm &&
            !started.current &&
            e.target instanceof HTMLInputElement &&
            ['url', 'email'].includes(e.target.name)
          ) {
            started.current = true
            track('checkup_apply_start')
          }
        }}
        onInvalid={() => {
          if (invalid.current) return
          invalid.current = true
          auditError('invalid')
          queueMicrotask(() => {
            invalid.current = false
          })
        }}
        onSubmit={submit}
        onKeyDown={preventImplicitSubmit}
        data-clarity-mask="true"
      >
        <h2>{confirm ? '確認你的巡檢申請' : '免費檢查一個網頁'}</h2>
        {!full && !sent && (
          <p>
            {confirm
              ? '按下確認後會依序巡檢，完成後以 Email 寄送報告。'
              : '檢查一個公開頁面和最多 5 個站內連結。驗證信箱後，系統會排隊檢查手機與電腦版面。'}
          </p>
        )}
        {!confirm && !sent && limit !== 'closed' && (
          <>
            {!full && (
              <label>
                公開網址
                <input name="url" {...websiteField} maxLength={300} required />
              </label>
            )}
            <label>
              {full ? '豁免信箱' : '收件信箱'}
              <input
                name="email"
                {...emailField}
                onChange={(e) => setIsSupport(e.currentTarget.value.toLowerCase() === support)}
                maxLength={120}
                required
              />
            </label>
          </>
        )}
        {turnstile.enabled && <div ref={turnstile.container} />}
        {!sent && !full && (
          <div className={css.row}>
            <button disabled={pending}>
              {pending ? '處理中…' : confirm ? '確認並開始巡檢' : '寄給我驗證信 →'}
            </button>
          </div>
        )}
        <div role="status">{(full || status) && <p>{full ? limitMessage : status}</p>}</div>
        <div className={css.auditNote}>
          <p>
            每天最多 20 次，當日檢測額度用完即提前截止，每個信箱每天最多申請 2 次。驗證連結 15
            分鐘內有效。
          </p>
          <p>請保留報告以便回看，i-design 客服同步留存副本。本次不會送出詢問表單。</p>
        </div>
        {full && <a href="/tools/website-checklist">先做免費網站自查 →</a>}
        {confirm && !sent && !full && <a href={applyPath}>重新申請</a>}
      </form>
    </div>
  )
}
