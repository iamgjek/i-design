import { useEffect, useState, type ReactNode } from 'react'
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
  return <span className={css.light + ' ' + css[status]}>{statusLabel[status]}</span>
}

export function ChecklistHead({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string
  title: string
  subtitle: string
  children?: ReactNode
}) {
  return (
    <div className={css.pageHead}>
      <div className={css.pageHeadText}>
        {children}
        <span className={css.eyebrow}>{eyebrow}</span>
        <h1 className={css.pageTitle}>{title}</h1>
        <p className={css.pageSubtitle}>{subtitle}</p>
      </div>
      <img className={css.pageMascot} src="/lazy-bean/wave.svg" alt="" />
    </div>
  )
}

function DetailRows({ item }: { item: (typeof checkItems)[number] }) {
  const rows = [
    { key: 'impact', symbol: '✳︎', label: '影響', text: item.impact },
    { key: 'next', symbol: '→', label: '下一步', text: item.next },
    { key: 'accept', symbol: '✓', label: '驗收標準', text: item.accept },
  ] as const
  return (
    <dl className={css.detailRows}>
      {rows.map((row) => (
        <div key={row.key} className={css.detailRow + ' ' + css[row.key]}>
          <dt>
            <span aria-hidden="true">{row.symbol}</span> {row.label}
          </dt>
          <dd>{row.text}</dd>
        </div>
      ))}
    </dl>
  )
}

function Report({
  state,
  summary,
  hideSummary,
}: {
  state: CheckState
  summary?: string
  hideSummary?: boolean
}) {
  const top = topThree(state)
  const dont = dontList(state)
  const allOk = checkItems.every((item) => state[item.id].status === 'ok')
  return (
    <div className={css.report}>
      {!hideSummary && (
        <p className={css.summary} role="status">
          {summary ?? summarySentence(state)}
        </p>
      )}
      <p className={css.counts}>
        正常 {checkItems.filter((item) => state[item.id].status === 'ok').length} 項 · 有問題{' '}
        {checkItems.filter((item) => state[item.id].status === 'bad').length} 項 · 還沒測{' '}
        {checkItems.filter((item) => state[item.id].status === 'unknown').length} 項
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
            {top.map((item, index) => (
              <li key={item.id} className={css.topItem}>
                <span className={css.topNumber} aria-hidden="true">
                  {index + 1}
                </span>
                <div>
                  <strong className={css.topTitle}>
                    {item.name} <Light status={state[item.id].status} />
                  </strong>
                  <DetailRows item={item} />
                </div>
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
              <li key={text}>✳︎ {text}</li>
            ))}
          </ul>
        </>
      )}
      {allOk && (
        <p className={css.nextStep}>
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
  const [touched, setTouched] = useState<string[]>([])
  const [openNotes, setOpenNotes] = useState<string[]>([])

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      if (!raw) return
      const saved = JSON.parse(raw) as { date?: string; state?: CheckState; touched?: string[] }
      if (saved.state) {
        const next = emptyState()
        for (const item of checkItems) {
          const entry = saved.state[item.id]
          if (entry && statuses.includes(entry.status))
            next[item.id] = { status: entry.status, note: String(entry.note ?? '').slice(0, 80) }
        }
        setState(next)
        setStarted(true)
        setTouched(
          Array.isArray(saved.touched)
            ? saved.touched.filter((id) => checkItems.some((item) => item.id === id))
            : checkItems
                .filter((item) => next[item.id].status !== 'unknown' || next[item.id].note)
                .map((item) => item.id),
        )
        setOpenNotes(checkItems.filter((item) => next[item.id].note).map((item) => item.id))
      }
      if (saved.date) setSavedDate(saved.date)
    } catch {
      /* storage unavailable */
    }
  }, [])

  function save(next: CheckState, nextTouched = touched) {
    const date = new Date().toLocaleDateString('en-CA')
    setSavedDate(date)
    try {
      localStorage.setItem(storageKey, JSON.stringify({ date, state: next, touched: nextTouched }))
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
    track('website_check_status', undefined, 'checklist', undefined, undefined, {
      check_item: id,
      check_status: status,
    })
    const wasAllOk = checkItems.every((item) => state[item.id].status === 'ok')
    const isAllOk = checkItems.every((item) => next[item.id].status === 'ok')
    if (isAllOk && !wasAllOk) track('website_check_complete', undefined, 'checklist', undefined, 0)
    const nextTouched = touched.includes(id) ? touched : [...touched, id]
    if (touched.length === 7 && nextTouched.length === 8)
      track('website_check_finish', undefined, 'checklist', undefined, undefined, {
        ok_count: checkItems.filter((item) => next[item.id].status === 'ok').length,
        problem_count: checkItems.filter((item) => next[item.id].status === 'bad').length,
        unchecked_count: checkItems.filter((item) => next[item.id].status === 'unknown').length,
      })
    setTouched(nextTouched)
    setState(next)
    save(next, nextTouched)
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
    setTouched([])
    setOpenNotes([])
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
      setNotice('摘要已複製')
      track('website_check_copy', undefined, 'checklist')
    } catch {
      setNotice('複製失敗，請改用下載摘要')
    }
  }

  return (
    <div className={css.panel}>
      <div className={css.panelHead}>
        <p className={css.progressLabel} role="status">
          已完成 {touched.length} / 8
        </p>
        <div
          className={css.progressTrack}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={8}
          aria-valuenow={touched.length}
          aria-label="自查進度"
        >
          <span className={css.progressBar} style={{ width: (touched.length / 8) * 100 + '%' }} />
        </div>
        <p className={css.meta}>
          紀錄只存在你的瀏覽器，不會上傳；清除瀏覽資料就會消失。
          {savedDate && '上次自查：' + savedDate + '。'}
          <a href="/tools/website-checklist/sample">先看範例報告 →</a>
        </p>
      </div>
      {categories.map((category, categoryIndex) => (
        <fieldset key={category} className={css.group}>
          <legend className={css.groupHead}>
            <span className={css.eyebrow}>0{categoryIndex + 1}</span>
            <span className={css.groupName}>{category}</span>
          </legend>
          {checkItems
            .filter((item) => item.category === category)
            .map((item) => (
              <div key={item.id} className={css.item}>
                <div className={css.itemText}>
                  <strong>{item.name}</strong>
                  <p>{item.tip}</p>
                </div>
                <div className={css.itemControls}>
                  <div className={css.choices} role="radiogroup" aria-label={item.name}>
                    {statuses.map((status) => (
                      <button
                        key={status}
                        type="button"
                        role="radio"
                        aria-checked={touched.includes(item.id) && state[item.id].status === status}
                        className={
                          css.choice +
                          ' ' +
                          css[status] +
                          (touched.includes(item.id) && state[item.id].status === status
                            ? ' ' + css.selected
                            : '')
                        }
                        onClick={() => choose(item.id, status)}
                      >
                        {statusLabel[status]}
                      </button>
                    ))}
                  </div>
                  {openNotes.includes(item.id) ? (
                    <label className={css.note}>
                      實測紀錄（選填，不要填密碼或客戶個資）
                      <input
                        type="text"
                        data-clarity-mask="true"
                        maxLength={80}
                        placeholder={item.placeholder}
                        value={state[item.id].note}
                        onChange={(e) => note(item.id, e.target.value)}
                      />
                    </label>
                  ) : (
                    <button
                      type="button"
                      className={css.noteToggle}
                      onClick={() => setOpenNotes([...openNotes, item.id])}
                    >
                      ＋ 加備註
                    </button>
                  )}
                </div>
              </div>
            ))}
        </fieldset>
      ))}
      {touched.length === 0 ? (
        <p className={css.guidance}>回答第一項，報告就會開始長出來。</p>
      ) : (
        <>
          <h3 className={css.reportTitle}>你的自查報告</h3>
          {touched.length < 8 && (
            <p className={css.guidance}>
              已回答 {touched.length} / 8，還剩 {8 - touched.length} 項。答完，報告完整展開。
            </p>
          )}
          <Report state={state} />
          <div className={css.actions}>
            <a
              className={css.actionPrimary}
              href="#contact"
              data-placement="checklist"
              onClick={() => {
                onSelect(formSummary(state))
                track('website_check_share', undefined, 'checklist', undefined, pending, {
                  share_entry: 'main',
                })
              }}
            >
              帶著結果免費諮詢 ↓
            </a>
            <button type="button" className={css.actionLink} onClick={copy}>
              複製摘要
            </button>
            <span
              onClick={() => {
                void navigator.clipboard?.writeText(text).catch(() => {})
              }}
            >
              <Line>用 LINE 討論（先複製摘要）</Line>
            </span>
            <button type="button" className={css.actionLink} onClick={reset}>
              重新檢查
            </button>
          </div>
          <a
            className={css.stickyCta}
            href="#contact"
            data-placement="checklist"
            onClick={() => {
              onSelect(formSummary(state))
              track('website_check_share', undefined, 'checklist', undefined, pending, {
                share_entry: 'sticky',
              })
            }}
          >
            帶著結果免費諮詢 ↓
          </a>
        </>
      )}
      {notice && <p role="status">{notice}</p>}
    </div>
  )
}

export function SampleReport() {
  return (
    <div className={css.sample}>
      <div className={css.sampleHead}>
        <span className={css.sampleChip}>範例報告 ✳︎ 品牌與數據皆為模擬</span>
        <h2>懶豆網店</h2>
        <p className={css.sampleDate}>檢查日期：2026-12-22</p>
        <p className={css.summary}>
          有 2 件事已經確認出問題：表單收不到信、Google
          找不到主要服務頁。先修這 2 件，廣告和新文章先放著。
        </p>
      </div>
      <Report state={sampleState} hideSummary />
      <h3>8 項逐項結果</h3>
      {checkItems.map((item) => (
        <details key={item.id} className={css.detail} open>
          <summary>
            <span>{item.name}</span>
            <Light status={sampleState[item.id].status} />
          </summary>
          <blockquote className={css.evidence}>
            證據（模擬實測紀錄）：{sampleState[item.id].note}
          </blockquote>
          <DetailRows item={item} />
        </details>
      ))}
      <h3>想自己修？先把問題交給 AI</h3>
      <p>以表單收不到信為例，可以直接貼給你的 AI 工具：</p>
      <pre className={css.prompt}>{`我的網站表單送出後顯示成功，但指定信箱收不到信。
請幫我逐段排查：前端送出、後端驗證、寄信服務、收件信箱，
每段告訴我怎麼驗證、看哪個紀錄，不要直接改設定。
修好後我要用手機送一筆有日期的測試，
指定信箱收到、能直接回覆，才算完成`}</pre>
      <div className={css.rescueCard}>
        <span className={css.eyebrow}>交給懶豆修</span>
        <strong className={css.rescuePrice}>NT$8,000 起</strong>
        <p>
          卡住或沒時間處理，可以交給我：取得你的授權後進後台修，交付實測紀錄，同一問題 14
          天保固。先免費諮詢確認範圍與驗收方式。
        </p>
        <a href="/ai-website-rescue">看 AI 網站卡關救援 →</a>
      </div>
      <div className={css.actions}>
        <a className="cta" href="/tools/website-checklist">
          做我的免費自查 →
        </a>
        <a className={css.actionLink} href="/tools/website-checklist#contact">
          帶著自查結果免費諮詢 →
        </a>
      </div>
    </div>
  )
}
