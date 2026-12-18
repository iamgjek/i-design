import { caseStudies } from '../../content/stories'
import { useRef } from 'react'
import { track } from '../../app/analytics'
import styles from './Contact.module.css'
import { limits } from '../../../shared/contact.js'
import { useContactForm } from './useContactForm'
export default function Contact({ path, summary }: { path: string; summary: string }) {
  const review = path === '/' && (!summary || summary.startsWith('我想預約免費工作流程健檢'))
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
        <small className={styles.homeLabel}>05　 /　 COFFEE TIME</small>
      ) : (
        <small>COFFEE TIME</small>
      )}
      {review ? (
        <>
          <h2>免費工作流程健檢</h2>
          <p>
            用 30
            分鐘聊一件最耗時間的工作。我會和你找出卡住的步驟，建議可以先試的工具，再一起評估是否值得開發系統。
          </p>
          <p>不用準備規格書。留下需求後，我會用 Email 和你約時間，初次交流免費。</p>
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
          <p>最近有哪件工作，讓你忍不住想說「難道沒有更簡單的做法嗎？」</p>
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
            placeholder="每次改價都要更新好幾份資料，有沒有更快的做法？"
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
