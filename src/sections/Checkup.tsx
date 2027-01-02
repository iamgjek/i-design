import { checkupLive } from '../../shared/checkup-phase.js'
import { checkupSample } from './checkupSample.js'
import { useEffect, useRef, useState } from 'react'
import { emailField, preventImplicitSubmit } from '../components/Form'
import { track } from '../app/analytics'
import { checkup } from '../content/hubs'
import { useContactForm } from '../features/contact/useContactForm'
import css from './Checkup.module.css'

export function Preview({ position }: { position: 'tools' | 'checklist' | 'report' }) {
  const link = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    if (!link.current || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        track(
          checkupLive ? 'checkup_live_visible' : 'checkup_visible',
          undefined,
          undefined,
          undefined,
          undefined,
          {
            preview_position: position,
          },
        )
        observer.disconnect()
      }
    })
    observer.observe(link.current)
    return () => observer.disconnect()
  }, [position])
  return (
    <a
      ref={link}
      className={position === 'tools' ? undefined : css.preview}
      href={checkup}
      onClick={() =>
        track(
          checkupLive ? 'checkup_live_click' : 'checkup_click',
          undefined,
          undefined,
          undefined,
          undefined,
          {
            preview_position: position,
          },
        )
      }
    >
      {position === 'tools' ? (
        <>
          {!checkupLive && <small>Coming soon</small>}
          <h3>網站自動巡檢 →</h3>
          <span>{checkupLive ? '免費檢查 6 項網站設定' : '先看 6 項巡檢規劃與模擬報告'}</span>
        </>
      ) : (
        <>
          <div>
            <strong>網站自動巡檢</strong> {!checkupLive && <small>Coming soon</small>}
            <p>貼上網址，找出失效的聯絡連結。</p>
          </div>
          <b>{checkupLive ? '開始免費巡檢 →' : '看報告範例 →'}</b>
        </>
      )}
    </a>
  )
}

const checks = [
  [
    '訪客聯絡方式',
    '找出頁面上的詢問表單、Email、電話和 LINE 連結。巡檢不會送出表單，也不會寄信測試收件。',
  ],
  [
    '連結與導覽',
    '抽查最多 5 個站內網址，看有沒有失效連結。單頁網站也會檢查最多 10 個頁內連結有沒有對應區塊。',
  ],
  [
    '搜尋引擎看到的資料',
    '列出網頁標題和搜尋摘要，核對提供給搜尋引擎的標準網址是否與實際開啟的網址一致。',
  ],
  [
    '手機與電腦版面',
    '用瀏覽器模擬手機和電腦，檢查頁面是否超出螢幕，並抽查第一個畫面上的聯絡按鈕中心有沒有被遮住。',
  ],
  [
    '上線與速度',
    '確認網頁能否開啟，量測網站多久開始回應。報告附 PageSpeed Insights 連結，可另測主要內容多久才顯示。',
  ],
  [
    '資安基本檢查',
    '檢查 HTTPS 連線、圖片與外部檔案，並核對強制加密、限制外部內容來源和檔案類型保護三項設定。',
  ],
] as const

function ReportPreview() {
  const [choice, setChoice] = useState<boolean>()
  const [systemDark, setSystemDark] = useState(false)
  useEffect(() => {
    const scheme = window.matchMedia('(prefers-color-scheme: dark)')
    const update = () => setSystemDark(scheme.matches)
    update()
    scheme.addEventListener('change', update)
    return () => scheme.removeEventListener('change', update)
  }, [])
  const dark = choice ?? systemDark

  return (
    <div className={css.report} role="article" aria-label="模擬報告">
      <div className={css.toolbar}>
        <small>模擬示意報告　／　品牌官網首頁</small>
        <div className={css.themes} role="group" aria-label="模擬報告配色">
          <button type="button" aria-pressed={!dark} onClick={() => setChoice(false)}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
            </svg>
            淺色
          </button>
          <button type="button" aria-pressed={dark} onClick={() => setChoice(true)}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z" />
            </svg>
            深色
          </button>
        </div>
      </div>
      <div
        className={css.mail}
        data-dark={dark}
        dangerouslySetInnerHTML={{ __html: checkupSample() }}
      />
      <small className={css.reportNote}>以上為模擬示意，站名與結果皆為虛構範例</small>
    </div>
  )
}

export function Checkup() {
  const started = useRef(false)
  useEffect(() => track('checkup_prelaunch_view'), [])
  const { form, turnstile, submit, pending, status } = useContactForm(checkup, true)
  return (
    <div className={css.wrap}>
      <div>
        <h2>一份報告，檢查 6 件事</h2>
        <ol className={css.checks}>
          {checks.map(([title, detail]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{detail}</p>
            </li>
          ))}
        </ol>
      </div>
      <ReportPreview />
      <form
        id="checkup"
        onInput={() => {
          if (!started.current) track('checkup_signup_start')
          started.current = true
        }}
        onReset={() => {
          started.current = false
        }}
        onInvalid={() => track('checkup_error', 'invalid')}
        ref={form}
        onSubmit={submit}
        onKeyDown={preventImplicitSubmit}
        data-clarity-mask="true"
      >
        <h2>免費巡檢開放時，寄信通知我</h2>
        <p>
          現在留下 Email，開放時只會收到一封通知。屆時再填入想檢查的網址，驗證信箱後就能排隊巡檢。
        </p>
        <input type="hidden" name="nickname" value="自動巡檢候補" />
        <input
          type="hidden"
          name="message"
          value="請在網站自動巡檢免費報告上線時寄一次通知給我。"
        />
        <div className={css.row}>
          <input {...emailField} name="reply" aria-label="收件 Email" required maxLength={120} />
          <button disabled={pending}>{pending ? '送出中…' : '上線通知我 →'}</button>
        </div>
        {turnstile.enabled && <div ref={turnstile.container} />}
        <div role="status">{status && <p>{status}</p>}</div>
      </form>
    </div>
  )
}
