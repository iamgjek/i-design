import { caseStudies } from '../../content/stories'
import { useRef } from 'react'
import { track } from '../../app/analytics'
import styles from './Contact.module.css'
import { limits } from '../../../shared/contact.js'
import { useContactForm } from './useContactForm'
export default function Contact({ path, summary }: { path: string; summary: string }) {
  const rescue = [
    '/ai-website-checkup',
    '/ai-website-rescue',
    '/website-services',
    '/tools/website-checklist',
  ].includes(path)
  const work =
    [
      '/workflow-assessment',
      '/ai-automation',
      '/inquiry-follow-up',
      '/tools/automation-time-calculator',
    ].includes(path) || summary.startsWith('我想預約免費諮詢')
  const review = (path === '/' || work) && (!summary || summary.startsWith('我想預約免費諮詢'))
  const source = caseStudies.find((item) => item.path === path)
  const started = useRef(false)
  const invalid = useRef(false)
  const {
    form,
    pending,
    status,
    fallback,
    length,
    setLength,
    setStatus,
    setFallback,
    submit,
    copy,
  } = useContactForm(path)
  return (
    <section id="contact">
      {path === '/' ? (
        <small className={styles.homeLabel}>08　 /　 COFFEE TIME</small>
      ) : (
        <small>COFFEE TIME</small>
      )}
      {review ? (
        <>
          <h2>{work ? '聊聊最花時間的工作' : '免費諮詢'}</h2>
          {work ? (
            <p>告訴我平常怎麼做、一天幾次、用哪些工具。初談免費，可以先用去掉個資的範例討論。</p>
          ) : (
            <>
              <p>
                先聊 30
                分鐘。告訴我網站網址、哪一步不順，或你想改善的工作流程。請勿提供密碼、金鑰或客戶個資。
              </p>
              <p>我會用 Email 和你約時間。自查與初談免費，確認修復範圍、費用和驗收方式後再開始。</p>
            </>
          )}
          {summary && (
            <p>
              {summary}　
              {length ? '請核對下方需求，只有欄位內的文字會寄出。' : '可用下方按鈕帶入需求。'}
            </p>
          )}
        </>
      ) : summary ? (
        <>
          <h2>免費諮詢</h2>
          <p>{summary}</p>
          <p>
            {length
              ? '送出前請確認下方需求欄位，只有欄位內的文字會寄出。'
              : '點選下方按鈕，將試算結果加入需求欄位。'}
          </p>
        </>
      ) : rescue ? (
        <>
          <h2>客人卡在哪一步？</h2>
          <p>
            留下公開網址、使用裝置和原本期待的結果。初談免費，我會先和你確認最急的問題、怎麼修、怎麼驗收。請勿提供密碼或客戶個資。
          </p>
        </>
      ) : source ? (
        <>
          <h2>想聊聊類似的需求？</h2>
          <p>正在看「{source.name}」。免費諮詢時，先說說目前怎麼做、哪一步最花時間就好。</p>
        </>
      ) : path === '/about' ? (
        <>
          <h2>最近，有什麼讓你很討厭的事嗎？</h2>
          <p>
            說來聽聽，搞不好我也討厭。
            <br />
            而且，剛好知道怎麼解決。
          </p>
        </>
      ) : (
        <>
          <h2>
            有預算，我們聊合作
            <br />
            沒預算，我們交朋友
          </h2>
          <p>有網站可以附上公開網址，說說你卡在哪一步。還在規劃也可以先聊。</p>
        </>
      )}
      <form
        data-clarity-mask="true"
        ref={form}
        id="letter"
        className={styles.form}
        method="post"
        onSubmit={submit}
        onReset={() => {
          started.current = false
        }}
        aria-busy={pending}
        onInvalid={() => {
          if (invalid.current) return
          invalid.current = true
          track('form_error', 'invalid')
          queueMicrotask(() => {
            invalid.current = false
          })
        }}
        onInput={() => {
          if (!started.current) {
            started.current = true
            track('consultation_start')
          }
          setStatus('')
          setFallback('')
        }}
      >
        <label>
          怎麼稱呼你？
          <input
            name="nickname"
            autoComplete="name"
            maxLength={limits.nickname}
            placeholder="小林"
            required
            readOnly={pending}
          />
        </label>
        <label>
          回覆信箱
          <input
            type="email"
            name="reply"
            autoComplete="email"
            maxLength={limits.reply}
            placeholder="hello@example.com"
            required
            readOnly={pending}
          />
        </label>
        {(source || summary) && !length && (
          <button
            type="button"
            className={styles.starter}
            disabled={pending}
            onClick={() => {
              const field = form.current?.querySelector<HTMLTextAreaElement>(
                'textarea[name="message"]',
              )
              if (!field || field.value) return
              field.focus()
              field.setRangeText(
                summary || '我想了解「' + source?.name + '」的做法。我們目前的流程是',
                0,
                0,
                'end',
              )
              field.dispatchEvent(new Event('input', { bubbles: true }))
              setLength(field.value.length)
            }}
          >
            {review
              ? '帶入選好的工作困擾 ↓'
              : summary
                ? '將試算結果加入需求 ↓'
                : '用這個案例開頭，接著寫需求 ↓'}
          </button>
        )}
        <label>
          哪件事最讓你頭痛？
          <span className={styles.count}>
            {length} / {limits.message}
          </span>
          <textarea
            name="message"
            maxLength={limits.message}
            required
            readOnly={pending}
            onChange={(event) => setLength(event.target.value.length)}
            placeholder={
              work
                ? '每天要花兩小時，把 LINE 訂單整理到 Excel。'
                : '我用 AI 做好網站，表單顯示成功，信箱卻沒收到信。'
            }
          />
        </label>
        <p>
          送出後，我們會用電子郵件回覆。請勿填寫密碼或付款資訊。
          <a className={styles.privacy} href="/privacy" target="_blank" rel="noopener">
            隱私權說明（另開視窗）
          </a>
        </p>
        <button type="submit" className="cta" disabled={pending}>
          {pending ? '送出中…' : '送出諮詢'}
        </button>
        <button type="button" id="copy" onClick={copy} disabled={pending}>
          複製信件內容
        </button>
        <div role="status" id="status">
          {status}
        </div>
        <textarea
          hidden={!fallback}
          value={fallback}
          readOnly
          aria-label="手動複製信件"
          id="fallback"
          onFocus={(event) => event.target.select()}
        />
      </form>
      <a href="mailto:service@i-design.app">service@i-design.app ↗</a>
    </section>
  )
}
