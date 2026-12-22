import { useEffect, useState } from 'react'
import { track } from '../app/analytics'
import { Line } from '../components/layout/Line'
import {
  categories,
  categoryStatus,
  checkItems,
  dontList,
  emptyState,
  formSummary,
  reportText,
  sampleState,
  statusLabel,
  summarySentence,
  topThree,
  type CheckState,
  type CheckStatus,
} from '../content/checklist'
import css from './Checklist.module.css'

const storageKey = 'i-design.checklist.v2'
const statuses: CheckStatus[] = ['ok', 'bad', 'unknown']

function Light({ status }: { status: CheckStatus }) {
  return (
    <span className={css.light + ' ' + css[status]}>
      <span aria-hidden="true" className={css.dot} />
      {statusLabel[status]}
    </span>
  )
}

function Report({ state }: { state: CheckState }) {
  const top = topThree(state)
  const dont = dontList(state)
  const allOk = checkItems.every((item) => state[item.id].status === 'ok')
  return (
    <div className={css.report}>
      <p className={css.summary} role="status">
        {summarySentence(state)}
      </p>
      <ul className={css.lights}>
        {categories.map((category) => (
          <li key={category}>
            <strong>{category}</strong>
            <Light status={categoryStatus(state, category)} />
          </li>
        ))}
      </ul>
      {top.length > 0 && (
        <>
          <h3>先處理這 {top.length} 件</h3>
          <ol className={css.top}>
            {top.map((item) => (
              <li key={item.id}>
                <strong>
                  {item.name} <Light status={state[item.id].status} />
                </strong>
                <p>下一步：{item.next}</p>
                <p>修好怎麼驗收：{item.accept}</p>
              </li>
            ))}
          </ol>
        </>
      )}
      {dont.length > 0 && (
        <>
          <h3>現在先別做</h3>
          <ul className={css.dont}>
            {dont.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </>
      )}
      {allOk && (
        <p>
          下一步可以考慮：<a href="/inquiry-follow-up">詢價自動建檔與跟進提醒 →</a>
        </p>
      )}
    </div>
  )
}

export function Check({ onSelect }: { onSelect: (s: string) => void }) {
  const [state, setState] = useState<CheckState>(emptyState)
  const [savedDate, setSavedDate] = useState('')
  const [notice, setNotice] = useState('')
  const [started, setStarted] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      if (!raw) return
      const saved = JSON.parse(raw) as { date?: string; state?: CheckState }
      if (saved.state) {
        const next = emptyState()
        for (const item of checkItems) {
          const entry = saved.state[item.id]
          if (entry && statuses.includes(entry.status))
            next[item.id] = { status: entry.status, note: String(entry.note ?? '').slice(0, 80) }
        }
        setState(next)
        setStarted(true)
      }
      if (saved.date) setSavedDate(saved.date)
    } catch {
      /* storage unavailable */
    }
  }, [])

  function save(next: CheckState) {
    const date = new Date().toLocaleDateString('en-CA')
    setSavedDate(date)
    try {
      localStorage.setItem(storageKey, JSON.stringify({ date, state: next }))
    } catch {
      /* storage unavailable */
    }
  }

  function choose(id: string, status: CheckStatus) {
    const next = { ...state, [id]: { ...state[id], status } }
    if (!started) {
      track('website_check_start')
      setStarted(true)
    }
    track('website_check_status', undefined, 'checklist', undefined, undefined, { id, status })
    if (checkItems.every((item) => next[item.id].status === 'ok'))
      track('website_check_complete', undefined, 'checklist', undefined, 0)
    setState(next)
    save(next)
    onSelect('')
  }

  function note(id: string, value: string) {
    const next = { ...state, [id]: { ...state[id], note: value } }
    setState(next)
    save(next)
    onSelect('')
  }

  function reset() {
    const next = emptyState()
    setState(next)
    setStarted(false)
    setSavedDate('')
    setNotice('')
    onSelect('')
    try {
      localStorage.removeItem(storageKey)
    } catch {
      /* storage unavailable */
    }
  }

  const today = new Date().toLocaleDateString('en-CA')
  const text = reportText(state, today)
  const pending = checkItems.filter((item) => state[item.id].status !== 'ok').length

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setNotice('摘要已複製。')
      track('website_check_copy', undefined, 'checklist')
    } catch {
      setNotice('複製失敗，請改用下載摘要。')
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = '網站自查報告-' + today + '.txt'
    link.click()
    URL.revokeObjectURL(url)
    track('website_check_download', undefined, 'checklist')
  }

  return (
    <div className={css.panel}>
      <p className={css.meta}>
        紀錄只存在這台裝置，不會上傳。
        {savedDate && '上次自查：' + savedDate + '。'}
        <a href="/tools/website-checklist/sample">先看範例報告 →</a>
      </p>
      {categories.map((category) => (
        <fieldset key={category} className={css.group}>
          <legend>{category}</legend>
          {checkItems
            .filter((item) => item.category === category)
            .map((item) => (
              <div key={item.id} className={css.item}>
                <strong>{item.name}</strong>
                <p>{item.tip}</p>
                <div className={css.choices} role="radiogroup" aria-label={item.name}>
                  {statuses.map((status) => (
                    <button
                      key={status}
                      type="button"
                      role="radio"
                      aria-checked={state[item.id].status === status}
                      className={
                        css.choice +
                        ' ' +
                        css[status] +
                        (state[item.id].status === status ? ' ' + css.selected : '')
                      }
                      onClick={() => choose(item.id, status)}
                    >
                      {statusLabel[status]}
                    </button>
                  ))}
                </div>
                <label className={css.note}>
                  實測紀錄（選填，不要填密碼或客戶個資）
                  <input
                    type="text"
                    data-clarity-mask="true"
                    maxLength={80}
                    placeholder="例如 12/22 手機送出，信箱沒收到"
                    value={state[item.id].note}
                    onChange={(e) => note(item.id, e.target.value)}
                  />
                </label>
              </div>
            ))}
        </fieldset>
      ))}
      <h3 className={css.reportTitle}>你的自查報告</h3>
      <Report state={state} />
      <div className={css.actions}>
        <button type="button" onClick={copy}>
          複製摘要
        </button>
        <button type="button" onClick={download}>
          下載摘要（.txt）
        </button>
        <a
          href="#contact"
          onClick={() => {
            onSelect(formSummary(state))
            track('website_check_share', undefined, 'checklist', undefined, pending)
          }}
        >
          帶入自查摘要，免費諮詢 ↓
        </a>
        <span
          onClick={() => {
            void navigator.clipboard?.writeText(text).catch(() => {})
          }}
        >
          <Line>用 LINE 討論自查結果（先複製摘要）</Line>
        </span>
        <button type="button" onClick={reset}>
          重新檢查
        </button>
      </div>
      {notice && <p role="status">{notice}</p>}
    </div>
  )
}

export function SampleReport() {
  return (
    <div className={css.sample}>
      <p className={css.sampleTag}>
        範例報告：品牌與數據皆為模擬，不是真實客戶案例。做完免費自查，你會拿到同格式的報告。
      </p>
      <h2>懶豆網店（模擬）</h2>
      <p>
        檢查日期：2026-12-22。有 2 件事已經確認出問題：表單收不到信、Google
        找不到主要服務頁。先修這兩件，廣告和新文章先放著。
      </p>
      <Report state={sampleState} />
      <h3>八項逐項結果</h3>
      {checkItems.map((item) => (
        <details key={item.id} className={css.detail}>
          <summary>
            {item.name} <Light status={sampleState[item.id].status} />
          </summary>
          <p>證據（模擬實測紀錄）：{sampleState[item.id].note}</p>
          <p>影響：{item.impact}</p>
          <p>下一步：{item.next}</p>
          <p>驗收標準：{item.accept}</p>
        </details>
      ))}
      <h3>想自己修？先把問題交給 AI</h3>
      <p>以表單收不到信為例，可以直接貼給你的 AI 工具：</p>
      <pre className={css.prompt}>{`我的網站表單送出後顯示成功，但指定信箱收不到信。
請幫我逐段排查：前端送出、後端驗證、寄信服務、收件信箱，
每段告訴我怎麼驗證、看哪個紀錄，不要直接改設定。
修好後我要用手機送一筆有日期的測試，
指定信箱收到、能直接回覆，才算完成。`}</pre>
      <h3>交給懶豆修</h3>
      <p>
        卡住或沒時間處理，可以交給我：取得你的授權後進後台修，交付實測紀錄，同一問題 14
        天保固。單項救援 NT$8,000 起，先免費初談確認範圍與驗收方式。
      </p>
      <p>
        <a href="/ai-website-rescue">看 AI 網站卡關救援 →</a>
      </p>
      <div className={css.actions}>
        <a className="cta" href="/tools/website-checklist">
          做我的免費自查 ↓
        </a>
        <a href="/tools/website-checklist#contact">帶著自查結果免費諮詢 →</a>
      </div>
    </div>
  )
}
