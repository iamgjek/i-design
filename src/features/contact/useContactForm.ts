import { track } from '../../app/analytics'
import { useRef, useState } from 'react'
import { useTurnstile } from './useTurnstile'
import { contactText, validateContact } from '../../../shared/contact.js'

export function useContactForm(path: string, signup = false) {
  const errorEvent = signup ? 'checkup_error' : 'form_error'
  const form = useRef<HTMLFormElement>(null)
  const turnstile = useTurnstile()
  const sending = useRef(false)
  const [pending, setPending] = useState(false)
  const [status, setStatus] = useState('')
  const [fallback, setFallback] = useState('')
  const [failed, setFailed] = useState(false)
  const [length, setLength] = useState(0)

  function read() {
    if (!form.current?.reportValidity()) return
    const { value, error, field } = validateContact(Object.fromEntries(new FormData(form.current)))
    if (error) {
      setStatus(error)
      const target = field && form.current.elements.namedItem(field)
      if (target instanceof HTMLElement) {
        target.setAttribute('aria-invalid', 'true')
        target.focus()
      }
    }
    return value
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending.current) return
    const data = read()
    if (!data) return track(errorEvent, 'invalid')
    if (turnstile.enabled && !turnstile.token.current) {
      setFailed(true)
      track(errorEvent, 'verification')
      setStatus('安全驗證尚未完成，請稍候再試')
      return
    }
    sending.current = true
    setPending(true)
    setFailed(false)
    setFallback('')
    setStatus('正在送出，請稍候')
    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          source: path,
          ...(turnstile.enabled ? { turnstileToken: turnstile.token.current } : {}),
        }),
        signal: AbortSignal.timeout(turnstile.enabled ? 15000 : 12000),
      })
      if (response.status === 429) {
        track(errorEvent, 'rate_limited')
        setFailed(true)
        setStatus('送出次數過多，請稍後再試')
        return
      }
      if (!response.ok || (await response.json()).success !== true) throw new Error()
      track(signup ? 'checkup_signup' : 'generate_lead')
      form.current?.reset()
      setLength(0)
      setStatus(
        signup
          ? '已收到登記，免費報告上線時會寄信通知你。'
          : '諮詢已送出，謝謝你！我會透過你留下的聯絡方式回覆',
      )
    } catch {
      track(errorEvent, 'delivery')
      setFailed(true)
      setStatus('無法確認是否送出，內容已保留。請稍後再試')
    } finally {
      if (turnstile.enabled) turnstile.reset()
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
      setFailed(false)
      setFallback('')
      setStatus('已複製，請貼到信件並寄給 service@i-design.app')
    } catch {
      setFailed(false)
      setFallback(text)
      setStatus('請手動複製下方內容')
    }
  }

  return {
    form,
    turnstile,
    pending,
    status,
    failed,
    fallback,
    length,
    setLength,
    setStatus,
    setFallback,
    submit,
    copy,
  }
}
