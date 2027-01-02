import { useEffect, useRef, useState } from 'react'
import { CtaButton } from '../components/CtaButton'
import { track } from '../app/analytics'
import ToolActions from './ToolActions'
import {
  categories,
  buildReport,
  checkItems,
  emptyState,
  formSummary,
  reportText,
  sampleState,
  statusLabel,
  type CheckState,
  type CheckStatus,
} from '../content/checklist'
import { FormField, ResultNumber, SegmentedControl } from '../components/Form'
import ReportSheet from './CheckReport'
import { Preview } from './Checkup'
import { toolCrosslinks } from '../content/hubs'
import css from './Checklist.module.css'

const storageKey = 'i-design.checklist.v2'
const goLiveTool = toolCrosslinks.find((tool) => tool.id === 'goLive')!
const statuses: CheckStatus[] = ['ok', 'bad', 'unknown']

export function Check({ onSelect }: { onSelect: (s: string) => void }) {
  const [state, setState] = useState<CheckState>(emptyState)
  const [savedDate, setSavedDate] = useState('')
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

  const [view, setView] = useState<'check' | 'report'>('check')
  const startPanel = useRef<HTMLDivElement>(null)
  function switchView(next: typeof view) {
    setView(next)
    requestAnimationFrame(() => {
      startPanel.current?.focus({ preventScroll: true })
      startPanel.current?.scrollIntoView({ block: 'start' })
    })
  }
  const data = buildReport(state, touched)
  const hasReport = view === 'report'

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
    switchView('check')
    setOpenNotes([])
    setStarted(false)
    setSavedDate('')
    onSelect('')
    try {
      localStorage.removeItem(storageKey)
    } catch {
      /* storage unavailable */
    }
  }

  const today = savedDate || new Date().toLocaleDateString('en-CA')
  const text = reportText(state, today, data)
  // Keep the share metric comparable with earlier reports, including unanswered items.
  const pending = checkItems.length - data.ok.length

  return (
    <div id="check-start" className={css.panel} ref={startPanel} tabIndex={-1}>
      <div className={css.switcher} role="group" aria-label="自查與報告">
        <button type="button" aria-pressed={!hasReport} onClick={() => switchView('check')}>
          自查清單
        </button>
        <button
          type="button"
          aria-pressed={hasReport}
          disabled={!touched.length}
          onClick={() => switchView('report')}
        >
          自查報告
        </button>
      </div>
      {!hasReport ? (
        <>
          <div className={css.panelHead}>
            <div className={css.line}>
              <strong role="status">已完成 {touched.length} / 8</strong>
              <a href="/tools/website-checklist/sample">先看範例報告 →</a>
            </div>
            <Preview position="checklist" />
            <div
              className={css.progressTrack}
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={8}
              aria-valuenow={touched.length}
              aria-label="自查進度"
            >
              {checkItems.map((item, i) => (
                <span key={item.id} className={i < touched.length ? css.filled : undefined} />
              ))}
            </div>
            <p className={css.meta}>
              {touched.length
                ? '答案保存在此瀏覽器，可隨時回來修改。'
                : '填完一項就能預覽報告。答案只保存在此瀏覽器。'}
            </p>
            <p className={css.meta}>
              網站剛上線？先做{' '}
              <a href={goLiveTool.href}>{goLiveTool.label.replace('先做 ', '')}</a>
              ，確認客人打得開、你收得到詢問，再回來做 8 項自查。
            </p>
            <details className={css.help}>
              <summary>第一次自查，從哪裡開始？</summary>
              <p>
                挑一個希望客人找到的服務頁。先在 Search Console
                確認收錄，再用手機送一筆有日期的詢問。核對信箱裡的測試代號，直接回覆，確認對方也收得到。還沒親自確認的項目就選「還沒測」。
              </p>
            </details>
          </div>
          {categories.map((category, categoryIndex) => (
            <fieldset key={category} className={css.group}>
              <legend>
                <h2 className={css.groupHead}>
                  <span className={css.index}>0{categoryIndex + 1}</span>
                  <span className={css.groupName}>{category}</span>
                </h2>
              </legend>
              {checkItems
                .filter((item) => item.category === category)
                .map((item) => (
                  <div key={item.id} className={css.item}>
                    <div className={css.itemText}>
                      <h3 className={css.itemName}>{item.name}</h3>
                      <p>{item.tip}</p>
                    </div>
                    <div className={css.itemControls}>
                      <SegmentedControl
                        ariaLabel={item.name}
                        options={statuses.map((status) => ({
                          value: status,
                          label: statusLabel[status],
                          tone: status === 'bad' ? ('alert' as const) : undefined,
                        }))}
                        value={touched.includes(item.id) ? state[item.id].status : null}
                        onChange={(status) => choose(item.id, status)}
                      />
                      {openNotes.includes(item.id) ? (
                        <FormField
                          label="實測紀錄（選填，不要填密碼或客戶個資）"
                          className={css.note}
                        >
                          <input
                            type="text"
                            data-clarity-mask="true"
                            maxLength={80}
                            autoComplete="off"
                            placeholder={item.placeholder}
                            value={state[item.id].note}
                            onChange={(e) => note(item.id, e.target.value)}
                          />
                        </FormField>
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
          <div className={css.finish}>
            <span>{data.missing ? '還有 ' + data.missing + ' 項未填' : '8 項都填好了'}</span>
            <CtaButton disabled={!touched.length} onClick={() => switchView('report')}>
              {data.missing ? '預覽自查報告 →' : '查看自查報告 →'}
            </CtaButton>
          </div>
        </>
      ) : (
        <>
          <ReportSheet state={state} date={today} report={data} />
          <ToolActions
            result={{
              kind: 'report',
              text,
              edit: () => switchView('check'),
              reset,
              copied: () => track('website_check_copy', undefined, 'checklist'),
            }}
          >
            <CtaButton
              href="#contact"
              data-placement="checklist"
              onClick={() => {
                onSelect(formSummary(state, data))
                track('website_check_share', undefined, 'checklist', undefined, pending, {
                  share_entry: 'main',
                })
              }}
            >
              帶著結果免費諮詢 ↓
            </CtaButton>
          </ToolActions>
          <Preview position="report" />
        </>
      )}
    </div>
  )
}

export function SampleReport() {
  return (
    <div className={css.sample}>
      <ReportSheet
        state={sampleState}
        date="2026-12-22"
        report={buildReport(sampleState, Object.keys(sampleState))}
        sample
      />
      <ToolActions>
        <CtaButton href="/tools/website-checklist">做我的免費自查 →</CtaButton>
        <a href="/tools/website-checklist#contact">免費諮詢 →</a>
      </ToolActions>
      <details className={css.help}>
        <summary>想自己修？先把問題交給 AI</summary>
        <p>以表單收不到信為例，可以直接貼給你的 AI 工具：</p>
        <pre className={css.prompt}>{`我的網站表單送出後顯示成功，但指定信箱收不到信。
請幫我逐段排查：前端送出、後端驗證、寄信服務、收件信箱，
每段告訴我怎麼驗證、看哪個紀錄，不要直接改設定。
修好後我要用手機送一筆有日期的測試，
指定信箱收到、能直接回覆，才算完成`}</pre>
      </details>
      <div className={css.rescueCard}>
        <span className={css.eyebrow}>交給懶豆修</span>
        <ResultNumber>NT$8,000 起</ResultNumber>
        <p>
          卡住或沒時間處理，可以交給我：取得你的授權後進後台修，交付實測紀錄，同一問題 14
          天保固。先免費諮詢確認範圍與驗收方式。
        </p>
      </div>
    </div>
  )
}
