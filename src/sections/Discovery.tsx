import { useState } from 'react'
import { rescueGuides } from '../content/rescue'
import { insurance } from '../content/insurance'
import { shop, voice, warehouse, members, tourism, assistant } from '../content/stories'
import { money } from '../content/pricing'
import css from './Discovery.module.css'

const tasks = [
  ...rescueGuides.map((g) => [g.name, g.tips[0], g] as const),
  [
    '同一份資料填好幾次',
    '先把兩張表裡相同的欄位圈起來。只輸入一次，讓其他表單自動帶入，最後再由人核對。',
    insurance,
  ],
  [
    '一直回答相同的客戶問題',
    '整理最常問的五題，寫好標準回答。先讓 AI 擬稿，遇到改期、退款就留給同事確認。',
    voice,
  ],
  [
    '每月底重做 Excel 報表',
    '把每月收到的檔案排在一起，找出固定欄位。下次用同一套規則轉檔，再核對總額。',
    shop,
  ],
  [
    '訂單散在 LINE、信箱和 Excel',
    '讓每筆訂單有固定編號、負責人和狀態。先從一張共用表做起，看看出貨時還缺什麼。',
    warehouse,
  ],
  [
    '商品換平台就要重寫介紹',
    '把規格和售價整理成共用資料，再請 AI 按平台改寫介紹。數字和商品承諾要逐項核對。',
    shop,
  ],
  [
    '新人來了就得從頭教',
    '挑一筆最容易出錯的工作，記下誰接手、看哪個欄位、出錯怎麼查，再請新人照著試做。',
    members,
  ],
  [
    '有人看網站，卻很少來詢問',
    '請第一次來的人用手機找一個案例，再試著聯絡你。先改善他停下來找不到下一步的地方。',
    tourism,
  ],
  [
    '想用 AI，卻不知道從哪開始',
    '挑一封沒有客戶個資的信，試著請 AI 列出待辦。看看哪些內容正確、哪些地方仍要自己判斷。',
    assistant,
  ],
] as const
const fields = [
  ['每天幾件', 20, 100000],
  ['每件幾分鐘', 5, 1440],
  ['每月工作天數', 22, 31],
  ['每小時人力成本（元）', 200, 100000],
] as const

function Savings() {
  const [values, set] = useState(fields.map(([, n]) => String(n)))
  const [percent, change] = useState(70)
  const [jobs, minutes, days, cost] = values.map(Number)
  const valid = values.every(
    (v, i) => v !== '' && Number.isInteger(+v) && +v >= 1 && +v <= fields[i][2],
  )
  const hours = (jobs * minutes * days) / 60
  const saved = (hours * percent) / 100
  return (
    <details className={css.calc}>
      <summary>算算這件事每年花多少時間</summary>
      <p>一次只算一種工作。下方是示例，請換成你的數字。</p>
      <div className={css.inputs}>
        {fields.map(([label, , max], i) => (
          <label key={label}>
            {label}
            <input
              type="number"
              min="1"
              max={max}
              value={values[i]}
              onChange={(e) => set(values.map((v, k) => (i === k ? e.target.value : v)))}
            />
          </label>
        ))}
      </div>
      <label>
        假設扣除複核後能省下 {percent}% 的時間
        <input
          type="range"
          min="0"
          max="100"
          step="5"
          value={percent}
          onChange={(e) => change(Number(e.target.value))}
        />
      </label>
      <div role="status">
        {valid ? (
          <>
            <p>
              每月投入 {hours.toFixed(1)} 小時，預估可省 {saved.toFixed(1)} 小時。
            </p>
            <strong>
              每年約省 {Number((saved * 12).toFixed(1))} 小時，時間價值約{' '}
              {money(Math.round(saved * 12 * cost))}
            </strong>
          </>
        ) : (
          '請填寫範圍內的正整數，每月最多 31 天。'
        )}
      </div>
      <p>這是時間換算的價值，未扣除導入與維護費，也不代表實際少付的薪資。</p>
    </details>
  )
}

export default function Discovery({ onSelect }: { onSelect: (text: string) => void }) {
  const [selected, toggle] = useState<number[]>([])
  return (
    <section className={css.discovery} id="daily">
      <small>01　 /　 EVERYDAY WORK</small>
      <h2>網站或工作流程，哪裡卡住了？</h2>
      <p>選出讓你最頭痛的事，可以複選。下方會出現改善建議和自查指南或案例。</p>
      <div className={css.choices} role="group" aria-label="工作困擾">
        {tasks.map(([name], i) => (
          <button
            key={name}
            type="button"
            aria-pressed={selected.includes(i)}
            onClick={() => {
              toggle(selected.includes(i) ? selected.filter((k) => k !== i) : [...selected, i])
              onSelect('')
            }}
          >
            <span aria-hidden="true">{selected.includes(i) ? '✓' : '＋'}</span>
            {name}
          </button>
        ))}
      </div>
      <div role="status">
        {selected.length > 0 ? '已選 ' + selected.length + ' 項，先從一件小事試試。' : ''}
      </div>
      {selected.map((i) => {
        const [name, tip, item] = tasks[i]
        return (
          <div className={css.tip} key={name}>
            <h3>{name}</h3>
            <p>{tip}</p>
            <a href={item.path}>
              {item.path.startsWith('/insights/') ? '看自查指南' : '看相關案例'}　{item.name} →
            </a>
          </div>
        )
      })}
      <Savings />
      <div className={css.links}>
        <a
          className="cta"
          href="#contact"
          onClick={() =>
            onSelect(
              selected.length
                ? '我想預約免費諮詢，想改善的問題有「' +
                    selected.map((i) => tasks[i][0]).join('」、「') +
                    '」。'
                : '',
            )
          }
        >
          預約免費諮詢 ↓
        </a>
        <a href="#services">看看 Ian 能怎麼幫忙 ↓</a>
      </div>
    </section>
  )
}
