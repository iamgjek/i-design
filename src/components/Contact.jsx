import { useRef, useState } from 'react'
import { contactText, limits, validateContact } from '../contact'

export default function Contact() {
  const form = useRef(null)
  const sending = useRef(false)
  const [pending, setPending] = useState(false)
  const [status, setStatus] = useState('')
  const [fallback, setFallback] = useState('')
  const [length, setLength] = useState(0)

  function read() {
    if (!form.current.reportValidity()) return
    const { value, error } = validateContact(Object.fromEntries(new FormData(form.current)))
    if (error) setStatus(error)
    return value
  }

  async function submit(event) {
    event.preventDefault()
    if (sending.current) return
    const data = read()
    if (!data) return
    sending.current = true
    setPending(true)
    setFallback('')
    setStatus('正在送出，請稍候。')
    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(12000),
      })
      if (response.status === 429) {
        setStatus('送出次數過多，請稍後再試。')
        return
      }
      if (!response.ok || (await response.json()).success !== true) throw new Error()
      form.current.reset()
      setLength(0)
      setStatus('諮詢已送出，謝謝你！我們會透過你留下的信箱回覆。')
    } catch {
      setStatus('無法確認是否送出，內容已保留。請稍後再試，或複製內容直接寄信。')
    } finally {
      sending.current = false
      setPending(false)
    }
  }

  async function copy() {
    const data = read()
    if (!data) return
    const text = contactText(data)
    try {
      await navigator.clipboard.writeText(text)
      setFallback('')
      setStatus('已複製，請貼到信件並寄給 service@i-design.app')
    } catch {
      setFallback(text)
      setStatus('請手動複製下方內容。')
    }
  }

  return (
    <section id="contact">
      <small>05　/　COFFEE TIME</small>
      <h2>有預算，我們聊合作<br />沒預算，我們交朋友</h2>
      <p>最近有哪件工作，讓你忍不住想說「難道沒有更簡單的做法嗎？」</p>
      <form ref={form} id="letter" method="post" onSubmit={submit} aria-busy={pending}
        onInput={() => { setStatus(''); setFallback('') }}>
        <label>怎麼稱呼你？
          <input name="nickname" autoComplete="name" maxLength={limits.nickname}
            placeholder="小林" required readOnly={pending} />
        </label>
        <label>回覆信箱
          <input type="email" name="reply" autoComplete="email" maxLength={limits.reply}
            placeholder="hello@example.com" required readOnly={pending} />
        </label>
        <label>哪件事最讓你頭痛？
          <span className="count">{length} / {limits.message}</span>
          <textarea name="message" maxLength={limits.message} required readOnly={pending}
            onChange={event => setLength(event.target.value.length)}
            placeholder="每次改價都要更新好幾份資料，有沒有更快的做法？" />
        </label>
        <p>送出後，我們會用電子郵件回覆。請勿填寫密碼或付款資訊。</p>
        <button type="submit" className="cta" disabled={pending}>{pending ? '送出中…' : '送出諮詢　↗'}</button>
        <button type="button" id="copy" onClick={copy} disabled={pending}>複製信件內容</button>
        <div role="status" id="status">{status}</div>
        <textarea hidden={!fallback} value={fallback} readOnly aria-label="手動複製信件" id="fallback"
          onFocus={event => event.target.select()} />
      </form>
      <a href="mailto:service@i-design.app">service@i-design.app ↗</a>
      <footer>© i-design　讓複雜的事情，簡單一點<a href="#top">回到頂端 ↑</a></footer>
    </section>
  )
}
