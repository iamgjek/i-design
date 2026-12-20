import { useState, useRef, useEffect } from 'react'
import { track } from '../app/analytics'
import { rates, money } from '../content/pricing'
import styles from './Estimate.module.css'

const goals = [
  {
    name: '改善現有網站',
    options: [
      [
        '表單送出了，信卻沒收到',
        'AI 網站卡關救援',
        '/ai-website-rescue',
        '從手機送出測試詢問，確認收得到、回得了信。',
      ],
      [
        '手機跑版或無法送出',
        'AI 網站卡關救援',
        '/ai-website-rescue',
        '用原本出錯的裝置走完詢問流程，交付修正前後畫面。',
      ],
      [
        'Google 搜不到服務頁',
        'AI 網站卡關救援',
        '/ai-website-rescue',
        '修正可控的技術問題，核對 Search Console 讀取結果，不保證排名。',
      ],
      [
        '其他單項故障',
        'AI 網站卡關救援',
        '/ai-website-rescue',
        '先確認影響和驗收條件，再進後台修復，交付複測紀錄。',
      ],
      ['前端做好了，想正式上線', '網站部署上線', '/website-deployment', '單一前端部署，後端另估。'],
      [
        '想搬到自己的主機',
        '網站搬家與遷移',
        '/website-migration',
        '先確認資料可匯出，再安排切換。',
      ],
      ['想加強網站防護', '網站資安與防護', '/website-security', '單項防護設定與正常流程複測。'],
    ],
    extra: '流程自動化',
    detail: '',
  },
  {
    name: '從零建站',
    options: [
      [
        '單一服務，集中收詢問',
        '一頁式網站',
        '/one-page-website',
        '把服務、作品和詢價入口放在同一頁。',
      ],
      [
        '多種服務，需要作品分類',
        '企業形象網站',
        '/web-design',
        '讓每項服務都有自己的案例與詢價入口。',
      ],
    ],
    extra: '流程自動化',
    detail: '另外把詢價資料整理成每日清單',
  },
  {
    name: '減少重工',
    options: [
      [
        '收到詢價後通知、建檔與追蹤',
        '詢價不漏接',
        '/inquiry-follow-up',
        '送出後通知負責人，到期提醒。',
      ],
      [
        '手動上傳一份檔案轉格式',
        '實用小工具',
        '/custom-development',
        '先用一份去識別化的檔案確認輸出格式。',
      ],
      [
        '定時抓資料並發通知',
        '流程自動化',
        '/ai-automation',
        '先釐清觸發條件、通知對象與失敗時的處理方式。',
      ],
    ],
    extra: '一頁式網站',
    detail: '',
  },
  {
    name: '管理訂單',
    options: [
      [
        '還在確認流程，先試操作',
        '產品原型',
        '/technical-consulting',
        '先用可操作的畫面驗證接單和改單流程，尚不處理真實訂單。',
      ],
      [
        '多人使用，需要權限和紀錄',
        '客製管理系統',
        '/custom-development',
        '先定義誰能改單、誰能核准，以及要保留哪些紀錄。',
      ],
    ],
    extra: '實用小工具',
    detail: '另做獨立的舊檔轉換工具',
  },
] as const

export default function Estimate({ onSelect }: { onSelect: (summary: string) => void }) {
  const [goal, setGoal] = useState<number | null>(null)
  const [scope, setScope] = useState<number | null>(null)
  const [extra, setExtra] = useState(false)
  useEffect(() => {
    const node = document.getElementById('estimate')
    if (!node || !window.gtag || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        track('estimate_view')
        observer.disconnect()
      }
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const started = useRef(false)
  const completed = useRef(false)
  const group = goal === null ? null : goals[goal]
  const option = scope === null ? null : group?.options[scope]
  const base = option ? rates[option[1]] : 0
  const total = base + (group && extra ? rates[group.extra] : 0)
  function reset(index: number | null) {
    setGoal(index)
    setScope(null)
    setExtra(false)
    onSelect('')
    if (index === null) {
      started.current = false
      completed.current = false
    } else if (!started.current) {
      track('assessment_start')
      started.current = true
    }
  }
  return (
    <div id="estimate" className={styles.wrap}>
      <div className={styles.form}>
        <small>01　/　需求評估</small>
        <h2>你想先解決哪件事？</h2>
        <div className={styles.goals} role="group" aria-label="專案目標">
          {goals.map((item, i) => (
            <button
              key={item.name}
              type="button"
              aria-pressed={goal === i}
              onClick={() => {
                if (goal !== i) reset(i)
              }}
            >
              {item.name}
            </button>
          ))}
        </div>
        {group && (
          <fieldset key={group.name}>
            <legend>哪個情況最接近？</legend>
            {group.options.map(([label], i) => (
              <label key={label}>
                <input
                  type="radio"
                  name="scope"
                  checked={scope === i}
                  onChange={() => {
                    setScope(i)
                    onSelect('')
                    if (!completed.current) {
                      track('estimate_complete')
                      completed.current = true
                    }
                  }}
                />
                {label}
              </label>
            ))}
            {option && group.detail && (
              <label className={styles.extra}>
                <input
                  type="checkbox"
                  checked={extra}
                  onChange={(e) => {
                    setExtra(e.target.checked)
                    onSelect('')
                  }}
                />
                選配 · {group.detail}
              </label>
            )}
          </fieldset>
        )}
        {group && (
          <button type="button" className={styles.reset} onClick={() => reset(null)}>
            重新評估
          </button>
        )}
      </div>
      <div className={styles.result}>
        <small>02　/　預算試算</small>
        <div role="status">
          {group && option ? (
            <>
              <h3>{option[1]}</h3>
              <p>{option[3]}</p>
              <div className={styles.row}>
                核心需求 <span>{money(base)}</span>
              </div>
              {extra && (
                <div className={styles.row}>
                  {group.extra}
                  <span>＋{money(rates[group.extra])}</span>
                </div>
              )}
              <strong>{money(total)} 起</strong>
              <p>按獨立項目起價加總，未計主機、第三方用量及維護費。實際範圍與費用另行確認。</p>
            </>
          ) : (
            <>
              <h3>先選目標，再選使用情境</h3>
              <p>不用留聯絡資料，就能查看參考起價。</p>
              <a href="/website-care">需要每月維護？了解顧問陪跑 →</a>
            </>
          )}
        </div>
        {group && option ? (
          <>
            <a
              className={styles.action}
              href="#contact"
              data-placement="estimate"
              onClick={() =>
                onSelect(
                  '我想了解' +
                    option[1] +
                    '，需求是「' +
                    option[0] +
                    '」' +
                    (extra ? '，也想' + group.detail : '') +
                    '。試算起價為 ' +
                    money(total) +
                    '。',
                )
              }
            >
              帶著試算結果免費諮詢 ↓
            </a>
            <a href={option[2]}>了解服務內容 →</a>
          </>
        ) : (
          <a href="#contact">還不確定，先免費聊聊 ↓</a>
        )}
      </div>
    </div>
  )
}
