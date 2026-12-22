import FaqItem from './FaqItem'
import { Line } from '../components/layout/Line'
import { useState } from 'react'
import {
  hubs,
  toolPages,
  toolsHome,
  website,
  workflow,
  checklist,
  timeCost,
  siteCost,
} from '../content/hubs'
import { rescueGuides } from '../content/rescue'
import { money, rates } from '../content/pricing'
import { track } from '../app/analytics'
import Discovery, { Savings } from './Discovery'
import css from './Hub.module.css'
import guide from './Guide.module.css'
import forms from './Discovery.module.css'

const checks = [
  ['表單送出後，指定信箱收得到信', '用手機送一筆有日期的測試，收到後直接回覆。'],
  ['Google 能找到主要服務頁', '在 Search Console 用完整網址檢查收錄狀態。'],
  ['網域和主機由自己掌握', '確認續費日、復原信箱與管理人。'],
  ['手機看得到詢價按鈕', '從社群連結進站，試填一次並檢查鍵盤有沒有擋住按鈕。'],
  ['首頁在行動網路下能順利載入', '關掉 Wi-Fi，試著開啟首頁和作品集。'],
  ['表單能過濾垃圾訊息', '向維護者確認有後端驗證與送件頻率限制。'],
  ['知道每月有多少人來訪', '登入分析工具，確認最近一週有正常記錄。'],
  ['知道怎麼從備份還原', '確認最近一次備份日期、保存位置與還原負責人。'],
]
function Check({ onSelect }: { onSelect: (s: string) => void }) {
  const [done, set] = useState<string[]>([])
  const pending = checks.filter(([name]) => !done.includes(name))
  return (
    <div className={css.panel}>
      <fieldset>
        <legend>勾選已確認的項目</legend>
        {checks.map(([name]) => (
          <label key={name}>
            <input
              type="checkbox"
              checked={done.includes(name)}
              onChange={(e) => {
                onSelect('')
                if (!done.length) track('website_check_start')
                if (done.length === checks.length - 1 && e.target.checked)
                  track('website_check_complete', undefined, 'checklist', undefined, 0)
                set(e.target.checked ? [...done, name] : done.filter((v) => v !== name))
              }}
            />
            {name}
          </label>
        ))}
      </fieldset>
      <Line>用 LINE 討論自查結果</Line>
      <div role="status">
        <strong>
          已確認 {done.length} / {checks.length}
        </strong>
        <progress max={checks.length} value={done.length} aria-label="自查進度" />
        {pending.length ? (
          <>
            <h3>接下來優先確認</h3>
            <ol>
              {pending.slice(0, 3).map(([name, tip]) => (
                <li key={name}>{tip}</li>
              ))}
            </ol>
          </>
        ) : (
          <p>八項都已確認。改版或換人交接後，記得再測一次。</p>
        )}
      </div>
      <a
        href="#contact"
        onClick={() => {
          onSelect(
            '網站自查：已確認 ' +
              done.length +
              ' / 8。' +
              (pending.length
                ? '尚待確認：' + pending.map(([name]) => name).join('、')
                : '八項皆已確認。'),
          )
          track('website_check_share', undefined, 'checklist', undefined, pending.length)
        }}
      >
        帶入自查摘要，免費諮詢 ↓
      </a>
      <button
        type="button"
        onClick={() => {
          set([])
          onSelect('')
        }}
      >
        重新檢查
      </button>
    </div>
  )
}
function Budget() {
  const [kind, choose] = useState<keyof typeof rates>('一頁式網站')
  const [fees, set] = useState(['600', '300'])
  const valid = fees.every((v) => /^\d{1,7}$/.test(v))
  const annual = Number(fees[0]) + 12 * Number(fees[1])
  return (
    <div className={css.panel}>
      <fieldset>
        <legend>想做哪一種網站？</legend>
        {(['一頁式網站', '企業形象網站'] as const).map((k) => (
          <label key={k}>
            <input type="radio" name="kind" checked={kind === k} onChange={() => choose(k)} />
            {k} · {money(rates[k])} 起
          </label>
        ))}
      </fieldset>
      <div className={forms.calc}>
        <div className={forms.inputs}>
          {['網域年費', '主機月費'].map((n, i) => (
            <label key={n}>
              {n}（元）
              <input
                type="number"
                min="0"
                max="9999999"
                value={fees[i]}
                onChange={(e) => set(fees.map((v, j) => (i === j ? e.target.value : v)))}
              />
            </label>
          ))}
        </div>
      </div>
      <div role="status">
        {valid ? (
          <>
            <strong>第一年約 {money(annual + rates[kind])} 起</strong>
            <p>
              建置起價 {money(rates[kind])} ＋ 網域與主機每年 {money(annual)}
              。第二年起按相同費率，每年約 {money(annual)}。
            </p>
          </>
        ) : (
          '請輸入 0 至 9,999,999 的整數。'
        )}
      </div>
      <p>年費與月費預填示例，可自行修改。未含額外開發、維護與第三方用量。</p>
      <a href={kind === '一頁式網站' ? '/one-page-website' : '/web-design'}>了解{kind}規劃 →</a>
    </div>
  )
}
export function Tools() {
  return (
    <div className={css.cards}>
      {toolPages.map((item, i) => (
        <a key={item.path} href={item.path}>
          <small>免費工具</small>
          <h3>{item.name} →</h3>
          <span>
            {
              [
                '八個問題，找出優先確認的三件事。',
                '把每天重複的幾分鐘，換算成一年的工時。',
                '分開算建置費、第一年預算和每年續費。',
              ][i]
            }
          </span>
        </a>
      ))}
    </div>
  )
}
export default function Hub({
  hub,
  onSelect,
}: {
  hub: (typeof hubs)[number]
  onSelect: (s: string) => void
}) {
  const { path, name, description, questions } = hub
  const work = path === workflow || path === timeCost
  return (
    <div className={guide.guide}>
      <div className={path === checklist ? guide.cover : css.head}>
        <div>
          <div className={guide.crumb}>
            <a href="/">首頁</a>
            {path.startsWith('/tools/') && (
              <>
                　/　<a href={toolsHome}>免費工具</a>
              </>
            )}
            　/　{name}
          </div>
          <h1>{name}</h1>
          <p>{description}</p>
          {path === checklist && (
            <div className={guide.actions}>
              <a className="cta" href="#check-start">
                開始自查 ↓
              </a>
              <a href="/ai-website-rescue">看看怎麼修 →</a>
            </div>
          )}
        </div>
        {path === checklist && (
          <aside className={guide.ticket}>
            <small>懶豆工具箱　/　CHECKLIST</small>
            <img src="/lazy-bean/coding.svg" width="260" height="230" alt="" />
            <strong>八項自查 · 不必登入</strong>
          </aside>
        )}
      </div>
      {path === toolsHome && (
        <>
          <h2>選一項工具開始</h2>
          <Tools />
        </>
      )}
      {path === website && (
        <>
          <div className={css.links}>
            <a className="cta" href="/ai-website-rescue">
              網站卡關了？看看怎麼修 →
            </a>
            <a href={checklist}>先免費自查 →</a>
          </div>
          <h2>依網站問題找解法</h2>
          <div className={css.cards}>
            {rescueGuides.map((g) => (
              <a key={g.path} href={g.path}>
                <h3>{g.name} →</h3>
                <span>{g.tips[0]}</span>
              </a>
            ))}
            <a href={checklist}>
              <h3>還不確定？免費自查 →</h3>
              <span>先用八個問題確認網站現況。</span>
            </a>
          </div>
          <div className={css.links}>
            <a href="/website-deployment">部署上線 →</a>
            <a href="/website-migration">網站搬家 →</a>
            <a href="/website-security">資安防護 →</a>

            <a href="/website-care">每月維護 →</a>
            <a href={siteCost}>從零建站費用 →</a>
            <a href="/inquiry-follow-up">收信後常忘記跟進？ →</a>
          </div>
        </>
      )}
      {path === workflow && <Discovery standalone onSelect={onSelect} />}
      {path === checklist && (
        <>
          <h2 id="check-start" tabIndex={-1}>
            先走一次客人的詢問流程
          </h2>
          <p>
            挑一個希望客人找到的服務頁。先在 Search Console
            確認收錄，再用手機從該頁送一筆有日期的詢問。核對信箱裡的測試代號，直接回覆，確認對方也收得到。卡住的步驟先別勾。
          </p>
          <Check onSelect={onSelect} />
        </>
      )}
      {path === timeCost && (
        <div className={css.panel}>
          <Savings expanded />
        </div>
      )}
      {path === siteCost && <Budget />}
      <div className={css.links}>
        {path !== toolsHome && (
          <>
            <a
              href={
                work
                  ? '/cases/insurance-automation'
                  : path === siteCost
                    ? '/cases/website-from-zero'
                    : '/cases/ai-website-inquiry'
              }
            >
              看實作案例 →
            </a>
            <a
              onClick={() => {
                if (path.startsWith('/tools/')) track('tool_to_service')
              }}
              href={
                work ? '/ai-automation' : path === siteCost ? '/web-design' : '/ai-website-rescue'
              }
            >
              {work
                ? '了解流程自動化'
                : path === siteCost
                  ? '了解企業網站設計'
                  : '看修復與驗收方式'}{' '}
              →
            </a>
          </>
        )}
        <a className="cta" href="#contact">
          免費諮詢 ↓
        </a>
      </div>
      <div className={guide.split}>
        <h2>常見問題</h2>
        <div>
          {questions.map(([q, a]) => (
            <FaqItem key={q} question={q}>
              <p>{a}</p>
            </FaqItem>
          ))}
        </div>
      </div>
    </div>
  )
}
