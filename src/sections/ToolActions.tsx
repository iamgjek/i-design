import { useState, type ReactNode } from 'react'
import { Line } from '../components/layout/Line'
import css from './ToolActions.module.css'

type ResultActions = {
  kind: 'report' | 'calculator'
  text: string
  edit: () => void
  reset: () => void
  copied?: () => void
}

export default function ToolActions({
  result,
  children,
}: {
  result?: ResultActions
  children: ReactNode
}) {
  const [feedback, setFeedback] = useState<{ text: string; message: string }>()
  const report = result?.kind === 'report'
  const notice = feedback && feedback.text === result?.text ? feedback.message : ''
  async function copy() {
    if (!result?.text) return
    const { text } = result
    try {
      await navigator.clipboard.writeText(text)
      setFeedback({ text, message: '摘要已複製' })
      result.copied?.()
    } catch {
      setFeedback({ text, message: '無法自動複製，請選取結果後手動複製' })
    }
  }
  return (
    <div className={css.wrap} data-tool-actions="">
      {result && (
        <>
          <div className={css.toolbar} role="group" aria-label={report ? '報告操作' : '試算操作'}>
            <button type="button" onClick={result.edit}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m4 16 12-12a2.83 2.83 0 0 1 4 4L8 20l-5 1zM14 6l4 4M13 21h8" />
              </svg>
              {report ? '修改答案' : '修改數值'}
            </button>
            <button type="button" disabled={!result.text} onClick={copy}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="8" y="8" width="13" height="13" rx="2" />
                <path d="M15 4V3H5a2 2 0 0 0-2 2v10h1" />
              </svg>
              複製摘要
            </button>
            <button type="button" onClick={result.reset}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 4v6h6M3 10a9 9 0 1 1 2 8" />
              </svg>
              {report ? '重新檢查' : '重新試算'}
            </button>
          </div>
          <div className={css.feedback} role="status">
            {notice}
          </div>
        </>
      )}
      <div className={css.actions}>
        {children}
        {result?.text && <Line onClick={copy}>複製摘要並開啟 LINE</Line>}
      </div>
    </div>
  )
}
