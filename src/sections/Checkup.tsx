import { useEffect, useRef } from 'react'
import { preventImplicitSubmit } from '../components/Form'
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
        track('checkup_visible', undefined, undefined, undefined, undefined, {
          preview_position: position,
        })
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
        track('checkup_click', undefined, undefined, undefined, undefined, {
          preview_position: position,
        })
      }
    >
      {position === 'tools' ? (
        <>
          <small>Coming soon</small>
          <h3>網站自動巡檢 →</h3>
          <span>先看六項巡檢規劃與模擬報告</span>
        </>
      ) : (
        <>
          <span>
            <strong>網站自動巡檢</strong> <small>Coming soon</small>
            <br />
            貼上網址，找出失效的聯絡連結。
          </span>
          <b>看報告範例 →</b>
        </>
      )}
    </a>
  )
}

const checks = [
  [
    '訪客聯絡方式',
    '找出頁面上的詢問表單、Email、電話和 LINE 連結。巡檢不會送出表單，也不會寄信測試收件。',
    {
      status: '已找到',
      result: '首頁有詢問表單和 Email 連結，訪客有兩種方式可以聯絡你。',
      action: '自己送一筆測試詢問，確認通知信有進收件匣。',
    },
  ],
  [
    '連結與導覽',
    '抽查最多 5 個站內網址，看有沒有失效連結。單頁網站也會檢查最多 10 個頁內連結有沒有對應區塊。',
    {
      status: '需修復',
      result: '5 個站內網址中，/contact 找不到頁面。首頁的聯絡區塊 #contact 仍在。',
      action: '把失效的連結改成 /#contact，再從原處點一次，確認能看到表單。',
    },
  ],
  [
    '搜尋引擎看到的資料',
    '列出網頁標題和搜尋摘要，核對提供給搜尋引擎的標準網址是否與實際開啟的網址一致。',
    {
      status: '正常',
      result: '首頁有標題和搜尋摘要，標準網址也指向首頁。',
      action: '若想知道 Google 是否已收錄這一頁，可到 Search Console 查詢。',
    },
  ],
  [
    '手機與電腦版面',
    '用瀏覽器模擬手機和電腦，檢查頁面是否超出螢幕，並抽查第一個畫面上的聯絡按鈕中心有沒有被遮住。',
    {
      status: '待確認',
      result: '手機版（375 px）的「立即詢價」按鈕中心可能被遮住。電腦版（1440 px）未發現遮擋。',
      action: '用手機點一次「立即詢價」，檢查浮動選單或客服圖示是否擋住按鈕。',
    },
  ],
  [
    '上線與速度',
    '確認網頁能否開啟，量測網站多久開始回應。報告附 PageSpeed Insights 連結，可另測主要內容多久才顯示。',
    {
      status: '建議複測',
      result: '首頁可以開啟，這次等了 1.22 秒才收到回應，建議在 0.8 秒內。',
      action: '換個時段再測一次。若持續偏慢，請工程師檢查轉址和伺服器回應時間。',
    },
  ],
  [
    '資安基本檢查',
    '檢查 HTTPS 連線、圖片與外部檔案，並核對強制加密、限制外部內容來源和檔案類型保護三項設定。',
    {
      status: '正常',
      result: '首頁使用 HTTPS，抽查時沒有發現 HTTP 資源連結，三項瀏覽器防護設定均已找到。',
      action: '加入外部工具後，再確認表單、圖片和第三方服務能正常運作。',
    },
  ],
] as const

export function Checkup() {
  const { form, turnstile, submit, pending, status } = useContactForm(checkup, true)
  return (
    <div className={css.wrap}>
      <div>
        <h2>一份報告，檢查六件事</h2>
        <ol className={css.checks}>
          {checks.map(([title, detail]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{detail}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className={css.report} role="article" aria-label="模擬報告">
        <small>模擬報告　／　品牌官網首頁</small>
        <h2>先修好失效的「聯絡我們」連結</h2>
        <p>3 項通過、2 項建議確認、1 項需修復。修好連結後，再用手機確認「立即詢價」能不能點。</p>
        <ol className={css.checks}>
          {checks.map(([title, , sample]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>
                <strong className={css.status} data-status={sample.status}>
                  {sample.status}
                </strong>
                {sample.result}
              </p>
              <p>
                <b>下一步</b>　{sample.action}
              </p>
            </li>
          ))}
        </ol>
      </div>
      <form
        id="checkup"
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
          <input
            type="email"
            name="reply"
            aria-label="收件 Email"
            placeholder="你的 Email"
            autoComplete="email"
            required
            maxLength={120}
          />
          <button disabled={pending}>{pending ? '送出中…' : '上線通知我 →'}</button>
        </div>
        {turnstile.enabled && <div ref={turnstile.container} />}
        <div role="status">{status}</div>
      </form>
    </div>
  )
}
