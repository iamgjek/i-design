import { useRef, useState } from 'react'
import ToolActions from './ToolActions'
import { CtaButton } from '../components/CtaButton'
import { track } from '../app/analytics'
import { insurance } from '../content/insurance'
import { shop, voice, warehouse, members, assistant } from '../content/stories'
import { money } from '../content/pricing'
import { FormField, ResultBlock, ResultDetail, ResultLine, ResultNumber } from '../components/Form'
import css from './Discovery.module.css'

const tasks = [
  [
    '同一份資料填好幾次',
    '先把 2 張表裡相同的欄位圈起來。只輸入一次，讓其他表單自動帶入，最後再由人核對。',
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

export function Savings({
  expanded = false,
  tool = false,
}: {
  expanded?: boolean
  tool?: boolean
}) {
  const calc = useRef<HTMLDetailsElement>(null)
  function edit() {
    if (!calc.current) return
    calc.current.open = true
    calc.current.querySelector('input')?.focus()
    calc.current.scrollIntoView({ block: 'start' })
  }
  const tracked = useRef(false)
  const [investment, invest] = useState('15000')
  const [values, set] = useState(fields.map(([, n]) => String(n)))
  const [percent, change] = useState(70)
  const [jobs, minutes, days, cost] = values.map(Number)
  const valid = values.every(
    (v, i) => v !== '' && Number.isInteger(+v) && +v >= 1 && +v <= fields[i][2],
  )
  const hours = (jobs * minutes * days) / 60
  const saved = (hours * percent) / 100
  const validFee = /^\d{1,9}$/.test(investment)
  const payback = !validFee
    ? '請填入 0 至 999,999,999 元的整數導入費'
    : saved > 0
      ? '理論回收期約 ' +
        (Number(investment) / (saved * cost)).toFixed(1) +
        ' 個月（導入費 ÷ 每月節省的工時價值）'
      : '沒有節省工時，無法估算回收期'
  return (
    <>
      <details
        ref={calc}
        className={css.calc + (tool ? ' ' + css.toolCalc : '')}
        open={expanded}
        onChange={() => {
          if (!tracked.current) {
            track('automation_calculate')
            tracked.current = true
          }
        }}
      >
        <summary>算算這件事每年花多少時間</summary>
        <p>一次只算一種工作。下方是示例，請換成你的數字。</p>
        {tool && (
          <p className={css.toolLegend}>
            <span className={css.toolNumber} aria-hidden="true">
              01
            </span>
            工作量與人力成本
          </p>
        )}
        <div className={css.inputs}>
          {fields.map(([label, , max], i) => (
            <FormField key={label} label={label}>
              <input
                type="number"
                min="1"
                max={max}
                value={values[i]}
                onChange={(e) => set(values.map((v, k) => (i === k ? e.target.value : v)))}
              />
            </FormField>
          ))}
        </div>
        {tool && (
          <p className={css.toolLegend}>
            <span className={css.toolNumber} aria-hidden="true">
              02
            </span>
            節省比例與導入費
          </p>
        )}
        <FormField label={'假設扣除複核後能省下 ' + percent + '% 的時間'}>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={percent}
            onChange={(e) => change(Number(e.target.value))}
          />
        </FormField>
        <FormField label="預估導入費（元）">
          <input
            type="number"
            min="0"
            value={investment}
            onChange={(e) => invest(e.target.value)}
          />
        </FormField>
        <div role="status">
          {valid ? (
            <>
              <p>
                每月投入 {hours.toFixed(1)} 小時，預估可省 {saved.toFixed(1)} 小時。
              </p>
              {tool ? (
                <ResultBlock className={css.resultInner}>
                  <ResultLine>
                    每年約省 <ResultNumber>{Number((saved * 12).toFixed(1))}</ResultNumber> 小時
                  </ResultLine>
                  <ResultDetail>時間價值約 {money(Math.round(saved * 12 * cost))}</ResultDetail>
                </ResultBlock>
              ) : (
                <strong>
                  每年約省 {Number((saved * 12).toFixed(1))} 小時，時間價值約{' '}
                  {money(Math.round(saved * 12 * cost))}
                </strong>
              )}
              <p>{payback}</p>
            </>
          ) : (
            '請填寫範圍內的正整數，每月最多 31 天'
          )}
        </div>
        <p>這是時間換算的價值，未扣除導入與維護費，也不代表實際少付的薪資。</p>
      </details>
      {tool && (
        <ToolActions
          result={{
            kind: 'calculator',
            edit,
            reset: () => {
              set(fields.map(([, n]) => String(n)))
              invest('15000')
              change(70)
              edit()
            },
            text:
              valid && validFee
                ? `自動化工時試算｜每月投入 ${hours.toFixed(1)} 小時，預估節省 ${percent}%，每年約省 ${Number((saved * 12).toFixed(1))} 小時，時間價值約 ${money(Math.round(saved * 12 * cost))}。導入費 ${money(+investment)}，${payback}。`
                : '',
          }}
        >
          <CtaButton href="#contact">免費諮詢 ↓</CtaButton>
        </ToolActions>
      )}
    </>
  )
}

export default function Discovery({
  onSelect,
  standalone = false,
}: {
  onSelect: (text: string) => void
  standalone?: boolean
}) {
  const [selected, toggle] = useState<number[]>([])
  return (
    <section className={css.discovery} id="daily">
      <small>{standalone ? 'AI' : '05'}　 /　 AUTOMATION</small>
      <h2>哪些工作，天天都在重做？</h2>
      <p>你負責把事情做好，重複的部分交給電腦。選幾個困擾，看看怎麼做、能省多少時間。</p>
      <p>
        免費諮詢可以先示範 AI 工具。單項小工具 NT$5,000 起，AI 流程自動化 NT$15,000
        起。收到詢價卻常忘了回，也能串接建檔與提醒。
      </p>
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
        {selected.length > 0 ? '已選 ' + selected.length + ' 項，先從一件小事試試' : ''}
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
        <CtaButton
          href="#contact"
          onClick={() =>
            onSelect(
              selected.length
                ? '我想預約免費諮詢，想改善的問題有「' +
                    selected.map((i) => tasks[i][0]).join('」、「') +
                    '」'
                : '我想預約免費諮詢，討論如何減少日常重複工作',
            )
          }
        >
          預約免費流程評估 ↓
        </CtaButton>
        <a href="/ai-automation">看哪些工作能自動化 →</a>
        <a href="/inquiry-follow-up">看詢價流程 →</a>
        <a href="/custom-development">了解客製系統開發 →</a>
        <a href="/tools/automation-time-calculator">獨立工時試算 →</a>
      </div>
    </section>
  )
}
