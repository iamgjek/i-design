import { useEffect, useRef } from 'react'
import { track } from '../app/analytics'
import {
  statusLabel,
  type CheckItem,
  type CheckState,
  type CheckReport,
} from '../content/checklist'
import css from './CheckReport.module.css'

function Finding({ item, state, rank }: { item: CheckItem; state: CheckState; rank?: number }) {
  const { status, note } = state[item.id]
  return (
    <details className={css.finding} open={rank === 1}>
      <summary>
        {rank && <span className={css.rank}>{rank}</span>}
        <span className={css.name}>{item.name}</span>
        <span className={css[status]}>{statusLabel[status]}</span>
      </summary>
      <dl className={css.rows}>
        {note.trim() && (
          <>
            <dt>實測紀錄</dt>
            <dd data-clarity-mask="true">{note}</dd>
          </>
        )}
        {status !== 'ok' && (
          <>
            <dt>影響</dt>
            <dd>{item.impact}</dd>
            <dt>下一步</dt>
            <dd>{item.next}</dd>
          </>
        )}
        <dt>驗收標準</dt>
        <dd>{item.accept}</dd>
      </dl>
    </details>
  )
}

export default function ReportSheet({
  state,
  report,
  date,
  sample = false,
}: {
  state: CheckState
  report: CheckReport
  date: string
  sample?: boolean
}) {
  const { items, missing, priority, later, summary } = report
  const summaryRef = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    const target = summaryRef.current
    if (!target || !('IntersectionObserver' in window)) return
    // Count once per report opening, even when switching tabs or scrolling back.
    let visible = false
    function record() {
      if (!visible || document.visibilityState !== 'visible') return
      stop()
      if (sample) track('website_check_sample_visible')
      else
        track('website_check_report_view', undefined, 'checklist', undefined, undefined, {
          answered_count: items.length,
          report_stage: missing ? 'partial' : 'complete',
        })
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.5
        record()
      },
      { threshold: 0.5 },
    )
    function stop() {
      observer.disconnect()
      document.removeEventListener('visibilitychange', record)
    }
    document.addEventListener('visibilitychange', record)
    observer.observe(target)
    return stop
  }, [sample, items.length, missing])
  const rest = items.filter((item) => !priority.includes(item))
  return (
    <div className={css.sheet}>
      <div className={css.mast}>
        <span>
          ✳︎　{sample ? '範例報告 · 模擬資料' : missing ? '自查報告 · 填寫中' : '自查報告 · 已完成'}
        </span>
        <time dateTime={date}>{date}</time>
      </div>
      <div className={css.body}>
        <h2>{sample ? '懶豆網店' : '你的自查報告'}</h2>
        <p ref={summaryRef}>
          {sample
            ? '先修好收不到信的表單，再確認 Google 能找到主要服務頁。這兩項修好後，再考慮投放廣告。'
            : summary}
        </p>
        <dl className={css.counts}>
          {(['bad', 'unknown', 'ok'] as const).map((status) => (
            <div key={status}>
              <dt className={css[status]}>{statusLabel[status]}</dt>
              <dd>{report[status].length}</dd>
            </div>
          ))}
        </dl>
        {missing > 0 && (
          <p className={css.partial}>
            已填 {items.length} / 8，另有 {missing} 項未填，尚未列入結果。
          </p>
        )}
        {priority.length > 0 && (
          <>
            <h3>優先處理</h3>
            {priority.map((item, i) => (
              <Finding key={item.id} item={item} state={state} rank={i + 1} />
            ))}
          </>
        )}
        {rest.length > 0 && (
          <>
            <h3>{priority.length ? '其餘檢查結果' : '檢查結果'}</h3>
            {rest.map((item) => (
              <Finding key={item.id} item={item} state={state} />
            ))}
          </>
        )}
        {later.length > 0 && (
          <div className={css.later}>
            <h3>可以先緩緩</h3>
            <ul>
              {later.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </div>
        )}
        {!missing && !priority.length && (
          <p>
            <a href="/inquiry-follow-up">下一步，看看怎麼自動追蹤詢價 →</a>
          </p>
        )}
      </div>
    </div>
  )
}
