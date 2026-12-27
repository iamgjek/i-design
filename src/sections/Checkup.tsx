import { useEffect, useRef } from 'react'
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
    '表單異常偵測',
    '經站主授權後，送出一筆測試詢問。分別記錄畫面是否顯示成功，以及收件匣是否真的收到信。',
    {
      status: '正常',
      result: '測試詢問送出後，畫面顯示成功，指定信箱在 12 秒後收到通知。',
      action: '保留這次紀錄，下次更新表單後再測一次。',
    },
  ],
  [
    '連結與 404 檢查',
    '優先檢查「聯絡我們」和「立即預約」。若連結失效或一直跳轉，列出按鈕所在頁面和連結網址。',
    {
      status: '優先修復',
      result: '首頁 5 個站內連結中，頁尾「聯絡我們」兩次都回傳 404。',
      action: '將 /contact 改為 /inquiry，再從頁尾點進去確認表單能開啟。',
    },
  ],
  [
    'SEO Meta／Canonical 檢查',
    '檢查網頁標題和搜尋摘要是否漏填，並列出標準網址，方便確認商品頁有沒有誤指向首頁。',
    {
      status: '待改善',
      result: '商品頁標題和摘要都有填，但標準網址指向首頁。',
      action: '將 Canonical 改為該商品的正式網址，再檢查頁面原始碼。',
    },
  ],
  [
    'RWD 版面驗收',
    '對照手機與電腦截圖，標出超出螢幕的文字、互相重疊的區塊，或被浮動選單遮住的按鈕。',
    {
      status: '優先修復',
      result: '在 375 px 寬的手機畫面，浮動客服圖示擋住「送出詢問」。電腦版可正常點擊。',
      action: '調整圖示位置，再用手機確認按鈕能完整顯示並點擊。',
    },
  ],
  [
    '上線與速度檢查',
    '記錄網頁能否開啟、伺服器多久開始回應，以及主要內容多久才顯示。定期巡檢時會與上次結果比較。',
    {
      status: '待改善',
      result: '首頁可以開啟。在相同測試條件下，主圖顯示時間從上週的 1.8 秒增加到 3.6 秒。',
      action: '先壓縮首頁主圖，再用相同裝置和網速複測。',
    },
  ],
  [
    '資安基本檢查',
    '檢查 HTTPS 憑證是否即將到期、網頁是否載入未加密的資源，以及瀏覽器收到哪些安全標頭。',
    {
      status: '正常',
      result: 'HTTPS 憑證還有 68 天有效，首頁載入的圖片和程式都使用加密連線。',
      action: '在下次巡檢時確認憑證剩餘天數，並留意新加入的外部資源。',
    },
  ],
] as const

export function Checkup() {
  const { form, turnstile, submit, pending, status } = useContactForm(checkup, true)
  return (
    <div className={css.wrap}>
      <div>
        <h2>預計分階段推出的六項檢查</h2>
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
        <small>模擬報告　／　完整巡檢範例</small>
        <h2>優先修復 2 項，讓客人順利詢價</h2>
        <p>先修好頁尾的聯絡連結，再移開擋住手機送出按鈕的客服圖示。</p>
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
      <form ref={form} onSubmit={submit} data-clarity-mask="true">
        <h2>搶先收到免費報告上線通知</h2>
        <p>
          首版可輸入網址，免費檢查一頁、最多 5 個站內連結和基本 SEO 設定。留下
          Email，上線時只寄一次通知。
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
